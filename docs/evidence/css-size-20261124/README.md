# CSS size baseline

The current-source [measurement script](../../../scripts/measure-typography-css.mjs)
reproduces all six historical Radix/Base UI/shadcn scalar and three-snapshot
raw/gzip/Brotli baselines. It also measures MUI's actual Emotion SSR CSS; the
serialized size of a ThemeOptions object is never used as CSS evidence.

Run with installed workspace dependencies and prepared prototype fonts:

```sh
node scripts/measure-typography-css.mjs --out /tmp/typography-css-size
```

The [results](results.json) retain the fixed fixture, source and exact font
resource hashes, native package versions and scalar/responsive output metrics.
All eleven complete CSS payloads are retained here as gzip archives, with
raw and archive hashes in [archive.json](archive.json). Minified size is separate;
reported gzip and Brotli sizes compress the original raw CSS, not minified CSS.

| Adapter | Three-snapshot raw CSS | Maximum raw bytes for 50× |
| --- | ---: | ---: |
| Radix | 925,412 | 18,508 |
| Base UI | 479,056 | 9,581 |
| shadcn | 1,081,268 | 21,625 |
| MUI core plus actual native SSR | 5,560,204 | 111,204 |

MUI emits 477,585 core bytes plus one separator byte and 5,082,618 native-role
SSR bytes. The same native fixture without the adapter emits 73,683 bytes.
The net addition is 5,486,521 bytes; this is subtraction between full outputs,
not a byte-level classification of rules. The stock result is a comparison
baseline, not a proven irreducible floor. The full-output MUI target remains
111,204; the informational net-addition target is recorded separately.

The native fixture includes thirteen Typography variants with gutterBottom on
and off, inline code, three outlined button sizes, six text-field variant/size
combinations, a native select and Box/Stack. Every SSR render uses a fresh
Emotion cache. Native and adapted repeats produce identical CSS. This is a
representative finite fixture, not every MUI component, portal, state or override.
Other adapter rows measure emitted typography CSS; they exclude their native
framework stylesheet. Keep these different payload boundaries visible.

Independent accounting and SSR-capture reviews are archived alongside this
record. An initial invocation from outside the repository exposed an esbuild
working-directory receipt bug. Explicit absWorkingDir fixes it; an actual
workspace-directory invocation succeeds and preserves all eleven CSS payloads.
This record establishes size accounting and repeatability, not rendering
correctness, browser compatibility or an achieved CSS reduction.

A [post-repair comparison](post-oracle-repair-equivalence.json) also reproduces
every metric and output digest after adding the observer's shaping tables and
repairing the oracle fixtures. Those test-input additions do not move the fixed
CSS denominators.
