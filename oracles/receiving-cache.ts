/** A receiving history owns one synchronous style cache until clear. */
export function createReceivingCache<C>(
  create: () => C,
  dispose: (value: C) => void
) {
  // The slot distinguishes an acquired undefined value from no acquisition.
  let slot: { value: C } | undefined
  return {
    get() {
      slot ??= { value: create() }
      return slot.value
    },
    clear(unmount: () => void) {
      const owned = slot
      slot = undefined
      const errors: unknown[] = []
      try {
        unmount()
      } catch (error) {
        errors.push(error)
      }
      if (owned)
        try {
          dispose(owned.value)
        } catch (error) {
          errors.push(error)
        }
      if (errors.length === 0) return
      if (errors.length === 1) throw errors[0]
      throw new AggregateError(
        errors,
        `Receiving unmount and cache disposal failed`,
        { cause: errors[0] }
      )
    },
  }
}
