# Validation records

Git preserves the reviewed summaries, selected result records and the complete
`single-font-resource-20261129` evidence capsule. The maintained oracles and their
fixtures are in the repository's `oracles` directory.

Bulk historical logs, generated CSS and captured source trees remain on this
computer at their original paths. `local-artifacts.json` lists those files with
sizes and SHA-256 hashes. The inventory identifies the files but does not contain
their contents. Historical reports can link to these local records.

The directory is ignored by default to prevent accidental commits of generated
runs. Use `git add -f -- <path>` for a reviewed record that belongs in version
control. Existing tracked records continue to show changes normally.

Start with `single-font-resource-20261129/README.md` for the latest completed
implementation, tests and known limits. Older results describe their recorded
source and are not a claim that all current browser or platform targets pass.
