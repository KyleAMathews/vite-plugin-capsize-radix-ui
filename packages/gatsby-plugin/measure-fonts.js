#!/usr/bin/env node
// Measures a site's web font files into the face measurements a theme needs
// (its fonts context): with them the theme sizes each face to the reference,
// writes local fallback faces sized like it, and emits the font-loading
// snippet. Run it once per font change and commit the JSON; the theme module
// then works the same at build time and in the browser.
//
//   typography-next-measure-fonts out.json "Cooper Hewitt" 400 normal path/to/400.woff2 ...
//
// or from Node: await measureFonts([{ family, weight, style, file }])
const fs = require(`fs`)
const crypto = require(`crypto`)

async function measureFonts(faces) {
  const { measureFontSource } = require(
    `vite-plugin-capsize-radix/typography/build`
  )
  const out = []
  for (const face of faces) {
    const bytes = fs.readFileSync(face.file)
    const result = await measureFontSource({
      family: face.family,
      weight: Number(face.weight),
      style: face.style || `normal`,
      instance: `static`,
      resource: `sha256:${crypto.createHash(`sha256`).update(bytes).digest(`hex`)}`,
      bytes,
    })
    if (result.status !== `ready`)
      throw new Error(
        `${face.family} ${face.weight} ${face.style || `normal`}: ${result.reason}`
      )
    out.push(result.measurement)
  }
  return out
}

if (require.main === module) {
  const [outFile, ...rest] = process.argv.slice(2)
  if (!outFile || rest.length === 0 || rest.length % 4 !== 0) {
    console.error(
      `usage: typography-next-measure-fonts <out.json> <family> <weight> <normal|italic> <file> [...]`
    )
    process.exit(2)
  }
  const faces = []
  for (let i = 0; i < rest.length; i += 4)
    faces.push({
      family: rest[i],
      weight: rest[i + 1],
      style: rest[i + 2],
      file: rest[i + 3],
    })
  measureFonts(faces).then(
    (measured) => {
      fs.writeFileSync(outFile, `${JSON.stringify(measured, null, 2)}\n`)
      console.log(`wrote ${measured.length} face measurements to ${outFile}`)
    },
    (error) => {
      console.error(error.message)
      process.exit(1)
    }
  )
}

module.exports = { measureFonts }
