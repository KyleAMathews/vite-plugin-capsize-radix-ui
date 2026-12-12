// The shareable demo builds from demo/share with the main demo's package
// aliases and Tailwind preview; the main demo's build is untouched.
import { fileURLToPath } from "node:url"
import path from "node:path"
import { defineConfig, mergeConfig } from "vite"
import demo from "../vite.config"

const root = path.dirname(fileURLToPath(new URL(import.meta.url)))
export default mergeConfig(
  { ...demo, plugins: demo.plugins?.slice(0, 1), build: undefined },
  defineConfig({
    root,
    base: `./`,
    build: {
      outDir: path.join(root, `.generated/dist`),
      emptyOutDir: true,
      assetsInlineLimit: Number.MAX_SAFE_INTEGER,
      cssCodeSplit: false,
      modulePreload: false,
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
  })
)
