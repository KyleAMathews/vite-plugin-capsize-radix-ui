const fs = module.require(`node:fs`)
const path = module.require(`node:path`)
const crypto = module.require(`node:crypto`)
const { createRequire } = module.require(`node:module`)
const ts = module.require(`typescript`)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(`fontkit`)

// The browser and build-time adapter both call the actual engine boundary.
function loadEnvelopeEngine() {
  const filename = path.join(__dirname, `../src/typography/font-envelope.ts`)
  const js = ts.transpileModule(fs.readFileSync(filename, `utf8`), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText
  const module = { exports: {} }
  new Function(`exports`, `module`, js)(module.exports, module)
  return module.exports.measureFontEnvelope
}

module.exports = function measureFonts(fonts, output) {
  const measureFontEnvelope = loadEnvelopeEngine()
  const sequences = [
    `Agypqj`,
    `ÁÉÍÓÚ ÅÄÖ Çgjpqy`,
    `office affine ffi fl`,
    `Typography brings ideas together.`,
  ]
  const stress = [
    `A\u0301`,
    `A\u030A\u0301`,
    `a\u0323\u0302`,
    `g\u0327`,
    `a\u0301\u0301\u0301`,
  ]
  const latin = [
    ...Array.from({ length: 95 }, (_, i) => i + 32),
    ...Array.from({ length: 96 }, (_, i) => i + 160),
  ].filter((cp) => cp !== 173)
  const commonPoints = latin.filter((cp) =>
    fonts.every((f) => f.faces.every((face) => face.points.includes(cp)))
  )
  const repertoires = {
    common: {
      label: `Demo common Latin`,
      samples: [
        ...commonPoints.map((cp) => String.fromCodePoint(cp)),
        ...sequences,
      ],
      description: `The ${commonPoints.length} printable Latin scalars shared by every demo file, plus ${sequences.length} shaped specimens. This tests individual scalars and listed sequences; it does not certify all combinations.`,
    },
    latin: {
      label: `Printable Latin-1`,
      samples: [...latin.map((cp) => String.fromCodePoint(cp)), ...sequences],
      description: `ASCII and Latin-1 printable scalars (soft hyphen excluded), plus the listed specimens. Missing glyphs remain unverified.`,
    },
    stress: {
      label: `Combining stress`,
      samples: [
        ...commonPoints.map((cp) => String.fromCodePoint(cp)),
        ...sequences,
        ...stress,
      ],
      description: `Common Latin plus selected decomposed and stacked marks. Missing marks are reported; unbounded mark stacking has no finite universal envelope.`,
    },
  }
  const rows = []
  for (const font of fonts)
    for (const face of font.faces) {
      const bytes = fs.readFileSync(path.join(output, face.file))
      const source = fontkit.create(bytes)
      face.resource = `sha256:${crypto.createHash(`sha256`).update(bytes).digest(`hex`)}`
      face.capHeight = source.capHeight
      face.unitsPerEm = source.unitsPerEm
      const x = source.layout(`x`).glyphs[0].bbox
      face.xHeight = x.maxY - x.minY
      const corpus = `A desk by the window. A notebook with a few good questions. The conditions for good work are often simpler than we expect. We spend a lot of time thinking about what to make. Consistency gives us something to work with. Save changes. New project. Search all documents. Last updated November 22, 2026.`
      const chars = [...corpus].filter(c=>/[A-Za-z0-9]/.test(c))
      face.appearance = {metric: `latin-prose-ui-v1`, meanGlyphWidth: chars.reduce((sum,c)=>{const run=source.layout(c);if(run.glyphs.length!==1||run.glyphs[0].id===0)throw Error(`Incomplete appearance corpus`);const b=run.glyphs[0].bbox;return sum+b.maxX-b.minX},0)/chars.length}
      const identity = `${face.resource}/face=0/instance=static/weight=${face.weight}/style=${face.style}/synthesis=none/fontkit=2.0.4/outline-units`
      const failures = []
      const witnesses = []
      const read = (text) => {
        if (
          ![...text].every((c) => source.hasGlyphForCodePoint(c.codePointAt(0)))
        )
          return null
        try {
          const run = source.layout(text)
          if (run.glyphs.some((g) => g.id === 0)) return null
          let y = 0,
            above = 0,
            below = 0
          run.glyphs.forEach((glyph, i) => {
            const p = run.positions[i]
            if (glyph.path.commands.length) {
              above = Math.max(above, glyph.bbox.maxY + y + p.yOffset)
              below = Math.max(below, -glyph.bbox.minY - y - p.yOffset)
            }
            y += p.yAdvance
          })
          witnesses.push({
            text,
            above: above / source.capHeight,
            below: below / source.capHeight,
          })
          return { above, below }
        } catch (error) {
          failures.push({ text, error: String(error) })
          return null
        }
      }
      const scopes = {
        ...repertoires,
        mapped: { samples: face.points.map((cp) => String.fromCodePoint(cp)) },
      }
      const envelopes = Object.fromEntries(
        Object.entries(scopes).map(([key, scope]) => [
          key,
          measureFontEnvelope(
            { identity, capHeight: source.capHeight, samples: scope.samples },
            read
          ),
        ])
      )
      rows.push({
        fontId: font.id,
        family: font.family,
        weight: face.weight,
        style: face.style,
        resource: face.resource,
        envelopes,
        failures,
        top: witnesses.reduce((a, b) => (b.above > a.above ? b : a)),
        bottom: witnesses.reduce((a, b) => (b.below > a.below ? b : a)),
      })
    }
  const result = {
    version: 1,
    repertoires,
    faces: rows,
    limits: [
      `Native source outlines do not describe browser-synthesized bold or italic.`,
      `Coverage is finite samples, not every sequence in a script.`,
      `Fontkit is a trusted parser/shaper; browser audit supplies independent receiving evidence.`,
    ],
  }
  fs.writeFileSync(path.join(output, `envelopes.json`), JSON.stringify(result))
  return result
}
