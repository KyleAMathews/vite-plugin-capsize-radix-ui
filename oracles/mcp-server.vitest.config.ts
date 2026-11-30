import { defineConfig } from "vitest/config"
import path from "node:path"
export default defineConfig({
  resolve: {
    alias: {
      "vite-plugin-capsize-radix/typography/inspection": path.resolve(
        `src/typography/project-inspection.ts`
      ),
    },
  },
  test: {
    include: [
      `oracles/mcp-server.oracle.test.ts`,
      `oracles/mcp-schema.oracle.test.ts`,
      `oracles/mcp-source-schema.oracle.test.ts`,
    ],
    testTimeout: 30000,
    maxWorkers: 1,
  },
})
