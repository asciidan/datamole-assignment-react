import { z } from "zod";
import type { ErrorResponse } from "./types";

export const itemIdSchema = z
    .string({ error: "Item ID must be a positive integer" })
    .regex(/^[1-9]\d*$/, "Item ID must be a positive integer")
    .transform((value) => Number.parseInt(value, 10))
    .refine(Number.isSafeInteger, "Item ID is out of range");

export const createTodoSchema = z.object({
    label: z.string({ error: "Label must be a string" }).trim().min(1, "Label must not be empty"),
    isDone: z.boolean({ error: "isDone must be a boolean" }).optional().default(false),
});

export const patchTodoSchema = z
    .object({
        label: z.string({ error: "Label must be a string" }).trim().min(1, "Label must not be empty").optional(),
        isDone: z.boolean({ error: "isDone must be a boolean" }).optional(),
        finishedAt: z
            .number({ error: "finishedAt must be a non-negative integer or null" })
            .int("finishedAt must be an integer")
            .nonnegative("finishedAt must be non-negative")
            .nullable()
            .optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one updatable field must be provided",
    });

export const serverEnvSchema = z.object({
    HOST: z.string().trim().min(1).default("0.0.0.0"),
    PORT: z
        .string()
        .regex(/^\d+$/, "PORT must be an integer between 1 and 65535")
        .transform((value) => Number.parseInt(value, 10))
        .refine((port) => port >= 1 && port <= 65535, "PORT must be between 1 and 65535")
        .optional()
        .default(3000),
    DB_PATH: z.string().trim().min(1).optional(),
    SEED_DB_PATH: z.string().trim().min(1).optional(),
    OPENAPI_PATH: z.string().trim().min(1).optional(),
});

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type PatchTodoInput = z.infer<typeof patchTodoSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function formatZodError(error: z.ZodError, fieldFallback = "body"): ErrorResponse {
    return {
        error: "Validation failed",
        details: error.issues.map((issue) => ({
            field: issue.path.length > 0 ? issue.path.join(".") : fieldFallback,
            message: issue.message,
        })),
    };
}
