export function missingTailPhase(control: string) {
  return /^missing-tail-(?:wrong|healthy)-(A-return|A|B)$/.exec(control)?.[1]
}
export function modifySource(source: string, control: string) {
  const assignment = `node.textContent = this.toString(options)`
  const guard = `if (typeof document === \`undefined\`) return`
  const constructor = `    responsivePatches(options.responsive)`
  const site = (text: string) => {
    if (source.split(text).length !== 2)
      throw Error(`Source control site changed: ` + text)
  }
  if (control === `native-reference-error`) {
    site(guard)
    return source.replace(
      guard,
      guard +
        `; throw new ReferenceError("CONTROL:actual-native-reference-error")`
    )
  }
  if (control === `native-style-guard`) {
    const selected = `const existing = document.getElementById(id),`
    site(selected)
    return source.replace(
      selected,
      `const selected = document.getElementById(id), existing = selected instanceof HTMLStyleElement ? selected : null,`
    )
  }
  if (control === `alias-comment` || control === `alias-wrong-h6`) {
    const returned = `return this.toString(options)`
    site(returned)
    return source.replace(
      returned,
      control === `alias-comment`
        ? `return "/* allowed alias serialization */ " + this.toString(options)`
        : `return this.toString(options) + " " + (options?.scope ?? ".typography") + " .type-prose h6{line-height:999px!important}"`
    )
  }
  const product = /^throw-(construct|inject)-(A-return|A|B)$/.exec(control)
  if (product) {
    const at = product[1] === `construct` ? constructor : guard
    site(at)
    return source.replace(
      at,
      `if ((globalThis as typeof globalThis & {__lifecyclePhase?:string}).__lifecyclePhase === ${JSON.stringify(product[2])}) throw new Error(${JSON.stringify(`CONTROL:${control}`)});\n` +
        at
    )
  }
  const wrong = /^missing-tail-wrong-(A-return|A|B)$/.exec(control)
  if (wrong || control === `product-wrong-family`) {
    site(assignment)
    const condition = wrong
      ? `(globalThis as typeof globalThis & {__lifecyclePhase?:string}).__lifecyclePhase === ${JSON.stringify(wrong[1])}`
      : `true`
    const declaration = wrong
      ? `line-height:999px!important`
      : `font-family:serif!important`
    return source.replace(
      assignment,
      `node.textContent = this.toString(options) + (${condition} ? "\\n" + (options?.scope ?? ".typography") + ${JSON.stringify(`{${declaration}}`)} : "")`
    )
  }
  if (
    [
      `clean`,
      `after-A`,
      `before-B-sensor`,
      `loader-quoted`,
      `loader-wrong-family`,
      `loader-missing-face`,
    ].includes(control) ||
    missingTailPhase(control)
  )
    return source
  site(assignment)
  if (control === `comment`)
    return source.replace(
      assignment,
      `node.textContent = "/* harmless live injection comment */\\n" + this.toString(options)`
    )
  if (control === `whitespace`)
    return source.replace(
      assignment,
      `node.textContent = "\\n  " + this.toString(options) + "\\n"`
    )
  if (control === `blank`)
    return source.replace(assignment, `node.textContent = ""`)
  if (control === `stale-B` || control === `stale-return`) {
    site(guard)
    return source.replace(
      guard,
      guard +
        `; const g=globalThis as typeof globalThis&{__surfaceInjectionCount?:number};const count=(g.__surfaceInjectionCount=(g.__surfaceInjectionCount??0)+1);if(count===${control === `stale-B` ? 2 : 3})return`
    )
  }
  if (control === `wrong-id`) {
    site(guard)
    return source.replace(guard, guard + `; id += "-wrong"`)
  }
  if (control === `duplicate`) {
    const text = `const existing = document.getElementById(id),`
    site(text)
    return source.replace(text, `const existing = null,`)
  }
  if (control === `replace-existing`) {
    const text = `node = existing ?? document.createElement(\`style\`)`,
      append = `if (!existing) document.head.append(node)`
    site(text)
    site(append)
    return source
      .replace(text, `node = document.createElement(\`style\`)`)
      .replace(
        append,
        `if (existing) existing.replaceWith(node); else document.head.append(node)`
      )
  }
  if (control === `wrong-scope`)
    return source.replace(
      assignment,
      `node.textContent = this.toString({...options, scope: \`.unselected\`})`
    )
  throw Error(`Unknown source control ` + control)
}
