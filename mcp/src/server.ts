import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import {
  type TypographyProject,
  inspectTypographyProject,
  previewTypographyProject,
} from "vite-plugin-capsize-radix/typography/inspection"
import { configSchema, parseTypographyProject } from "./schema.js"

/** The provider owns snapshot acquisition. No tool writes or measures fonts. */
export function createTypographyMcpServer(
  readProject: () => unknown | Promise<unknown>
) {
  const server = new McpServer({ name: `typography-next`, version: `0.0.0` })
  const annotations = {
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: false,
  }
  const result = (report: unknown) => {
    const structuredContent = JSON.parse(
      JSON.stringify({ evidenceScope: `supplied-project-snapshot`, report })
    ) as Record<string, unknown>
    return {
      content: [
        { type: `text` as const, text: JSON.stringify(structuredContent) },
      ],
      structuredContent,
    }
  }
  server.registerTool(
    `typography_inspect`,
    {
      description: `Inspect current typography options, tokens, contexts, responsive query snapshots, prepared-input binding status and distinct missing-evidence warnings. Supplied data is not live browser verification.`,
      inputSchema: z.strictObject({}),
      annotations,
    },
    async () =>
      result(
        inspectTypographyProject(parseTypographyProject(await readProject()))
      )
  )
  server.registerTool(
    `typography_preview`,
    {
      description: `Compare a complete proposed configuration against the current project using the same supplied measurements. Omitted settings use engine defaults; contexts are replaced. Does not apply changes or measure fonts.`,
      inputSchema: z.strictObject({ config: configSchema }),
      annotations,
    },
    async ({ config }) =>
      result(
        previewTypographyProject(
          parseTypographyProject(await readProject()),
          config as TypographyProject[`config`]
        )
      )
  )
  return server
}
