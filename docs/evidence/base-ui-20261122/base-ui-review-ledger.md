# Base UI review ledger

Reviewed source is uncommitted; the reviewers' SHA256 records identify it.
Raw reviews are retained unchanged in review-base-ui-api.md and
review-base-ui-receiving.md. This ledger was assembled after the initial
strengthening edits; that ordering does not meet the skill's ledger-first rule.
No raw finding is omitted because it overlaps another review.

| ID | Raw claim / proposed repair | Truth and action | Lasting value / disposition |
|---|---|---|---|
| API-F1 | Nested context leaks when outer stylesheet follows inner; add nested/order axis and scope boundary | Confirmed by independent probes and registered nested RED (4/24checks). Bound Base UI output with native @scope and nested markers; pending final audit | Scope isolation; confirmed-open until final evidence |
| API-F2 | font-size-adjust:none survives all144checks; add actual glyph measurement | Confirmed authored survivor with changed observations. Added64cap DOM measurement plus independent exact lowercase outline ratio; formula unchanged | Visible normalization; confirmed-open until authored fault kill |
| API-F3 | Fixture duplicates frame display/centering; remove duplicate and reject fault | Source-confirmed. Kept authored width/height, removed both duplicate styles | Receiving handoff; confirmed-open until fault kill |
| API-F4a | Missing sizes only count; compare exact sizes, partial evidence if claiming it | Added exact independent exp/log sizes at every checkpoint. Partial normal evidence is not claimed by this slice | Metadata and future partial-provider witness; confirmed-open |
| API-F4b | Default className never called; exercise omitted options | Added explicit flag and default constructed state; check both root/portal | Default public API; confirmed-open |
| API-F4c | Weights/colors fixed/absent | Added independent400/700 axes, two colors per role and observed colors/selected-face x geometry | Authored role fidelity; confirmed-open |
| API-F4d | Size-only update, not font swap; observer lifecycle would need exported observer | Added real body/heading font swap axis and a required swap history. Observer lifecycle not claimed; direct collaborator refresh only | Update evidence; confirmed-open |
| API-F4e | New DOM normalizer selector outside adapter mutation ownership | Confirmed. Actual runtime baseline is checked; adapter-source mutation evidence says nothing about bundled normalizer implementation. Existing broader ownership/replay task remains open | Browser collaborator ownership; confirmed-open |
| API-C1 | Distinct scopes need distinct class identifiers | Added API source docs; component guide pending | Documentation; confirmed-open |
| API-C2 | inputProps is omitted/text native inputs only | Added source docs; guide pending | Documentation; confirmed-open |
| API-C3 | Show merging app classes, including Base UI callback classNames | Guide example pending | Usability; confirmed-open |
| API-C4 | Select/custom render/native-input paint unfinished | Retain explicit limits and roadmap; no false support claim | accepted-design under bounded existing supported-role/native-paint boundaries |
| API-E1 | Earlier --only selected zero tests, not evidence; executed survivor run nondeterministic on one random route | Preserved both raw reports, never count zero-selection run. New source normal runs show nondeterminism0; final audit pending | Evidence accounting; confirmed-open |
| REC-R1 | Nested leak; add nested contexts, stylesheet order and parent/child updates | Duplicate API-F1 with distinct20px/1.6 probe preserved. Parent updates and both orders added; child update dimension still to add | Scope family; confirmed-open |
| REC-R2 | Nominal metrics miss Work Sans visual difference; exact measurements root/portal/all roles | Duplicate API-F2; separate browser probe preserved with clean1ex8.71875 vs fault8px | Normalization; duplicate API-F2 |
| REC-R3 | Frame layout masked by inline styles | Duplicate API-F3; distinction from app-owned button layout retained | Receiving handoff; duplicate API-F3 |
| REC-R4 | Nine999s accepted as missing metadata | Duplicate API-F4a; authored metadata fault included | Readiness; duplicate API-F4a |
| REC-R5 | Design overstates font-update coverage | Duplicate API-F4d; actual swap now implemented | Update coverage; duplicate API-F4d |
| REC-E1 | Attempted three-fault --only selected zero tests | Preserved empty report; no kill/pass counted | Evidence accuracy; stale, surviving idea is authored faults in final audit |
| REC-E2 | Initial design says three properties, actual four | Correct design statement pending | Literate design accuracy; confirmed-open |
| REC-E3 | Full checklist/evidence should be tied to final source; not initial144check claim | Final hashes/archive pending; final independent rereview requested after audit | Review reproducibility; confirmed-open |

Both reviewers reconstructed size16.5/ratio2/leading1.45 ->144.375px flow
and27.002197265625px42px-frame baseline independently. Both appropriately
separated probes, registered survivor, source findings, setup errors and
unresolved broader native-input paint. High signal; retain both for follow-up.

## Final dispositions (November 22)

The table above preserves the initial raw claims and pre-repair state. The final
reviewed source is identified in docs/evidence/base-ui-20261122/source-sha256.json.
Both independent follow-up reviews found no remaining confirmed defect within
the bounded adapter. The final run passes240checks, rejects32/32adapter faults
(7authored), and reports0nondeterministic routes. No zero-selection run is evidence.

- API-F1 / REC-R1: **fixed**. Separate neighboring/nested classes expose the
  original4/24RED. Native @scope lower bounds, both stylesheet orders and
  parent/child size updates pass. Independent64case nesting probe passes.
- API-F2 / REC-R2: **fixed**. Exact physical geometry is observed for root,
  nested, neighbor and portal roles. The original normalization-none survivor
  is rejected by the final authored audit.
- API-F3 / REC-R3: **fixed**. Fixture duplicate display/centering removed;
  authored alignment fault is rejected through the real native receiver.
- API-F4a / REC-R4: **fixed within declared missing-all boundary**. Exact missing
  size requests are compared; the999metadata fault is rejected. Partially
  available normal evidence is not certified by this slice.
- API-F4b: **fixed**. Omitted factory options/default class receive constructed
  histories. API-F4c: **fixed**. Independent400/700role weights and colors vary.
- API-F4d / REC-R5: **fixed**. Actual font swaps plus parent/child size updates
  are exercised. Observer lifecycle remains outside the adapter-source audit.
- API-F4e: **confirmed-open** broader browser collaborator ownership task.
  The adapter handoff is witnessed; normalizer callbacks are not mutated by
  --source base-ui.ts. Kept in TODO.md.
- API-C1/C2/C3: **documented** in source and component-integrations.md:
  distinct class identifiers, omitted/text native inputs, class merging,
  including Base UI callback classNames. Native @scope compatibility stated.
- API-C4: **accepted-design boundary**. Select/custom render/native paint,
  responsive recipes and broader versions remain unfinished and visible.
- API-E1 / REC-E1: **evidence corrected**. Original empty runs preserved and
  excluded from pass/kill counts; final nonempty audit establishes the claim.
- REC-E2: **fixed**. Design says four properties; opening oracle prose now
  matches nested contexts and stylesheet orders.
- REC-E3: **recorded**. Final hashes, source snapshots, RED/GREEN reports and
  independent follow-up reviews are archived together in the evidence folder.

Mixed nesting with raw Typography/Radix/MUI output remains open: this adapter's
@scope fix does not retrofit markers or boundaries into other entry points.
