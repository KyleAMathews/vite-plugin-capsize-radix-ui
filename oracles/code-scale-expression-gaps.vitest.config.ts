export default {
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/code-rendering.oracle.test.ts`],
    testNamePattern:
      /code-lowercase fixed seed 20261121: (real italic outlines|inverse native source roles|native weight 500|reduced sub)$/,
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
}
