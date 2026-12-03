import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, transformWithEsbuild } from "vite";

const localPath = (relative) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "REACT_APP_");

  return {
    define: {
      "process.env.REACT_APP_BACKEND_URL": JSON.stringify(
        (env.REACT_APP_BACKEND_URL || "").replace(/\/+$/, ""),
      ),
    },
    resolve: {
      alias: [
        { find: "@/App.css", replacement: localPath("./estilos-compilados/App.css") },
        { find: "@/index.css", replacement: localPath("./estilos-compilados/index.css") },
        { find: "@", replacement: localPath("./src") },
      ],
    },
    esbuild: { jsx: "automatic" },
    plugins: [
      {
        name: "aethelyn-recovered-source",
        enforce: "pre",
        async transform(code, id) {
          if (!id.startsWith(localPath("./src/")) || !/\.jsx?$/.test(id)) return;
          const localized = code.replace(
            /https:\/\/images\.unsplash\.com\/(photo-[\w-]+)\?[^"\s]+/g,
            (url, name) => {
              const image = `recursos/imagenes/${name}.jpg`;
              return existsSync(localPath(`./public/${image}`)) ? `/${image}` : url;
            },
          );
          return transformWithEsbuild(localized, id, { loader: "jsx", jsx: "automatic" });
        },
      },
    ],
    optimizeDeps: {
      esbuildOptions: { loader: { ".js": "jsx" } },
    },
  };
});
