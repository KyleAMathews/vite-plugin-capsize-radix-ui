# Default test runner evidence

The ordinary pnpm test command now reuses the existing canonical Vitest configuration:60s test/hook budgets, one worker, unchanged current file discovery. No library or oracle behavior changed. The actual ordinary integration invocation passes990/990 tests. Independent Vitest initialization confirms ordinary and explicit canonical settings and identical22file discovery (21oracles plus plugin test), compared with prior no-config defaults.

This is a runner-only repair, reviewed independently. It does not cancel work after a genuine browser timeout. Explicit alternate configs/CLI overrides remain available. Sources, independent probe and log, and actual execution log are retained. The manifest pins the dirty reviewed tree against Git HEAD; no commit was made.
