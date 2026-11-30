# Shared integration receiving registration

This refactors the existing Radix/MUI integration harness under the adopted
shared role, profile, native-spacing, composition, scope, update and readiness
laws. No typography law, history domain or numerical tolerance changes.

Preservation relation: the same public geometry and readiness observations at
each existing mount/update checkpoint, under the same seed and browser inputs.
Native component decoration remains free, as in the existing oracle.

The current registration is repeated in compiler context IDs, Vite package
aliases, React mount roots, readiness collection and geometry collection. A new
host can consequently be compiled but omitted from the receiving tree.

The reduced parts are: a host identity; a native compiler registration (adapter
factory and package names); a browser fixture registration (actual native
components); and a shared main/neighbor/nested context matrix. The independent
model keeps its own expected host identities and native facts so omitting a
registration cannot silently remove an obligation. Native role rendering stays
host-specific; expected role/spacing relationships do not come from these
registrations.

Design grammar trigger: refactoring representation of the driver, which serves
more than five adopted laws. This changes the representation, not the model.
Alternatives considered: a single cross-runtime registration would import
production factories into the receiving browser and bypass instrumentation;
separate compiler/browser registries with shared types keep that boundary. A
runtime plugin manager adds unused lifecycle behavior, so use typed static
registrations. Each identity matters because removing it loses that native
receiving path; each context matters because a scoped update must not leak into
neighboring/nested contexts.

Verification before edits: current neighboring campaign covers the unchanged
registration. After edits, run the same integration oracle with the same fixed
seed, native config/composition neighbors, typecheck and representative adapter
mutants. Independent reviewers check registration omissions, compiler
instrumentation and model independence. This is the shared kit slice only;
Base UI/shadcn require separately verified real components and native APIs.

Dependency lookup: shell registry calls currently fail connecting to the
configured local proxy. Read-only cache inspection found Base UI 1.8.0 and
Tailwind packages in the global pnpm store; the repo uses a separate temporary
store. No installation or dependency files have changed in this queue yet.
