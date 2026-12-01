import path from "node:path";
import { createServer } from "./app";
import { serverEnvSchema } from "./schemas";

const DEFAULT_DB_PATH = path.resolve(__dirname, "../db.json");

function start(): void {
    const env = serverEnvSchema.parse(process.env);
    const dbPath = env.DB_PATH ? path.resolve(env.DB_PATH) : DEFAULT_DB_PATH;
    const openApiPath = env.OPENAPI_PATH ? path.resolve(env.OPENAPI_PATH) : undefined;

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
