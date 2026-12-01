declare module "json-server" {
    import type { Express, RequestHandler, Router } from "express";
    import type { DbSchema, LowdbDatabase } from "./types";

    export interface DefaultsOptions {
        static?: string;
        logger?: boolean;
        bodyParser?: boolean;
        noCors?: boolean;
        noGzip?: boolean;
        readOnly?: boolean;
    }

    export interface JsonServerRouter extends Router {
        db: LowdbDatabase;
    }

    export function create(): Express;
    export function defaults(options?: DefaultsOptions): RequestHandler[];
    export function router(source: string | DbSchema): JsonServerRouter;
    export const bodyParser: RequestHandler[];
}
