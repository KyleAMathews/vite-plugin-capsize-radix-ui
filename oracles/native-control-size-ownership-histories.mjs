// Parent and child sizes are independent public props. The finite scalar
// cross-product reaches all nine Heading sizes with every Button size;
// omitted props reach native defaults, and schedules cross every prefix.
export const widths = [
  518, 519, 520, 521, 767, 768, 1023, 1024, 1279, 1280, 1639, 1640, 518,
]
export const inheritanceHistories = [
  ...[1, 2, 3, 4].flatMap((button) =>
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map((child) => ({
      button: String(button),
      child: String(child),
      role: `heading`,
    }))
  ),
  { button: null, child: null, role: `heading` },
  { button: `1`, child: null, role: `heading` },
  { button: null, child: `1`, role: `heading` },
  { button: null, child: `9`, role: `heading` },
  { button: `1`, child: `9`, role: `text` },
  {
    button: { initial: `1`, xs: `4`, sm: `1`, md: `3`, lg: `2`, xl: `1` },
    child: { initial: `6`, xs: `8`, sm: `5`, md: `9`, lg: `1`, xl: `7` },
    role: `heading`,
  },
  {
    button: { initial: `4`, xs: `1`, sm: `2`, md: `1`, lg: `4`, xl: `2` },
    child: { initial: `1`, xs: `6`, sm: `1`, md: `8`, lg: `3`, xl: `9` },
    role: `heading`,
  },
  {
    button: `1`,
    child: { initial: `9`, xs: `2`, sm: `8`, md: `3`, lg: `7`, xl: `1` },
    role: `text`,
  },
  ...[1, 2, 3, 4].flatMap((button) => [
    { button: String(button), child: null, role: `em` },
    {
      button: String(button),
      child: null,
      role: `em`,
      ancestor: `heading`,
      ancestorSize: `6`,
    },
  ]),
  {
    button: { initial: `1`, xs: `4`, sm: `2`, md: `3`, lg: `1`, xl: `4` },
    child: null,
    role: `em`,
  },
  {
    button: `2`,
    child: null,
    role: `em`,
    ancestor: `heading`,
    ancestorSize: { initial: `6`, xs: `3`, sm: `8`, md: `1`, lg: `7`, xl: `9` },
  },
  ...[`strong`, `quote`, `link`].flatMap((role) =>
    [1, 3].flatMap((button) => [
      { button: String(button), child: null, role },
      {
        button: String(button),
        child: null,
        role,
        ancestor: `heading`,
        ancestorSize: `6`,
      },
    ])
  ),
  {
    button: null,
    standalone: true,
    role: `heading`,
    child: { initial: `6`, xs: `3`, sm: `8`, md: `1`, lg: `7`, xl: `9` },
  },
  {
    button: null,
    standalone: true,
    role: `text`,
    child: { initial: `9`, xs: `1`, sm: `8`, md: `2`, lg: `7`, xl: `3` },
  },
  ...[`em`, `strong`, `quote`].flatMap((role) => [
    { button: null, standalone: true, role, child: null },
    {
      button: null,
      standalone: true,
      role,
      child: null,
      ancestor: `heading`,
      ancestorSize: `6`,
    },
  ]),
  // Em, Strong and Quote nested (not merged) inside a Radix Button inherit the
  // button's em and medium face: the button is their surrounding base face.
  ...[`em`, `strong`, `quote`].flatMap((role) =>
    [`1`, `3`].map((size) => ({
      button: null,
      standalone: true,
      role,
      child: null,
      ancestor: `button`,
      ancestorSize: size,
    }))
  ),
  ...[
    [`heading`, `em`],
    [`heading`, `quote`],
    [`heading`, `strong`],
    [`em`, `strong`],
    [`quote`, `strong`],
    [`em`, `quote`],
  ].map((stack) => ({
    button: `1`,
    child: null,
    role: stack[stack.length - 1],
    stack,
  })),
]
const coreLabel = (h) =>
  `${h.role}-button-${JSON.stringify(h.button)}-child-${JSON.stringify(h.child)}` +
  ([`em`, `strong`, `quote`, `link`].includes(h.role)
    ? `-ancestor-${JSON.stringify([h.ancestor ?? null, h.ancestorSize ?? null])}`
    : ``)

export const boundaryHistories = [
  ...[`heading`, `text`].map((role) => ({
    button: null,
    standalone: true,
    role,
    child: { initial: `6`, xs: `3`, sm: `8`, md: `1`, lg: `7`, xl: `9` },
    codeBlock: true,
  })),
  {
    button: null,
    standalone: true,
    role: `text`,
    child: { initial: `6`, xs: `3`, sm: `8`, md: `1`, lg: `7`, xl: `9` },
    rawSource: 21,
  },
  {
    button: null,
    standalone: true,
    role: `text`,
    child: { initial: `6`, xs: `3`, sm: `8`, md: `1`, lg: `7`, xl: `9` },
    publicQuery: true,
  },
]
export const histories = [...inheritanceHistories, ...boundaryHistories]

export const label = (h) =>
  coreLabel(h) +
  (h.standalone ? `-standalone` : ``) +
  (h.codeBlock ? `-code-block` : ``) +
  (h.rawSource ? `-raw-${h.rawSource}` : ``) +
  (h.publicQuery ? `-public-query` : ``) +
  (h.stack ? `-stack-${h.stack.join(`-`)}` : ``)
