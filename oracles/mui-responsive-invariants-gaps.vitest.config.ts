import config from "./recipe-receiving.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    testNamePattern:
      /recipes-native-responsive-relationships.*"container":false.*"sources":"(?:all|heading)"/,
  },
}
