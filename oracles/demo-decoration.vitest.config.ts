import { defineConfig } from "vitest/config"
import shared from "./demo-receiving.vitest.config"
export default defineConfig({
  ...shared,
  test: { ...shared.test, include: [`oracles/demo-decoration.oracle.test.ts`] },
})
