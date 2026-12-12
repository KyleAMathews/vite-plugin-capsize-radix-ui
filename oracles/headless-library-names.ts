// The unstyled libraries the headless integration oracle receives through, and
// the widgets each renders (oracles/headless-library-hosts.tsx). Kept free of
// React imports so the oracle can read them in Node.
export const libraryHosts = [`react-aria`, `headless-ui`, `ark-ui`] as const
export type LibraryHost = (typeof libraryHosts)[number]
export const isLibraryHost = (host: string): host is LibraryHost =>
  (libraryHosts as readonly string[]).includes(host)

// The widgets every library host renders, with the role each must receive.
// Native-button triggers carry controlProps (a control); other text inherits
// the body; both resolve to the body reference tuple in the oracle's model.
// Dialog titles render as the page heading (h1), dialog bodies as body text.
export const libraryWidgets = [
  `select-trigger`,
  `tab`,
  `checkbox-label`,
  `menu-item`,
  `dialog-title`,
  `dialog-body`,
] as const
