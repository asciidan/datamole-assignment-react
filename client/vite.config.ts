import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

const apiProxyTarget = process.env.API_PROXY_TARGET ?? "http://127.0.0.1:3000";

export default defineConfig({
    plugins: [react(), tsconfigPaths()],
    server: {
        proxy: {
            "/items": {
                target: apiProxyTarget,
                changeOrigin: true,
            },
            "/health": {
                target: apiProxyTarget,
                changeOrigin: true,
            },
            "/docs": {
                target: apiProxyTarget,
                changeOrigin: true,
            },
        },
    },
});
