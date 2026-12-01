import type { TodoCounts, TodoItem } from "./todo.types";

function compareTodos(left: TodoItem, right: TodoItem): number {
    if (left.isDone !== right.isDone) {
        return left.isDone ? 1 : -1;
    }

    if (left.createdAt !== right.createdAt) {
        return right.createdAt - left.createdAt;
    }

    return right.id - left.id;
}

export function sortTodos(items: readonly TodoItem[]): TodoItem[] {
    return [...items].sort(compareTodos);
}

export function countTodos(items: readonly TodoItem[]): TodoCounts {
    let todoItems = 0;
    let doneItems = 0;

    for (const item of items) {
        if (item.isDone) {
            doneItems += 1;
            continue;
        }

        todoItems += 1;
    }

    return { todoItems, doneItems };
}
