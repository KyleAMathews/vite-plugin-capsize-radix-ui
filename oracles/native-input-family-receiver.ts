import { chromium } from "playwright"
import { createBrowserHost } from "./browser-history"
import { scopeToTest } from "./browser-launch"
import { bounded } from "./browser-test-scope"
// Tied to the running test (scopeToTest): its timeout closes the page.
const host = createBrowserHost(async () =>
  scopeToTest(
    await chromium.launch({
      headless: true,
      executablePath:
        process.env.CHROME_PATH ||
        `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
    })
  )
)
export async function closeInputFamilyReceiver() {
  await host.close()
}
// This receiver supplies fixed frames as adapters do. Native frame geometry
// and paint are checked on the actual Radix/MUI fixtures, not these selectors.
export async function receiveInputFamilyCSS(
  original: string,
  prepared: string,
  fonts: string,
  nested: string
) {
  const page = await (await host.get()).newPage()
  try {
    await page.setContent(`<!doctype html><html lang="en"><style>input{font:inherit;box-sizing:border-box;width:160px;height:32px} ${fonts} ${nested}</style><style id="theme"></style><main class="typography" data-typography-scope><article class="type-prose">
      <p id="prose">Agypqj <strong id="strong">bold</strong></p>
      <h1 id="heading">Heading <input class="type-control-input" id="headingInput" type="text" value="Agypqj"></h1>
      <input class="rt-TextFieldInput" id="radix" type="text" value="Agypqj">
      <input class="MuiInputBase-input" id="mui" type="text" value="Agypqj">
      <input class="type-control-input" id="base" value="Agypqj">
      <input class="type-control-input" id="email" type="email" value="a@example.test">
      <code id="code">code <span><input class="type-control-input" id="codeInput" type="text" value="Agypqj"></span></code>
      <pre id="pre">code block <input class="type-control-input" id="preInput" type="text" value="Agypqj"></pre>
      <section class="inner" data-typography-scope><p id="innerProse">Nested</p><input class="type-control-input" id="innerInput" type="text" value="Agypqj"></section>
    </article></main>`)
    const snapshot = async (css: string) =>
      bounded(
        `input snapshot`,
        page.evaluate(async (css) => {
          document.querySelector(`#theme`)!.textContent = css
          // Resolve the font selection first, then wait for its requested data faces.
          document.body.getBoundingClientRect()
          await document.fonts.ready
          return Object.fromEntries(
            [
              `prose`,
              `strong`,
              `heading`,
              `headingInput`,
              `radix`,
              `mui`,
              `base`,
              `email`,
              `code`,
              `codeInput`,
              `pre`,
              `preInput`,
              `innerProse`,
              `innerInput`,
            ].map((id) => {
              const node = document.getElementById(id)!,
                s = getComputedStyle(node)
              return [
                id,
                {
                  family: s.fontFamily,
                  size: s.fontSize,
                  line: s.lineHeight,
                  padding: s.padding,
                  margin: s.margin,
                  height: node.getBoundingClientRect().height,
                },
              ]
            })
          )
        }, css)
      )
    return {
      original: await snapshot(original),
      prepared: await snapshot(prepared),
    }
  } finally {
    await page.close()
  }
}
