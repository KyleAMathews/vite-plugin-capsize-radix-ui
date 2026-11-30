import { Typography } from "../src/typography/typography"
const ids = new WeakMap<Node, number>()
let serial = 0
const token = (node: Node | null) =>
  node ? (ids.get(node) ?? (ids.set(node, ++serial), serial)) : null
let initial: HTMLStyleElement[] = [],
  selectedBefore: HTMLElement | null = null,
  selectedId = ``
const snapshot = () => ({
  selectedId,
  selected: [...document.querySelectorAll<HTMLElement>(`[id]`)]
    .filter((n) => n.id === selectedId)
    .map((n) => ({
      token: token(n),
      tag: n.tagName,
      connected: n.isConnected,
      inHead: n.parentNode === document.head,
      text: n.textContent,
    })),
  styleTokens: [...document.querySelectorAll(`style`)].map(token),
  otherNodes: initial
    .filter((n) => n !== selectedBefore)
    .map((n) => ({
      token: token(n),
      connected: n.isConnected,
      text: n.textContent,
      styleIndex: [...document.querySelectorAll(`style`)].indexOf(n),
    })),
  initialSelectedToken: token(selectedBefore),
  allStyles: [...document.querySelectorAll(`style`)].map((n) => ({
    id: n.id,
    text: n.textContent ?? ``,
  })),
})
export type Snapshot = ReturnType<typeof snapshot>
export type Applied = Snapshot & { phase: string; returnedText: string }
export type ProductCallError = {
  phase: string
  productError: {
    operation: `construct` | `inject`
    error: { name?: string; message: string; stack?: string }
  }
}
export type ApplicationResult = Applied | ProductCallError
const productError = (
  phase: string,
  operation: `construct` | `inject`,
  value: unknown
): ProductCallError => {
  const error = value as Error
  return {
    phase,
    productError: {
      operation,
      error: {
        name: error?.name,
        message: error?.message ?? String(value),
        stack: error?.stack,
      },
    },
  }
}
const client = {
  prepare({ id, existing }: { id: string; existing: boolean }) {
    selectedId = id
    const before = document.createElement(`style`)
    before.id = `unrelated-before`
    before.textContent = `/* unchanged before */`
    document.head.append(before)
    const opposite = document.createElement(`style`)
    opposite.id = id === `typography.js` ? `theme-preview` : `typography.js`
    opposite.textContent = `/* other public stylesheet slot stays unchanged */`
    document.head.append(opposite)
    if (existing) {
      const node = document.createElement(`style`)
      node.id = id
      node.textContent = `/* lifecycle previous theme */`
      document.head.append(node)
    }
    const after = document.createElement(`style`)
    after.id = `unrelated-after`
    after.textContent = `/* unchanged after */`
    document.head.append(after)
    initial = [...document.querySelectorAll(`style`)]
    selectedBefore = document.getElementById(id)
    return snapshot()
  },
  apply({
    options,
    stylesheet,
    customId,
    phase,
  }: {
    options: ConstructorParameters<typeof Typography>[0]
    stylesheet: Parameters<Typography[`injectStyles`]>[0]
    customId: boolean
    phase: string
  }): ApplicationResult {
    ;(
      globalThis as typeof globalThis & { __lifecyclePhase?: string }
    ).__lifecyclePhase = phase
    let typography: Typography
    try {
      typography = new Typography(options)
    } catch (error) {
      return productError(phase, `construct`, error)
    }
    try {
      if (customId) typography.injectStyles(stylesheet, selectedId)
      else typography.injectStyles(stylesheet)
    } catch (error) {
      return productError(phase, `inject`, error)
    }
    return {
      phase,
      returnedText: typography.toString(stylesheet),
      ...snapshot(),
    }
  },
}

window.surfaceLifecycle = client
declare global {
  interface Window {
    surfaceLifecycle: typeof client
  }
}
