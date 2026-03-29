import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function serveJsonFile(
  urlPath: string,
  fileName: string,
  fallback: unknown,
): Plugin {
  return {
    name: `serve-${fileName}`,
    configureServer(server) {
      server.middlewares.use(urlPath, (_req, res) => {
        const dataPath = resolve(__dirname, "..", "..", "data", fileName);

        if (!existsSync(dataPath)) {
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(fallback));
          return;
        }

        const data = readFileSync(dataPath, "utf-8");
        res.setHeader("Content-Type", "application/json");
        res.end(data);
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    serveJsonFile("/api/properties", "properties.json", {
      sessions: [],
      currentSessionId: null,
    }),
    serveJsonFile("/api/area-research", "area-research.json", []),
  ],
});
