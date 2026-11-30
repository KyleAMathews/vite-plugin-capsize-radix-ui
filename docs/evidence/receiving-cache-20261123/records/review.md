# Independent receiving-harness retention investigation

November 23, 2026. Reviewer: `/root/review_history_drivers`. Read-only review;
only scratch probes, a candidate fixture copy, observations and this report
were written. The installed oracle-review skill, checklist v1 and glossary
were reread during this task. Snapshot/hashes: `source-snapshot/` and
`source-hashes.json`.

**Confirmed: the reused integration page retains default Emotion component
styles across cleared histories.** React fixture nodes and Emotion global
sheets clear correctly. A scratch-only owned-cache candidate clears the
retained sheets and preserves all complete mounted observation objects in the
four bounded comparisons. The evidence does **not** establish that retention
alone caused the 180-second Firefox timeout or that this repair solves it.

## Independent witness

`repeated-mount.cjs` compiles the actual current integration fixture and native
components, calls the actual integration compiler, loads the exact font
resources, and uses Firefox 157. It records DOM/style counts immediately
before mounting, after the complete ordinary geometry observation, and after
the fixture's real `clear()`. It distinguishes the root, body, head and
`data-emotion` stylesheet families. No test runner, model or assertion was
changed. The plan uses the existing real Radix/MUI control fixture at 1000px,
Source Serif 4 body, Inter heading and Source Code Pro code face.

| Mount | Root nodes while mounted | Component style tags after clear | Global style tags after clear |
| --- | ---: | ---: | ---: |
| First, 16px | 1,320 | 814 | 0 |
| Same exact 16px | 1,320 | 814 | 0 |
| Different 16.5px | 1,320 | 1,246 | 0 |
| Return to 16px | 1,320 | 1,246 | 0 |

Each clear returns the React root to zero descendant nodes and the body to its
one root child. The initial page has six total DOM elements; cleared original
pages retain 820 elements, then 1,252 after the changed theme. The extra 432
elements are head styles in the default `css` cache. Their rule count grows
from 789 to 1,217 and their text from 467,775 to 798,031 characters. Repeating
the exact same theme adds no styles. This distinguishes an accumulating
theme-keyed cache from an unconditional per-render React node leak.

There are 160 `css-global` tags during each mount, and all disappear after
clear. This is evidence against blaming the global-sheet teardown path.
`integration-fixture.tsx` currently clears only with `root.render(null)`;
MUI's ThemeProvider descendants use Emotion's default cache. The session
manager intentionally reuses the completed page, so its still-live default
cache can retain inserted styles across histories.

Raw unchanged-fixture evidence: `original-firefox.json/.log`.

## Scratch-only repair experiment and control

The candidate is a copy of the fixture with a CacheProvider around the entire
rendered root, including React-context ownership of MUI portals. One cache
exists through the mounted history. Clear unmounts the root, flushes that
cache's sheet, and replaces the cache for the next history. This changes no
shared source. The candidate repeats the same four calls and records the same
observations.

All four candidate clears return to the exact initial DOM counts: six total
elements, two head descendants, one body child and zero root descendants.
There are no candidate `history` or `history-global` style tags remaining;
the shared native base stylesheet stays. Each complete candidate mounted
observation object is exactly equal to its corresponding original object,
including native controls, all role measurements and composition geometry.

Raw candidate: `candidate-integration-fixture.tsx`,
`candidate-firefox.json/.log`; relation: `original-candidate-comparison.json`.
The initial candidate attempt failed because a scratch file outside the
project tsconfig needed an explicit React import. That setup failure remains
in `candidate-firefox-jsx-setup-failure.log`; it is not RED or a kill. The
corrected scratch probe then completed successfully.

The unchanged mounts took 4.56, 4.74, 4.61 and 4.66 seconds; candidate mounts
took 4.46, 4.50, 4.55 and 4.66 seconds. This small sample shows equivalent
receiving behavior and bounded retained styles. It shows no material latency
improvement. Many synchronous geometry probes remain, so timing causality and
the full Firefox/WebKit campaign outcome remain separate questions.

## Authority and workflow classification

This repair changes internal harness ownership, not the public typography
contract. ORC-010 (checklist v1) already requires drivers to release resources
and preserve failures. The existing fixture `clear()` and completed-history
reuse boundary already express that ownership intent. No new user approval is
needed to own and dispose the styles the fixture creates.

The existing browser-history cancellation oracle uses controlled Playwright
promises and checks cancelled page ownership. It does not observe Emotion
styles, so it must not be cited as already detecting this defect. The narrow
repair should strengthen real receiving cleanup observations. Because cleanup
is intentionally changed, call this a harness defect repair/strengthening;
do not use a pure-refactor label to bypass registered RED. The retained raw
probe is diagnosis evidence, not registered RED. Capture the extended
registered cleanup oracle failing on the unchanged fixture, then implement
the ownership repair and retain the original no-disposal fault rejection.

## Challenge to the proposed oracle design

The proposed real mount/clear observation is appropriate: use actual native
components and the unchanged geometry model; observe owned stylesheet counts
at each clear; retain shared native base-style identity and loaded font
premises. Histories should distinguish same-theme repeats, changed themes,
multiple updates within one history, and the following freshly mounted
history. A final empty-DOM check alone misses broken subsequent reinsertion.

Useful wrong designs that must be distinguished:

1. Never flush the owned sheet: style tags remain after clear.
2. Flush the sheet but reuse `cache.inserted`: the following exact-theme mount
   can omit its styles. Native geometry/color checks should detect the loss.
3. Create a new cache on every update, but flush only the latest: older update
   sheets survive a final clear.
4. Flush shared base styles or discard page fonts: an empty page passes a
   naive style count but breaks the preserved receiving premise.

The author correctly identified Vite's separate module graph as a mutation
seam. Mutating a Node import does not automatically mutate a separately built
browser fixture. Do not count such a disconnected run as a receiving kill.
Using one small DOM-free cache owner in both the instrumented Node driver and
the actual fixture can establish a reusable ownership law in the controlled
driver, while real native mount/clear supplies the Emotion disposal premise
under ORC-014. This is sound if it is literally one shared implementation,
with no duplicate lifecycle branches. Preserve these distinct claims and
their source hashes.

The remaining seam is adapter wiring: an owner mutant alone cannot prove the
fixture actually calls it or wraps every portal. Retain the unchanged-fixture
registered RED and direct actual receiving count/geometry observations. A
real browser receiving oracle must continue to fail when the adapter omits
the cache boundary or clear path, even if mutation registration for that
separate graph needs its own later strengthening.

Keep the owner minimal: lazy creation; one value through synchronous updates;
unmount before sheet disposal; release ownership for the next history;
clear-before-acquisition creates nothing; and preserve both unmount and
disposal failures if both occur. Async scheduling/concurrent-state machinery
is unnecessary for flushSync plus synchronous Emotion sheet disposal unless
a concrete history demonstrates that requirement.

## Review limits and checklist disposition

This is a diagnosis/review of an existing harness, not a claim of a newly
completed oracle or bug-class closure. ORC-001/010 supply the authority and
cleanup boundary. ORC-002 independence is the retained-node count and the
exact original/candidate receiving relation, not a copy of Emotion semantics.
ORC-005 uses the real compiler, fixture, components, fonts and clear call.
ORC-006 distinguishes setup failures, timeout and comparison failure; no new
registered kill is claimed. ORC-011 is served by DOM ownership counts plus
unchanged complete geometry observations. ORC-012 needs these raw artifacts
and the later completed registered evidence archived with final source.
ORC-014's actual-provider premise is explicitly native Emotion/MUI disposal.

No new generated property, grammar, semantic state model, terminology split,
threshold or oracle-file test was added here, so ORC-003/004/007/008/009/013/
015/016 do not newly trigger in this scratch investigation. They apply to the
author's planned registered cleanup oracle and must be reviewed there.
No broad campaign was run, no numerical typography result was relaxed and no
sizing-study data or perceptual policy was touched. Firefox/macOS and this
bounded plan do not establish other OS/browser results, long-run latency,
late font loading, all portal lifecycles or error-path disposal; those remain
for the registered histories and receiving checks.
