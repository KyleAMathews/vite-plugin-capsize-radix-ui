import type { TypographyOptions } from "../src/typography/typography"
import { options as base } from "./native-control-size-options"
export const optionsFor = (deeper: boolean) =>
  ({
    ...base,
    profile: deeper
      ? { above: 1.5, below: 0.5, bleed: 2 }
      : { above: 1, below: 0, bleed: 0 },
  }) satisfies TypographyOptions
