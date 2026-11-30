export const widths = [
  519, 520, 521, 767, 768, 769, 1023, 1024, 1025, 1279, 1280, 1281, 1639, 1640,
  1641, 1639, 1279, 1023, 767, 519,
]
export const schedules = [
  { initial: `6`, xs: `3`, sm: `8`, md: `1`, lg: `7`, xl: `9` },
  { initial: `5`, xs: `4`, sm: `2`, md: `9`, lg: `1`, xl: `6` },
]
export const histories = [false, true].flatMap((deeper) =>
  schedules.flatMap((size, schedule) =>
    [
      `heading`,
      `p`,
      `div`,
      `span`,
      `heading-em`,
      `strong`,
      `quote`,
      `explicit`,
      `codeblock`,
    ].map((kind) => ({ kind, deeper, schedule, size }))
  )
)
export const label = (h) =>
  `${h.kind}-${h.deeper ? `deep` : `regular`}-${h.schedule}`
