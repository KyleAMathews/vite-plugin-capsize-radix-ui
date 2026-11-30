// Exercise the visible Radix controls, including their portalled menus.
async function selectValue(page, trigger, value) {
  await trigger.click()
  await page
    .getByRole(`option`)
    .and(page.locator(`[data-value=${JSON.stringify(value)}]`))
    .click()
  await page.getByRole(`listbox`).waitFor({ state: `hidden` })
}

async function selectValues(page, trigger) {
  await trigger.click()
  await page.getByRole(`listbox`).waitFor()
  const values = await page
    .getByRole(`option`)
    .evaluateAll((items) => items.map((item) => item.dataset.value))
  await page.keyboard.press(`Escape`)
  await page.getByRole(`listbox`).waitFor({ state: `hidden` })
  await page.waitForFunction(
    (element) => document.activeElement === element,
    await trigger.elementHandle()
  )
  return values
}

module.exports = { selectValue, selectValues }
