// oracle-browsers: chromium

/**
 * Prepared native-input faces owe the same selected-face refresh and disposal
 * guarantees as original sources. This receives the original → prepared ordinary
 * → protected input chain through held resources and the public input observer.
 *
 * observeControlInputs(root) // → fresh-equivalent correction when the protected face loads
 * stopObserving() // → no restored correction after later protected-face completion
 *
 * An unrelated heading can keep document.fonts.ready pending after an editor's
 * own face has loaded. A private prepared alias must not make that input wait.
 * For every tested loaded prepared input, automatic correction equals separately
 * synchronized geometry within0.01px, before and after synchronizing the twin.
 * For every disposed observer, later protected-face completion leaves correction
 * absent. These reuse Kyle Mathews (GitHub KyleAMathews)'s November22/23 native
 * placement and cleanup decisions and November29 transparent prepared-source plan.
 *
 * The model predicts resource states solely from delivery order. Histories vary
 * two static faces, selected/unrelated/failed-unrelated completion, registration
 * during loading, pending attachment and disposal. The driver transports current
 * observer source, parses final bytes independently for PostScript identity and
 * receives actual Chromium platform-font selection. Shared checks preserve the
 * original lifecycle tolerance and frame/size/leading/padding premises.
 *
 * This is a minimal Chromium normal400/DPR1 lifecycle receiver, physical22px,
 * normal leading and fixed frames. It does not establish full adapter geometry,
 * paint/caret protection, fallback fitting, cache behavior, other platforms or
 * older-browser portability. Compiler lineage is a receiving premise; the
 * artifact and binding oracles separately own its transformation guarantees.
 */
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import {
  oracleProperty,
  violation,
  pass,
  type Observation,
} from "@tanstack/oracles"
import {
  prepareStaticFontAsset,
  prepareNativeInputSource,
} from "../src/typography/font-source-build"
import {
  receivePartialFont,
  type PartialFontAsset,
  type FontSnapshot,
} from "./partial-font-refresh-driver"
import { checkPartialFont, snapshot } from "./partial-font-refresh-check"
import {
  partialFontModel,
  type PartialFontHistory,
} from "./partial-font-refresh-model"
const require = createRequire(import.meta.url)
const fontkit = require(`fontkit`) as {
  create(bytes: Uint8Array): { postscriptName: string }
}
const hash = (bytes: Uint8Array) =>
  `sha256:${createHash(`sha256`).update(bytes).digest(`hex`)}`
const sourceDirectory = path.resolve(`prototype/dist`)
const manifest = JSON.parse(
  readFileSync(path.join(sourceDirectory, `manifest.json`), `utf8`)
) as {
  fonts: {
    id: string
    family: string
    faces: { weight: number; file: string; resource: string }[]
  }[]
}
const assets = new Map<string, Promise<PartialFontAsset>>()
type History = PartialFontHistory & { knownFallback?: boolean }
function protectedAsset(id: PartialFontHistory[`font`], knownFallback = false) {
  const key = `${id}/${knownFallback}`
  let pending = assets.get(key)
  if (!pending) {
    pending = (async () => {
      const family = manifest.fonts.find((font) => font.id === id)!
      const face = family.faces.find((face) => face.weight === 400)!
      const bytes = readFileSync(path.join(sourceDirectory, face.file))
      if (hash(bytes) !== face.resource)
        throw Error(`Original source hash differs`)
      const prepared = await prepareStaticFontAsset(
        {
          family: family.family,
          weight: 400,
          style: `normal`,
          instance: `static`,
          resource: face.resource,
          bytes,
        },
        { strategy: `experimental-upm-v1` }
      )
      if (prepared.status !== `ready`)
        throw Error(`Ordinary source unverified: ${prepared.reason}`)
      const input = await prepareNativeInputSource(prepared.asset, [
        prepared.measurement,
      ])
      if (input.status !== `ready`)
        throw Error(`Protected source unverified: ${input.reason}`)
      if (
        hash(prepared.asset.bytes) !== prepared.asset.resource ||
        hash(input.bytes) !== input.resource ||
        input.provenance.resource !== prepared.asset.resource
      )
        throw Error(`Prepared input lineage differs from exact served bytes`)
      const fallbackId = id === `work-sans` ? `playfair-display` : `work-sans`
      const fallbackFace = manifest.fonts
        .find((font) => font.id === fallbackId)!
        .faces.find((face) => face.weight === 400)!
      const fallbackBytes = readFileSync(
        path.join(sourceDirectory, fallbackFace.file)
      )
      if (hash(fallbackBytes) !== fallbackFace.resource)
        throw Error(`Fallback bytes differ`)
      return {
        ...(knownFallback
          ? {
              fallback: {
                bytes: fallbackBytes,
                resource: fallbackFace.resource,
                postscript: fontkit.create(fallbackBytes).postscriptName,
              },
            }
          : {}),
        bytes: Buffer.from(input.bytes),
        registrationFamily: input.family,
        identity: {
          family: id,
          weight: 400,
          style: `normal`,
          resource: input.resource,
          postscript: fontkit.create(input.bytes).postscriptName,
        },
        lineage: {
          original: face.resource,
          ordinary: prepared.asset.resource,
          protected: input.resource,
        },
      }
    })()
    assets.set(key, pending)
  }
  return pending
}
const families = [`playfair-display`, `work-sans`] as const
const placement: History[] = families.flatMap((font) => [
  ...([`selected-first`, `unrelated-first`, `unrelated-fails`] as const).map(
    (order) => ({ font, order, dispose: false })
  ),
  { font, order: `selected-first`, dispose: false, lateAdd: true },
  { font, order: `selected-first`, dispose: false, attachDuring: true },
])
// Retain the system-fallback histories. These additional exact-fallback cases
// expose a numerical refresh even when prepared metrics match Courier's baseline.
placement.push(
  ...families.map((font) => ({
    font,
    order: `selected-first` as const,
    dispose: false,
    knownFallback: true,
  }))
)
const disposed: History[] = families.map((font) => ({
  font,
  order: `selected-first`,
  dispose: true,
}))
for (const cleanup of [false, true])
  oracleProperty({
    id: cleanup ? `prepared-input-disposal` : `prepared-input-refresh`,
    owns: [`src/typography/native-inputs.ts#observeControlInputs`],
    law: {
      statement: cleanup
        ? `For every disposed prepared-input observer in this finite receiver, later protected-face completion leaves the removed correction absent.`
        : `For every loaded prepared native input in this finite receiver, automatic correction matches fresh synchronization within0.01px, including while an unrelated face remains pending.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22/23: native-input placement and cleanup. 2026-11-29: transparent prepared-source binding and existing layout/control guarantees.`,
      limits: `Minimal Chromium native input, Playfair Display/Work Sans static400normal, physical22px/normal leading and fixed frame/root, DPR1. No full adapter/paint/caret/cache/other-engine claim; source transformation is a receiving premise.`,
    },
    histories: {
      enumerated: cleanup ? disposed : placement,
      states: cleanup
        ? [`disposed before selection`]
        : [
            `selected loaded unrelated pending`,
            `unrelated loaded first`,
            `unrelated failed first`,
            `selected added during loading`,
            `attached during loading`,
            `changed known fallback correction`,
          ],
    },
    label: (h) =>
      `${h.font} ${h.order}${h.dispose ? ` disposed` : ``}${h.lateAdd ? ` late-added` : ``}${h.attachDuring ? ` attach-during` : ``}${h.knownFallback ? ` known-fallback` : ``}`,
    timeout: 30000,
    model: (h: History) => partialFontModel(h),
    reached: (h, trace) => {
      const s = snapshot(trace, `selected settled`)
      if (s?.selected !== `loaded`) return []
      // A broken disposal must reach its behavioral check; it must not report
      // a placement-only state that this cleanup property does not declare.
      if (h.dispose)
        return snapshot(trace, `disposed`)?.auto.offset === ``
          ? [`disposed before selection`]
          : []
      if (s.unrelated === `loaded`) return [`unrelated loaded first`]
      if (s.unrelated === `error`) return [`unrelated failed first`]
      if (s.unrelated !== `loading` || s.ready !== `pending`) return []
      const initial = snapshot(trace, `initial`)
      const fresh = snapshot(trace, `fresh comparison`)
      const changed =
        h.knownFallback &&
        initial &&
        fresh &&
        Math.abs(
          parseFloat(initial.auto.offset) - parseFloat(fresh.fresh.offset)
        ) > 0.01
      return [
        ...(changed ? [`changed known fallback correction`] : []),
        `selected loaded unrelated pending`,
        ...(h.lateAdd && trace.some((e) => e.checkpoint === `late registration`)
          ? [`selected added during loading`]
          : []),
        ...(h.attachDuring &&
        trace.some((e) => e.checkpoint === `attached during loading`)
          ? [`attached during loading`]
          : []),
      ]
    },
    driver: (h, observe) =>
      receivePartialFont(h, observe, () =>
        protectedAsset(h.font, h.knownFallback)
      ),
    check: (h, trace, expected) => {
      const result = checkPartialFont(h, trace, expected)
      if (result !== pass) return result
      if (h.knownFallback) {
        const sources = trace.find((e) => e.checkpoint === `sources`)?.value as
          | { fallback?: { postscript: string; resource: string } }
          | undefined
        const initial = snapshot(trace, `initial`)
        if (
          !sources?.fallback?.resource.startsWith(`sha256:`) ||
          !initial ||
          [initial.platform.auto, initial.platform.fresh].some(
            (fonts) =>
              !fonts.length ||
              fonts.some(
                (f) =>
                  !f.isCustomFont ||
                  f.postScriptName !== sources.fallback?.postscript
              )
          )
        )
          return violation(
            `initial`,
            `exact preloaded fallback selection absent`,
            `receiver premise`
          )
      }
      return pass
    },
    calibrations: [
      {
        name: cleanup
          ? `disposed alias resurrected`
          : `stale prepared correction`,
        law: cleanup ? `disposed correction` : `fresh correction`,
        history: { enumerated: 0 },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((entry) =>
            entry.checkpoint === `selected settled`
              ? {
                  ...entry,
                  value: {
                    ...(entry.value as FontSnapshot),
                    auto: {
                      ...(entry.value as FontSnapshot).auto,
                      offset: `99px`,
                    },
                  },
                }
              : entry
          ),
      },
      {
        name: `wrong prepared face selected`,
        law: `receiver premise`,
        history: { enumerated: 0 },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((entry) =>
            entry.checkpoint === `selected settled`
              ? {
                  ...entry,
                  value: {
                    ...(entry.value as FontSnapshot),
                    platform: {
                      auto: [
                        {
                          familyName: `wrong`,
                          postScriptName: `wrong`,
                          isCustomFont: true,
                        },
                      ],
                      fresh: [],
                    },
                  },
                }
              : entry
          ),
      },
    ],
  })
