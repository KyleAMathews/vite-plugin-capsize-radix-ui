/* Prints only the accepted package tree's digest/count, never its source or config. */
const { packageFingerprint } = require('./windows-receive.cjs')
try {
  if (process.argv.length !== 3) throw Error('Usage: node fingerprint-package.cjs PACKAGE_DIRECTORY')
  console.log(JSON.stringify(packageFingerprint(process.argv[2]), null, 2))
} catch (e) {
  console.error(String(e))
  process.exitCode = 1
}
