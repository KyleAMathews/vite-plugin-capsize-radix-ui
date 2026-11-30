import { fileURLToPath } from "node:url"
import { protectedInputFonts } from "./protected-input-fonts"
import { defineConfig } from "vite"
import path from "node:path"
import fs from "node:fs"
import { tailwindPreview } from "./tailwind-preview"
import { createRequire } from "node:module"

const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
function packageRoot(name: string) {
  let dir = path.dirname(require.resolve(name))
  while (
    !fs.existsSync(path.join(dir, `package.json`)) ||
    JSON.parse(fs.readFileSync(path.join(dir, `package.json`), `utf8`)).name !==
      name
  ) {
    const parent = path.dirname(dir)
    if (parent === dir) throw Error(`Missing package root: ${name}`)
    dir = parent
  }
  return dir
}
export default defineConfig({
  plugins: [tailwindPreview(), protectedInputFonts()],
  root: path.dirname(fileURLToPath(new URL(import.meta.url))),
  base: `./`,
  resolve: {
    alias: {
      "radix-ui/internal": require.resolve(`radix-ui/internal`),
      ...Object.fromEntries(
        [
          `react`,
          `react-dom`,
          `@radix-ui/themes`,
          `@mui/material`,
          `@emotion/react`,
          `@emotion/styled`,
          `@base-ui/react`,
          `radix-ui`,
          `class-variance-authority`,
          `clsx`,
          `tailwind-merge`,
          `lucide-react`,
        ].map((name) => [name, packageRoot(name)])
      ),
    },
  },
  build: { outDir: `../prototype/dist/demo`, emptyOutDir: true },
})
