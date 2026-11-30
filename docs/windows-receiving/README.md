# Windows workflow draft

[The reviewed workflow](windows-receiving.workflow.yml) is inactive here. Its
five helpers live in [tools/windows-receiving](../../tools/windows-receiving/README.md).
It expects one exact same-repository producer artifact ID/run plus independently
accepted archive, manifest and oracle-distribution digests. Its action commits
are pinned; default receiving mode is `probe` on Windows2025/x64.

The draft does not create its own source artifact. Choosing and commissioning
a producing/hosting route is part of the explicit external execution gate in
[the decision log](../decisions-needed.md). No source archive has been uploaded,
no workflow installed/dispatched and no Windows result is claimed.
