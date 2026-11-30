# Native Safari access recheck — November25

The earlier approved native UI route was rechecked before attempting control
receiving. Safari is listed as running, but `cua.getApp('Safari')` returns
`cgWindowNotFound` before any fixture navigation. The optional documented
`cua.computer.launch_app` function is unavailable on this enabled macOS surface.
[Acquisition record](acquisition.json) retains the exact sequence.

No typography observation, control/paint verdict, existing-tab manipulation or
browser-setting change followed. This does not invalidate the earlier native
Safari leaf result; the current session cannot yet use that UI route. Resume
when a Safari window is available to the tool, or through the separately logged
WebDriver/Playkit setup choice. This was an acquisition failure, not a wait for
permission or evidence of slow Safari rendering.
