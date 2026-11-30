import { defineConfig } from "vitest/config"
import recipe from "./recipe-receiving.vitest.config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({ ...recipe, plugins: [browserSource()] })
