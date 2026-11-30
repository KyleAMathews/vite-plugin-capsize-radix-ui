import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/protected-input-receiving.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
    env: { ORACLE_INPUT_BINDING: `automatic` },
    testNamePattern:
      /fixed seed 20261123: (?:prepared (?:inter|josefin-sans|epilogue|source-serif-4)\|(?:400|700)|loaded source roundtrip|profile .*|leading .*|fractional native floor)$|calibration:|fixed history:.*antialias phase/,
  },
})
