import { histories, model, witness, type History } from "./surface-input-model"
import { plan } from "./surface-target-model"
// All source histories and 22 original constructions are retained verbatim.
// These constructions add actual document/scope/id/provider receiving; every
// result remains in the original arbitrary's domain.
export const lifecycleCases = [
  ...([`server`, `fresh`, `existing`] as const).flatMap((document) =>
    ([`.typography`, `#preview`, `.theme-a`] as const).flatMap((scope) =>
      ([`css`, `radix`] as const).flatMap((adapter) =>
        [false, true].map((customId) => ({
          name: `live ${document} ${scope} ${adapter} ${customId ? `custom` : `default`}`,
          enter: `live-${document}-${scope}-${adapter}-${customId}`,
          build: (h: History): History => ({
            ...witness(h),
            document,
            scope,
            adapter,
            customId,
          }),
        }))
      )
    )
  ),
  ...([`server`, `fresh`, `existing`] as const).flatMap((document) =>
    [false, true].map((customId) => ({
      name: `live ${document} default-styles ${customId ? `custom` : `default`}`,
      enter: `live-${document}-default-styles-${customId}`,
      build: (h: History): History => ({
        ...witness(h),
        document,
        defaultStyles: true,
        customId,
      }),
    }))
  ),
]
export const liveHistories = {
  ...histories,
  states: [...histories.states, ...lifecycleCases.map((c) => c.enter)],
  constructed: [
    ...histories.constructed,
    ...lifecycleCases.map((c) => ({
      name: c.name,
      enters: [c.enter],
      build: c.build,
    })),
  ],
}
export function updated(h: History): History {
  return {
    ...h,
    undefinedField: `none`,
    base: model(h).base <= 16 ? 22 : 10,
    body: [`Inter`, `sans-serif`],
    heading: [`Raleway`, `serif`],
    weight: 400,
    headerWeight: 700,
  }
}
export const sequence = (h: History) => [
  { phase: `A`, history: h },
  { phase: `B`, history: updated(h) },
  { phase: `A-return`, history: h },
]
export const expected = (h: History) =>
  sequence(h).map(({ phase, history }) => ({ phase, surface: plan(history) }))
