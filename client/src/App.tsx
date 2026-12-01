import { useMemo } from "react";

import { Button } from "./components/Button";
import { Container } from "./components/Container";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Layout } from "./components/Layout";
import { List } from "./components/List";
import { ListItem } from "./components/ListItem";
import { countTodos, sortTodos } from "./domain/todo.logic";
import type { TodoItem } from "./domain/todo.types";
import { useCreateTodo, useDeleteTodo, useTodos, useToggleTodoDone, useUpdateTodoLabel } from "./hooks/useTodos";
import styles from "./App.module.css";
import "./global.css";

type ListContentProps = {
    isPending: boolean;
    queryError: Error | null;
    items: TodoItem[] | undefined;
    onRetry: () => void;
    onLabelEdit: (id: number, label: string) => void;
    onDoneToggle: (id: number, isDone: boolean) => void;
    onDelete: (id: number) => void;
};

function renderListContent(props: ListContentProps) {
    const { isPending, queryError, items, onRetry, onLabelEdit, onDoneToggle, onDelete } = props;

    if (isPending) {
        return (
            <p className={styles.statusMessage} role="status">
                Loading todo items...
            </p>
        );
    }

    if (queryError) {
        return (
            <div className={styles.errorState} role="alert">
                <p className={styles.errorText}>{queryError.message}</p>
                <Button variant="secondary" size="sm" onClick={onRetry}>
                    Retry
                </Button>
            </div>
        );
    }

    if (!items || items.length === 0) {
        return <p className={styles.statusMessage}>No todo items yet. Use the add button to create one.</p>;
    }

    return items.map((item) => (
        <ListItem
            key={item.id}
            label={item.label}
            isDone={item.isDone}
            onItemLabelEdit={(label) => onLabelEdit(item.id, label)}
            onItemDoneToggle={(isDone) => onDoneToggle(item.id, isDone)}
            onItemDelete={() => onDelete(item.id)}
        />
    ));
}

export const App = () => {
    const todosQuery = useTodos();
    const createTodo = useCreateTodo();
    const updateTodoLabel = useUpdateTodoLabel();
    const toggleTodoDone = useToggleTodoDone();
    const deleteTodo = useDeleteTodo();

    const items = todosQuery.data;
    const sortedItems = useMemo(() => (items ? sortTodos(items) : undefined), [items]);
    const counts = useMemo(() => (items ? countTodos(items) : undefined), [items]);

    const mutationError = createTodo.error ?? updateTodoLabel.error ?? toggleTodoDone.error ?? deleteTodo.error;

    const resetMutationErrors = () => {
        createTodo.reset();
        updateTodoLabel.reset();
        toggleTodoDone.reset();
        deleteTodo.reset();
    };

    const handleItemAdd = (label: string) => {
        resetMutationErrors();
        createTodo.mutate({ label });
    };

    const handleItemLabelEdit = (id: number, label: string) => {
        resetMutationErrors();
        updateTodoLabel.mutate({ id, label });
    };

    const handleItemDoneToggle = (id: number, isDone: boolean) => {
        resetMutationErrors();
        toggleTodoDone.mutate({ id, isDone });
    };

    const handleItemDelete = (id: number) => {
        resetMutationErrors();
        deleteTodo.mutate(id);
    };

    return (
        <Container>
            <Layout>
                <Header onItemAdd={handleItemAdd}>To Do app</Header>
                {mutationError ? (
                    <div className={styles.mutationError} role="alert">
                        <span className={styles.errorText}>{mutationError.message}</span>
                        <Button variant="ghost" size="sm" aria-label="Dismiss error" onClick={resetMutationErrors}>
                            Dismiss
                        </Button>
                    </div>
                ) : null}
                <List>
                    {renderListContent({
                        isPending: todosQuery.isPending,
                        queryError: todosQuery.error,
                        items: sortedItems,
                        onRetry: () => {
                            void todosQuery.refetch();
                        },
                        onLabelEdit: handleItemLabelEdit,
                        onDoneToggle: handleItemDoneToggle,
                        onDelete: handleItemDelete,
                    })}
                </List>
                <Footer todoItems={counts?.todoItems} doneItems={counts?.doneItems} />
            </Layout>
        </Container>
    );
};
