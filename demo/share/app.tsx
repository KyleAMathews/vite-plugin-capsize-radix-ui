// Shared state for the two roots (the server-rendered landing and the
// client-only stack section), and the theme for a font choice.
import { useSyncExternalStore } from "react"
import { Typography } from "../../src/typography"
import {
  anchors,
  pairings,
  themeOptions,
  type ShareChoice,
  type ShareFonts,
} from "./fonts"

export const defaultChoice: ShareChoice = {
  body: pairings[0].body,
  heading: pairings[0].heading,
}

const themes = new Map<string, Typography>()
export function themeFor(fonts: ShareFonts, choice: ShareChoice) {
  const key = `${choice.body}|${choice.heading}`
  let theme = themes.get(key)
  if (!theme) {
    theme = new Typography(themeOptions(choice), { fonts: anchors(fonts) })
    themes.set(key, theme)
  }
  return theme
}

let current = defaultChoice
const listeners = new Set<() => void>()
export const choiceStore = {
  get: () => current,
  set(next: ShareChoice) {
    current = next
    for (const l of listeners) l()
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}
export const useChoice = () =>
  useSyncExternalStore(choiceStore.subscribe, choiceStore.get, choiceStore.get)
