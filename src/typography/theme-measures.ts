export interface ThemeMeasureOptions {
  /** Familiar reference sizing, as in typography.js. */
  baseFontSize?: `${number}px`
  /** Body baseline advance as a multiple of reference size. */
  baseLineHeight?: number
  /** Heading baseline advance as a multiple of its scaled reference size. */
  headerLineHeight?: number
  /** Ratio of the step-one heading size to the base reference size. */
  scaleRatio?: number
}

export interface TextMeasure {
  /** Inter-reference size, in CSS pixels. */
  fontSize: number
  /** Absolute baseline advance, in CSS pixels. */
  lineHeight: number
}

/** Resolve numeric theme measures independently of fonts and component CSS. */
export function resolveThemeMeasures(options: ThemeMeasureOptions = {}) {
  const baseFontSize = Number.parseFloat(options.baseFontSize ?? `16px`)
  const baseLineHeight = options.baseLineHeight ?? 1.45
  const headerLineHeight = options.headerLineHeight ?? 1.1
  const scaleRatio = options.scaleRatio ?? 2
  const scale = (step = 0) => baseFontSize * scaleRatio ** step

  return {
    baseFontSize,
    baseLineHeight,
    headerLineHeight,
    scaleRatio,
    body: {
      fontSize: baseFontSize,
      lineHeight: baseFontSize * baseLineHeight,
    } satisfies TextMeasure,
    scale,
    rhythm: (multiplier = 1) => multiplier * baseFontSize,
    heading: (step: number): TextMeasure => {
      const fontSize = scale(step)
      return { fontSize, lineHeight: fontSize * headerLineHeight }
    },
  }
}
