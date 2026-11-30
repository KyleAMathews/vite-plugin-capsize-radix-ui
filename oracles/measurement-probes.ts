// Test-only sidecars. A synchronous collection reuses each connected probe so
// reads do not repeatedly invalidate the body's child list. No measurement is
// cached; every call resets the node's complete style before reading it.
let collecting: Map<string, HTMLSpanElement> | undefined

export function withMeasurementProbes<T>(read: () => T): T {
  if (collecting) return read()
  const probes = new Map<string, HTMLSpanElement>()
  collecting = probes
  try {
    return read()
  } finally {
    collecting = undefined
    for (const probe of probes.values()) probe.remove()
  }
}

export function withMeasurementProbe<T>(
  kind: string,
  read: (probe: HTMLSpanElement) => T
): T {
  if (!collecting)
    return withMeasurementProbes(() => withMeasurementProbe(kind, read))
  let probe = collecting.get(kind)
  if (!probe) {
    probe = document.createElement(`span`)
    probe.style.cssText = `position:absolute;visibility:hidden`
    document.body.append(probe)
    collecting.set(kind, probe)
  }
  return read(probe)
}
