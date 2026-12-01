import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    ApiError,
    createTodo,
    deleteTodo,
    fetchTodos,
    markTodoDone,
    markTodoUndone,
    updateTodoLabel,
} from "../todoApi";
import type { TodoItem } from "../../domain/todo.types";

const sampleTodo: TodoItem = {
    id: 1,
    label: "Review pull request",
    isDone: false,
    createdAt: 1_700_000_000_000,
};

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
    return new Response(JSON.stringify(body), {
        status: 200,
        headers: { "Content-Type": "application/json" },
        ...init,
    });
}

describe("todoApi", () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
        vi.unstubAllEnvs();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
    });

    it("fetchTodos calls GET /items and returns Zod-parsed items", async () => {
        const controller = new AbortController();
        fetchMock.mockResolvedValueOnce(jsonResponse([sampleTodo]));

        const result = await fetchTodos(controller.signal);

        expect(result).toEqual([sampleTodo]);
        expect(fetchMock).toHaveBeenCalledWith("/items", {
            method: "GET",
            headers: { Accept: "application/json" },
            signal: controller.signal,
        });
    });

    it("createTodo sends POST /items with JSON label payload", async () => {
        const created: TodoItem = { ...sampleTodo, id: 5, label: "Write unit tests" };
        fetchMock.mockResolvedValueOnce(jsonResponse(created, { status: 201 }));

        const result = await createTodo({ label: "Write unit tests" });

        expect(result).toEqual(created);
        expect(fetchMock).toHaveBeenCalledWith("/items", {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ label: "Write unit tests" }),
        });
    });

    it("updateTodoLabel sends PATCH /items/:id with updated label", async () => {
        const updated: TodoItem = { ...sampleTodo, label: "Renamed task" };
        fetchMock.mockResolvedValueOnce(jsonResponse(updated));

        const result = await updateTodoLabel({ id: 1, label: "Renamed task" });

        expect(result).toEqual(updated);
        expect(fetchMock).toHaveBeenCalledWith("/items/1", {
            method: "PATCH",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ label: "Renamed task" }),
        });
    });

    it("markTodoDone calls the S1 POST /items/:id/done endpoint", async () => {
        const doneItem: TodoItem = {
            ...sampleTodo,
            isDone: true,
            finishedAt: 1_700_000_123_456,
        };
        fetchMock.mockResolvedValueOnce(jsonResponse(doneItem));

        const result = await markTodoDone(1);

        expect(result).toEqual(doneItem);
        expect(fetchMock).toHaveBeenCalledWith("/items/1/done", {
            method: "POST",
            headers: { Accept: "application/json" },
        });
    });

    it("markTodoUndone calls PATCH /items/:id with isDone false", async () => {
        const undoneItem: TodoItem = {
            ...sampleTodo,
            isDone: false,
            finishedAt: null,
        };
        fetchMock.mockResolvedValueOnce(jsonResponse(undoneItem));

        const result = await markTodoUndone(1);

        expect(result).toEqual(undoneItem);
        expect(fetchMock).toHaveBeenCalledWith("/items/1", {
            method: "PATCH",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ isDone: false }),
        });
    });

    it("deleteTodo calls DELETE /items/:id", async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse({}));

        await expect(deleteTodo(1)).resolves.toBeUndefined();
        expect(fetchMock).toHaveBeenCalledWith("/items/1", {
            method: "DELETE",
            headers: { Accept: "application/json" },
        });
    });

    it("prepends VITE_API_BASE_URL without duplicating slashes", async () => {
        vi.stubEnv("VITE_API_BASE_URL", "http://127.0.0.1:3000/");
        fetchMock.mockResolvedValueOnce(jsonResponse([sampleTodo]));

        await fetchTodos();

        expect(fetchMock).toHaveBeenCalledWith("http://127.0.0.1:3000/items", {
            method: "GET",
            headers: { Accept: "application/json" },
            signal: undefined,
        });
    });

    it("throws structured ApiError on non-2xx responses with error JSON", async () => {
        fetchMock.mockResolvedValueOnce(
            jsonResponse(
                {
                    error: "Validation failed",
                    details: [{ field: "label", message: "Label must not be empty" }],
                },
                { status: 400, statusText: "Bad Request" }
            )
        );

        await expect(createTodo({ label: "" })).rejects.toMatchObject({
            name: "ApiError",
            status: 400,
            message: "Validation failed",
            details: [{ field: "label", message: "Label must not be empty" }],
        });
    });

    it("throws ApiError with status code when non-2xx body is empty JSON object", async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 404, statusText: "Not Found" }));

        await expect(deleteTodo(999)).rejects.toSatisfy((error: unknown) => {
            return (
                error instanceof ApiError && error.status === 404 && error.message === "Request failed (404 Not Found)"
            );
        });
    });

    it("throws ApiError when a 2xx response fails Zod validation", async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse([{ id: "not-a-number", label: "Broken", isDone: "yes" }]));

        await expect(fetchTodos()).rejects.toSatisfy((error: unknown) => {
            return (
                error instanceof ApiError &&
                error.status === 200 &&
                error.message === "Invalid response payload from server" &&
                Array.isArray(error.details) &&
                error.details.length > 0
            );
        });
    });

    it("throws ApiError when a 2xx response is not valid JSON", async () => {
        fetchMock.mockResolvedValueOnce(
            new Response("not json", {
                status: 200,
                headers: { "Content-Type": "text/plain" },
            })
        );

        await expect(fetchTodos()).rejects.toSatisfy((error: unknown) => {
            return (
                error instanceof ApiError &&
                error.status === 200 &&
                error.message === "Invalid JSON response from server"
            );
        });
    });
});
