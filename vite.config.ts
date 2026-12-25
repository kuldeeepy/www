import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { staticPages } from "./build/static-pages";
import { writings } from "./build/writings";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [writings(), react(), staticPages()],
});
