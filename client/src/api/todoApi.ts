import type { z } from "zod";
import { apiErrorSchema, todoItemSchema, todoListSchema } from "../domain/todo.schemas";
import type { ApiValidationDetail, CreateTodoPayload, TodoItem, UpdateTodoLabelPayload } from "../domain/todo.types";

const JSON_HEADERS: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
};

export class ApiError extends Error {
    readonly status: number;
    readonly details?: ApiValidationDetail[];

    constructor(message: string, status: number, details?: ApiValidationDetail[]) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.details = details;
    }
}

function resolveApiBaseUrl(): string {
    const raw = import.meta.env.VITE_API_BASE_URL;
    if (typeof raw !== "string") {
        return "";
    }
    return raw.trim().replace(/\/+$/, "");
}

function buildUrl(path: string): string {
    return `${resolveApiBaseUrl()}${path}`;
}

async function readJsonSafely(response: Response): Promise<unknown> {
    const text = await response.text();
    if (text.trim().length === 0) {
        return null;
    }
    try {
        return JSON.parse(text) as unknown;
    } catch {
        return null;
    }
}

async function createHttpError(response: Response): Promise<ApiError> {
    const body = await readJsonSafely(response);
    const parsed = apiErrorSchema.safeParse(body);
    if (parsed.success) {
        return new ApiError(parsed.data.error, response.status, parsed.data.details);
    }

    const statusText = response.statusText.trim();
    const message =
        statusText.length > 0
            ? `Request failed (${response.status} ${statusText})`
            : `Request failed with status ${response.status}`;

    return new ApiError(message, response.status);
}

async function parseJsonResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
    if (!response.ok) {
        throw await createHttpError(response);
    }

    let payload: unknown;
    try {
        payload = await response.json();
    } catch {
        throw new ApiError("Invalid JSON response from server", response.status);
    }

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
        const details = parsed.error.issues.map((issue) => ({
            field: issue.path.length > 0 ? issue.path.join(".") : "response",
            message: issue.message,
        }));
        throw new ApiError("Invalid response payload from server", response.status, details);
    }

    return parsed.data;
}

export async function fetchTodos(signal?: AbortSignal): Promise<TodoItem[]> {
    const response = await fetch(buildUrl("/items"), {
        method: "GET",
        headers: { Accept: "application/json" },
        signal,
    });
    return parseJsonResponse(response, todoListSchema);
}

export async function createTodo(payload: CreateTodoPayload): Promise<TodoItem> {
    const response = await fetch(buildUrl("/items"), {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({ label: payload.label }),
    });
    return parseJsonResponse(response, todoItemSchema);
}

export async function updateTodoLabel(payload: UpdateTodoLabelPayload): Promise<TodoItem> {
    const response = await fetch(buildUrl(`/items/${payload.id}`), {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ label: payload.label }),
    });
    return parseJsonResponse(response, todoItemSchema);
}

export async function markTodoDone(id: number): Promise<TodoItem> {
    const response = await fetch(buildUrl(`/items/${id}/done`), {
        method: "POST",
        headers: { Accept: "application/json" },
    });
    return parseJsonResponse(response, todoItemSchema);
}

export async function markTodoUndone(id: number): Promise<TodoItem> {
    const response = await fetch(buildUrl(`/items/${id}`), {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ isDone: false }),
    });
    return parseJsonResponse(response, todoItemSchema);
}

export async function deleteTodo(id: number): Promise<void> {
    const response = await fetch(buildUrl(`/items/${id}`), {
        method: "DELETE",
        headers: { Accept: "application/json" },
    });
    if (!response.ok) {
        throw await createHttpError(response);
    }
}
