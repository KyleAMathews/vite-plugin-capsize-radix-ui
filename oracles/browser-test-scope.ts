import { AsyncLocalStorage } from "node:async_hooks"
const signals = new AsyncLocalStorage<AbortSignal>()
export function historySignal() {
  return signals.getStore()
}
export function withHistorySignal<T>(signal: AbortSignal, run: () => T): T {
  return signals.run(signal, run)
}

/**
 * Settles with `work`, or throws a `setup:` error after `ms`, or rejects with
 * the test's abort reason when `signal` (by default the running test's) aborts.
 * Playwright's evaluate and waitFor calls have no timeout of their own, so an
 * in-page wait that never settles would otherwise hold its driver forever.
 */
export function bounded<T>(
  step: string,
  work: Promise<T>,
  ms = 60000,
  signal = historySignal()
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  let onAbort: (() => void) | undefined
  return new Promise<T>((resolve, fail) => {
    timer = setTimeout(
      () => fail(Error(`setup: ${step} did not settle in ${ms}ms`)),
      ms
    )
    if (signal) {
      onAbort = () => fail(signal.reason)
      if (signal.aborted) onAbort()
      else signal.addEventListener(`abort`, onAbort, { once: true })
    }
    work.then(resolve, fail)
  }).finally(() => {
    clearTimeout(timer)
    if (signal && onAbort) signal.removeEventListener(`abort`, onAbort)
  })
}
