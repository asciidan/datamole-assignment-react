export interface TodoItem {
    id: number;
    label: string;
    isDone: boolean;
    createdAt: number;
    finishedAt?: number | null;
}

export interface TodoCounts {
    todoItems: number;
    doneItems: number;
}

export interface CreateTodoPayload {
    label: string;
}

export interface UpdateTodoLabelPayload {
    id: number;
    label: string;
}

export interface ToggleTodoDonePayload {
    id: number;
    isDone: boolean;
}

export interface ApiValidationDetail {
    field: string;
    message: string;
}

export interface ApiErrorPayload {
    error: string;
    details?: ApiValidationDetail[];
}
