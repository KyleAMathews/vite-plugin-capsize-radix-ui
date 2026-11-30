import { defineConfig } from "vitest/config"
import mcp from "./mcp-server.vitest.config"
export default defineConfig({
  resolve: mcp.resolve,
  test: {
    include: [
      `oracles/project-inspection.oracle.test.ts`,
      `oracles/mcp-server.oracle.test.ts`,
      `oracles/mcp-schema.oracle.test.ts`,
      `oracles/mcp-source-schema.oracle.test.ts`,
    ],
    testTimeout: 30000,
    maxWorkers: 1,
  },
})
