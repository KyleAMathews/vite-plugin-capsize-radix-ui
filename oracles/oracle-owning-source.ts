import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import type { Plugin } from "vite"
import { modifySource } from "./source-controls"

export const owningRoot = fs.realpathSync(
  fileURLToPath(new URL(`../`, import.meta.url))
)
const productPath = /[/\\]src[/\\]typography(?:[/\\]|$)/

export function productSourceGuard(root = owningRoot) {
  const productRoot = fs.realpathSync(path.join(root, `src/typography`))
  const productPrefix = productRoot + path.sep
  // A symlink alias uses the same active entry, never a clean execution read.
  return (id: string): string | undefined => {
    if (id.startsWith(`\0`)) return
    let file = id.split(`?`)[0]
    if (file.startsWith(`/@fs/`)) file = file.slice(4)
    if (!path.isAbsolute(file)) return
    file = path.normalize(file)
    const real = fs.existsSync(file) ? fs.realpathSync(file) : file
    if (!productPath.test(file) && !productPath.test(real)) return
    if (real !== productRoot && !real.startsWith(productPrefix))
      throw Error(`Foreign product source outside chosen owning root: ` + id)
    return real
  }
}

export const guardOwnedProductId = productSourceGuard()

export function owningProductSource(root = owningRoot): Plugin {
  const guard = productSourceGuard(root)
  const typography = fs.realpathSync(
    path.join(root, `src/typography/typography.ts`)
  )
  return {
    name: `chosen-owning-product-source`,
    enforce: `pre`,
    load(id) {
      guard(id)
    },
    transform(source, id) {
      const file = guard(id)
      if (file !== typography) return
      const control = process.env.LIFECYCLE_CONTROL ?? `clean`
      if (control === `clean`) return
      return { code: modifySource(source, control), map: null }
    },
  }
}
