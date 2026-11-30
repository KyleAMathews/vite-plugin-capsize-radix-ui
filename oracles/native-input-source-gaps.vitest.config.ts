import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/native-input-source.oracle.test.ts`],
    testNamePattern:
      /fixed seed 20261123: (?:epilogue-700-sfnt|josefin-sans-700-sfnt|source descriptors|declared italic face|source missing-bytes|compressed source|overlap .*)$/,
    maxWorkers: 1,
    testTimeout: 120000,
  },
})
