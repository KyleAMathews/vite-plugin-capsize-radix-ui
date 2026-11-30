# Responsive edge audit: design grammar before gap repair

Trigger: focused gap run found five gaps in one function, responsivePatches.
The untouched raw report remains in edges-gaps-final/. Four gaps need legal
validation histories; one exposes unnecessary internal index state. This note
precedes those added histories and the main agent's production simplification.

Preservation relation: same public Typography snapshots, source identities and
query order at construction/context/atWidth checkpoints, under ES2020 target
semantics (Array.sort has specified stable tie order since ES2019). Public
freedoms include helper representation and CSS whitespace. Authored equal
minimums retain author order; source arrays must not be mutated. Existing77
checks passed before the production refactor using seed20261124, including
reversed/equal schedules and exact source identity.

Parts and jobs:
- Authored patch array: determines author order at equal minimums; differing
  base-size/font patches at one minimum distinguish it.
- Minimum: decides eligibility; below/equal/above widths distinguish inclusion.
- Context scalar base: supplies values before a schedule applies; width0
  distinguishes the selected reading context from the shared base.
- Context schedule: replaces the shared schedule when explicitly authored;
  widths between their different first minimums distinguish replacement.
- Source evidence: preserves resource/provenance through snapshot construction;
  a dropped font/prepared record changes ready status and resource IDs.
- Internal stored index: read only by the tie comparator and never emitted from
  Typography snapshots or queries. Stable native sort retains the same public
  order without it; no new public metadata promise should be invented for it.
- Finite/nonnegative minimum validation: prevents an invalid CSS boundary from
  being returned; zero/-zero fit, a negative or nonfinite minimum does not.

Reduction: replace map-with-index plus min/index sort with sort of a shallow
copied authored array by minimum. Stable ties supply the same observations;
copying preserves input. This removes the internal index and tie branch rather
than moving them to another helper. Parent accepted and is making this change.
The independent fieldwise-max model retains author position because that is a
semantic input distinction, rather than production's removed stored state.

Comparison in both directions: the old and reduced forms allow the same public
snapshot/query order for finite minima under stable sort; internal index
objects differ, and they are not public Typography results. The following
same-seed run will check generated reversed/equal/minimum histories again.
No law, prior history, numeric tolerance or budget is removed.

Adjacent forms considered: explicit min/index records (old, extra state);
copy+stable native sort (selected, no stored index); threshold groups retaining
within-group array order (same laws, more machinery). A scalar helper exposing
internal map indices is not a public requirement and would freeze an incidental
representation. No formal model is needed for this pure stable ordering step.

The four validation gaps will be repaired by a finite registered property over
zero, signed zero, positive/fractional/subnormal/max-finite, negative and
nonfinite minimums. It will check selection at the minimum and below, returned
query length and RangeError on invalid minimums. This strengthens the existing
responsive input boundary; no new typography aesthetic or fallback policy is
introduced. Limits remain API snapshots/metadata rather than browser subnormal
layout, all CSS spellings or arbitrary malformed object structure.

Second gap run:23mutants,20kills,three extra-work reports in the same validator.
The histories now reach invalid minima, but one late catch merged constructor
failure with a later responsiveVariants/atWidth failure. Removing validation at
construction could therefore be hidden by later validation. The adopted law
already says invalid minima fail before returning a theme; this is a missing
checkpoint, not a new performance contract. Add an immediate constructor-return
observation and keep later query/snapshot observations separate. No model state
or history is removed. Parts now explicitly distinguish construction receipt
from later helper results; an invalid recipe returning once distinguishes them.
This strengthens enforcement of the same named validation law and should kill
the three effects semantically without introducing a work ratio.
