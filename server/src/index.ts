import fs from "node:fs";
import path from "node:path";
import { createServer } from "./app";
import { serverEnvSchema } from "./schemas";

const DEFAULT_DB_PATH = path.resolve(__dirname, "../db.json");

function ensureSeededDb(dbPath: string, seedDbPath?: string): void {
    if (!seedDbPath || fs.existsSync(dbPath)) {
        return;
    }

    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    fs.copyFileSync(seedDbPath, dbPath);
}

function start(): void {
    const env = serverEnvSchema.parse(process.env);
    const dbPath = env.DB_PATH ? path.resolve(env.DB_PATH) : DEFAULT_DB_PATH;
    const seedDbPath = env.SEED_DB_PATH ? path.resolve(env.SEED_DB_PATH) : undefined;
    const openApiPath = env.OPENAPI_PATH ? path.resolve(env.OPENAPI_PATH) : undefined;

    ensureSeededDb(dbPath, seedDbPath);

    const app = createServer({
        dbSource: dbPath,
        openApiPath,
    });

    const httpServer = app.listen(env.PORT, env.HOST, () => {
        console.info(`Todo API server listening on http://${env.HOST}:${env.PORT}`);
    });

    const shutdown = (signal: NodeJS.Signals): void => {
        console.info(`Received ${signal}, shutting down HTTP server...`);
        httpServer.close((error) => {
            if (error) {
                console.error("Error while closing HTTP server:", error);
                process.exit(1);
            }
            process.exit(0);
        });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
}

start();
