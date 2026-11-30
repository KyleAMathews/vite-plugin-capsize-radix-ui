import config from "./reference-all.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    include: [`oracles/source-token-receiver-fidelity.oracle.test.ts`],
  },
}
