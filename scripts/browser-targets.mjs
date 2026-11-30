import { browserSupport } from "../browser-support.mjs"

// Shared target manifest for CSS checks and browser-test provisioning.
// Listing a version here does not claim a rendering test ran on it.
console.log(JSON.stringify(browserSupport, null, 2))
