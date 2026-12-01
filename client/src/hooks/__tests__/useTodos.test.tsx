import React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAppQueryClient } from "../../api/queryClient";
import * as todoApi from "../../api/todoApi";
import type { TodoItem } from "../../domain/todo.types";
import {
    TODOS_QUERY_KEY,
    useCreateTodo,
    useDeleteTodo,
    useTodos,
    useToggleTodoDone,
    useUpdateTodoLabel,
} from "../useTodos";

const initialItem: TodoItem = {
    id: 1,
    label: "Buy milk",
    isDone: false,
    createdAt: 1_700_000_000_000,
};

function createWrapper() {
    const queryClient = createAppQueryClient();
    queryClient.setDefaultOptions({
        queries: { retry: false },
        mutations: { retry: false },
    });

    const Wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    return { queryClient, Wrapper };
}

describe("useTodos hooks", () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("useTodos fetches and returns todo items", async () => {
        vi.spyOn(todoApi, "fetchTodos").mockResolvedValueOnce([initialItem]);
        const { Wrapper } = createWrapper();

        const { result } = renderHook(() => useTodos(), { wrapper: Wrapper });

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(result.current.data).toEqual([initialItem]);
    });

    it("useToggleTodoDone routes true to markTodoDone (S1) and false to markTodoUndone", async () => {
        const markDoneSpy = vi
            .spyOn(todoApi, "markTodoDone")
            .mockResolvedValueOnce({ ...initialItem, isDone: true, finishedAt: 1_700_000_100_000 });
        const markUndoneSpy = vi
            .spyOn(todoApi, "markTodoUndone")
            .mockResolvedValueOnce({ ...initialItem, isDone: false, finishedAt: null });

        const { queryClient, Wrapper } = createWrapper();
        const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

        const { result } = renderHook(() => useToggleTodoDone(), { wrapper: Wrapper });

        await act(async () => {
            await result.current.mutateAsync({ id: 1, isDone: true });
            await result.current.mutateAsync({ id: 1, isDone: false });
        });

        expect(markDoneSpy).toHaveBeenCalledWith(1);
        expect(markUndoneSpy).toHaveBeenCalledWith(1);
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: TODOS_QUERY_KEY });
        expect(invalidateSpy).toHaveBeenCalledTimes(2);
    });

    it("useCreateTodo, useUpdateTodoLabel, and useDeleteTodo invalidate TODOS_QUERY_KEY", async () => {
        vi.spyOn(todoApi, "createTodo").mockResolvedValueOnce({ ...initialItem, id: 2, label: "New" });
        vi.spyOn(todoApi, "updateTodoLabel").mockResolvedValueOnce({ ...initialItem, label: "Edited" });
        vi.spyOn(todoApi, "deleteTodo").mockResolvedValueOnce(undefined);

        const { queryClient, Wrapper } = createWrapper();
        const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

        const { result } = renderHook(
            () => ({
                create: useCreateTodo(),
                update: useUpdateTodoLabel(),
                remove: useDeleteTodo(),
            }),
            { wrapper: Wrapper }
        );

        await act(async () => {
            await result.current.create.mutateAsync({ label: "New" });
            await result.current.update.mutateAsync({ id: 1, label: "Edited" });
            await result.current.remove.mutateAsync(1);
        });

        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: TODOS_QUERY_KEY });
        expect(invalidateSpy).toHaveBeenCalledTimes(3);
    });
});
