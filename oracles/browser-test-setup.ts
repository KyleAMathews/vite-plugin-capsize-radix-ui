import { aroundEach } from "vitest"
import { withHistorySignal } from "./browser-test-scope"
// AsyncLocalStorage keeps the old test's signal on its continuations even after
// Vitest starts a later test. A mutable module-global current signal would not.
aroundEach((run, { signal }) => withHistorySignal(signal, run))
