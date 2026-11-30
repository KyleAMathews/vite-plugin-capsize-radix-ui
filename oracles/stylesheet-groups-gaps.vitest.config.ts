export default {
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/utility-integration.oracle.test.ts`],
    testNamePattern:
      /role-fidelity fixed seed 20261123: (native-sized emphasis|mixed fractional portal update)$/,
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
}
