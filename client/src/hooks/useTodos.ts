import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTodo, deleteTodo, fetchTodos, markTodoDone, markTodoUndone, updateTodoLabel } from "../api/todoApi";
import type { CreateTodoPayload, TodoItem, ToggleTodoDonePayload, UpdateTodoLabelPayload } from "../domain/todo.types";

export const TODOS_QUERY_KEY = ["todos"] as const;

export function useTodos() {
    return useQuery<TodoItem[], Error>({
        queryKey: TODOS_QUERY_KEY,
        queryFn: ({ signal }) => fetchTodos(signal),
    });
}

export function useCreateTodo() {
    const queryClient = useQueryClient();

    return useMutation<TodoItem, Error, CreateTodoPayload>({
        mutationFn: (payload) => createTodo(payload),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY });
        },
    });
}

export function useUpdateTodoLabel() {
    const queryClient = useQueryClient();

    return useMutation<TodoItem, Error, UpdateTodoLabelPayload>({
        mutationFn: (payload) => updateTodoLabel(payload),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY });
        },
    });
}

export function useToggleTodoDone() {
    const queryClient = useQueryClient();

    return useMutation<TodoItem, Error, ToggleTodoDonePayload>({
        mutationFn: ({ id, isDone }) => {
            if (isDone) {
                return markTodoDone(id);
            }
            return markTodoUndone(id);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY });
        },
    });
}

export function useDeleteTodo() {
    const queryClient = useQueryClient();

    return useMutation<void, Error, number, { previousTodos?: TodoItem[] }>({
        mutationFn: (id) => deleteTodo(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY });
            const previousTodos = queryClient.getQueryData<TodoItem[]>(TODOS_QUERY_KEY);
            queryClient.setQueryData<TodoItem[]>(TODOS_QUERY_KEY, (current) =>
                current ? current.filter((item) => item.id !== id) : current
            );
            return { previousTodos };
        },
        onError: (_error, _id, context) => {
            if (context?.previousTodos !== undefined) {
                queryClient.setQueryData(TODOS_QUERY_KEY, context.previousTodos);
            }
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY });
        },
    });
}
