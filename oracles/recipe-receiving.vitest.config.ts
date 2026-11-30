import { defineConfig } from "vitest/config"
import config from "./devtools-panel.vitest.config"
import { createRequire } from "node:module"
import path from "node:path"
const require = createRequire(
  new URL("../example/package.json", import.meta.url)
)
export default defineConfig({
  resolve: {
    alias: {
      ...config.resolve?.alias,
      "@mui/material": path.dirname(
        require.resolve("@mui/material/package.json")
      ),
      "@emotion/react": path.dirname(
        require.resolve("@emotion/react/package.json")
      ),
      "@emotion/styled": path.dirname(
        require.resolve("@emotion/styled/package.json")
      ),
    },
  },
  test: {
    server: { deps: { inline: [/react/, /radix/, /@mui/, /@emotion/] } },
    testNamePattern: process.env.ORACLE_CASE,
    include: ["oracles/recipe-receiving.oracle.test.tsx"],
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
