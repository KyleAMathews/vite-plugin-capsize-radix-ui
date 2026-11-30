# Prepared App receiving followup

Read-only review of the grouped A1/A2/A3 repair on November29. The initial
review remains in review-prepared-app.md. No browser, broad test, mutation or
source edits were performed. Saved final JSON results are33/33each for actual
Chrome, Playwright WebKit and installed Firefox. This checks their recorded
results, not an independent rerun.

A2 is repaired for the pinned provider markup. The receiver now observes the
actual decorated input frame, compares its height, and keeps editor height as
diagnostic. The editor can use a different inner viewport without violating
this frame law. Button outer height remains independently observed.

A3 is repaired for the finite static normal-face registrations. The receiver
reads @font-face alias/weight/style→URL mappings, rejects conflicting URLs for
the selected slot, and links the expected ordinary400/700 and protected-input400
resources to successful responses with the expected SHA. openAppSession.finish
returns cloned response evidence additively; old callers can ignore it. The
reference Canvas and parsed final-byte measurements remain independent controls.
The registrations/native family corruptions preserve the outer helper, so they
exercise the originally missing distinction.

A1 is substantially strengthened: actual .app-preview body/heading, button label
and editor families are now checked, and body/heading physical sizes are compared
with direct CSS controls at independently predicted sizes. However, one part of
the stated once-only native-source guarantee remains unobserved: the known400
editor's physical size, and the selected body/heading/editor weight/style, are
not recorded. An editor-only double correction can keep its correct prepared
family and protected resource and the fixed outer frame height; all currently
checked facts remain unchanged. A native heading weight change can likewise
keep the observed family/size and the registry's correct400/700 entries. This is
a source-read enforcement gap, not an observed production rendering failure.

Finish that observation using the supplied exact face/role premises and a direct
ordinary-CSS size control, with a corruption that changes only the native editor
size while preserving the helper/family/frame. Record body400/editor400 and
heading700 normal-style facts. Do not invent measurements for native500-weight
button labels when the fixture only supplies400/700 files: keep that missing
measurement premise diagnostic/unverified under the existing policy. Label
family/resource checks still provide useful receiving evidence.

The fallback `closest(frame selectors) ?? input` is sufficient for the currently
read pinned markup (all three framed hosts have a matching ancestor; shadcn owns
the input decoration). Future provider markup changes should invalidate that
fixture premise rather than silently treating a framed editor as unframed.
This is not an additional current-product defect.

The actual-App gap baseline stalled and was stopped; no source-fault kills or
complete browser mutation audit are claimed. The separate14/14metadata source
faults must remain separately labeled. The current finite browser observations
are useful evidence even while broader browser/paint/loading work stays open.

Reviewed hashes:

```text
oracles/prepared-font-app.oracle.test.ts 331fa7f3e2ae14df3121a968c88b74488fd187defe96a9f4b1eec92806e8fd54
oracles/demo-app-source.ts fc19ea65954aca76b7dc0db5d6c8528ecb43b6ffd43d16fdd2a378369aeb834e
```
