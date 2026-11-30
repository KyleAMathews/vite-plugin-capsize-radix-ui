import config from "./reference-all.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    include: [`oracles/code-rendering.oracle.test.ts`],
    testNamePattern:
      /code-lowercase fixed seed 20261121: (real italic outlines|inverse native source roles|native weight 500|reduced sub)$/,
  },
}
