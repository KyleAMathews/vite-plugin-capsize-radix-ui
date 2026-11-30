#!/usr/bin/env node
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { createTypographyMcpServer } from "./server.js"

const args = process.argv.slice(2)
if (args.length !== 1) {
  process.stderr.write(
    `Usage: typography-mcp /absolute/path/typography-project.json\n`
  )
  process.exitCode = 1
} else {
  const filename = resolve(args[0])
  const server = createTypographyMcpServer(async () =>
    JSON.parse(await readFile(filename, `utf8`))
  )
  try {
    await server.connect(new StdioServerTransport())
  } catch (error) {
    process.stderr.write(`${String(error)}\n`)
    process.exitCode = 1
  }
}
