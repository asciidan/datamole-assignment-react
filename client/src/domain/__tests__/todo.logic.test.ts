import { describe, expect, it } from "vitest";
import { countTodos, sortTodos } from "../todo.logic";
import { apiErrorSchema, todoItemSchema, todoListSchema } from "../todo.schemas";
import type { TodoItem } from "../todo.types";

function makeTodo(overrides: Partial<TodoItem> & Pick<TodoItem, "id">): TodoItem {
    return {
        label: `Task ${overrides.id}`,
        isDone: false,
        createdAt: 1_700_000_000_000,
        ...overrides,
    };
}

describe("sortTodos", () => {
    it("places incomplete items before completed items regardless of createdAt", () => {
        const items: TodoItem[] = [
            makeTodo({ id: 1, isDone: true, createdAt: 3000, finishedAt: 4000 }),
            makeTodo({ id: 2, isDone: false, createdAt: 1000 }),
            makeTodo({ id: 3, isDone: true, createdAt: 5000, finishedAt: 6000 }),
            makeTodo({ id: 4, isDone: false, createdAt: 2000 }),
        ];

        const sorted = sortTodos(items);

        expect(sorted.map((item) => item.id)).toEqual([4, 2, 3, 1]);
    });

    it("sorts items with identical completion status by createdAt descending", () => {
        const items: TodoItem[] = [
            makeTodo({ id: 1, createdAt: 100 }),
            makeTodo({ id: 2, createdAt: 300 }),
            makeTodo({ id: 3, createdAt: 200 }),
        ];

        const sorted = sortTodos(items);

        expect(sorted.map((item) => item.id)).toEqual([2, 3, 1]);
    });

    it("breaks ties on identical isDone and createdAt deterministically by id descending", () => {
        const items: TodoItem[] = [
            makeTodo({ id: 2, isDone: false, createdAt: 5000 }),
            makeTodo({ id: 7, isDone: false, createdAt: 5000 }),
            makeTodo({ id: 4, isDone: false, createdAt: 5000 }),
            makeTodo({ id: 1, isDone: true, createdAt: 5000, finishedAt: 6000 }),
            makeTodo({ id: 5, isDone: true, createdAt: 5000, finishedAt: 6000 }),
        ];

        const sorted = sortTodos(items);

        expect(sorted.map((item) => item.id)).toEqual([7, 4, 2, 5, 1]);
    });

    it("does not mutate the input array", () => {
        const items: TodoItem[] = [
            makeTodo({ id: 1, isDone: true, createdAt: 2000 }),
            makeTodo({ id: 2, isDone: false, createdAt: 1000 }),
        ];
        const snapshot = items.map((item) => ({ ...item }));

        const sorted = sortTodos(items);

        expect(sorted).not.toBe(items);
        expect(items).toEqual(snapshot);
    });

    it("returns an empty array for empty input", () => {
        expect(sortTodos([])).toEqual([]);
    });
});

describe("countTodos", () => {
    it("counts incomplete and completed items accurately", () => {
        const items: TodoItem[] = [
            makeTodo({ id: 1, isDone: false }),
            makeTodo({ id: 2, isDone: true, finishedAt: 1_700_000_001_000 }),
            makeTodo({ id: 3, isDone: false }),
            makeTodo({ id: 4, isDone: false }),
            makeTodo({ id: 5, isDone: true, finishedAt: null }),
        ];

        expect(countTodos(items)).toEqual({ todoItems: 3, doneItems: 2 });
    });

    it("returns zero counts for an empty list", () => {
        expect(countTodos([])).toEqual({ todoItems: 0, doneItems: 0 });
    });

    it("handles lists with only todo or only done items", () => {
        const allTodo = [makeTodo({ id: 1, isDone: false }), makeTodo({ id: 2, isDone: false })];
        const allDone = [makeTodo({ id: 3, isDone: true })];

        expect(countTodos(allTodo)).toEqual({ todoItems: 2, doneItems: 0 });
        expect(countTodos(allDone)).toEqual({ todoItems: 0, doneItems: 1 });
    });
});

describe("todo schemas", () => {
    it("accepts valid todo items with omitted, null, or numeric finishedAt", () => {
        const items = [
            { id: 1, label: "Buy milk", isDone: false, createdAt: 1_666_874_850_936 },
            { id: 2, label: "Pay bills", isDone: false, createdAt: 1_666_874_857_611, finishedAt: null },
            { id: 3, label: "Ship release", isDone: true, createdAt: 1_666_874_866_086, finishedAt: 1_733_076_000_000 },
        ];

        expect(todoListSchema.parse(items)).toEqual(items);
    });

    it("rejects malformed todo items", () => {
        expect(todoItemSchema.safeParse({ id: 0, label: "Bad ID", isDone: false, createdAt: 100 }).success).toBe(false);
        expect(todoItemSchema.safeParse({ id: 1, label: "", isDone: false, createdAt: 100 }).success).toBe(false);
        expect(todoItemSchema.safeParse({ id: 1, label: "Missing date", isDone: false }).success).toBe(false);
    });

    it("parses structured API error responses", () => {
        const payload = {
            error: "Validation failed",
            details: [{ field: "label", message: "Label must not be empty" }],
        };

        expect(apiErrorSchema.parse(payload)).toEqual(payload);
        expect(apiErrorSchema.safeParse({}).success).toBe(false);
    });
});
