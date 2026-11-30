import config from "./recipe-receiving.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    testNamePattern:
      /^recipes-(native-responsive-relationships|paragraph-separation) \{"host":"(radix|base-ui)","container":(true|false),"indent":false,"override":"omitted","extended":false(?:,"sources":"all")?\}$/,
  },
}
