// The production callback currently reads only gutterBottom and native sx
// resolution. Keep this descriptor in step if that collaborator boundary grows.
export type MuiCallbackInput = {
  ownerState: { gutterBottom?: boolean; sx?: unknown }
  theme: { unstable_sx: (sx: unknown) => unknown }
}
export type MuiPacket = { input: unknown; output: unknown }
export function describeMuiInput({ ownerState, theme }: MuiCallbackInput) {
  return {
    gutterBottom: !!ownerState.gutterBottom,
    resolvedSx: theme.unstable_sx(ownerState.sx || {}),
  }
}
export function restoreMuiCallback<T extends Record<string, unknown>>(
  options: T
): T {
  const data = options as Record<string, unknown> & {
    __oracleMuiPackets?: MuiPacket[]
    components?: {
      MuiTypography?: { styleOverrides?: Record<string, unknown> }
    }
  }
  if (!data.__oracleMuiPackets) return options
  const table = new Map(
    data.__oracleMuiPackets.map((p) => [JSON.stringify(p.input), p.output])
  )
  const rest = { ...data }
  delete rest.__oracleMuiPackets
  return {
    ...rest,
    components: {
      ...data.components,
      MuiTypography: {
        ...data.components?.MuiTypography,
        styleOverrides: {
          ...data.components?.MuiTypography?.styleOverrides,
          root: (props: MuiCallbackInput) => {
            const key = JSON.stringify(describeMuiInput(props))
            if (!table.has(key))
              throw new Error(`Unmatched MUI callback input: ${key}`)
            return table.get(key)
          },
        },
      },
    },
  } as unknown as T
}
