# VERIFICATION — Which checks to run per change

Match the check to the MOMENT. **The tier law itself lives in `AGENTS.md` § Commands / the gate —
one place, everything else points at it.** This file holds the mechanics: the per-change table, the
hooks, the tracer and what the absence of a scaffold phase is based on. The stages each gate script
runs: `scripts/gate-tiers.json` (`checks.<name>.chain`), not repeated here.

## The moments

- **Iterate** — `npm run verify:iter`, per change, seconds.
- **Docs, rules, commands, brain, tier data** (`*.md`, `*.mdc`, `scripts/gate-tiers.json`) — `npm run docs:check` (the pre-commit hook runs it when such files are staged, and `verify` runs it on every push; `--weekly`, the scheduled Docs workflow's flag, runs the same checks so a quarantine that expires while nobody pushes still turns it red; it also refuses a focused test, an unconditional way to switch a test off (`.skip`, `.fixme`, an expected failure such as `.fails` or `.failing`, a constant `.skipIf(true)`) without `quarantine until YYYY-MM-DD` + reason (the date at most 30 days out and red ON the date itself), a gate chain view in `scripts/gate-tiers.json` that differs from `package.json`, a gate command that lost a strict flag (the linters' `--max-warnings 0` and `--deny-warnings`, a jest run that watches) or carries `--passWithNoTests` outside the iterate chain, a path that names an emptied folder, an ignored file or a line number (cite the symbol), a `DECISIONS.md` entry without an index row, a row without an entry, or an entry over 30 lines, a hand-written retelling or composition of the chain (a line naming three or more of its stages, or two parts of one script), and an agent-memory import: an `@` pointer in `CLAUDE.md` or `AGENTS.md` that names a file, which Claude Code would load into every session; write it as a backticked path instead).
  Tests are linted by jest rules at the `verify` layer: `jest/no-focused-tests` is an error, so a `.only` stops at pre-commit and at `verify`; `jest/no-disabled-tests` is a warning, so a `.skip` passes the pre-commit `eslint --fix` (it has no `--max-warnings`) and goes red at the gate, whose lint pass runs with `--max-warnings 0`
- **Proposing a new Maestro flow** — the suite is counted in invariants, not screens (`AGENTS.md` § the gate), by flow files, so a second subject of an invariant that already has a flow becomes steps in that flow's file, never a new yaml file; the ceiling is raised only with a measurement and a `DECISIONS.md` line. `npm run docs:check` prints the suite's measurement and reports it against the ceiling in `scripts/gate-tiers.json` § suites
- **Commit** — the pre-commit hook (below). Nothing by hand.
- **Push** — the pre-push hook runs `verify:ci`. Never run it, or any other full gate, by hand;
  `ci:local` additionally needs local native tooling and takes minutes. Nothing is left out by what the diff
  touched. The harness's own tests live in gatelaw (`.gatelaw.json` lists the scripts `gatelaw sync` copied in and the tests
  it removed); `npm run test:scripts` runs every spec file that is left in `scripts/`: the `*.repo.test.mjs` halves of the
  tests that split, the guards over this repository's configs, and the synced copies of the three that scan every file
  under `scripts/` (`output-limits`, `self-test-capture`, `is-entry-point`). `NODE_TEST_CONCURRENCY=<n>` caps how many
  spec files run at once (`npm test` is jest and runs no script test).

**No scaffold phase here, and that is a measurement — the decision lives in
`scripts/gate-tiers.json` (`_phaseMeaning`), the per-stage numbers in the table below.** In short: nothing in this
gate is heavy enough to defer, so a phase switch would be machinery gating nothing. Revisit if a
native build or a Maestro run ever enters the gate.

Measured on 2026-08-30, one row per stage (the whole gate took 8.7 s). This is a record of that run, not the
chain; the chain is `scripts/gate-tiers.json` (`checks.<name>.chain`).

| Stage        | Seconds |
| ------------ | ------- |
| coverage     | 4.2     |
| lint         | 2.1     |
| tsc          | 1.2     |
| format       | 0.5     |
| oxlint       | 0.4     |
| script tests | 0.2     |
| hooks        | 0.05    |

Measured here (`.gate-trace.log`, 2026-08-30 to 2026-09-11): the push — `verify:ci`, traced under that
label then; it is verify:push now — 11.7-23.0 s; the first two pushes after the 2026-09-06
dependency reinstall took 46.3 / 34.3 s and are the only rows over the 30 s
`push` budget in `gate-tiers.json`, which is unchanged; `verify` alone 8.4-20.2 s; `verify:iter`
2.5-4.1 s; one `test:one` file 8.3 s; the mutation run 2m02s (`mutation.yml`, outside the gate).

After `verify:iter` gained its ESLint leg (2026-10-29; a scratch copy with three changed source files and
warm caches, not traced): 3.7 s before and 4.7 s after. The leg alone took 4.1 s on a cold ESLint cache
and 0.9 s warm; the widened test leg, the whole suite, took 3.4 s (36 suites). The iterate budget is 15 s
(`gate-tiers.json`).

## The tracer — how it works (the RULES it enforces are the tier law)

Every `verify*` and `test:one` run appends one TSV row to `.gate-trace.log` (gitignored);
`npm run trace:report` turns rows into findings — a forbidden stage run standalone, a run over its
moment's budget, a code check against a docs-only change, a push from a linked worktree. Moments,
budgets and classes are DATA in `scripts/gate-tiers.json`; the analyser names no stage, so the
discipline changes by editing that JSON. Telemetry sees WHO ran WHAT and HOW LONG — whether a check
CAN fail is mutation-proving's job.

The push runs its steps through the runner in `scripts/bench-verify.mjs` (`.husky/pre-push` calls it under the tracer,
label verify:push): wrappers and `npm run` hops are followed, so a push writes one row, verify:push, and a hand-run
`verify:ci` is a row of its own. It prints one line per step and a verdict naming the step that failed.
`npm run bench:verify -- --run <script>` runs any script's steps the same way.

A row holds eleven tab-separated fields: time, label, duration in ms, exit code, branch, toplevel, worktree kind, change
class, phase, then `head` (the full sha of HEAD when the run started) and `failedStep` (the step the runner named when
the run went red; empty on a pass).
`trace:report` ends with the push ledger, the last 20 pushes with time, verdict, failed step, duration and head; a row
from before a column shows `-` there. Every traced label belongs to a moment in `scripts/gate-tiers.json`: `docs:check`
fails on one that does not.

The coverage step prints the four totals (the `text-summary` reporter), not a row per file; a missed threshold is still
named. The per-file table, on demand: `npx --no-install jest <test file> --coverage --coverageReporters=text`.

## By change type

| Changed                                 | Run                                                         |
| --------------------------------------- | ----------------------------------------------------------- |
| TS/TSX business code                    | `npm run verify:iter` (the seconds-long check, each change) |
| Style-only (className tweaks)           | `npm run lint`                                              |
| i18n copy (`src/shared/locales/*.json`) | `npm run format:check`                                      |
| `src/env.ts` or `.env`                  | `npm run typecheck` + restart dev server                    |
| `app.config.ts`                         | `npx expo-doctor && npx expo prebuild --clean` (if native)  |
| Native config plugin                    | `npx expo prebuild --clean && npm run ios` / `android`      |
| `package.json` dependency               | `npx expo install --fix && npx expo-doctor`                 |
| `babel.config.js` / `metro.config.js`   | Restart dev server with `--clear`                           |
| Test file only                          | `npm run test:one -- <path>` (through the tracer)           |

## What the git hooks enforce

- **pre-commit** — `lint-staged` (the tools it runs: `package.json`) on the staged
  files, then the TDD sibling gate (`scripts/check-test-siblings.mjs`, staged files against the index, where a path counts only when HEAD has it or the index adds it (an intent-to-add mark does not); the first commit of a repository, with no HEAD yet, is not judged, as in range mode with no base), then
  the docs-drift check when a doc is staged. No repo-wide pass: the push covers the whole tree
  (`DECISIONS.md` § TDD sibling gate on pre-commit, no auto-commit hook). Remedy for a
  lint-staged refusal: `npm run fix && git add -u`.
- **commit-msg** — commitlint (Conventional Commits, subject ≤96 chars).
- **pre-push** — the steps of `verify:ci` through the runner, traced as verify:push: the whole gate, nothing left out.

Not adopted: a hook that commits for you. A hook that creates commits hides what it
changed inside a commit you did not write, and the failure mode is a fix landing under an
unrelated message. The hook reports and refuses; the remedy is one command.

## What each chain contains (mechanics — WHEN to run them is the tier law)

Three rungs, and the split is deliberate:

- **`npm run verify:iter`** — the iteration rung: the hooks check first (a clone without git hooks fails here, not at a push that
  runs no gate), the cheap static checks (the type check is incremental), then the files git sees as
  changed through ESLint (staged, unstaged and untracked; the flags of `npm run lint` and the cache of `npm run fix`, so the
  type-aware rules run here and not first at the commit hook), then what the commit hook would refuse, on those same
  changed files: a `src` logic file with no test beside it (`scripts/check-test-siblings.mjs --changed`; a test on disk
  counts here, the hook wants it staged), a file that is not formatted (`scripts/format-changed.mjs`) and the docs drift
  when a docs-class file changed (`scripts/docs-trigger.mjs`, the one place that condition lives; the hook runs it with
  `--staged`), then only the tests git sees as affected by uncommitted work (stages: `scripts/gate-tiers.json`).
  `--onlyChanged` follows the module graph from changed files, so a changed file no test imports (the jest
  block in `package.json`, `babel.config.js`, `tsconfig.json`, the NativeWind and Metro configs,
  `src/test/setup.ts`) would select nothing and exit 0: `scripts/iterate-tests.mjs` runs the whole suite
  when one of them is dirty, and `scripts/iterate-chain.test.mjs` fails a chain without that step. The
  layer-scope test (`scripts/mutation-scope.test.mjs`) has its own step, by name, because nothing imports
  it and no selection reaches it. Other cross-cutting suites and
  `scripts/**` tests (`test:scripts`) still surface at the push chain, not during iteration. ESLint
  ignores `.cursor/`: the leg lints untracked files, and nothing under it is product code.
- **`npm run verify`** — every check that works OFFLINE. Stage order: `scripts/gate-tiers.json`
  (cheap independent stages first); the superset rule and the push/CI split:
  `AGENTS.md` § Commands / the gate; why: `DECISIONS.md` § The gate contract. It includes the TDD
  sibling gate in range mode (`check-test-siblings.mjs --range`, every source file the branch changed
  against the HEAD tree, so a skipped pre-commit hook is caught here). **No gate preflight
  here, deliberately:** this gate has no production build, no e2e port and no required env, so every
  candidate check would be one that cannot fail — and a check that cannot fail only claims coverage.
- **`npm run verify:ci`** — the CI gate; the checks that need the registry live here. This is
  what husky pre-push runs, and what the CI `verify` job runs for a Dependabot pull request, as a single step.

`npm run test:mutation` sits on neither rung on purpose: it runs weekly via the
`mutation.yml` cron, never as part of `verify` — see AGENTS.md § Working agreements. `npm run perf:check`
(the Hermes bundle budget) is the same kind of lane: the `build` job in `ci.yml` runs it on every pull request except
Dependabot's, and `scripts/gate-tiers.json` § ci.allowedRunSteps records why it is outside `verify`.

The checklist (exit code without a pipe, prove the gate can go red, name the condition under which a
green would have been red): § Verification integrity below — one home.

When it fails: `npm run fix && git add -u` for the findings autofix can handle. Never lower a
severity, move a coverage threshold, or extend an ignore list to reach green.

**After a red push**: fix the cause, then re-run only the failures with `npx jest --onlyFailures`
(the repo's test command is bare `jest`, so the flag needs no extra wiring) until green, then push
again — see `AGENTS.md` § the gate.

## Native / machine parity

Run `npm run ci:local` when:

- touching native config, Expo / build tooling, Metro / Babel, or dependencies
- preparing a release branch
- validating a machine against Expo tooling

`ci:local` is the Dependabot pull request's CI run on this machine. The Expo doctor is intentionally kept out of the
core repo contract because it depends on local native tooling and on live SDK
state; CI runs it `continue-on-error` for the same reason. `verify:native`
is the offline variant.

## Before first EAS build

Run `npx expo-doctor` (must exit 0), then `npx expo prebuild --clean` to prove
native generation, then `eas build:configure` if `eas.json` needs
project-specific tweaks.

## Before submitting to App Store

Production iOS build via EAS (`eas build` with the production profile), manual
device smoke (cold start, tabs, push opt-in if applicable, crash reporting once
wired), then `eas submit` for the store pipeline.

## Physical device (Expo Go)

- **Web URL in terminal (`http://localhost:8081`)** — Metro may compile a **web** bundle; `react-native-web` + `react-dom` are installed so that path does not crash. The template still targets **native** only (`PROJECT_CONTEXT` non-goals); use browser preview only for quick checks, not as a product surface.
- **LAN:** `npm start` — phone and Mac on the same Wi‑Fi; scan QR or open `exp://…` from the terminal in Expo Go.
- **Tunnel (no same-LAN needed):** `npm run start:tunnel` — uses `@expo/ngrok` (devDependency). If you see `failed to start tunnel` / `remote gone away`, check [ngrok status](https://status.ngrok.com/), try without VPN, or retry later; then fall back to LAN or `npm run ios` (Simulator).
- Non-interactive automation: set `CI=1` (Expo reads it instead of TTY prompts).

## OTA discipline

OTA (EAS Update) — safe for: JS logic, i18n strings, NativeWind styles, feature flags, minor UI changes.

Native rebuild required for: any `expo-*` dep change, `app.config.ts` native fields (permissions,
plugins, scheme), new permissions, Reanimated major bump, any change that produces a diff in
`npx expo prebuild` output.

Rule of thumb: if `git diff` touches `package.json` deps or `app.config.ts` → native rebuild +
bump `runtimeVersion` (currently `policy: 'appVersion'`, so bump the `version` field in
`app.config.ts`).

## Auth flow readiness

No auth flow exists yet. When adding authentication, use `<Stack.Protected guard={...}>` (Expo
Router v5+) rather than the old route-group redirect pattern (`(auth)`/`(app)` + `router.replace`).

## Known false positives

- `expo-doctor` warns about outdated `@types/react` sometimes — check if actually
  breaking before pinning.
- ESLint `import-x/no-cycle` can flag Expo Router `_layout` → screen → hook →
  `_layout` chains that are not real cycles. If confirmed safe, add an inline
  `// eslint-disable-next-line import-x/no-cycle` with a reason.

---

## Test conventions (Jest, RNTL, Maestro)

The order of work and what a test must be worth are in `.cursor/rules/test-driven-development.mdc`, a rule gatelaw syncs and
that names no runner. What belongs to this stack is here.

- **Tests first where the logic is**: Zustand stores (`src/store/**`), hooks with non-trivial orchestration (`src/hooks/**`)
  and pure utilities under `src/lib/` (Zod schemas and parsers included). The sibling gate's exempt list, with the reason for
  the one deliberate non-exemption (the theme token modules), is `siblings` in `scripts/gate-tiers.json`; the guard over
  it is `scripts/check-test-siblings.repo.test.mjs`.
- **RNTL 14 is async**: `render`, `renderHook`, `fireEvent`, `act` and `unmount` all return promises, so always `await`
  them. An un-awaited `unmount()` poisons the next test's render.
- **Queries skip accessibility-hidden elements** by default: pass `{ includeHiddenElements: true }` to reach an
  intentionally hidden node (a dialog backdrop, say).
- **Mock native modules with `jest.mock('module', factory)`**; there is no `vi` here (Vitest is not used).
- **Jest does not reset mocks between tests here**, so a test that sets a return value, a spy or a `...Once` value on a
  shared mock resets it itself. Why, and what was measured: `DECISIONS.md` § Jest does not reset mocks between tests.
- **Imports in a test use the `@/` alias**; `moduleNameMapper` in the `jest` block of `package.json` maps it.
- **E2E**: Maestro flows ship in the repo under `.maestro/` (`smoke.yaml`, `create-task.yaml`); `npm run maestro` runs them.
  Extend them for a new native journey (permissions, deep links, biometrics), or add Detox if a JS-driven gray-box runner is
  needed. Jest and Testing Library unit and integration tests remain the default gate.
- **A script test** (`scripts/*.test.mjs`, run by `npm run test:scripts` with `node --test`) names a worker cap like any
  other run: `NODE_TEST_CONCURRENCY=<n>` for the stage, or `--test-concurrency=<n>` on a single file. Jest takes
  `--maxWorkers=<n>`.

## Content variance

The rule: `AGENTS.md` § Critical rules › Content variance. Why, and what was measured: `DECISIONS.md`
§ Content variance on native: props, not pixels. Proving a guard can go red and naming the condition:
§ Verification integrity below.

The native axes are not the web ones. There is no `overflow-wrap` to forget; what breaks a screen is an
unbounded line count in a summary row, a row whose text sibling cannot shrink, and the accessibility
font slider against a fixed control height. Cap a summary line count (`numberOfLines` +
`ellipsizeMode`) and bound a label in a fixed-height control (`maxFontSizeMultiplier`); never
`allowFontScaling={false}`, which ignores the user's setting. States live in `src/test/contentStress.ts`.

RNTL cannot measure layout, and that limit is stated rather than worked around: it renders to a tree
with no layout engine, so a test asserts the PROPS that bound a layout and nothing about pixels. Some
props do not survive NativeWind's JSX interop into what RNTL exposes (measured on the button label,
whose rendered props are only `className` and `children`); there the assertion goes against the module
source with the reason next to it. Pixels need a device: `.maestro/`. Do not invent a way to LOOK; the
substitute ladder closes `READING_INDEX.md`.

## Verification integrity

Green means nothing until you know the gate can go red.

1. **Capture the exit code without a pipe**: `npm run verify:iter > /tmp/verify.log 2>&1; echo $?`. Piping
   to `tail` returns the PIPE's status, so a failed build reads as a pass. Write a re-run to its own
   numbered log (`/tmp/verify-2.log`), never over the first red log, and quote that first red in the
   hand-back.
2. **Mutation-check the tests**: if mentally reverting your change leaves the suite green, the test is
   worthless. Do it in your head, not on disk (the implementer's check; the reviewer's step is in
   `.claude/commands/review.md`): do not edit the code, run the tests and restore it. A
   physical mutation is for a NEW gate only (item 3), and a pure file move needs none. Writing a test is
   the TDD step; proving it would have failed is this one.
3. **Prove a new gate gates**: break it on purpose once (an expired entry in
   `scripts/audit-allowlist.json`, a raw hex in a component, a staged `src` logic file with no `*.test.*`
   sibling) and watch it refuse. Then revert the sabotage.
4. **A check that reports success when it could not run is fail-OPEN.** Ask what it does on a missing
   directory, an empty result, or no network, not only on the failure it was written for.
5. **Name the condition under which the green would have been RED.** If you cannot name one, the check
   proved nothing, and a check that cannot fail still gets recorded as evidence. Two real shapes here:
   `jest --onlyChanged --passWithNoTests` (the iterate tier) exits 0 when the diff reaches no test at all
   (a dirty config file is the exception: that tier then runs the whole suite), so a green `verify:iter`
   on an untested source change proves nothing; and `jest --coverage` prints
   `Failed to collect coverage from <file>` for a file it could not parse and then exits 0 with a
   percentage over the smaller set, which is why `scripts/check-coverage.mjs` exists.
6. **Check the cases that "cannot happen".** For UI that is the shortest copy allowed, the longest, one
   unbroken token with nothing to wrap on, zero items, one item, many, plus the OS font scale, the axis
   with no web equivalent and the one most often missed. The states are in `src/test/contentStress.ts`.
7. **Know what RNTL structurally cannot see, and say so instead of faking it.** There is no layout engine
   behind the test renderer, so a test can assert the PROPS that bound a layout (`numberOfLines`,
   `maxFontSizeMultiplier`, a shrinking column) and nothing about the resulting pixels. Some props do not
   survive NativeWind's JSX interop into what RNTL exposes; there the honest assertion is against the
   module source, with the reason written next to it. Pixels need a device: that is what `.maestro/` is for.
