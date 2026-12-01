import { z } from "zod";
import type { ApiErrorPayload, TodoItem } from "./todo.types";

export const todoItemSchema: z.ZodType<TodoItem> = z.object({
    id: z.number().int().positive(),
    label: z.string().min(1),
    isDone: z.boolean(),
    createdAt: z.number().int().nonnegative(),
    finishedAt: z.number().int().nonnegative().nullable().optional(),
});

export const todoListSchema: z.ZodType<TodoItem[]> = z.array(todoItemSchema);

export const apiErrorSchema: z.ZodType<ApiErrorPayload> = z.object({
    error: z.string().min(1),
    details: z
        .array(
            z.object({
                field: z.string(),
                message: z.string(),
            })
        )
        .optional(),
});
