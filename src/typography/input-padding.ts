export type InputPaddingFit =
  | { status: `ready`; top: number; bottom: number }
  | {
      status: `unverified`
      reason: `invalid-measurement` | `insufficient-padding`
    }

/** Spend existing vertical padding; frame size and font size are not inputs. */
export function fitInputPadding({
  top,
  bottom,
  offset,
}: {
  top: number
  bottom: number
  offset: number
}): InputPaddingFit {
  if (
    ![top, bottom, offset, top + bottom].every(Number.isFinite) ||
    top < 0 ||
    bottom < 0
  )
    return { status: `unverified`, reason: `invalid-measurement` }
  const nextTop = top + offset,
    nextBottom = bottom - offset
  if (nextTop < 0 || nextBottom < 0)
    return { status: `unverified`, reason: `insufficient-padding` }
  return { status: `ready`, top: nextTop, bottom: nextBottom }
}
