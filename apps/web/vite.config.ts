import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

const workspace = fileURLToPath(new URL("../../", import.meta.url));

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, workspace, "");
    const target = env.API_PROXY_TARGET || `http://127.0.0.1:${env.API_PORT || 3000}`;
    const proxy = { "/api": { target } };

    return {
        plugins: [react()],
        resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
        server: { proxy },
        preview: { proxy },
        build: {
            assetsInlineLimit: 0,
            rollupOptions: {
                output: {
                    manualChunks(id) {
                        if (/[/\\]node_modules[/\\](?:react|react-dom|scheduler)[/\\]/.test(id)) {
                            return "react";
                        }
                    },
                },
            },
        },
    };
});
