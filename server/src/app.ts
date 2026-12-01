import fs from "node:fs";
import path from "node:path";
import type { ErrorRequestHandler, Express, NextFunction, Request, Response } from "express";
import jsonServer from "json-server";
import swaggerUi, { type JsonObject } from "swagger-ui-express";
import { parse as parseYaml } from "yaml";
import { createTodoSchema, formatZodError, itemIdSchema, patchTodoSchema } from "./schemas";
import type { DbSchema, HealthResponse, LowdbDatabase, ServerOptions, TodoItem } from "./types";

const DEFAULT_OPENAPI_PATH = path.resolve(__dirname, "../../api/openapi.yaml");

function resolveDbSource(dbSource: string | DbSchema): string | DbSchema {
    if (typeof dbSource === "string") {
        return dbSource;
    }
    return structuredClone(dbSource);
}

function loadOpenApiDocument(openApiPath = DEFAULT_OPENAPI_PATH): JsonObject {
    const rawSpec = fs.readFileSync(openApiPath, "utf8");
    const parsed: unknown = parseYaml(rawSpec);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new Error(`Invalid OpenAPI document at ${openApiPath}`);
    }
    return parsed as JsonObject;
}

const handleJsonSyntaxError: ErrorRequestHandler = (err, _req, res, next) => {
    if (err instanceof SyntaxError && "status" in err && err.status === 400) {
        res.status(400).json({ error: "Invalid JSON payload" });
        return;
    }
    next(err);
};

function handleHealth(_req: Request, res: Response): void {
    const payload: HealthResponse = { status: "ok" };
    res.status(200).json(payload);
}

function createMarkDoneHandler(db: LowdbDatabase) {
    return (req: Request, res: Response): void => {
        const idResult = itemIdSchema.safeParse(req.params.id);
        if (!idResult.success) {
            res.status(400).json(formatZodError(idResult.error, "id"));
            return;
        }

        const itemChain = db.get("items").find({ id: idResult.data });
        if (!itemChain.value()) {
            res.status(404).json({ error: "Todo item not found" });
            return;
        }

        const updated = itemChain.assign({ isDone: true, finishedAt: Date.now() }).write();
        res.status(200).json(updated);
    };
}

function validateCreateTodo(req: Request, res: Response, next: NextFunction): void {
    const parsed = createTodoSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json(formatZodError(parsed.error));
        return;
    }

    const now = Date.now();
    const nextItem: Omit<TodoItem, "id"> = {
        label: parsed.data.label,
        isDone: parsed.data.isDone,
        createdAt: now,
    };
    if (parsed.data.isDone) {
        nextItem.finishedAt = now;
    }

    req.body = nextItem;
    next();
}

function validatePatchTodo(req: Request, res: Response, next: NextFunction): void {
    const idResult = itemIdSchema.safeParse(req.params.id);
    if (!idResult.success) {
        res.status(400).json(formatZodError(idResult.error, "id"));
        return;
    }

    const parsed = patchTodoSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json(formatZodError(parsed.error));
        return;
    }

    const patch: Partial<Omit<TodoItem, "id" | "createdAt">> = { ...parsed.data };
    if (patch.isDone === false) {
        patch.finishedAt = null;
    }

    req.body = patch;
    next();
}

export function createServer(options: ServerOptions): Express {
    const server = jsonServer.create();
    const router = jsonServer.router(resolveDbSource(options.dbSource));
    const openApiDocument = loadOpenApiDocument(options.openApiPath);
    const enableLogger = options.logger ?? process.env.NODE_ENV !== "test";

    server.use(jsonServer.defaults({ logger: enableLogger }));
    server.use(jsonServer.bodyParser);
    server.use(handleJsonSyntaxError);

    server.get("/health", handleHealth);
    server.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

    server.post("/items/:id/done", createMarkDoneHandler(router.db));
    server.post("/items", validateCreateTodo);
    server.patch("/items/:id", validatePatchTodo);

    server.use(router);
    return server;
}
