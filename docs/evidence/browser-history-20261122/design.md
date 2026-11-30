# Browser history ownership — design, November 22

This implements the approved overnight cancellation/isolation task. Existing
font/layout laws are unchanged. Named-law preservation: completed observations
remain reusable; cancelled setup/render work cannot publish a page or cache
result to a later history. Resources must close and failure provenance survives.

Design grammar applies because the change introduces concurrency ownership.
Parts: a cancellation signal (distinguishes an active call from a timed-out one),
a session (browser/page resources owned together), an idle session (reusable only
after completed work), and a resource registration (closes even a late initializer).
Model-only values old/next distinguish independent documents; they are not fonts.
Actions: begin, create resource, evaluate, cancel, finish, release held event.
Checkpoints: call settlement, late initializer settlement, next document after
late evaluation. Removing signal permits stale work; removing early resource
registration leaks a pending initializer; sharing an active page permits overwrite.

Adjacent implementations considered: fresh page per call (simple but reloads all
fonts); serial shared page with epochs (cheap but cancellation must invalidate
pages before later callers see them); idle-only reuse with invalidation (chosen
implementation detail, closes cancelled pages, reuses complete pages). All keep
the same adopted observation law. Browser launches/builds remain resources of
the session; Vite output can be immutable cached data independently.

This strengthens enforcement of an existing approved requirement. It does not
change text-sizing, leading, composition, font-study or integration contracts.
The controlled oracle first runs against the unchanged composition driver.
Its initial API ignores an optional cancellation argument; it should fail by
observable stale page/return value, not setup crash. Real runner and browser
receiving checks follow implementation. No infinite synchronous-loop cancellation
or arbitrary cancellation of JS/Vite promises is claimed.
