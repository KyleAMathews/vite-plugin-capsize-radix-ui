// Build-time font measurement for the shareable demo (Node only). Each face
// is the installed Fontsource latin file; its CDN URL names the same package
// version, so the browser downloads exactly the bytes measured here.
import { createHash } from "node:crypto"
import { readFile, readdir } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import { measureFontSource } from "../../src/typography/font-source-build"
import { families, type ShareFonts, type ShareFace } from "./fonts"

/** `repo`: the repository root, where the example app installs Fontsource. */
export async function measureShareFonts(
  repo = process.cwd()
): Promise<ShareFonts> {
  const require = createRequire(path.join(repo, `example/package.json`))
  const faces: ShareFace[] = []
  for (const { id, family } of families) {
    const pkg = `@fontsource/${id}`
    const root = path.dirname(require.resolve(`${pkg}/package.json`))
    const { version } = JSON.parse(
      await readFile(path.join(root, `package.json`), `utf8`)
    )
    const files = await readdir(path.join(root, `files`))
    for (const weight of [400, 700])
      for (const style of [`normal`, `italic`] as const) {
        const name = `${id}-latin-${weight}-${style}.woff2`
        if (!files.includes(name)) continue
        const bytes = await readFile(path.join(root, `files`, name))
        const measured = await measureFontSource({
          family,
          weight,
          style,
          instance: `static`,
          bytes,
          resource: `sha256:${createHash(`sha256`).update(bytes).digest(`hex`)}`,
        })
        if (measured.status !== `ready`)
          throw Error(`${name}: ${measured.reason}`)
        faces.push({
          family,
          weight,
          style,
          url: `https://cdn.jsdelivr.net/npm/${pkg}@${version}/files/${name}`,
          measurement: measured.measurement,
        })
      }
  }
  return { faces }
}
