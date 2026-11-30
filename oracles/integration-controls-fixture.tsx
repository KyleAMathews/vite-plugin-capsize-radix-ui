import React from "react"
import * as R from "@radix-ui/themes"
import { Button, TextField, Select, MenuItem } from "@mui/material"

// Only native construction differs. Measurement and the oracle's placement
// model are shared by every host and every supported label receiver.
export function ControlSpecimens({ host }: { host: `radix` | `mui` }) {
  const label = (
    <span className="type-control-label" data-control-label>
      <span
        data-control-baseline
        style={{
          display: `inline`,
          fontSize: 0,
          lineHeight: 0,
          fontSizeAdjust: `none`,
          verticalAlign: `baseline`,
        }}
      />
      Ågypqj
    </span>
  )
  const icon = (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 4v16M4 12h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )
  return (
    <div
      data-control-specimens
      style={{
        display: `flex`,
        flexDirection: `column`,
        alignItems: `flex-start`,
        gap: 12,
      }}
    >
      {([1, 2, 3] as const).map((size) => {
        const id = (kind: string) => ({
          "data-control-case": `${size}-${kind}`,
        })
        const ms = ([`small`, `medium`, `large`] as const)[size - 1]
        return (
          <div
            key={size}
            style={{
              display: `flex`,
              alignItems: `center`,
              gap: 12,
              whiteSpace: `nowrap`,
            }}
          >
            {host === `radix` ? (
              <>
                <R.Button
                  size={String(size) as R.ButtonProps[`size`]}
                  variant="outline"
                  {...id(`button`)}
                >
                  {label}
                </R.Button>
                <R.Button
                  size={String(size) as R.ButtonProps[`size`]}
                  variant="outline"
                  {...id(`icon`)}
                >
                  {icon}
                  {label}
                </R.Button>
                <R.Select.Root
                  size={
                    String(size) as React.ComponentProps<
                      typeof R.Select.Root
                    >[`size`]
                  }
                  defaultValue="one"
                >
                  <R.Select.Trigger {...id(`select`)}>{label}</R.Select.Trigger>
                  <R.Select.Content>
                    <R.Select.Item value="one">Ågypqj</R.Select.Item>
                  </R.Select.Content>
                </R.Select.Root>
                <R.TextField.Root
                  size={
                    String(size) as React.ComponentProps<
                      typeof R.TextField.Root
                    >[`size`]
                  }
                  {...id(`input`)}
                  defaultValue="Ågypqj"
                  aria-label="Control geometry input"
                />
              </>
            ) : (
              <>
                <Button variant="outlined" size={ms} {...id(`button`)}>
                  {label}
                </Button>
                <Button
                  variant="outlined"
                  size={ms}
                  startIcon={icon}
                  {...id(`icon`)}
                >
                  {label}
                </Button>
                <Select
                  size={size === 1 ? `small` : `medium`}
                  value="one"
                  {...id(`select`)}
                  renderValue={() => label}
                >
                  <MenuItem value="one">Ågypqj</MenuItem>
                </Select>
                <Select
                  size={size === 1 ? `small` : `medium`}
                  value="one"
                  data-ordinary-control={size}
                >
                  <MenuItem value="one">
                    A very long ordinary selected value that should retain
                    native truncation behavior
                  </MenuItem>
                </Select>
                <TextField
                  variant="outlined"
                  size={size === 1 ? `small` : `medium`}
                  {...id(`input`)}
                  defaultValue="Ågypqj"
                  aria-label="Control geometry input"
                />
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}
