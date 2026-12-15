export function sampleDecoration() {
  const rect = (el: Element) => {
    const r = el.getBoundingClientRect()
    return {
      left: r.left,
      right: r.right,
      top: r.top,
      bottom: r.bottom,
      width: r.width,
      height: r.height,
    }
  }
  const margins = (el: Element) => {
    const s = getComputedStyle(el)
    return [s.marginTop, s.marginRight, s.marginBottom, s.marginLeft].map(
      parseFloat
    )
  }
  const prose = (id: string) => {
    const el = document.getElementById(id)!
    return { height: rect(el).height, margins: [...el.children].map(margins) }
  }
  const badge = document.getElementById(`status-badge`)!
  return {
    defaultMargins: [
      `default-paragraph`,
      `default-heading`,
      `default-root-paragraph`,
      `default-root-heading`,
    ].map((id) => margins(document.getElementById(id)!)),
    // The same element without the wrapper's own reset: the flow spacing a
    // plain element gets in that place.
    flowMargins: [
      `default-paragraph`,
      `default-heading`,
      `default-root-paragraph`,
      `default-root-heading`,
    ].map((id) => {
      const el = document.getElementById(id)!
      el.classList.remove(`demo-headless-text`)
      const m = margins(el)
      el.classList.add(`demo-headless-text`)
      return m
    }),
    explicitFlowMargins: [`explicit-paragraph`, `explicit-heading`].map(
      (id) => {
        const el = document.getElementById(id)!
        el.classList.remove(`demo-headless-text`)
        const m = margins(el)
        el.classList.add(`demo-headless-text`)
        return m
      }
    ),
    outsideMargins: [`outside-paragraph`, `outside-heading`].map((id) =>
      margins(document.getElementById(id)!)
    ),
    explicitMargins: [`explicit-paragraph`, `explicit-heading`].map((id) =>
      margins(document.getElementById(id)!)
    ),
    badgeStyle: {
      align: getComputedStyle(badge).alignItems,
      gap: parseFloat(getComputedStyle(badge).gap),
    },
    wrapperProse: prose(`wrapper-prose`),
    rawProse: prose(`raw-prose`),
    badge: rect(badge),
    dot: rect(badge.querySelector(`.badge-dot`)!),
    label: rect(badge.querySelector(`[data-status-label]`)!),
  }
}
