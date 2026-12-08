// Controlled collaborators for CLI-result receiving. No typography is simulated.
const Module = require(`node:module`)
const path = require(`node:path`)
const childProcess = require(`node:child_process`)
const originalLoad = Module._load
Module._load = function (id, ...rest) {
  if (id === `playwright`)
    return {
      chromium: {
        launch: async () => ({
          version: () => `controlled-receiving-fixture`,
          newPage: async () => ({
            // The receiving CLI loads a standards-mode document first.
            setContent: async () => {},
            evaluate: async () => ({
              capabilities: { scope: true, textBox: true },
            }),
          }),
          close: async () => {},
        }),
      },
    }
  if (id === `node:child_process`)
    return {
      ...childProcess,
      spawn: (executable, args, options) => {
        if (
          !args[0]?.includes(`/oracle-gaps/`) &&
          !args[0]?.includes(`\\oracle-gaps\\`)
        )
          throw Error(`Unexpected controlled child: ${args[0]}`)
        const out = args[args.indexOf(`--out`) + 1]
        return childProcess.spawn(
          executable,
          [path.join(__dirname, `worker.cjs`), out],
          options
        )
      },
    }
  return originalLoad.call(this, id, ...rest)
}
