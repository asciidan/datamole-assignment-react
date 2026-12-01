export interface TodoItem {
    id: number;
    label: string;
    isDone: boolean;
    createdAt: number;
    finishedAt?: number | null;
}

export interface DbSchema {
    items: TodoItem[];
}

export interface LowdbItemChain<T> {
    value(): T | undefined;
    assign(patch: Partial<T>): { write(): T };
}

export interface LowdbCollection<T> {
    value(): T[];
    find(predicate: Partial<T>): LowdbItemChain<T>;
}

export interface LowdbDatabase {
    get(key: "items"): LowdbCollection<TodoItem>;
}

export interface ServerOptions {
    dbSource: string | DbSchema;
    openApiPath?: string;
    logger?: boolean;
}

export interface ValidationErrorDetail {
    field: string;
    message: string;
}

export interface ErrorResponse {
    error: string;
    details?: ValidationErrorDetail[];
}

export interface HealthResponse {
    status: "ok";
}
