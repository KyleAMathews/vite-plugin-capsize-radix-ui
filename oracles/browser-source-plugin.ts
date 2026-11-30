import type { Plugin } from "vite"
export function browserSource(): Plugin {
  return {
    name: `browser-source-receiving`,
    enforce: `pre`,
    transform(source, id) {
      if (id.endsWith(`?oracle-browser-source`))
        return { code: `export default ${JSON.stringify(source)}`, map: null }
    },
  }
}
