import config from "./reference-all.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    include: [`oracles/native-prefix-geometry.oracle.test.ts`],
  },
}
