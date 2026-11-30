import config from "./responsive-code.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    testNamePattern:
      /^responsive-code-(?:sizing|leading) (?:viewport|container)\/source-code-pro\/forward\/1$/,
  },
}
