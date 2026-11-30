import type { CodeFontAnchor, NativeInputFamily } from "../src/typography"
/** Authored JSON metadata only. The source-asset oracles certify real bytes. */
export function projectInputSources(
  fonts: readonly CodeFontAnchor[],
  mode: `none` | `ready` | `partial` | `unverified`,
  rejected?: {
    instance: `static` | `variable` | `collection`
    weight: number
    style: `normal` | `italic`
    resource: string
  }
): NativeInputFamily[] {
  if (mode === `none`) return []
  return [...new Set(fonts.map((f) => f.family))].map((family) => {
    const requested = fonts
      .filter((f) => f.family === family && f.synthesis === `none`)
      .map((f) => ({
        family,
        weight: f.weight,
        style: f.style,
        resource: f.resource,
        instance: `static` as const,
        ...(mode === `unverified` ? rejected : {}),
      }))
    if (mode === `unverified`)
      return {
        status: `unverified`,
        sourceFamily: family,
        css: ``,
        reason: `Authored unavailable source`,
        requested,
      }
    const measured = fonts.filter(
      (f) => f.family === family && f.synthesis === `none`
    )
    return {
      status: `ready`,
      sourceFamily: family,
      family: `prepared-${family}`,
      css: `@font-face {font-family:"prepared-${family}"}`,
      faces: measured.slice(0, mode === `partial` ? 1 : undefined).map((f) => ({
        resource: `prepared:${f.resource}`,
        provenance: {
          family: f.family,
          weight: f.weight,
          style: f.style,
          resource: f.resource,
          instance: `static`,
        },
        measurement: structuredClone(f),
      })),
    }
  })
}
