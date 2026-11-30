import fs from "node:fs"
import path from "node:path"
import { createHash } from "node:crypto"
import { gzipSync } from "node:zlib"
const hash = (s: string) => createHash(`sha256`).update(s).digest(`hex`)
export function writeReceipt(directory: string, name: string, value: unknown) {
  fs.mkdirSync(directory, { recursive: true })
  const serialized = JSON.stringify(value)
  const skeleton = JSON.parse(serialized, (_key, v: unknown) => {
    if (typeof v !== `string` || Buffer.byteLength(v) <= 4096) return v
    const digest = hash(v),
      blob = path.join(directory, `blobs`, digest + `.txt.gz`)
    fs.mkdirSync(path.dirname(blob), { recursive: true })
    if (!fs.existsSync(blob)) fs.writeFileSync(blob, gzipSync(v, { level: 1 }))
    return { __lifecycleTextBlob: digest, bytes: Buffer.byteLength(v) }
  })
  fs.writeFileSync(
    path.join(directory, name + `.json.gz`),
    gzipSync(
      JSON.stringify({
        format: `lifecycle-lossless-text-blobs-v1`,
        jsonSHA256: hash(serialized),
        value: skeleton,
      }),
      { level: 1 }
    )
  )
}
