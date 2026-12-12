// Pinned Tailwind4.3.3 facts, independently compiled in native-order-facts.json.
// Class attribute order is not cascade order. Only recognized native requests
// enter this finite receiver; no arbitrary custom utility policy is inferred.
export const nativeSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
  "5xl": 48,
  "6xl": 60,
  "7xl": 72,
  "8xl": 96,
  "9xl": 128,
}
export const nativeOrder = [
  `2xl`,
  `3xl`,
  `4xl`,
  `5xl`,
  `6xl`,
  `7xl`,
  `8xl`,
  `9xl`,
  `base`,
  `lg`,
  `sm`,
  `xl`,
  `xs`,
]
export const prefixes = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 }
export const pilotWidths = [767, 768, 959, 960, 1535, 1536, 1535, 959, 767]
export const rangeWidths = [
  639, 640, 641, 767, 768, 769, 959, 960, 961, 1023, 1024, 1025, 1279, 1280,
  1281, 1535, 1536, 1537, 767, 639,
]
export const histories = [
  ...[`all`, `none`, `partial`].map((metadata) => ({ metadata })),
  ...[`all`, `none`, `partial`].flatMap((metadata, index) => [
    {
      metadata,
      coverage: `range`,
      sheetOrder: `outer-first`,
      classOrder: index === 1 ? `reverse` : `forward`,
    },
    {
      metadata,
      coverage: `range`,
      sheetOrder: `outer-last`,
      classOrder: index === 1 ? `forward` : `reverse`,
    },
  ]),
]
export const label = (h) =>
  h.coverage
    ? `range/${h.metadata}/${h.sheetOrder}/${h.classOrder}`
    : h.metadata
export const widthsFor = (h) =>
  h.viewports ?? (h.coverage ? rangeWidths : pilotWidths)
const pilotClasses = [`text-sm`, `md:text-7xl`, `2xl:text-xs`]
const originalRequests = [
  {
    id: `main-regular`,
    scope: `main`,
    classes: pilotClasses,
    medium: false,
    paths: `full`,
  },
  {
    id: `main-medium`,
    scope: `main`,
    classes: pilotClasses,
    medium: true,
    paths: `full`,
  },
  {
    id: `portal-regular`,
    scope: `portal`,
    classes: pilotClasses,
    medium: false,
    paths: `full`,
  },
  {
    id: `portal-medium`,
    scope: `portal`,
    classes: pilotClasses,
    medium: true,
    paths: `full`,
  },
  {
    id: `foreign-regular`,
    scope: `foreign`,
    classes: [],
    medium: false,
    paths: `full`,
  },
]
export function requestsFor(h) {
  const additions = h.coverage
    ? [
        ...Object.keys(nativeSizes).map((name) => ({
          id: `step/` + name,
          scope: `main`,
          classes: [`text-` + name],
          medium: false,
          paths: `short`,
        })),
        ...Object.entries({
          sm: `9xl`,
          md: `7xl`,
          lg: `2xl`,
          xl: `xs`,
          "2xl": `base`,
        }).map(([prefix, name], i) => ({
          id: `prefix/` + prefix,
          scope: `main`,
          classes: [`text-sm`, prefix + `:text-` + name],
          medium: i % 2 === 1,
          paths: `full`,
        })),
        {
          id: `overlap/base`,
          scope: `main`,
          classes: [`text-xs`, `text-sm`],
          medium: false,
          paths: `full`,
        },
        {
          id: `overlap/md`,
          scope: `main`,
          classes: [`text-base`, `md:text-xs`, `md:text-sm`],
          medium: true,
          paths: `full`,
        },
        ...nativeOrder.slice(0, -1).map((name, index) => ({
          id: `adjacent/` + name + `+` + nativeOrder[index + 1],
          scope: `main`,
          classes: [`text-` + name, `text-` + nativeOrder[index + 1]],
          medium: false,
          paths: `short`,
        })),
        // A shadcn button carrying the medium utility (as buttonVariants
        // does): a native control whose base face is medium at its own em.
        {
          id: `button/medium`,
          scope: `main`,
          classes: [`text-sm`, `md:text-7xl`],
          medium: true,
          button: true,
          paths: `full`,
        },
        {
          id: `nested/outer`,
          scope: `main`,
          classes: [`text-sm`],
          medium: false,
          paths: `full`,
        },
        {
          id: `nested/inner`,
          scope: `main`,
          classes: [`text-lg`],
          medium: false,
          paths: `full`,
          parent: `nested/outer`,
        },
      ]
    : []
  return [...originalRequests, ...additions].map((r) => ({
    ...r,
    classes:
      h.classOrder === `reverse` ? [...r.classes].reverse() : [...r.classes],
  }))
}
export function requestState(width, request) {
  const changed = width >= 960,
    base = request.scope === `foreign` ? 20 : changed ? 18 : 16,
    family =
      request.scope === `foreign`
        ? `inter`
        : changed
          ? `literata`
          : `josefin-sans`,
    weight = request.scope === `foreign` ? 400 : changed ? 700 : 400,
    leading = request.scope === `foreign` ? 1.6 : changed ? 1.4 : 1.5
  let winner = null
  for (const token of request.classes) {
    const match =
      /^(?:(sm|md|lg|xl|2xl):)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/.exec(
        token
      )
    if (!match) throw Error(`Unrecognized native request ` + token)
    const threshold = match[1] ? prefixes[match[1]] : 0
    if (width < threshold) continue
    const rank = nativeOrder.indexOf(match[2])
    if (
      !winner ||
      threshold > winner.threshold ||
      (threshold === winner.threshold && rank > winner.rank)
    )
      winner = { threshold, rank, name: match[2] }
  }
  const nominal = base * (winner ? nativeSizes[winner.name] / 16 : 1)
  return {
    family,
    base,
    weight: request.medium ? 500 : weight,
    // The role's base face: font-medium is emphasis and renders at its em; a
    // button's base face is its own medium face (decision by Kyle Mathews,
    // 2026-12-08: buttons are controls at the medium face's ratio).
    baseWeight: request.button ? 500 : weight,
    leading,
    nominal,
    winner: winner?.name ?? null,
  }
}
export const nativeCandidates = Object.keys(nativeSizes).flatMap((name) => [
  `text-` + name,
  ...Object.keys(prefixes).map((prefix) => prefix + `:text-` + name),
])
