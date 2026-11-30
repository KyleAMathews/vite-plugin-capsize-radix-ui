// Evidence is semantic data. Required records and values matter; object key
// order, record order and additional diagnostic fields do not.
type Face = {
  weight: number
  style: string
  status: string
  resource: string | null
}
type Role = {
  role: string
  family: string
  status: string
  faces: readonly Face[]
}
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === `object` && !Array.isArray(value)
const status = (value: unknown) => value === `ready` || value === `unverified`
export function normalizationEvidenceMatches(
  actual: unknown,
  expected: readonly Role[]
) {
  if (
    !Array.isArray(actual) ||
    !actual.every(
      (row) =>
        record(row) &&
        typeof row.role === `string` &&
        typeof row.family === `string` &&
        status(row.status) &&
        Array.isArray(row.faces) &&
        row.faces.every(
          (face) =>
            record(face) &&
            typeof face.weight === `number` &&
            typeof face.style === `string` &&
            status(face.status) &&
            (face.resource === null || typeof face.resource === `string`)
        )
    )
  )
    return false
  const rows = actual as Role[]
  return expected.every((role) => {
    const matches = rows.filter((row) => row.role === role.role)
    return (
      matches.length > 0 &&
      matches.every(
        (row) =>
          row.family === role.family &&
          row.status === role.status &&
          role.faces.every((face) => {
            const matches = row.faces.filter(
              (candidate) =>
                candidate.weight === face.weight &&
                candidate.style === face.style
            )
            return (
              matches.length > 0 &&
              matches.every(
                (candidate) =>
                  candidate.status === face.status &&
                  candidate.resource === face.resource
              )
            )
          })
      )
    )
  })
}
