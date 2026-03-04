import { defineConfig } from "vitest/config";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    environment: "jsdom",
    passWithNoTests: true,
  },
  resolve: {
    alias: {
      "@userlense/client": path.resolve(__dirname, "../userlense-client/src/index.ts"),
      "@userlense/react": path.resolve(__dirname, "../userlense-react/src/index.ts"),
    },
  },
});
