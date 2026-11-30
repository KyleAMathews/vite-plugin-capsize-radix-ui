/** Consume the compiler's density-aware spacing; zero is an explicit override. */
export const space = (step: unknown): string => {
  const n = Number(step)
  return Number.isInteger(n) && n >= 1 && n <= 9
    ? `var(--type-space-${n})`
    : `0px`
}
