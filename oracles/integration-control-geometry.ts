import {
  observeSourceText,
  type SourceTextAnchor,
} from "./source-text-observation"

export function controlGeometry(scope: Element) {
  const catalog = (window as unknown as { __oracleAnchors: SourceTextAnchor[] })
    .__oracleAnchors
  const cases = [...scope.querySelectorAll(`[data-control-case]`)]
    .filter(
      (el) => el.closest(`[data-control-specimens]`)?.parentElement === scope
    )
    .map((el) => {
      const key = el.getAttribute(`data-control-case`)!,
        kind = key.split(`-`)[1]
      const frame =
        el.closest(`.rt-TextFieldRoot`) ||
        el.querySelector(`.MuiInputBase-root`) ||
        el
      const label = el.querySelector(`[data-control-label]`)
      const text =
        label ||
        (kind === `input`
          ? el.matches(`input`)
            ? el
            : el.querySelector(`input`)
          : el)!
      const b = frame.getBoundingClientRect(),
        t = text.getBoundingClientRect(),
        cs = getComputedStyle(text)
      const family = cs.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim()
      const observed = observeSourceText(text, catalog)
      return {
        el,
        key,
        kind,
        frame,
        label,
        text,
        b,
        t,
        cs,
        family,
        observed,
      }
    })
  return cases.map(({ key, frame, label, b, t, cs, observed }) => {
    const lowercase = observed.measurement.lowercase
    const marker = label?.querySelector(`[data-control-baseline]`),
      baseline = marker?.getBoundingClientRect().top
    const ordinary = scope.querySelector(
      `[data-ordinary-control="${key.split(`-`)[0]}"] .MuiSelect-select`
    )
    const ordinaryStyle = ordinary ? getComputedStyle(ordinary) : null
    return {
      ordinary: ordinaryStyle
        ? {
            display: ordinaryStyle.display,
            overflow: ordinaryStyle.overflow,
            textOverflow: ordinaryStyle.textOverflow,
            whiteSpace: ordinaryStyle.whiteSpace,
          }
        : null,
      key,
      lowercase,
      measurement: observed.measurement,
      height: b.height,
      size: parseFloat(cs.fontSize),
      line: parseFloat(cs.lineHeight),
      referenceLine: parseFloat(getComputedStyle(frame).lineHeight),
      family: cs.fontFamily,
      weight: cs.fontWeight,
      adjust: cs.fontSizeAdjust,
      baseline: baseline === undefined ? null : baseline - b.top,
      above: baseline === undefined ? null : baseline - t.top,
      below: baseline === undefined ? null : t.bottom - baseline,
      marginStart: parseFloat(cs.marginBlockStart),
      marginEnd: parseFloat(cs.marginBlockEnd),
      labelHeight: t.height,
    }
  })
}
