export interface InkPixel {
  x: number
  y: number
  alpha: number
}
type Edge = { to: number; reverse: number; capacity: number }
/** Maximum integer grayscale coverage transported at most one device pixel. */
export function matchInk(
  actual: readonly InkPixel[],
  reference: readonly InkPixel[]
): number {
  const a = actual.filter((p) => p.alpha > 0),
    b = reference.filter((p) => p.alpha > 0)
  const sink = 1 + a.length + b.length,
    graph: Edge[][] = Array.from({ length: sink + 1 }, () => [])
  const add = (from: number, to: number, capacity: number) => {
    const forward: Edge = { to, reverse: graph[to].length, capacity }
    const backward: Edge = {
      to: from,
      reverse: graph[from].length,
      capacity: 0,
    }
    graph[from].push(forward)
    graph[to].push(backward)
  }
  const total = a.reduce((sum, p) => sum + p.alpha, 0)
  const positions = new Map(
    b.map((p, i) => [`${p.x},${p.y}`, 1 + a.length + i])
  )
  a.forEach((p, i) => {
    const node = 1 + i
    add(0, node, p.alpha)
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++) {
        const to = positions.get(`${p.x + dx},${p.y + dy}`)
        if (to !== undefined) add(node, to, total + 1)
      }
  })
  b.forEach((p, i) => add(1 + a.length + i, sink, p.alpha))
  let matched = 0
  for (;;) {
    const level = new Int32Array(graph.length).fill(-1),
      queue = [0]
    level[0] = 0
    for (let at = 0; at < queue.length; at++)
      for (const edge of graph[queue[at]])
        if (edge.capacity > 0 && level[edge.to] < 0) {
          level[edge.to] = level[queue[at]] + 1
          queue.push(edge.to)
        }
    if (level[sink] < 0) return matched
    const next = new Int32Array(graph.length)
    const send = (node: number, amount: number): number => {
      if (node === sink) return amount
      for (; next[node] < graph[node].length; next[node]++) {
        const edge = graph[node][next[node]]
        if (edge.capacity <= 0 || level[edge.to] !== level[node] + 1) continue
        const flow = send(edge.to, Math.min(amount, edge.capacity))
        if (flow > 0) {
          edge.capacity -= flow
          graph[edge.to][edge.reverse].capacity += flow
          return flow
        }
      }
      return 0
    }
    for (let flow = send(0, total + 1); flow > 0; flow = send(0, total + 1))
      matched += flow
  }
}
