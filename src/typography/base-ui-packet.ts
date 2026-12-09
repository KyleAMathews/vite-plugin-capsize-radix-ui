import { controlFocusStyles } from "./control-focus"
import { scopeStyles } from "./scope-styles"
import type { Typography, StylesheetOptions } from "./typography"

// Internal packet assembly shared by the full Base UI and scalar shadcn paths.
export function baseUIThemePacket(
  typography: Typography,
  {
    className = `typography`,
    density = 1,
  }: { className?: string; density?: number },
  stylesheet: (options: StylesheetOptions) => string
) {
  if (typography.referenceStatus.status !== `ready`)
    return {
      status: `unverified` as const,
      missingSizes: typography.referenceStatus.missingSizes,
    }
  const scope = `:scope`
  // The editor is the input line box; margins keep the frame at its former
  // editor height (the frame's content, else the body line height).
  const box = typography.inputLineBoxCSS(3)
  const editor = box
    ? `height: ${box};
  line-height: ${box};
  margin-block-start: max(0px, round(nearest, calc((var(--type-input-editor-height, var(--type-line-height-3)) - ${box}) / 2), 1px));
  margin-block-end: max(0px, calc(var(--type-input-editor-height, var(--type-line-height-3)) - ${box} - round(nearest, calc((var(--type-input-editor-height, var(--type-line-height-3)) - ${box}) / 2), 1px)));`
    : `height: var(--type-input-editor-height, var(--type-line-height-3));
  line-height: normal;`
  return {
    status: `ready` as const,
    rootProps: { className, "data-typography-scope": `` },
    portalProps: { className, "data-typography-scope": `` },
    controlProps: { className: `type-control` },
    frameProps: { className: `type-control-frame` },
    inputProps: { className: `type-control type-control-input` },
    labelProps: { className: `type-control-label` },
    css: `${stylesheet({ adapter: `base-ui`, scope: `.${className}`, density })}\n${scopeStyles(
      `.${className}`,
      `${scope} :where(.type-control) {
  font: inherit;
  font-size-adjust: inherit;
  color: inherit;
}
${scope} :where(.type-control-frame) {
  display: inline-flex;
  align-items: center;
}
${controlFocusStyles()}
${scope} :where(input.type-control-input:is(:not([type]),[type="text"])) {
  ${editor}
  position: relative;
  top: var(--type-input-offset, 0px);
}
`
    )}`,
  }
}
