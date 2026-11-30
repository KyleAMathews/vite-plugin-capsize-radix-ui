// Receiving-harness identities only. Expected hosts/native mappings remain in
// the independent oracle; this list cannot decide which obligations exist.
export const integrationHosts = [`radix`, `mui`] as const
export type IntegrationHost = (typeof integrationHosts)[number]
export const integrationContexts = [`main`, `neighbor`, `nested`] as const
export const integrationRootContexts = integrationContexts.filter(
  (context) => context !== `nested`
)
export function integrationContextId(host: IntegrationHost, context: string) {
  return `${host}-${context}`
}
