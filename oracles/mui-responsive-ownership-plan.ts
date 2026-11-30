export const widths = [639, 640, 641, 959, 960, 961, 959, 639]
export const histories = [false, true].flatMap((mounted) =>
  [false, true].flatMap((changing) =>
    [false, true].map((dark) => ({ mounted, changing, dark }))
  )
)
export type OwnershipPlan = (typeof histories)[number]
export const label = (h: OwnershipPlan) =>
  `${h.mounted ? `mounted` : `options`}-${h.changing ? `changing` : `inherit`}-${h.dark ? `dark` : `light`}`
export const palette = (dark: boolean) => ({
  mode: dark ? (`dark` as const) : (`light` as const),
  primary: { main: dark ? `#ab47bc` : `#5e35b1` },
  secondary: { main: dark ? `#26a69a` : `#00897b` },
  text: {
    primary: dark ? `#eceff1` : `#263238`,
    secondary: dark ? `#cfd8dc` : `#546e7a`,
  },
})
export function recipe(changing: boolean, revision: number) {
  return {
    bodyFontFamily: [`josefin-sans`],
    headerFontFamily: [`literata`],
    codeFontFamily: [`source-code-pro`],
    bodyWeight: 400,
    headerWeight: 700,
    boldWeight: 700,
    scaleRatio: 2,
    baseFontSize: `16px` as const,
    baseLineHeight: 1.45,
    headerLineHeight: 1.1,
    bodyColor: changing ? (revision ? `#b71c1c` : `#33691e`) : `inherit`,
    headerColor: changing ? (revision ? `#004d40` : `#01579b`) : `inherit`,
    responsive: {
      breakpoints: [
        {
          minWidth: 640,
          options: {
            baseFontSize: `18px` as const,
            baseLineHeight: 1.6,
            headerLineHeight: 1.25,
            ...(changing
              ? {
                  bodyColor: revision ? `#4a148c` : `#bf360c`,
                  headerColor: revision ? `#1b5e20` : `#006064`,
                }
              : {}),
          },
        },
        {
          minWidth: 960,
          options: {
            baseFontSize: `20px` as const,
            baseLineHeight: 1.3,
            headerLineHeight: 1.4,
            ...(changing
              ? {
                  bodyColor: revision ? `#0d47a1` : `#880e4f`,
                  headerColor: revision ? `#e65100` : `#311b92`,
                }
              : {}),
          },
        },
      ],
    },
  }
}
