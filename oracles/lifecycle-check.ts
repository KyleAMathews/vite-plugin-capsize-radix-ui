/** The adopted lifecycle check, extracted unchanged for the complete
 * A/B/A-return driver and a prior API call's single native A receiving.
 * Only the requested independent plan determines required phase count.
 */
import { pass, violation, type Observation } from "@tanstack/oracles"
import type { ReceivingSummary } from "./lifecycle-types"
import type { PublicInitial, PublicFrame } from "./lifecycle-observations"
import { captureVerdict } from "./capture-verdict"
import { exactSelection, hasGlyphEvidence } from "./font-receiving"
import { predictsAdvance, sameFamily } from "./surface-target-model"
import { LifecycleReceivingError } from "./lifecycle-receiver"
import type { History } from "./surface-input-model"
import type { expected } from "./lifecycle-plan"
export function checkLifecycle(
  h: History,
  trace: readonly Observation[],
  m: ReturnType<typeof expected>
) {
  const fail = (difference: string) => {
    const verdict = violation(`surface`, difference, `CSS handoff`)
    return captureVerdict(h, verdict)
  }
  const frames = trace
    .filter((o) => o.checkpoint === `surface`)
    .map((o) => o.value as PublicFrame)
  const receipt = trace.find((o) => o.checkpoint === `receiving`)?.value as
    | ReceivingSummary
    | undefined
  const initial = trace.find((o) => o.checkpoint === `initial`)?.value as
    | PublicInitial
    | undefined
  for (const [index, frame] of frames.entries()) {
    const e = m[index]
    if (!e || frame.phase !== e.phase)
      throw new LifecycleReceivingError(`phase-premise`, { index, frame })
    if (`productError` in frame && frame.productError)
      return fail(
        `${frame.phase}: valid ${frame.productError.operation} call did not return: ${frame.productError.message}`
      )
    if (h.document === `server`) {
      if (!frame.server || frame.documentPresent)
        return fail(`${frame.phase}: server injection had effects`)
      continue
    }
    const raw = (frame as Extract<PublicFrame, { server: false; raw: unknown }>)
      .raw
    if (!initial || initial.server || !raw || frame.server)
      throw new LifecycleReceivingError(`initial-receipt`, { index, frame })
    if (
      raw.selectedId !== (h.customId ? `theme-preview` : `typography.js`) ||
      raw.selected.length !== 1 ||
      raw.selected[0].tag !== `STYLE` ||
      !raw.selected[0].connected
    )
      return fail(`${frame.phase}: selected style id/cardinality differs`)
    if (
      raw.styleCount !==
      initial.styleCount + (h.document === `fresh` ? 1 : 0)
    )
      return fail(`${frame.phase}: duplicate or missing stylesheet node`)
    if (JSON.stringify(raw.otherStyles) !== JSON.stringify(initial.otherStyles))
      return fail(`${frame.phase}: another stylesheet slot changed`)
    const actual = (
        frame as Extract<PublicFrame, { server: false; actual: unknown }>
      ).actual,
      clean = (
        frame as Extract<PublicFrame, { server: false; reference: unknown }>
      ).reference
    if (
      actual.targets.length !== e.surface.targets.length ||
      clean.targets.length !== e.surface.targets.length
    )
      throw new LifecycleReceivingError(`target-coverage`, { index })
    for (const target of e.surface.targets) {
      const a = actual.targets.find((t) => t.id === target.id),
        c = clean.targets.find((t) => t.id === target.id)
      if (!a || !c)
        throw new LifecycleReceivingError(`target-premise`, {
          index,
          id: target.id,
        })
      for (const s of [a, c])
        if (
          s.tracking !== `normal` ||
          s.kerning !== `normal` ||
          s.features !== `normal` ||
          s.variations !== `normal` ||
          s.optical !== `none` ||
          s.ligatures !== `normal` ||
          ![`normal`, `100%`].includes(s.stretch) ||
          s.rendering !== `auto` ||
          s.transform !== `none`
        )
          throw new LifecycleReceivingError(`shaping-premise`, {
            index,
            id: target.id,
          })
      // Default system stack: no font file, so no advance prediction
      // (decision 2026-12-04); family names compared by sameFamily.
      const system = !predictsAdvance(target.families)
      if (
        !sameFamily(target.families, a.family, c.family) ||
        a.weight !== c.weight ||
        a.style !== c.style ||
        a.color !== c.color
      )
        return fail(
          `${frame.phase}/${target.id}: wrong received font/weight/style/color`
        )
      if (!Number.isFinite(a.line) || Math.abs(a.line - target.line) > 0.05)
        return fail(
          `${frame.phase}/${target.id}: line height ${a.line} expected ${target.line}`
        )
      if (!Number.isFinite(c.line) || Math.abs(c.line - target.line) > 0.05)
        throw new LifecycleReceivingError(`clean-line-premise`, {
          index,
          id: target.id,
        })
      if (
        !system &&
        (!Number.isFinite(a.advance) ||
          !Number.isFinite(c.advance) ||
          Math.abs(a.advance - c.advance) > 0.05)
      )
        return fail(
          `${frame.phase}/${target.id}: wrong original-size glyph advance`
        )
    }
    const samples = (
      frame as Extract<PublicFrame, { server: false; fontSamples: unknown }>
    ).fontSamples
    const expectedFaces = new Set(
      e.surface.targets
        .filter((t) => predictsAdvance(t.families))
        .map((t) => t.families[0] + `/` + t.weight)
    )
    if (
      samples.length !== expectedFaces.size ||
      samples.some((s) => !expectedFaces.has(s.family + `/` + s.weight))
    )
      throw new LifecycleReceivingError(`live-font-evidence`, {
        samples,
        expected: [...expectedFaces],
      })
    for (const sample of (
      frame as Extract<PublicFrame, { server: false; fontSamples: unknown }>
    ).fontSamples)
      if (!hasGlyphEvidence(sample))
        throw new LifecycleReceivingError(`live-font-evidence`, sample)
      else if (!exactSelection(sample))
        return fail(`${frame.phase}/${sample.id}: wrong selected glyph source`)
  }
  if (!receipt?.ok || receipt.errors.length || receipt.pageErrors.length)
    throw new LifecycleReceivingError(`receiving`, receipt)
  if (frames.length !== m.length)
    throw new LifecycleReceivingError(`completeness`, {
      actual: frames.length,
      expected: m.length,
    })
  return pass
}
