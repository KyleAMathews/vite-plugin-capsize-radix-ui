import { defineConfig } from "vitest/config"
import { readFileSync } from "node:fs"
import path from "node:path"
export default defineConfig({
  plugins:
    process.env.BLOCK_BINDING_RESOLVER_SOURCE ||
    process.env.BLOCK_FAMILY_SOURCE ||
    process.env.BLOCK_ASSET_SOURCE
      ? [
          {
            name: `block-source-replay`,
            enforce: `pre` as const,
            load(id: string) {
              const choices = [
                [
                  `prepared-font-family`,
                  process.env.BLOCK_BINDING_RESOLVER_SOURCE,
                ],
                [`static-font-family`, process.env.BLOCK_FAMILY_SOURCE],
                [`block-font-asset`, process.env.BLOCK_ASSET_SOURCE],
              ]
              for (const [name, file] of choices)
                if (file && id === path.resolve(`src/typography/${name}.ts`))
                  return readFileSync(file, `utf8`)
            },
          },
        ]
      : [],
  test: {
    include: [
      `oracles/block-font-family.oracle.test.ts`,
      `oracles/block-font-binding.oracle.test.ts`,
      `oracles/block-font-transport.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 30000,
  },
})
