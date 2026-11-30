const fs = require(`node:fs`)
const path = require(`node:path`)
const h = JSON.parse(process.env.RECEIVING_RESULT_PLAN)
const out = process.argv[2]
fs.mkdirSync(out, { recursive: true })
if (h.log)
  fs.writeFileSync(
    path.join(out, `error.log`),
    `original worker failure\n${h.marker}\n`
  )
let packet = {
  baseline: [
    {
      file: `oracles/integration.oracle.test.ts`,
      passed: h.baseline === `empty` ? 0 : 3,
      failed: h.baseline === `failed` ? 1 : 0,
    },
  ],
  results: [
    {
      id:
        h.fault === `wrong-id`
          ? `authored:other`
          : `authored:portable-spacing-freeze`,
      source:
        h.fault === `wrong-source`
          ? `src/other.ts`
          : `src/typography/integration-spacing.ts`,
      outcome: h.fault === `survived` ? `survived` : `killed`,
    },
  ],
  nondeterministic: h.nondeterministic ? [{}] : [],
  provisional: h.provisional,
}
if (h.fault === `duplicate`) packet.results.push({ ...packet.results[0] })
if (h.fault === `missing-source`) delete packet.results[0].source
switch (h.shape) {
  case `empty-baseline`:
    packet.baseline = []
    break
  case `empty-results`:
    packet.results = []
    break
  case `null-baseline`:
    packet.baseline = null
    break
  case `missing-baseline`:
    delete packet.baseline
    break
  case `null-baseline-row`:
    packet.baseline = [null]
    break
  case `string-passed`:
    packet.baseline[0].passed = `3`
    break
  case `fractional-passed`:
    packet.baseline[0].passed = 1.5
    break
  case `negative-passed`:
    packet.baseline[0].passed = -1
    break
  case `missing-passed`:
    delete packet.baseline[0].passed
    break
  case `string-failed`:
    packet.baseline[0].failed = `0`
    break
  case `fractional-failed`:
    packet.baseline[0].failed = 0.5
    break
  case `negative-failed`:
    packet.baseline[0].failed = -1
    break
  case `missing-failed`:
    delete packet.baseline[0].failed
    break
  case `null-fault`:
    packet.results = [null]
    break
  case `missing-id`:
    delete packet.results[0].id
    break
  case `missing-outcome`:
    delete packet.results[0].outcome
    break
  case `missing-nondeterministic`:
    delete packet.nondeterministic
    break
  case `missing-provisional`:
    delete packet.provisional
    break
  case `string-provisional`:
    packet.provisional = `false`
    break
}
if (h.packet === `internal`)
  packet = { status: `internal-error`, message: `worker exited` }
if (h.packet === `null`) packet = null
if (h.packet !== `missing`)
  fs.writeFileSync(
    path.join(out, `results.json`),
    h.packet === `truncated` ? `{"baseline":` : JSON.stringify(packet)
  )
process.stdout.write(`controlled child finished\n`)
if (h.signal) process.kill(process.pid, `SIGTERM`)
else process.exitCode = h.exit
