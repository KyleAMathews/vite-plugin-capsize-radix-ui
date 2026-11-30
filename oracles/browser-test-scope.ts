import { AsyncLocalStorage } from "node:async_hooks"
const signals = new AsyncLocalStorage<AbortSignal>()
export function historySignal() {
  return signals.getStore()
}
export function withHistorySignal<T>(signal: AbortSignal, run: () => T): T {
  return signals.run(signal, run)
}
