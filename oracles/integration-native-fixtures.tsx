import { ControlSpecimens } from "./integration-controls-fixture"
import { restoreMuiCallback } from "./mui-callback-packets"
import React from "react"
import * as R from "@radix-ui/themes"
import "@radix-ui/themes/styles.css"
import {
  ThemeProvider,
  createTheme,
  Typography as Text,
  Stack,
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  Menu,
  Dialog,
  DialogTitle,
} from "@mui/material"
import type { CompiledThemes } from "./integration-compiler"

import type { IntegrationPlan } from "./integration-plan"
import { integrationContextId, type IntegrationHost } from "./integration-hosts"

const native = [0, 4, 8, 12, 16, 24, 32, 40, 48, 64]
function Composition({
  host,
  h,
  flow = false,
  defaultText = false,
}: {
  host: `radix` | `mui`
  h: IntegrationPlan
  flow?: boolean
  defaultText?: boolean
}) {
  // An empty inline with the line's own font and line height: it has the
  // strut's box, so it cannot grow the line it marks (inlineBaseline). It sits
  // before each line's span, not inside it: Chromium splits an inline's client
  // rects around an empty child, which the line count would read as a wrap.
  const marker = <span data-composition-baseline />

  const lines = (
    <>
      {marker}
      <span data-composition-line style={{ whiteSpace: `nowrap` }}>
        Ågypqj
      </span>
      <br />
      {marker}
      <span data-composition-line style={{ whiteSpace: `nowrap` }}>
        Another line gjpq
      </span>
    </>
  )
  return host === `radix` ? (
    <R.Flex
      direction="column"
      gap="4"
      p="4"
      className={flow ? `type-flow` : undefined}
      data-composition={defaultText ? `flow-default` : flow ? `flow` : `native`}
    >
      <R.Heading size="7" mb={String(h.margin) as R.HeadingProps[`mb`]}>
        {lines}
      </R.Heading>
      <R.Text as="p" size={defaultText ? undefined : `3`}>
        {lines}
      </R.Text>
    </R.Flex>
  ) : (
    <Stack spacing={2} sx={{ p: 2 }} data-composition>
      <Text component="h1" variant="h1" gutterBottom>
        {lines}
      </Text>
      <Text component="p" variant="body1">
        {lines}
      </Text>
    </Stack>
  )
}
// Native identity and semantic HTML rank are independent. Exercise every
// supported variant inside both managed wrappers, not only isolated components.
function ManagedRoles({ host }: { host: `radix` | `mui` }) {
  const tags = [`h1`, `h2`, `h3`, `h4`, `h5`, `h6`] as const,
    bodies = [
      `body1`,
      `body2`,
      `subtitle1`,
      `subtitle2`,
      `caption`,
      `button`,
      `overline`,
    ] as const
  return (
    <>
      {host === `radix` && (
        <>
          {([`normal`, `start`, `end`, `both`, `responsive`] as const).map(
            (trim) => {
              const value =
                trim === `responsive`
                  ? { initial: `normal` as const, xs: `both` as const }
                  : trim
              return (
                <React.Fragment key={trim}>
                  <R.Text
                    as="p"
                    size="3"
                    trim={value}
                    data-native-role={`trim-${trim}-body`}
                  >
                    Hgyp
                  </R.Text>
                  <R.Heading
                    size="7"
                    trim={value}
                    data-native-role={`trim-${trim}-heading`}
                  >
                    Hgyp
                  </R.Heading>
                </React.Fragment>
              )
            }
          )}
          <R.Text as="p" data-native-role="default-body">
            Hgyp
          </R.Text>
          <R.Text as="div" data-native-role="default-div">
            Hgyp
          </R.Text>
          <R.Heading data-native-role="default-heading">Hgyp</R.Heading>
          <R.Text as="div" size="7">
            <R.Text as="p" data-native-role="inherited-body">
              Hgyp
            </R.Text>
          </R.Text>
        </>
      )}
      {([`flow`, `prose`] as const).map((context) => (
        <div
          key={context}
          className={`type-${context}`}
          data-managed-roles={context}
        >
          {host === `radix` && (
            <>
              <R.Text as="p" data-native-role={`${context}-default-body`}>
                Hgyp
              </R.Text>
              <R.Text as="div" data-native-role={`${context}-default-div`}>
                Hgyp
              </R.Text>
              <R.Heading data-native-role={`${context}-default-heading`}>
                Hgyp
              </R.Heading>
              <R.Text as="div" size="7">
                <R.Text as="p" data-native-role={`${context}-inherited-body`}>
                  Hgyp
                </R.Text>
              </R.Text>
            </>
          )}
          {host === `radix` ? (
            Array.from({ length: 9 }, (_, index) => (
              <React.Fragment key={index}>
                <R.Text
                  as="p"
                  size={String(index + 1) as R.TextProps[`size`]}
                  data-native-role={`${context}-body-${index}`}
                >
                  Hgyp
                </R.Text>
                {tags.map((tag) => (
                  <R.Heading
                    key={tag}
                    as={tag}
                    size={String(index + 1) as R.HeadingProps[`size`]}
                    data-native-role={`${context}-${tag}-heading-${index}`}
                  >
                    Hgyp
                  </R.Heading>
                ))}
              </React.Fragment>
            ))
          ) : (
            <>
              {bodies.map((variant) => (
                <Text
                  key={variant}
                  variant={variant}
                  component="p"
                  data-native-role={`${context}-${variant}`}
                >
                  Hgyp
                </Text>
              ))}
              {tags.map((variant) =>
                tags.map((tag) => (
                  <Text
                    key={`${variant}-${tag}`}
                    variant={variant}
                    component={tag}
                    data-native-role={`${context}-${tag}-${variant}`}
                  >
                    Hgyp
                  </Text>
                ))
              )}
            </>
          )}
        </div>
      ))}
    </>
  )
}
export function Host({
  host,
  h,
  themes,
  id,
  nested,
}: {
  host: `radix` | `mui`
  h: IntegrationPlan
  themes: CompiledThemes
  id: string
  nested?: React.ReactNode
}) {
  const t = themes[id],
    m = t.mui,
    r = t.radix
  const heading = (
      <>
        Agypqj
        <br />
        Ågjpqy
      </>
    ),
    body = (
      <>
        Agypqj
        <br />
        Ågjpqy
      </>
    )
  const children = !id.endsWith(`main`) ? (
    host === `radix` ? (
      <>
        <R.Text as="p" size="3" data-role="body">
          Hgyp
        </R.Text>
        <R.Flex gap="4" data-layout="context">
          <span>A</span>
          <span>B</span>
        </R.Flex>
      </>
    ) : (
      <>
        <Text component="p" variant="body1" data-role="body">
          Hgyp
        </Text>
        <Stack direction="row" spacing={2} data-layout="context">
          <span>A</span>
          <span>B</span>
        </Stack>
      </>
    )
  ) : host === `radix` ? (
    <>
      <R.Text as="p" size="3" data-role="body">
        {body}
      </R.Text>
      <R.Heading as="h1" size="7" data-role="heading">
        {heading}
      </R.Heading>
      <R.Code size="3" data-role="code">
        Hgyp
      </R.Code>
      <R.Button size="3" data-role="button">
        <span className="type-control-label">Hgyp</span>
      </R.Button>
      <R.TextField.Root size="3" data-role="input" defaultValue="Hgyp" />
      <R.Select.Root size="3" defaultValue="one">
        <R.Select.Trigger data-role="select" />
        <R.Select.Content {...(r.status === `ready` ? r.portalProps : {})}>
          <R.Select.Item value="one">One</R.Select.Item>
        </R.Select.Content>
      </R.Select.Root>
      <R.Flex
        direction="column"
        gap={
          (h.responsive
            ? { initial: String(h.gap), xs: `5` }
            : String(h.gap)) as R.FlexProps[`gap`]
        }
        p="4"
        data-layout="stack"
      >
        <div data-child="a">A</div>
        <div data-child="b">B</div>
      </R.Flex>
      <R.Grid columns="2" gap="4" p="2" data-layout="grid">
        <div>A</div>
        <div>B</div>
      </R.Grid>
      <R.Box ml={String(h.margin) as R.BoxProps[`ml`]} data-layout="margin">
        M
      </R.Box>
      {Array.from({ length: 9 }, (_, i) => (
        <R.Flex
          key={i}
          gap={String(i + 1) as R.FlexProps[`gap`]}
          data-space={i + 1}
        >
          <span>A</span>
          <span>B</span>
        </R.Flex>
      ))}
      {h.portal && (
        <R.Dialog.Root open>
          <R.Dialog.Content
            {...(r.status === `ready` ? r.portalProps : {})}
            data-portal={id}
            aria-describedby={undefined}
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <R.Dialog.Title size="7" data-role="portal-heading">
              Hgyp
            </R.Dialog.Title>
            <R.Flex gap="4" data-layout="portal">
              <span>A</span>
              <span>B</span>
            </R.Flex>
          </R.Dialog.Content>
        </R.Dialog.Root>
      )}
    </>
  ) : (
    <>
      <Text component="p" variant="body1" data-role="body">
        {body}
      </Text>
      <Text component="h1" variant="h1" data-role="heading">
        {heading}
      </Text>
      <Text component="code" data-role="code">
        Hgyp
      </Text>
      <Button data-role="button">
        <span className="type-control-label">Hgyp</span>
      </Button>
      <TextField data-role="input" defaultValue="Hgyp" />
      <Select data-role="select" value="one">
        <MenuItem value="one">One</MenuItem>
      </Select>
      <Stack
        spacing={
          h.responsive ? { xs: native[h.gap] / 8, sm: 3 } : native[h.gap] / 8
        }
        sx={{ p: 2 }}
        data-layout="stack"
      >
        <div data-child="a">A</div>
        <div data-child="b">B</div>
      </Stack>
      <Box
        data-layout="grid"
        sx={{ display: `grid`, gridTemplateColumns: `1fr 1fr`, gap: 2, p: 1 }}
      >
        <div>A</div>
        <div>B</div>
      </Box>
      <Box
        data-layout="margin"
        sx={{ ml: (Math.sign(h.margin) * native[Math.abs(h.margin)]) / 8 }}
      >
        M
      </Box>
      {Array.from({ length: 9 }, (_, i) => (
        <Box
          key={i}
          sx={{ display: `flex`, gap: native[i + 1] / 8 }}
          data-space={i + 1}
        >
          <span>A</span>
          <span>B</span>
        </Box>
      ))}
      {h.portal && (
        <Dialog
          open
          hideBackdrop
          disableAutoFocus
          disableEnforceFocus
          disableRestoreFocus
          transitionDuration={0}
          slotProps={{
            paper: {
              "data-portal": id,
            } as React.HTMLAttributes<HTMLDivElement>,
          }}
        >
          <span className="type-control-label" data-portal-label={id}>
            Hgyp
          </span>
          <DialogTitle variant="h1" data-role="portal-heading">
            Hgyp
          </DialogTitle>
          <Stack direction="row" spacing={2} data-layout="portal">
            <span>A</span>
            <span>B</span>
          </Stack>
        </Dialog>
      )}
    </>
  )
  const variants = id.endsWith(`main`)
    ? host === `radix`
      ? Array.from({ length: 9 }, (_, i) => (
          <React.Fragment key={i}>
            <R.Text
              as="p"
              size={String(i + 1) as R.TextProps[`size`]}
              data-native-role={`body-${i}`}
            >
              Hgyp
            </R.Text>
            <R.Heading
              size={String(i + 1) as R.HeadingProps[`size`]}
              data-native-role={`heading-${i}`}
            >
              Hgyp
            </R.Heading>
          </React.Fragment>
        ))
      : (
          [
            `body1`,
            `body2`,
            `subtitle1`,
            `subtitle2`,
            `caption`,
            `button`,
            `overline`,
            `h1`,
            `h2`,
            `h3`,
            `h4`,
            `h5`,
            `h6`,
          ] as const
        ).map((variant) => (
          <Text key={variant} variant={variant} data-native-role={variant}>
            Hgyp
          </Text>
        ))
    : null
  const menu =
    host === `mui` && id.endsWith(`main`) && h.portal ? (
      <Menu
        open
        anchorReference="anchorPosition"
        anchorPosition={{ top: 0, left: 0 }}
        disableAutoFocus
        disableEnforceFocus
        disableRestoreFocus
        transitionDuration={0}
        slotProps={{
          paper: { [`data-menu`]: id } as React.HTMLAttributes<HTMLDivElement>,
        }}
      >
        <MenuItem data-menu-role={id}>
          <span className="type-control-label" data-menu-label={id}>
            Hgyp
          </span>
        </MenuItem>
      </Menu>
    ) : null
  const style = (
    <style id={`styles-${id}`}>
      {host === `radix` ? (r.status === `ready` ? r.css : ``) : t.css}
    </style>
  )
  return host === `radix` ? (
    <R.Theme {...(r.status === `ready` ? r.rootProps : {})}>
      <section id={id}>
        {style}
        {children}
        {variants}
        {h.controls && <ControlSpecimens host={host} />}
        {id.endsWith(`main`) && <Composition host={host} h={h} />}
        {id.endsWith(`main`) && <ManagedRoles host={host} />}
        {id.endsWith(`main`) && <Composition host={host} h={h} flow />}
        {id.endsWith(`main`) && (
          <Composition host={host} h={h} flow defaultText />
        )}
        {menu}
        {nested}
      </section>
    </R.Theme>
  ) : m.status === `ready` ? (
    <ThemeProvider
      theme={createTheme({
        ...restoreMuiCallback(m.options),
        breakpoints: {
          values: { xs: 0, sm: 520, md: 900, lg: 1200, xl: 1536 },
        },
      })}
    >
      <section className={`scope-${id}`} id={id}>
        {style}
        {children}
        {variants}
        {h.controls && <ControlSpecimens host={host} />}
        {id.endsWith(`main`) && <Composition host={host} h={h} />}
        {id.endsWith(`main`) && <ManagedRoles host={host} />}
        {menu}
        {nested}
      </section>
      {id === `mui-main` && (
        <div data-isolated={id}>
          {h.controls && <ControlSpecimens host="mui" />}
          <Text data-isolated-role="body" variant="body1" component="p">
            Hgyp
          </Text>
          <Text data-isolated-role="heading" variant="h1" component="h1">
            Hgyp
          </Text>
          <Text data-isolated-role="code" component="code">
            Hgyp
          </Text>
          <Button data-isolated-role="button">
            <span className="type-control-label" data-isolated-label={id}>
              Hgyp
            </span>
          </Button>
          <TextField data-isolated-role="input" defaultValue="Hgyp" />
          <Select data-isolated-role="select" value="one">
            <MenuItem value="one">One</MenuItem>
          </Select>
        </div>
      )}
    </ThemeProvider>
  ) : null
}

type FixtureProps = Omit<React.ComponentProps<typeof Host>, `host`>
const integrationFixtures = {
  radix: (props: FixtureProps) => <Host {...props} host="radix" />,
  mui: (props: FixtureProps) => <Host {...props} host="mui" />,
} satisfies Record<IntegrationHost, React.ComponentType<FixtureProps>>

// Main/neighbor roots and nested scopes share registration. Native fixtures
// decide where their child belongs inside the receiving provider, not its theme.
export function RegisteredIntegrationFixture({
  host,
  ...props
}: Omit<FixtureProps, `nested`> & { host: IntegrationHost }) {
  const Fixture = integrationFixtures[host]
  const nested = props.id.endsWith(`main`) ? (
    <Fixture
      {...props}
      id={integrationContextId(host, `nested`)}
      h={{
        ...props.h,
        base: 14,
        leading: 1.5,
        normal: false,
        referenceMode: `custom-complete`,
        density: 1,
        portal: false,
      }}
    />
  ) : null
  return <Fixture {...props} nested={nested} />
}
