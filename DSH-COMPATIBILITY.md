# DSH Compatibility Evidence — dsh-model-everything

Evidence for the DSH STORE fixed-Commit contract: per-release install / start /
uninstall verification of this plugin's native dsh bundle against the DSH
releases listed in `dsh.compatibility.dshReleases`. The two sibling plugins file
the same evidence the same way; this is the copy for this package.

## Environment

| Item | Value |
|---|---|
| Host | Windows 11 (x64), build 19045 |
| Node.js | v24.17.0 (earlier rounds) · v24.22.3 (rounds of 2026-12-02) · v24.23.0 (round of 0.4.0-alpha.1) |
| npm | 11.13.0 (earlier rounds) · 11.19.1 (rounds of 2026-12-02) · 11.21.3 (round of 0.4.0-alpha.1) |
| pnpm | 11.21.0 |
| Test date | 2026-10-16 (ten-release sweep) · 2026-10-18 (0.2.1-rc.2: mount, tool list, live scan) · 2026-10-18 (the published 0.1.0 artifact) · 2026-10-27 (0.2.1-rc.4: three rows, full round, plus the three drawing tools called from the installed copy) · 2026-11-24 (0.2.3-alpha.2: three rows, Web page) · 2026-12-02 (0.2.3-alpha.3: three rows, host dispatch through NativeToolRegistry, Web page) · 2026-12-14 (0.3.0-rc.1: three rows, headless round, real reports from the installed copy) · 2026-12-20 (0.3.0-rc.4: headless round, real reports from the installed copy) · 2026-12-24 (0.4.0-alpha.1: headless round, installed copy smoke) |
| Package under test | `dsh-model-everything` 0.8.2 (bundle patch `cordis.patch.yml`, entry ids `dsh-model-everything`, `dsh-model-everything-gate` and `dsh-model-everything-diagram`). |

## Method (one disposable dsh tree per version)

Every row installed its **own** dsh release into its own directory
(`npm i @deepseek-ai/dsh@<version>`, about 611 packages) and ran against a fresh
`DSH_HOME` under that same scratch root, so no state leaked between versions and
the host's real `~/.dsh` was never touched. `DSH_HOME` is set explicitly on every
command; the dsh on `PATH` is not used. Every row but the last two ran from the
working tree; those two installed the published artifact - once as a tarball, once
by name from the registry (see "The published artifact" under Results).

Seven steps per row:

```bash
# 1) the runtime the peer ranges are checked against
dsh --version

# 2) install as a file: dependency into a fresh profile
dsh plugin --profile scratch add "file:<this-repo>"

# 3) the composed tree carries the plugin's row, enabled, and the gate row
dsh --profile scratch --dump-config

# 4) the package contents are what the bundle promises
#    8 skills with SKILL.md, locale/{en,zh}.json, gate/package.json + gate/locale/*,
#    diagram/package.json + diagram/locale/*, lib/index.js, lib/gate.js, lib/diagram.js

# 5) start: headless boot with a deliberately invalid API key.
#    Expected: the whole tree loads and the app reaches the model-provider stage,
#    failing only with AUTH for the fake key; no plugin load error.
DEEPSEEK_API_KEY=fake-key-for-boot-test dsh --profile scratch "reply OK"

# 6) a real call from the installed copy (see the two pnpm facts below)
#    model_verify on the installed examples/control-dispatcher.json, then
#    model_interleaving_scan on an async paragraph from the 2026-10-18 rounds

# 7) uninstall; the row is gone from --dump-config and the copy is gone
dsh plugin --profile scratch remove dsh-model-everything
```

Two properties of a `file:` install make step 6 fiddly, and both are pnpm's rather
than this plugin's: the linked copy has no `node_modules` of its own, and its
`peerDependencies` are resolved by the host's loader tree, which a plain `import`
does not consult. The probe therefore runs from the dsh tree and lends the copy the
`@deepseek-ai` scope through a junction, removed again on the way out.

## Results

### Round: 0.4.0-alpha.1 (2026-12-24, headless)

0.4.0-alpha.1 was installed into its own npm prefix under one task scratch root, with Node.js 24.23.0, npm 11.21.3 and pnpm 11.21.0, and a fresh `DSH_HOME`. This package was packed with `npm pack` and installed as a `file:` tarball into a disposable profile created from the headless template. The same profile carried the two sibling tarballs for their own rounds.

| step | result |
|---|---|
| `dsh plugin --profile round add "file:…dsh-model-everything-0.8.2.tgz"` | pass — admitted without `allow-version` |
| `--dump-config` | pass — rows `dsh-model-everything`, `dsh-model-everything-gate` and `dsh-model-everything-diagram` present; no refusal |
| the installed copy | pass — shipped `skills/`, `locale/`, `gate/`, `diagram/`, `lib/` and `examples/`; resolved peers from the host tree |
| headless boot with a fake key | pass — reached the provider stage and stopped with `TRANSPORT`; no plugin load error or compatibility refusal |
| the installed copy's `lib/` | pass — `tests/apply-smoke.mjs` registered the tools and the drawing tool answered with SVG and a report; `tests/client/run.mjs` passed |
| `plugin remove dsh-model-everything` | pass — the three rows were gone from `--dump-config` |

This release adds `0.4.0-alpha.1` to the declared range only after this round. It keeps the dotted `remote.commands` key. Cordis 4.2.0 (DSH 0.3.0-rc.1) does not accept `remote:commands`, while the 0.4.0-alpha.1 runtime silently normalizes the dotted key to its new colon form. A direct Cordis probe confirmed that the dotted key applies on both releases and the colon key applies only on alpha. It also moves the development toolchain to `0.4.0-alpha.1`.

**What it does not establish**: a Web/desktop round (the client half was checked by the repository's client suites against the installed copy, not in a live page), loader-level composition beyond `--dump-config`, and a live model session (the boot stops at the provider stage).

### Round: 0.3.0-rc.4 (2026-12-20, headless)

0.3.0-rc.4 was installed into its own npm prefix (663 packages) under one task scratch root, with Node.js 24.23.0, npm 11.21.3 and pnpm 11.21.0, and a fresh `DSH_HOME`. This package was packed with `npm pack` and installed as a `file:` tarball into a disposable `headless` profile, so the copy had no `node_modules` of its own and resolved its peers from the host tree. The same profile carried the two sibling tarballs for their own rounds.

| step | result |
|---|---|
| `dsh plugin --profile headless add "file:…dsh-model-everything-0.8.1.tgz"` | pass — admitted without `allow-version` |
| `--dump-config` | pass — rows `dsh-model-everything`, `dsh-model-everything-gate` and `dsh-model-everything-diagram` present; no refusal |
| the installed copy | pass — eight `skills/`, `locale/`, `gate/`, `diagram/`, `lib/`, `examples/` |
| headless boot with a fake key | pass — reached the provider stage and stopped with `AUTH`; no plugin load error |
| the installed copy's `lib/` | pass — all fourteen tools registered; `model_verify` on the installed `examples/control-dispatcher.json` returned `pass_with_findings` (schema `model-everything/verify/v1`, 22 checks, 11 skipped on this model); `diagram_render` returned SVG and a report |
| `plugin remove` | pass — the three rows were gone from `--dump-config` |

**What it does not establish**: a Web/desktop round (the UI halves were checked by the repository's client-bundle suites, not in a live page), loader-level composition beyond `--dump-config`, and a live model session (the boot stops at AUTH).

### Round: 0.3.0-rc.1 (2026-12-14, headless)

0.3.0-rc.1 was installed into its own npm prefix (664 packages) under one task scratch root, with Node.js 24.23.0, npm 11.21.3 and pnpm 11.21.0, and a fresh `DSH_HOME`. This package was packed with `npm pack` and installed as a `file:` tarball into a disposable `headless` profile, so the copy had no `node_modules` of its own and resolved its peers from the host tree. The same profile carried the two sibling tarballs for their own rounds.

| step | result |
|---|---|
| `dsh plugin --profile compat add "file:…dsh-model-everything-0.7.2.tgz"` | pass — admitted without `allow-version` |
| `--dump-config` | pass — rows `dsh-model-everything`, `dsh-model-everything-gate` and `dsh-model-everything-diagram` present; no refusal |
| the installed copy | pass — eight `skills/`, `locale/`, `gate/`, `diagram/`, `lib/`, `examples/` |
| headless boot with a fake key | pass — reached the provider stage and stopped with `AUTH`; no plugin load error |
| the installed copy's `lib/` | pass — all fourteen tools registered; `model_verify` on the installed `examples/control-dispatcher.json` returned `pass_with_findings` (schema `model-everything/verify/v1`, 22 checks); `diagram_render` returned SVG and a report |
| `plugin remove` | pass — the three rows were gone from `--dump-config` |

**What it does not establish**: a Web/desktop round (the UI halves were checked by the repository's client-bundle suites, not in a live page), loader-level composition beyond `--dump-config`, and a live model session (the boot stops at AUTH).

| dsh release | date | install | mount row | contents | boot to AUTH | real call from the copy | uninstall |
|---|---|---|---|---|---|---|---|
| 0.1.7-alpha.2 | 2026-10-16 | pass | pass | pass | pass | pass (`model_verify`) | pass |
| 0.1.7-rc.1 | 2026-10-16 | pass | pass | pass | pass | pass | pass |
| 0.1.7-rc.2 | 2026-10-16 | pass | pass | pass | pass | pass | pass |
| 0.2.0-rc.1 | 2026-10-16 | pass | pass | pass | pass | pass | pass |
| 0.2.0-rc.2 | 2026-10-16 | pass | pass | pass | pass | pass | pass |
| 0.2.1-alpha.1 | 2026-10-16 | pass | pass | pass | pass | pass | pass |
| 0.2.1-alpha.2 | 2026-10-16 | pass | pass | pass | pass | pass | pass |
| 0.2.1-alpha.3 | 2026-10-16 | pass | pass | pass | pass | pass | pass |
| 0.2.1-alpha.4 | 2026-10-16 | pass | pass | pass | pass | pass | pass |
| 0.2.1-alpha.5 | 2026-10-16 | pass | pass | pass | pass | pass | pass |
| 0.2.1-rc.2 | 2026-10-18 | pass | pass (gate row `enabled: true`) | pass | pass | pass (`model_verify` + `model_interleaving_scan`) | pass |
| 0.2.1-rc.2 | 2026-10-18 | pass | pass (`enabled: true`) | pass | pass | pass (`model_interleaving_scan`, 5 findings) | pass |
| 0.2.1-rc.2 | 2026-10-18 | pass (by name, `^0.1.0`) | pass | pass (same bytes) | pass | pass (`model_verify` → `pass`) | pass |
| 0.2.1-rc.4 | 2026-10-27 | pass | pass (three rows: tools, gate `enabled: true`, diagram) | pass | pass | pass (`diagram_render` + `diagram_review` + `diagram_diff` from the installed copy) | pass |
| 0.2.2-rc.1 | 2026-11-05 | pass | pass (three rows: tools, gate `enabled: true`, diagram) | pass (skills and locale in the tarball) | pass (web boot, no "entry did not activate") | **pass** (`model_verify`, 2026-11-14) | pass |
| 0.2.2-rc.3 | 2026-11-14 | pass | pass (three rows: tools, gate `enabled: true`, diagram) | pass | pass | pass (`model_verify`, 11 checks) | pass |
| 0.2.2-rc.5 | 2026-11-19 | pass | pass (three rows: plugin, gate `enabled: true`, diagram `enabled: true`) | pass | pass | not probed (headless round) | pass |
| 0.2.3-alpha.2 | 2026-11-24 | pass | pass (three rows: plugin, gate `enabled: true`, diagram `enabled: true`) | pass | pass | pass (`model_verify` from the shipped handler) | pass |
| 0.2.3-alpha.3 | 2026-12-02 | pass | pass (three rows: plugin, gate `enabled: true`, diagram `enabled: true`) | pass | pass | pass (`model_verify` through `ctx.tools.execute()` on a `NativeToolRegistry`) | pass |

### The 0.2.3 line: composable tool registries, and the alpha.1 package defect

0.2.3-alpha.2 and 0.2.3-alpha.3 each got their own npm prefix and a fresh `DSH_HOME`, with
Node.js 24.22.3. This package and its two siblings were added to one disposable `headless`
profile with `file:` from their checkouts, and later to a `web` profile for the browser
checks.

The alpha.2 round installed, composed all three rows, booted to AUTH-only, and returned
`model_verify` `pass` from the shipped handler. The Web round listed the plugin and opened its
bundle page without a console error.

The alpha.3 round meets the tool-executor change head on. The host replaced the tool executor
with composable Native and PTC registries. The plugin needed no change: its tools register on
`ctx.tools`, and a probe that mounts the real `ToolsService` with a `NativeToolRegistry` root
sees every registered tool. A batch through `ctx.tools.execute()` returned the `model_verify`
report with `verdict: pass`, so the host dispatch path, not only the handler, reaches the
plugin. The gate and diagram rows also mounted; `diagram_render` returned
`model-everything/diagram/render/v1` with `ok: true`.

`0.2.3-alpha.1` is absent from `dsh.compatibility.dshReleases` on purpose. Its published npm
package cannot boot: `dsh-app-boot@0.2.3-alpha.1` imports `EntryValidationError` from
`@deepseek-ai/cordis-plugin-loader`, while `@deepseek-ai/dsh@0.2.3-alpha.1` pins the loader at
`~1.1.0`, which does not export it. The failure happens before any plugin loads, so the release
was not measurable and is not claimed.

### The 0.2.2 line: the releases the registry offers, and what changed under them

0.2.2-rc.1 is the registry's `latest` and 0.2.2-rc.3 is `next`; 0.2.2-rc.5 is published but carries neither tag. All three were run rather than one standing in for the other.
The rc.1 and rc.3 rounds are the full six steps against a `file:` install, and both returned a real report from the installed copy:
`model_verify` on `examples/control-dispatcher.json`, `pass_with_findings`, schema `model-everything/verify/v1`, 11 checks.
The rc.5 round was headless: install, mount, contents, boot and uninstall, with no tool call.

**What 0.2.2 changed, and what it broke in this round's harness.** `tools.execute` no longer reaches a tool directly: the
host resolves a *tool executor* from the composition first, and a bare `ToolRuntime` throws `TOOL_EXECUTOR_UNAVAILABLE`
when nothing registered one. The probe now contributes a two-method pass-through executor - the smallest thing that is
still the host's own dispatch path, and the log line says `DISPATCH: host` - and falls back to the definition only if a
host refuses even that. The plugin needed no change: the failure was in the harness, and it is recorded here because the
next round meets the same wall on any host past 0.2.2.

Still not measured, and therefore still not claimed: a **tarball** install on the 0.2.2 line (every round above is a
`file:` install), the web app's boot on 0.2.2-rc.3 and 0.2.2-rc.5 (the rc.1 row carries that from the tarball round),
and a tool call from the installed copy on 0.2.2-rc.5.

The last two rows before it are **the published artifact**. The first installed the tarball
`npm pack` produced; the second let the profile resolve `dsh-model-everything` from
the registry, which is what a reader does. `npm publish` reported the same shasum
(`27687378…`) and integrity (`sha512-1Aai9…`) the tarball round measured, so the
bytes exercised and the bytes on the registry are the same.

Everything either round touched came out of the package: the installed copy carries
the seven skills, `locale/`, `gate/`, `lib/` and `cordis.patch.yml`, its
`package.json` says `0.1.0` and names `AmethystLuna` as author, and the sha256 of
each installed file equals the one inside the tarball.

The real call in the tarball round was `model_interleaving_scan` on a paragraph
about an async handler, and it doubles as the regression evidence for the async
vocabulary: the report came back `fail` with five findings, including
`CONCURRENCY_KEYWORD:warning:await@L1` for the word "awaiting". The same text
yielded four findings before that form was matched - the defect this release fixes,
measured from the installed copy rather than from the source.

Ten rows from the 2026-10-16 sweep, run by the parameterised `compat-round.ps1` and
`sweep-versions.ps1` harness in the scratch task directory; the 0.2.1-rc.2 row was
re-run three times on 2026-10-18 as the artifact changed (the tool rename, the
interleaving scan's five families, and the gate's default). Every row installed
without `dsh plugin allow-version`, so no version exemption was involved.

## The 0.2.0 artifact

`dsh-model-everything` 0.2.0 is on npm as `latest`. npm reports integrity
`sha512-AUyBpywxk0FJmjtzIYxyg21FlfF8wLN+ZFfJmBkr86/0TZMbfsUtyH/6AXw09VDL+kso8ePiCL0kJp08Bw1xQw==`
and shasum `fe385a5d67687b051b9c50d2c31e351e19920305`, the same values `npm pack`
produced, so the bytes below are the published ones.

Measured 2026-10-21 on dsh `0.2.1-rc.2`, installed as `file:<packed tarball>` into a
fresh `DSH_HOME`:

| Step | Result |
|---|---|
| install | pass (`dsh plugin --profile headless add`, 917ms, no version exemption) |
| mount row | pass — both rows, the gate row with `enabled: true` |
| contents | pass — the installed copy reports `0.2.0` |
| real call from the copy | pass — `model_verify` with `modelPath` returns `verdict: pass`, `checksRun: 6`; the same model inline returns `pass`; `check: "S1"` prints that check |
| uninstall | pass — `--dump-config` carries no row afterwards |

Not repeated for this artifact: the headless boot to AUTH, and an install by package
name from the registry. The identity with the published package rests on the
integrity match above, not on a second install. The nine evaluation sessions that
exercised this code are recorded in the project memory, not here: they ran against a
copied build, so they are evidence about the behaviour, not about the artifact.

## Notes that are properties of the harness, not of this plugin

- **A profile created by `plugin add` is base-only.** It contains the base bundle
  and this plugin, so a bare `dsh --profile scratch "reply OK"` waits forever
  instead of booting. The rc.2 rounds added the shipped `@deepseek-ai/dsh-headless`
  app to the same disposable profile and booted that; the hang is reproducible on
  0.2.1-rc.2 and is not caused by this plugin. The version matters: the `latest`
  tag of `@deepseek-ai/dsh-headless` is `0.0.1-rc.1`, which 0.2.1-rc.2 rejects as
  incompatible, so the round names `@deepseek-ai/dsh-headless@0.2.1-rc.2`.
- **pnpm prints a peer warning for a `file:` install** ("Issues with peer
  dependencies found"): the linked copy resolves its peers from the host tree, not
  from the profile. The round confirms that this is a warning, not an admission
  refusal: `--dump-config` lists the row and `plugin allow-version` is never needed.
- **0.1.7-alpha.1 is not installable as published** (npm resolves that batch's peer
  ranges into a conflict), which is why the sweep starts at 0.1.7-alpha.2. That is
  a property of that release's packaging, not of this plugin.
- **0.2.1-rc.1 was not measured for this plugin.** It is absent from
  `dsh.compatibility.dshReleases` rather than assumed: the two sibling plugins
  measured it, this one did not.

## Round: 0.3.0 on 0.1.7-rc.2

- **What ran**: `compat-round.ps1` - install through the profile's package manager, `--dump-config`,
  the packaged skills and locale files, a headless boot with a deliberately invalid API key, a real
  report from the installed copy, then uninstall.
- **Result**: row present and enabled; fourteen tools registered; the automaton family answered from
  the installed copy (verdict `pass`, schema `model-everything/automaton/v1`); the row was gone after
  uninstall.
- **What it does not establish**: a live model session (the boot stops at AUTH), the loader tree beyond
  `--dump-config`, and any surface other than headless.
- **One thing to carry forward**: the row id is `dsh-model-everything`, not the bundle's short name. A
  round invoked with `-Row model-everything` reports `ROW MISSING` while the plugin is mounted and
  working, so read that line against `cordis.patch.yml` before believing it.

## Round: 0.4.0 on 0.1.7-rc.2

- **What ran**: `compat-round.ps1` - install through the profile's package manager, `--dump-config`, the
  packaged skills, a headless boot with a deliberately invalid API key, a real report from the installed
  copy, then uninstall; and afterwards a **pinned install from the registry** (`dsh-model-everything@0.4.0`)
  in a fresh home, which is the release's own confirmation that the artifact is published.
- **Result**: row present and enabled, fourteen tools registered, the automaton family answered from the
  installed copy (`verdict = pass`, schema `model-everything/automaton/v1`), the row gone after uninstall.
  The registry install reported 0.4.0 and the installer recorded its own `minimumReleaseAgeExclude` entry.
- **What it does not establish**: a live model session (the boot stops at AUTH), the loader tree beyond
  `--dump-config`, and any surface other than headless.

## Round: 0.2.1-rc.3

- **What ran**: `compat-round.ps1` against `0.2.1-rc.3` - install through the profile's package manager,
  `--dump-config`, the packaged skills, a headless boot with a deliberately invalid API key, a real report
  from the installed copy, then uninstall.
- **Result**: row present and enabled, fourteen tools registered, the automaton family answered from the
  installed copy (`verdict = pass`, schema `model-everything/automaton/v1`), the row gone after uninstall.
- **Why it mattered**: 0.4.0 had been published with a compatibility table that stopped at `0.2.1-rc.2`.
  A release that claims compatibility it never measured is the same defect as a report that claims a check
  it never ran, so 0.4.0 was withdrawn and the table was completed before the next publish.
- **What it does not establish**: a live model session (the boot stops at AUTH), the loader tree beyond
  `--dump-config`, and any surface other than headless.

## Observed: 0.6.2 on dsh 0.2.1-rc.3, a live desktop session (2026-11-14)

This row is an **observation**, not a round: nothing was installed or uninstalled for it, and it is not a substitute for one.

| Item | Value |
|---|---|
| Host dsh | `0.2.1-rc.3` (`dsh --version`) |
| Node / npm | `v24.17.0` / `11.13.0` |
| Profile | `desktop` |
| Installed plugin | `dsh-model-everything` `0.6.2` (the profile's copy, not this checkout's `lib/`) |

- **What it establishes**: the packaged bundle **mounts and answers in a live model session**, which the
  earlier rows could not show - their boot stopped at AUTH. The tools that answered include the diagram
  family (`diagram_render`, `diagram_review`, `diagram_diff`), the composition and automaton families, the
  export and report tools, and the gate component's row being present and enabled.
- **What it does not establish**: an install or an uninstall on `0.2.1-rc.3` (that is the rc.3 round above,
  which ran on `0.4.0`); that `0.6.2` is the version a fresh install would resolve today; the `web` profile;
  and the behaviour of the `0.6.4` artifact, which is what this checkout builds.
- **Why it is worth a row**: the version under test and the host's runtime are different questions, and the
  first row that shows the plugin working **inside a session** answers the one the reader actually has.

## What is not established

- Loader-level composition beyond `--dump-config`: the probe mounts the installed
  entry into its own `Context`, not through the dsh loader.
- A live model session **for the rows above**: their boot stops at AUTH, before any agent step, so the
  skill catalog and the gate's `agent/pre-step` injection were not exercised there. The 0.6.2-on-0.2.1-rc.3
  observation below is the first live session in this record, and it covers the desktop profile only.
- The `web` profile and any non-headless surface.
- **A bare `npm install`.** Both artifact rounds installed through the profile's own
  package manager (`dsh plugin add`), which is the documented install path; a plain
  `npm i dsh-model-everything` outside dsh was not run.
- **`0.2.1-rc.1` for this package.** It is absent from `dshReleases` because no
  round ran on it; an entry there is a claim about a round, not an inference from
  the neighbouring releases.

### The 0.7.0 artifact, re-measured on `0.2.1-rc.4`

0.7.0 is the first artifact after six renderer features (a Mermaid line stating several connections, an interface drawn
as its own circle, a parenthesised use case and an abstract class, a partition as a boundary, a note shape, a Mermaid
composite state) and the fixes that came out of the transformation sweeps. The round was run again rather than inherited:

| step | result |
|---|---|
| `dsh plugin --profile headless add "file:$PWD"` | installed, admitted (no `allow-version`) |
| `--dump-config` | row `dsh-model-everything` present, `enabled: true` |
| the installed copy | `skills/` 8 dirs, `locale/`, `lib/`, `package.json` |
| headless boot with a fake key | reached the provider stage; no plugin load error |
| `model_verify` from the installed copy | `pass_with_findings`, schema `model-everything/verify/v1`, 11 checks |
| `plugin remove` | row gone |

Two facts about the round itself, worth keeping: the row id is `dsh-model-everything` (**not** the skill family's
`model-everything`), and the probe runs from the dsh tree, so a relative `modelPath` resolves against the dsh prefix and
is refused - pass an absolute path, or the round reports the refusal as if it were the tool's verdict.

### The 0.2.1-rc.4 round, and what it caught

rc.4 validates a tool's `enum` before the handler runs. The drawing tool declared three colour schemes while the
palette shipped four, so `scheme: "github"` was rejected as `INVALID_ARGS` before the renderer saw it - a defect
the desktop build tolerated because nothing had asked for that scheme yet. The enum is now derived from the palette
module, so the two cannot disagree again. That is the value of running the round on a real release: the argument
validator is part of the host, and it changed.
