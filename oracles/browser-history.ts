/** Browser resources belong to one active history. Only completed sessions
 * return to the idle slot; cancelled setup can still register and close late
 * resources, but can never become the next history's session. */
export interface Closable {
  close(): Promise<unknown>
  /** True once the resource is gone, such as a page its test's timeout closed. */
  isClosed?(): boolean
}
export interface HistoryOwner {
  own<T extends Closable>(resource: T): Promise<T>
  check(): void
}
export function combinedFailure(primary: unknown, cleanup: unknown) {
  return new AggregateError(
    [primary, cleanup],
    `Browser history and cleanup failed`,
    { cause: primary }
  )
}
export function createBrowserHistory<T>(
  initialize: (owner: HistoryOwner) => Promise<T>,
  options: { reuse?: boolean } = {}
) {
  interface Session {
    resources: Set<Closable>
    closing: Map<Closable, Promise<void>>
    errors: unknown[]
    reported: number
    stopped: boolean
    reason?: unknown
    ready?: Promise<T>
    readySettled: boolean
    pendingClose: number
  }
  let idle: Session | undefined
  const sessions = new Set<Session>()
  function forget(session: Session) {
    if (
      session.stopped &&
      session.readySettled &&
      session.pendingClose === 0 &&
      session.reported === session.errors.length
    ) {
      sessions.delete(session)
      session.resources.clear()
      session.closing.clear()
      session.ready = undefined
    }
  }
  function closeResource(session: Session, resource: Closable) {
    let pending = session.closing.get(resource)
    if (!pending) {
      session.pendingClose++
      pending = Promise.resolve()
        .then(() => resource.close())
        .then(
          () => undefined,
          (error) => {
            session.errors.push(error)
          }
        )
        .then(() => {
          session.pendingClose--
          forget(session)
        })
      session.closing.set(resource, pending)
    }
    return pending
  }
  async function stop(session: Session, reason?: unknown) {
    session.stopped = true
    session.reason ??= reason ?? new Error(`Browser history closed`)
    if (idle === session) idle = undefined
    await Promise.all(
      [...session.resources].map((resource) => closeResource(session, resource))
    )
  }
  function cleanupFailures(session: Session) {
    const errors = session.errors.slice(session.reported)
    session.reported = session.errors.length
    forget(session)
    return errors
  }

  async function run<R>(
    signal: AbortSignal | undefined,
    use: (value: T, check: () => void) => Promise<R>
  ): Promise<R> {
    signal?.throwIfAborted()
    // A page its earlier test's timeout closed is not handed to this history.
    if (idle && [...idle.resources].some((resource) => resource.isClosed?.())) {
      const stale = idle
      idle = undefined
      void stop(stale)
    }
    const session: Session = idle ?? {
      resources: new Set(),
      closing: new Map(),
      errors: [],
      reported: 0,
      stopped: false,
      readySettled: false,
      pendingClose: 0,
    }
    idle = undefined
    sessions.add(session)
    let rejectAbort!: (reason: unknown) => void
    const aborted = new Promise<never>((_, reject) => {
      rejectAbort = reject
    })
    const check = () => {
      signal?.throwIfAborted()
      if (session.stopped) throw session.reason
    }
    const abort = () => {
      void stop(session, signal!.reason)
      rejectAbort(signal!.reason)
    }
    signal?.addEventListener(`abort`, abort, { once: true })
    const owner: HistoryOwner = {
      check,
      async own(resource) {
        session.resources.add(resource)
        if (session.stopped) {
          await closeResource(session, resource)
          throw session.reason
        }
        return resource
      },
    }
    let outcome: { value: R } | { error: unknown }
    try {
      check()
      session.ready ??= Promise.resolve()
        .then(() => {
          check()
          return initialize(owner)
        })
        .then(
          (value) => {
            session.readySettled = true
            forget(session)
            return value
          },
          (error) => {
            session.readySettled = true
            forget(session)
            throw error
          }
        )
      const value = await Promise.race([
        session.ready.then((value) => {
          check()
          return use(value, check)
        }),
        aborted,
      ])
      check()
      outcome = { value }
    } catch (error) {
      outcome = { error }
    }
    signal?.removeEventListener(`abort`, abort)
    if (
      `error` in outcome ||
      session.stopped ||
      idle ||
      options.reuse === false
    ) {
      await stop(session)
    } else {
      idle = session
    }
    const failures = cleanupFailures(session)
    if (failures.length) {
      const cleanup =
        failures.length === 1
          ? failures[0]
          : new AggregateError(failures, `Browser cleanup failed`)
      if (`error` in outcome) throw combinedFailure(outcome.error, cleanup)
      throw cleanup
    }
    if (`error` in outcome) throw outcome.error
    return outcome.value
  }
  async function close() {
    const captured = [...sessions]
    idle = undefined
    await Promise.all(captured.map((session) => stop(session)))
    // run() cancellation settles promptly; final teardown drains finite pending
    // initialization so late registrations and their cleanup cannot outlive it.
    await Promise.allSettled(captured.map((session) => session.ready))
    await Promise.all(captured.map((session) => stop(session)))
    const errors = captured.flatMap(cleanupFailures)
    if (errors.length)
      throw new AggregateError(errors, `Browser history cleanup failed`)
  }
  return {
    run,
    close,
    get retainedSessions() {
      return sessions.size
    },
  }
}

/** Browser processes and immutable bundles can be shared; pages cannot be
 * shared while active. A rejected launch is retryable, including after close.
 * A browser that disconnected (a crash, or the engine closed it) is replaced by
 * the next get(), never handed out again. */
export function createBrowserHost<T extends Closable>(
  launch: () => Promise<T>
) {
  let pending: Promise<T> | undefined
  let launched: T | undefined
  const forget = (attempt: Promise<T>) => {
    if (pending === attempt) {
      pending = undefined
      launched = undefined
    }
  }
  return {
    get() {
      const connected = (value: T) =>
        (value as { isConnected?: () => boolean }).isConnected?.() ?? true
      if (launched && !connected(launched)) {
        const dead = launched
        launched = undefined
        void dead.close().catch(() => undefined)
        pending = undefined
      }
      if (!pending) {
        const attempt = Promise.resolve().then(launch)
        pending = attempt
        void attempt.then(
          (value) => {
            if (pending === attempt) launched = value
          },
          () => forget(attempt)
        )
      }
      return pending
    },
    async close() {
      const captured = pending
      pending = undefined
      launched = undefined
      if (captured) await (await captured).close()
    },
  }
}

export async function withHistoryCleanup<T>(
  run: () => Promise<T>,
  cleanup: () => Promise<unknown>
): Promise<T> {
  let outcome: { value: T } | { error: unknown }
  try {
    outcome = { value: await run() }
  } catch (error) {
    outcome = { error }
  }
  try {
    await cleanup()
  } catch (error) {
    if (`error` in outcome) throw combinedFailure(outcome.error, error)
    throw error
  }
  if (`error` in outcome) throw outcome.error
  return outcome.value
}

export function describeHistoryFailure(error: unknown): string {
  return error instanceof AggregateError
    ? `${String(error)} [${error.errors.map(describeHistoryFailure).join(`; `)}]`
    : String(error)
}
