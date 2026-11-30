import {defineConfig} from "vitest/config"
export default defineConfig({test:{include:[`oracles/integration-config.oracle.test.ts`],maxWorkers:1,testTimeout:120000}})
