import { z } from "zod"
import type { TypographyProject } from "vite-plugin-capsize-radix/typography/inspection"

const positive = z.number().finite().positive()
const nonnegative = z.number().finite().nonnegative()
const px = z
  .string()
  .regex(/^\+?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?px$/)
  .refine(
    (v) => Number.parseFloat(v) > 0 && Number.isFinite(Number.parseFloat(v)),
    `Expected positive finite pixels`
  )
const leading = z.union([positive, z.literal(`normal`)])
const weight = z.union([
  positive.max(1000),
  z.literal(`normal`),
  z.literal(`bold`),
])
const families = z.array(z.string().min(1)).min(1)
const quantity = z.strictObject({
  basis: z.enum([`body`, `role`, `rhythm`, `px`]),
  value: nonnegative,
})
const paragraphSeparation = z.discriminatedUnion(`mode`, [
  z.strictObject({ mode: z.literal(`gap`) }),
  z.strictObject({ mode: z.literal(`indent`), indent: quantity.optional() }),
])
export const optionsSchema = z.strictObject({
  title: z.string().optional(),
  baseFontSize: px.optional(),
  baseLineHeight: leading.optional(),
  headerLineHeight: leading.optional(),
  scaleRatio: positive.optional(),
  bodyFontFamily: families.optional(),
  headerFontFamily: families.optional(),
  codeFontFamily: families.optional(),
  codeBlockFontSize: px.optional(),
  codeBlockLineHeight: z.union([leading, z.literal(`body`)]).optional(),
  bodyWeight: weight.optional(),
  headerWeight: weight.optional(),
  boldWeight: weight.optional(),
  bodyColor: z.string().optional(),
  headerColor: z.string().optional(),
  blockMarginBottom: nonnegative.optional(),
  paragraphSeparation: paragraphSeparation.optional(),
  profile: z
    .strictObject({
      above: nonnegative,
      below: nonnegative,
      bleed: nonnegative,
    })
    .optional(),
  coverage: z
    .strictObject({
      sets: z.array(z.string()),
      samples: z.array(z.string()).optional(),
    })
    .optional(),
})
// Zod record parsing drops __proto__. Validate entries without rebuilding them;
// all own JSON keys must survive the public engine's context/provenance boundary.
function ownRecord<S extends z.ZodType>(valueSchema: S) {
  return z
    .unknown()
    .superRefine((input, ctx) => {
      if (Object.prototype.toString.call(input) !== `[object Object]`) {
        ctx.addIssue(`Expected a JSON object`)
        return
      }
      for (const [key, value] of Object.entries(
        input as Record<string, unknown>
      )) {
        const result = valueSchema.safeParse(value)
        if (!result.success)
          for (const issue of result.error.issues)
            ctx.addIssue({
              ...issue,
              path: [key, ...issue.path],
            })
      }
    })
    .meta({
      type: `object`,
      additionalProperties: z.toJSONSchema(valueSchema),
    }) as z.ZodType<Record<string, z.output<S>>>
}
const responsive = z.strictObject({
  container: z
    .string()
    .regex(/^[a-zA-Z_][a-zA-Z0-9_-]*$/)
    .refine(
      (name) =>
        !/^(none|initial|inherit|unset|revert|revert-layer|default|and|or|not)$/i.test(
          name
        ),
      `Expected a usable CSS container name`
    )
    .optional(),
  breakpoints: z.array(
    z.strictObject({ minWidth: nonnegative, options: optionsSchema })
  ),
})
const recipeSchema = optionsSchema.extend({ responsive: responsive.optional() })
export const configSchema = recipeSchema.extend({
  contexts: ownRecord(recipeSchema).optional(),
})
const anchorSchema = z.strictObject({
  family: z.string().min(1),
  weight: positive,
  style: z.enum([`normal`, `italic`]),
  synthesis: z.enum([`none`, `oblique`]),
  resource: z.string().min(1),
  capHeight: positive,
  unitsPerEm: positive,
  xHeight: positive,
  appearance: z
    .strictObject({
      metric: z.literal(`latin-prose-ui-v1`),
      meanGlyphWidth: positive,
    })
    .optional(),
})
// Preserve provenance of both successful and rejected preparations. Validation
// does not re-run the asset compiler or turn supplied metadata into paint proof.
const sourceIdentitySchema = z.strictObject({
  family: z.string(),
  weight: z.number().finite(),
  style: z.enum([`normal`, `italic`]),
  resource: z.string(),
  instance: z.enum([`static`, `variable`, `collection`]),
})
const inputSourceSchema = z.discriminatedUnion(`status`, [
  z.strictObject({
    status: z.literal(`ready`),
    sourceFamily: z.string(),
    family: z.string(),
    css: z.string(),
    faces: z.array(
      z.strictObject({
        resource: z.string(),
        provenance: sourceIdentitySchema,
        measurement: anchorSchema,
      })
    ),
  }),
  z.strictObject({
    status: z.literal(`unverified`),
    sourceFamily: z.string(),
    css: z.literal(``),
    reason: z.string(),
    requested: z.array(sourceIdentitySchema),
  }),
])
const preparedFaceSchema = z.strictObject({
  source: sourceIdentitySchema,
  resource: z.string(),
  measurement: anchorSchema,
  metrics: z
    .strictObject({
      ascent: z.number().finite(),
      descent: z.number().finite(),
      lineGap: z.number().finite(),
    })
    .optional(),
})
const preparedReadyFields = {
  status: z.literal(`ready`),
  sourceFamily: z.string(),
  family: z.string(),
  faces: z.array(preparedFaceSchema),
}
const preparedUnverifiedSchema = z.strictObject({
  status: z.literal(`unverified`),
  sourceFamily: z.string(),
  reason: z.string(),
  requested: z.array(sourceIdentitySchema),
})
const preparedBlockSchema = z.discriminatedUnion(`status`, [
  z.strictObject({
    ...preparedReadyFields,
    geometry: z.literal(`symmetric-block-v1`),
  }),
  preparedUnverifiedSchema,
])
const preparedSourceSchema = z.discriminatedUnion(`status`, [
  z.strictObject({
    ...preparedReadyFields,
    block: preparedBlockSchema.optional(),
    input: inputSourceSchema.optional(),
  }),
  preparedUnverifiedSchema,
])
export const projectSchema = z.strictObject({
  config: configSchema,
  measurements: z
    .strictObject({
      reference: z
        .strictObject({
          family: z.string(),
          context: z.string(),
          lineHeights: ownRecord(positive),
        })
        .optional(),
      fonts: z.array(anchorSchema).optional(),
      inputSources: z.array(inputSourceSchema).optional(),
      preparedSources: z.array(preparedSourceSchema).optional(),
    })
    .optional(),
})
/** Reject malformed snapshots; absent evidence remains absent. */
export function parseTypographyProject(input: unknown): TypographyProject {
  return projectSchema.parse(input) as TypographyProject
}
