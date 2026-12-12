// Writes src/typography/fallback-metrics.ts: metrics of the local fonts the
// fallback stacks name, so each gets its own exact @font-face.
//
//   node scripts/fallback-metrics.mjs <Liberation directory> <downloads directory> <Segoe UI Variable directory>
//
// Measured from files: the macOS fonts in /System/Library/Fonts, the Ubuntu
// fonts-liberation TTFs (copied from /usr/share/fonts/truetype/liberation),
// and open-licensed downloads: Noto Sans, Noto Serif, Noto Sans Mono, Roboto
// Roboto Mono, Ubuntu and Cantarell (Fontsource's Latin TTFs,
// cdn.jsdelivr.net/fontsource) and
// Droid Sans Mono (AOSP frameworks/base/data/fonts). Segoe UI comes from
// Microsoft's Segoe UI Variable designer download (aka.ms/SegoeUIVariable,
// licensed to design and test programs for Microsoft platforms): its Text
// cut has classic Segoe UI's vertical metrics (x 1024, cap 1434, ascent 2210,
// descent 514 of 2048) and supplies the advances, under classic Segoe UI's
// local() names, which Windows resolves. Only metrics are written; no font
// data.
//
// `xHeight` is in the reading of the OS where the font is installed: macOS
// Chrome measures the `x` outline (Apple and Microsoft core fonts, which
// Windows shares); Linux Chrome reads OS/2 sxHeight (measured 2026-12-01/02).
// Windows and Android readings are unmeasured: OS/2 is assumed.
//
// A candidate's ex must scale with size-adjust. Linux Chrome hints DejaVu's
// x-height to whole pixels (16px DejaVu Sans: 9px from 95% to 100%, 10px from
// 105%), so it is never a candidate; Liberation scales linearly.
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL(`../`, import.meta.url))
const req = createRequire(path.join(root, `package.json`))
const fontkit = createRequire(req.resolve(`@capsizecss/unpack`))(`fontkit`)
const [linux, downloads, segoe] = process.argv.slice(2)
if (!linux || !downloads || !segoe)
  throw Error(
    `usage: node scripts/fallback-metrics.mjs <liberation directory> <downloads directory> <segoe directory>`
  )
const S = `/System/Library/Fonts/Supplemental`
const F = `/System/Library/Fonts`
const ascii = Array.from({ length: 95 }, (_, i) =>
  String.fromCharCode(32 + i)
).join(``)
// [class, weight, file, collection member, x-height reading]
const files = [
  [`sans-serif`, 400, `${S}/Arial.ttf`, null, `outline`],
  [`sans-serif`, 700, `${S}/Arial Bold.ttf`, null, `outline`],
  [`sans-serif`, 400, `${F}/HelveticaNeue.ttc`, `HelveticaNeue`, `outline`],
  [
    `sans-serif`,
    700,
    `${F}/HelveticaNeue.ttc`,
    `HelveticaNeue-Bold`,
    `outline`,
  ],
  [`serif`, 400, `${S}/Times New Roman.ttf`, null, `outline`],
  [`serif`, 700, `${S}/Times New Roman Bold.ttf`, null, `outline`],
  [`serif`, 400, `${S}/Georgia.ttf`, null, `outline`],
  [`serif`, 700, `${S}/Georgia Bold.ttf`, null, `outline`],
  [`monospace`, 400, `${S}/Courier New.ttf`, null, `outline`],
  [`monospace`, 700, `${S}/Courier New Bold.ttf`, null, `outline`],
  [`sans-serif`, 400, `${linux}/LiberationSans-Regular.ttf`, null, `os2`],
  [`sans-serif`, 700, `${linux}/LiberationSans-Bold.ttf`, null, `os2`],
  [`serif`, 400, `${linux}/LiberationSerif-Regular.ttf`, null, `os2`],
  [`serif`, 700, `${linux}/LiberationSerif-Bold.ttf`, null, `os2`],
  [`monospace`, 400, `${linux}/LiberationMono-Regular.ttf`, null, `os2`],
  [`monospace`, 700, `${linux}/LiberationMono-Bold.ttf`, null, `os2`],
  [`sans-serif`, 400, `${downloads}/noto-sans-400.ttf`, null, `os2`],
  [`sans-serif`, 700, `${downloads}/noto-sans-700.ttf`, null, `os2`],
  [`sans-serif`, 400, `${downloads}/roboto-400.ttf`, null, `os2`],
  [`sans-serif`, 700, `${downloads}/roboto-700.ttf`, null, `os2`],
  [`serif`, 400, `${downloads}/noto-serif-400.ttf`, null, `os2`],
  [`serif`, 700, `${downloads}/noto-serif-700.ttf`, null, `os2`],
  [`monospace`, 400, `${downloads}/roboto-mono-400.ttf`, null, `os2`],
  [`monospace`, 700, `${downloads}/roboto-mono-700.ttf`, null, `os2`],
  [`monospace`, 400, `${downloads}/noto-sans-mono-400.ttf`, null, `os2`],
  [`monospace`, 700, `${downloads}/noto-sans-mono-700.ttf`, null, `os2`],
  [`monospace`, 400, `${downloads}/droid-sans-mono-400.ttf`, null, `os2`],
  [`sans-serif`, 400, `${downloads}/ubuntu-400.ttf`, null, `os2`],
  [`sans-serif`, 700, `${downloads}/ubuntu-700.ttf`, null, `os2`],
  [`sans-serif`, 400, `${downloads}/cantarell-400.ttf`, null, `os2`],
  [`sans-serif`, 700, `${downloads}/cantarell-700.ttf`, null, `os2`],
  [
    `sans-serif`,
    400,
    `${segoe}/Segoe-UI-Variable-Static-Text.ttf`,
    null,
    `os2`,
    `Segoe UI`,
    [`Segoe UI`, `SegoeUI`],
  ],
  [
    `sans-serif`,
    700,
    `${segoe}/Segoe-UI-Variable-Static-Text-Bold.ttf`,
    null,
    `os2`,
    `Segoe UI`,
    [`Segoe UI Bold`, `SegoeUI-Bold`],
  ],
]
const rows = files.map(
  ([generic, weight, file, member, reading, family, local]) => {
    let font = fontkit.openSync(file)
    if (member) font = font.getFont(member)
    const outline = font.glyphForCodePoint(120).bbox.maxY
    return {
      family: family ?? font.familyName,
      generic,
      weight,
      local: local ?? [...new Set([font.fullName, font.postscriptName])],
      unitsPerEm: font.unitsPerEm,
      reading,
      xHeight: reading === `outline` ? outline : (font.xHeight ?? outline),
      ascent: font.ascent,
      descent: -font.descent,
      lineGap: font.lineGap,
      advances: [...ascii].map(
        (c) => font.glyphForCodePoint(c.charCodeAt(0)).advanceWidth
      ),
    }
  }
)
const out = `// Generated by scripts/fallback-metrics.mjs; do not edit. Metrics only, measured
// from the local font files each fallback face names.
import type { FallbackCandidate } from "./fallback-faces"

/** Printable ASCII, the order of every \`advances\` array. */
export const fallbackCharacters = ${JSON.stringify(ascii)}

export const fallbackCandidates: readonly FallbackCandidate[] = ${JSON.stringify(rows, null, 1)}
`
const target = path.join(root, `src/typography/fallback-metrics.ts`)
fs.writeFileSync(target, out)
// The repo's ESLint (Prettier, backtick quotes) formats the written file, as
// the committed copy is, so a regeneration leaves `pnpm lint` clean.
const lint = spawnSync(
  path.join(root, `node_modules/.bin/eslint`),
  [`--fix`, target],
  { stdio: `inherit` }
)
if (lint.status !== 0) throw Error(`eslint --fix failed on ${target}`)
console.log(`${rows.length} faces`)
