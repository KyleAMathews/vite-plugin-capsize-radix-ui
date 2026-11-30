# Windows receiving helpers

These five reviewed helpers prepare/verify an exact source archive and run the
existing portable receiver on Windows/Edge. The inactive
[workflow draft](../../docs/windows-receiving/windows-receiving.workflow.yml)
is deliberately outside `.github/workflows`; copying these files did not
install or dispatch a workflow.

`pack-snapshot.cjs` packages an existing `scripts/receiving-snapshot.cjs`
export. `windows-receive.cjs --mode transport` verifies/extracts that archive
and establishes an isolated manifest-only Git identity on the current OS.
`--mode probe` requires actual Windows and the explicitly pinned toolchain;
`--mode spacing` additionally runs the copied canonical typography law and
its selected source fault. `fingerprint-package.cjs` identifies the sender's
oracle distribution. `edge-metadata.ps1` records installed Edge metadata;
candidate DLL metadata is explicitly not a loaded-module attestation.

The local support-tool oracle passes189/189checks;13authored original/narrow
faults reject at their intended registered law checkpoints. Both independent
reviewers repeated the189-check run. This is local runner validation, not
Windows, clean-install, PowerShell, Edge, paint or process-tree certification.
No dependency install is needed for `transport` mode.

The fresh November25candidate has700source files and102exact font faces,
8,960,000archive bytes, SHA256
`3af76ee623dd7a35b07d0c80e62d264d420107f6b12d7a4069af9bea3bf90e16`.
It passed an actual local transport-only receive. The older682-file archive
is historical validation material. Current candidate bytes stay local pending
a hosting/transfer choice; see [the decision log](../../docs/decisions-needed.md).

After exporting a new reviewed source checkpoint outside the repository:

```sh
node tools/windows-receiving/pack-snapshot.cjs /absolute/export /absolute/snapshot.tar
node tools/windows-receiving/fingerprint-package.cjs node_modules/@tanstack/oracles
```

The packer emits the accepted archive/manifest identities. The receiver requires
those external identities, fresh disjoint root/evidence destinations and an
explicit mode. It refuses existing destinations. Exact archive paths, arguments,
limits, RED/GREEN/fault histories and the deployment gate are retained in
[runner evidence](../../docs/evidence/windows-lane-20261125/README.md).
