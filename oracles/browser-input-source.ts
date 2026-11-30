import { createHash, randomUUID } from "node:crypto"
import { readFileSync, mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { expect, inject } from "vitest"
import type { startBridge } from "./browser-source-bridge.mjs"
import { fileURLToPath } from "node:url"
import { normalizePath, type Plugin } from "vite"

const file = fileURLToPath(
  new URL(`../src/typography/native-inputs.ts`, import.meta.url)
)
const query = `../src/typography/native-inputs.ts?oracle-browser-source`
const projected = (await import(query)).default as string
const source = process.env.NATIVE_INPUT_RECEIVING_SOURCE
  ? readFileSync(process.env.NATIVE_INPUT_RECEIVING_SOURCE, `utf8`)
  : projected
const sha = (value: string | Uint8Array) =>
  createHash(`sha256`).update(value).digest(`hex`)

// The nested browser build must receive the same source text as Vite's oracle
// projection. Loading disk source again would discard its mutation switches.
export function browserInputSource(): Plugin {
  return {
    name: `native-input-source-receiving`,
    enforce: `pre`,
    load(id) {
      if (normalizePath(id.split(`?`)[0]) === normalizePath(file)) return source
    },
  }
}

export const inputSourceReceipt = {
  sourceSHA256: sha(readFileSync(file)),
  receivingSHA256: sha(source),
  instrumented: source.includes(`globalThis.__oracleGaps`),
  route: process.env.NATIVE_INPUT_RECEIVING_SOURCE
    ? `explicit-source-copy`
    : `vite-projected-current-copy`,
}

// Optional raw evidence is separate from the oracle trace: native batching must
// not become a new equality requirement just to retain transport diagnostics.
export function writeInputEvidence(
  history: unknown,
  reading: unknown,
  bridge: Awaited<ReturnType<typeof startBridge>>
) {
  const out = process.env.INPUT_BRIDGE_EVIDENCE
  if (!out) return
  const currentFile = expect.getState().testPath
  const provided = (inject as (key: string) => unknown)(`oracleGaps`) as
    | { mutant?: number | null; units?: Record<string, unknown> }
    | undefined
  // Each Vitest context has its own provided state. Never infer the active
  // mutation from the CLI's shared diagnostic state.json file.
  const unit = currentFile ? provided?.units?.[currentFile] : undefined
  mkdirSync(out, { recursive: true })
  writeFileSync(
    path.join(out, `${randomUUID()}.json`),
    JSON.stringify(
      {
        file: currentFile && path.basename(currentFile),
        context: unit ?? provided ?? null,
        history,
        source: inputSourceReceipt,
        reading,
        transport: bridge.stats(),
      },
      null,
      2
    ) + `\n`,
    { flag: `wx` }
  )
}
