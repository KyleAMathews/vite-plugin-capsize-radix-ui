export interface FaceBounds {
  above: number
  below: number
  known: boolean
}

export interface ProfileBounds {
  above: number
  below: number
}

export interface ProfileAssessment {
  status: `compatible` | `requires-larger-profile` | `unverified`
}

/** Assess measured outlines; unknown coverage cannot certify a font. */
export function assessVerticalProfile(
  faces: readonly FaceBounds[],
  profile: ProfileBounds
): ProfileAssessment {
  if (!faces.length || faces.some((face) => !face.known)) {
    return { status: `unverified` }
  }
  if (
    faces.some(
      (face) => face.above > profile.above || face.below > profile.below
    )
  ) {
    return { status: `requires-larger-profile` }
  }
  return { status: `compatible` }
}
