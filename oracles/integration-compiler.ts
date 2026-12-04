import type { NativeInputFamily } from "../src/typography/native-input-family"
import { codeAnchors } from "./code-font-inputs"
// Calls production in the oracle's instrumented module graph. The browser
// receives plain config/CSS, so mutations are never bypassed by a second build.
import { Typography } from "../src/typography/typography"
import type { IntegrationPlan } from "./integration-plan"
import {
  integrationHosts,
  integrationContexts,
  integrationContextId,
} from "./integration-hosts"
import { compileRegisteredIntegrations } from "./integration-compiler-registry"
export type IntegrationCompilerPlan = Omit<IntegrationPlan, `bodyWeight`> & {
  bodyWeight: number
}
export function compileIntegration(
  h: IntegrationCompilerPlan,
  reference: Record<string, number>,
  inputSources?: readonly NativeInputFamily[]
) {
  const t = new Typography(
    {
      baseFontSize: `${h.base}px`,
      scaleRatio: h.ratio,
      baseLineHeight: h.normal ? `normal` : h.leading,
      headerLineHeight: h.heading,
      bodyFontFamily: [h.font],
      headerFontFamily: [h.headingFont],
      codeFontFamily: [h.codeFont],
      bodyWeight: h.bodyWeight,
      bodyColor: h.bodyColor,
      headerColor: h.headingColor,
      headerWeight: h.headingWeight,
      profile: { above: h.above, below: h.below, bleed: h.bleed },
    },
    {
      fonts: codeAnchors,
      inputSources,
      reference:
        h.referenceMode === `default`
          ? undefined
          : {
              family: `Inter`,
              context: `raw browser normal`,
              lineHeights:
                h.referenceMode === `custom-incomplete` ? {} : reference,
            },
    }
  )
  return Object.fromEntries(
    integrationHosts
      .flatMap((host) =>
        integrationContexts.map((context) =>
          integrationContextId(host, context)
        )
      )
      .map((id) => {
        const theme = id.endsWith(`main`)
          ? t
          : new Typography(
              {
                baseFontSize: `14px`,
                baseLineHeight: 1.5,
                bodyFontFamily: [`Inter`],
              },
              { fonts: codeAnchors }
            )
        const density = id.endsWith(`main`) ? h.density : 1
        return [
          id,
          {
            status: theme.referenceStatus.status,
            missingSizes: theme.referenceStatus.missingSizes,
            codeEvidence: theme.codeRole(),
            ...compileRegisteredIntegrations(theme, {
              className: `scope-${id}`,
              density,
            }),
            css: theme.toString({ scope: `.scope-${id}` }),
          },
        ]
      })
  )
}
export type CompiledThemes = ReturnType<typeof compileIntegration>
// The production request determines which sizes the normal provider measures;
// the provider still measures unmodified Inter independently of engine output.
export function referenceRequests(h: IntegrationPlan) {
  return new Typography({
    baseFontSize: `${h.base}px`,
    scaleRatio: h.ratio,
    baseLineHeight: `normal`,
  }).getReferenceSizes()
}
