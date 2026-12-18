# template-rn — agent guide

Production-ready React Native + Expo starter: file-based routing, strict types, validated env, an enforced quality contract. A scaffold, not a runnable project (install deps, then `npx expo prebuild` for native folders). Stack and versions: `.cursor/brain/PROJECT_CONTEXT.md` § Tech Stack.

## Start here

1. Read `.cursor/brain/PROJECT_CONTEXT.md`, then `READING_INDEX.md` beside it: it maps a situation to the two or three files that answer it. Also there: `MAP.md` (architecture), `SKELETONS.md` (danger zones), `VERIFICATION.md` (what to run per change). Human-facing contract: `docs/strict-template-contract.md`.
2. `.cursor/rules/*.mdc` are **binding for the files they cover**: read the ones for the area you touch before the first edit (`.cursor/brain/READING_INDEX.md` § Rule routing lists which). `agent-pipeline`, `global` and `workflow` are always applied; the rest load by glob.
3. Role commands (`/onboard` `/feat` `/test` `/review` `/docs`) live in `.claude/commands/` with thin shims in `.cursor/commands/`: edit the `.claude/` file, never the shim.
4. Before sweeping the source, confirm the work is still needed (`git log --oneline -15` plus one grep). Name the files when you dispatch work to another agent.

## Source of truth

- **This file is canonical for every tool** (Cursor and Codex load it natively; Claude Code through the import in `CLAUDE.md`). Edit THIS file; never grow the shim.
- **Code is ground truth; this file is a verifiable pointer.** A line that conflicts with the code is stale: follow the code, fix or flag the line in the same session. A pointer names a path and the symbol in it, never a line number: `docs:check` fails `path:12`.
- **One canonical place per fact:** versions → `package.json`, commands → the table below, holds → `scripts/version-holds.json`, why → `.cursor/brain/DECISIONS.md`. Everything else points.

## Critical rules

- **Expo Router**: file-based in `src/app/`, route groups via `(folder)`, typed routes on (`experiments.typedRoutes`). Only route modules live there (expo-router loads every file as a route and warns on one with no default export; `src/test/app/routeModules.test.ts` checks): shared UI goes to `src/widgets/` or `src/shared/`.
- **CNG**: `app.config.ts` is the source of truth; never hand-edit `ios/` or `android/` (regenerate with `npx expo prebuild --clean`). New Architecture is mandatory since SDK 55: don't re-add `newArchEnabled`. Splash is configured only by the `expo-splash-screen` plugin. `EAS_PROJECT_ID` is optional build-time metadata (it enables `updates.url`).
- **React Compiler** is on (`experiments.reactCompiler`): skip manual `useMemo` / `useCallback` / `React.memo` unless you hit a regression; opt a file out with `"use no memo"`. **Reanimated 4**: `react-native-worklets/plugin` is LAST in `babel.config.js`.
- **NativeWind**: `className` only, no StyleSheet; `hover:` is a no-op on native, use `active:` / `pressed:`. **Colours**: a NativeWind class, or `COLOR_VALUES` from `src/shared/lib/theme/colors.ts` where an API needs a real value; raw hex elsewhere under `src/` fails the gate. **Numbers**: `no-magic-numbers` is on across `src/**` (`-1 0 1 2 100 1000` and enum/index/default positions are free; exempt: `src/shared/lib/theme/**`, tests, root configs).
- **Layers**: `boundaries/dependencies` enforces FSD (`app` → `widgets` → `features` → `entities` → `shared`, downward only); see `.cursor/rules/fsd-layers.mdc`.
- **Components**: arrow-only, explicit props and return types (`const Screen = (): ReactElement => …; export default Screen`), interface callbacks in property style (`onSelect: (id: string) => void`); ESLint enforces both. Logic of heavy UI goes to `useComponentName.ts` beside it.
- **Stores**: Zustand read with plain selectors, `useStore((s) => s.field)` (`useShallow` for several fields); a generated `useStore.use.field()` call is lint-banned because the React Compiler cannot see it as a hook and caches it. Tokens go to `expo-secure-store`, never AsyncStorage.
- **Imports**: `@/` alias only, never `../../`; `tsconfig.json` `paths` is the single definition (no Babel plugin) and its `types: ["jest", "node"]` stays. **Env**: all runtime config through `src/env.ts` (Zod); never read `process.env.*` directly.
- **Logger**: never raw `console.error`; `logger.error(message, error, context)`. **i18n**: user-visible strings go through `t()` with JSON under `src/shared/locales/` (only the init-fallback screen is hardcoded English). **Forms**: `react-hook-form` + `zodResolver` for non-trivial forms; one-off inputs may use `useState`.
- **Testing**: Jest + jest-expo + RNTL 14. `render` / `renderHook` / `fireEvent` / `act` / `unmount` are **async, always `await` them** (an un-awaited `unmount()` poisons the next test). Queries skip accessibility-hidden nodes: pass `{ includeHiddenElements: true }` for intentionally hidden ones. Native E2E: Maestro flows in `.maestro/` (`npm run maestro`).
- **Accessibility**: every interactive primitive in `src/shared/ui` applies `expectAccessibleControl` (`src/test/a11y.ts`) in its own test, and `src/test/uiA11yCoverage.test.ts` fails a new Pressable or TextInput primitive that omits it. The lint plugin peers eslint ≤8, so the check lives in tests (`DECISIONS.md` § Audit backlog). Write state as `aria-*` props (`aria-selected`, `aria-busy`, `aria-disabled`), never `accessibilityState`: react-native-web ignores it, so a browser never gets the state, and lint bans it. `src/test/webDom.ts` (`renderOnWeb`) shows the attributes a browser receives.
- **Reuse first**: before creating a function, util, component or constant, search for an existing equivalent and extend it; match the surrounding file's style.
- **Content variance**: UI that renders authored copy is proven against content it has NOT seen (`minimal` / `typical` / `long` / `unbroken` text, `none` / `one` / `many` collections, the OS font scale; states in `src/test/contentStress.ts`). Cap a summary line (`numberOfLines` + `ellipsizeMode`), bound a label in a fixed-height control (`maxFontSizeMultiplier`), never `allowFontScaling={false}`. RNTL has no layout engine: assert the props that bound a layout, leave pixels to `.maestro/` or a device. Detail: `VERIFICATION.md` § Content variance.

## Commands / the gate

The tier law (what runs at which moment, what is never run by hand) is the shared block below; this table is the repo's command list, and a `# [<role>]` at the start of a comment says which role of the law the command plays; the stages each gate script runs: `scripts/gate-tiers.json` (`checks.<name>.chain`). Every other script: `package.json` and the README tables.

```bash
npm start            # Expo dev server (QR → Expo Go / Dev Client)
npm run verify:iter  # [iterate command] the seconds-long check, run per change (not a hand-over gate)
npm run verify       # [gate command] every OFFLINE check
npm run verify:ci    # [CI gate command] what a Dependabot pull request runs in CI; the push runs it as the whole gate (`ci:local` is the full local parity with that job)
npm run fix          # [fix command] the one remedy: repo-wide autofix, then format
npm run test:one -- <file> # [single-test command] one jest test file, through the tracer (not around it)
npm run red-first    # do the changed tests fail by assertion on the base source; `-- --base <ref>`; a drill-down, not a gate step
npm run trace:report # [trace report command] findings from .gate-trace.log (forbidden moments, budgets, worktrees), then the last 20 pushes
npm run docs:check   # [docs-drift command] docs drift (paths against the files git lists, line pointers, scripts, versions, command table, dead docs, the DECISIONS shape, the gate chain view, its strict flags and any retelling or composition of it); inside verify, weekly CI adds --weekly
npm run bench:verify # [bench command] per-step timings when the gate feels slow; `-- --run <script>` runs a script's steps as the push does
npm run test:mutation # StrykerJS strength gate — weekly `mutation.yml`, NOT in verify
# What the law leaves to this table (one line each, no role tag):
# worker cap: jest `--maxWorkers=2`; `node --test` `--test-concurrency=2`; the `test:scripts` stage reads `NODE_TEST_CONCURRENCY=2`
# re-run after a red push: name the failed test files; jest's `--onlyFailures` keeps only what failed, so it has no never-reached catch
# directory option for a lane that does not `cd`: `npm run --prefix <dir> <script>`; the gate trace log: `.gate-trace.log` (gitignored)
# no browser suite, no measure command, no probe command, no single-spec command, no push command of its own
```

<!-- shared-harness:begin -->
<!-- Synced from the gatelaw kit; the same in every repository. It names command roles, never commands: stack facts live in `scripts/gate-tiers.json`. -->

### The tier law - the one place it lives

Every other file points here and restates nothing; `scripts/docs-check.mjs` flags a restatement.
`scripts/gate-tiers.json` is the machine-readable form (scripts expected and forbidden per moment, budgets,
phase, the stages of each gate script); where this text and that file disagree, the file wins and the
text is fixed in the same commit.

**Command roles.** The law names what a command is for, never the command. The repo's command table (the
fenced list in `AGENTS.md` outside this block) tags each line `# [<role>]` and holds each runner's flags.
A role marked optional may have no row. The roles:

- **iterate command** - the seconds-long check, per change.
- **measure command** (optional) - builds and looks at a rendered result.
- **probe command** (optional) - renders a route and prints measured quantities.
- **single-spec command** (optional) - one browser spec on a free port, through the tracer.
- **single-test command** - one unit test file, through the tracer.
- **fix command** - the remedy: autofix, then format.
- **push command** (optional) - what the pre-push hook runs, where that is a script of its own.
- **gate command** - every offline check; not a desk tool.
- **CI gate command** - what a Dependabot pull request runs in CI; the push runs it as a part of the whole gate from phase 1.
- **docs-drift command** - mechanical doc drift: paths, scripts, versions, the chain view.
- **bench command** (optional) - the gate step by step, with timings.
- **trace report command** - findings from the gate trace log.

**Four moments, and one that is not a gate.**

- **Iterate** - per change, seconds: the iterate command, then the single-test command on each test file
  the change touched or added, never the suite; where it touches a surface with its own browser spec, that
  one spec through the single-spec command. A command that takes a file list runs
  nothing, and says so, when the list is empty.
- **Measure** - when only a rendered result can answer: the measure or the probe command. Legal at any time, in any lane. Measuring is not verifying: it runs no
  lint, no types, no tests.
- **Commit** - the pre-commit hook owns it: staged autofix, the TDD sibling gate, then the docs-drift check on
  staged docs. Nothing to run by hand. A commit body or footer line over 100 characters is rejected (the header
  cap is 96): wrap the body.
- **Push** - the pre-push hook runs the gate once, never shortened by what the diff touched. Where the repo
  has heavy stages (those that need a build), phase 0 (before the first deploy) runs the offline checks
  and skips them; phase 1 (from the first deploy) runs the whole gate: the CI gate command plus every stage
  the repo marks push-only (the dev-server smoke, every browser engine, an explicit worker cap on each
  browser stage). A skipped stage is printed, never silent; flip the phase in one commit at the first
  deploy. A repo whose gate has no heavy stage runs the CI gate command at push, and
  `gate-tiers.json` records that a phase switch would gate nothing. With no remote, the lead hand-runs the push
  chain once per slice on the main checkout; an implementer never does.
- **CI** - solo CI. The push is the full gate, so a pull request into the
  default branch runs one job, `build`: install from the lock file, the production build, the bundle budget
  where the repo has one, and the secret scan over the whole history. A Dependabot
  pull request never passes a push: it runs the CI gate command instead of `build`. Nothing runs on a push to the
  default branch, there is no release automation, the weekly scans (security, docs, mutation) stay
  scheduled, and the checks on a pull request's own files run when it changes them: the workflow audit, and
  gate integrity for a gate file. At phase 0 `build` is the only production build check. A heavier CI needs a
  measured reason in `DECISIONS.md`.

**Prohibitions.** An implementer or a reviewer never runs the gate command, a fuller variant of it, a
production build or a browser suite by hand: the full chain belongs to the push hook (and, for a Dependabot
pull request, CI). Parallel lanes never run
heavy stages: heavy work serialises at the push. A single script run alone is a drill-down on a known
failure, not a moment. Every test command names a worker cap. A lane starts nothing heavy while the 1-minute load average is at or above the core
count (`nproc` or `sysctl -n hw.ncpu`); the heavy gate entries wait for it themselves (`scripts/wait-for-load.mjs`: exit 75 if
the machine stays loaded, `GATE_START_LOADED=1` starts anyway).

**A red push costs one fix, not another round of the whole gate.** A browser suite stops after a capped
number of failures. After a red push, fix the
cause, rebuild only when the failing stage runs against a build, re-run the failed spec files until they
pass, then push again: the push still runs the whole gate and reaches what the cap stopped short of. A
runner's re-run-the-failed record can hold tests the capped run never reached: use it only after a red
that finished under the cap. This re-run is the one sanctioned hand-run of a build or of browser tests; it
never replaces the push.

**What earns a browser test.** The suite is counted in invariants, not screens: a new route or component
earns a browser test only when it brings an invariant no existing spec measures (a different layout shell,
an engine-dependent behaviour, the first flow of a class). Everything else is a unit test with the network
mocked, run at iterate. The ceiling is `suites` in `scripts/gate-tiers.json`; it moves on a measurement,
never on habit.

**The gate command is a strict superset of the offline checks CI runs**. A new check goes into the script, never only into the workflow file.

**A cache is not a verdict.** A cached result is valid only when its key holds everything the verdict reads
(for a formatter: the file, its options, the tool version); type-aware lint reads other files, so it
runs uncached in the gate command and in CI.

**Every gate run is traced**; `scripts/trace-report.mjs` turns the log into findings. Silence is a failure: a push that printed no gate
output ran no gate. A line that starts with `ACT` asks a person to act; the
push prints it on every run until that is done.

**Ports.** A busy port means move, never kill a server you did not start: a script behind the free-port
wrapper takes the next free port, a pinned port fails while busy. Only the push gate clears
its own port.

### Lanes - who runs what

- **Implementer subagent.** Works in a hand-made `git worktree` outside the repo directory, on its own port,
  with its own dependency tree or tool cache; iterate and measure only, the gate never runs from a
  worktree. The lead checks the branch out in the main checkout and pushes from there. A lane uses `git -C <dir>`, not `cd`. Lane rules: `.cursor/templates/LANE.md`.
- **Delegated agent (hosted or remote).** Gets a fully specified issue (`.github/ISSUE_TEMPLATE/agent-task.yml`
  where the repo ships it), works on its own branch and opens a draft pull request. Task class: verifiable
  by the gate, under ~400 changed lines, nothing on the mandatory-human-review list.
- **Review, any lane.** The diff plus the iterate command, never a re-run of the gate; the findings are
  correctness, test strength, security, readability. A non-author human approves; for a sole owner the owner's read of the diff is the review, the required checks and the local gate are the barrier, and the ruleset requires no approving review, as an author cannot approve their own PR. A gate or suppression
  change stays red until a reviewer adds the `gate-change` label, never the author
  (`scripts/check-gate-integrity.mjs` lists the change).
- **What an agent may not do:** read .env files but the example, force push (a `+branch` refspec too), `--no-verify` or `-n` on a commit, `--no-verify` on a push, `git reset --hard`,
  `git clean -f`, edit the file that holds the agent-side limits, or edit a gate file without asking first.
  A deny rule is no security boundary (`sh -c`, a full binary
  path, `grep -r` walk past it), the required check on the default branch is.

### Before code - spec and plan

Work of two or more slices, or work that touches a `SKELETONS.md` danger zone, gets `SPEC.md` (what and
why) and `PLAN.md` (how, in 2-7 slices each under ~400 changed lines) under `.cursor/<feature-slug>/`
before the first edit; copy both from `.cursor/templates/`. Approval is the review of the pull
request that adds them (see Review), never a phrase in a chat. `/feat` starts from the plan. Work that fits one slice
needs no files: its acceptance criteria, as Given / When / Then, open the pull request description, and
that review is the approval.

<!-- shared-harness:end -->

## Working agreements

- **No browser lane**: a question only a rendered result can answer goes to `.maestro/` or a device (the substitute ladder closes `READING_INDEX.md`). The push runs `verify:ci` directly (`gate-tiers.json` `_phaseMeaning` says why) and leaves nothing out; the by-hand prohibition also covers `ci:local` and `test:mutation`. Change the tracer's discipline by editing `scripts/gate-tiers.json`, never the analyser. The gate binds no port: if Metro's is busy, MOVE (`npx expo start --port <free>`), kill nothing.
- **Bootstrap after clone**: `npm run prepare` once (`.npmrc` disables lifecycle scripts as a supply-chain guard, so husky does not self-install; `verify:iter` and `verify` fail loudly without hooks, and a push from a clone without them runs no gate). Dependency cooldown `.npmrc` `min-release-age=3` (days): a brand-new package or urgent patch needs `npm install <pkg> --min-release-age=0`. The lockfile obeys the same cooldown: `npm run lock:age` (a network-bound check) fails a changed `name@version` younger than `min-release-age`. Prefer waiting out the cooldown. An agent never runs the `--min-release-age=0` install and never edits `scripts/lock-age-allowlist.json` (an agent's classifier refuses both); the operator runs the bypass install and lists the row (reason, expiry no later than the day the version is old enough on its own).
- **Zero warnings** (`eslint --max-warnings 0`, `oxlint --deny-warnings`): fix the cause; never downgrade a rule or sprinkle `eslint-disable`. A directive that must stay names its rules and carries `-- reason`; `oxlint-disable*` is banned. A rule wrong for a class of files gets a documented file-scoped override (`eslint.config.mjs`, or `overrides` in `.oxlintrc.json`). **Complexity ratchet**: `complexity` 15 / `max-depth` 3 / `max-params` 4 / `max-lines-per-function` 120 / `max-lines` 200 over `src/**`, tests exempt. The numbers sit above the measured ceiling (`DECISIONS.md`), so a hit means new drift: split the function first; raising one needs a fresh measurement and a `DECISIONS.md` line.
- **Mutation testing** (`npm run test:mutation`): coverage proves code RUNS, the score proves tests would CATCH a wrong implementation. `thresholds.break` in `stryker.config.json` is a measured floor: raise it after a good run, never lower it to go green.
- **Machine-agnostic configs**: no absolute local paths (keep `i18next.i18nPaths` relative; the VS Code extension rewrites it) and no DURATION measured on one machine (`gate-tiers.json` holds a ratio; the baseline lives in the gitignored `.gate-budget.json`).
- **Ask before** weakening the gate, a lint severity or a coverage threshold to get green, hand-editing `ios/` / `android/`, or bumping the Node engine (`engines.node`).

## Version holds (do not "fix" by bumping)

`scripts/version-holds.json` is the list (range, reason, lift condition, evidence). `scripts/check-version-holds.mjs`, inside `verify`, fails a manifest or lockfile outside a range and a missing Dependabot `ignore`. A hold lifts on its stated condition, never because `npm outdated` lists something newer. Why: `DECISIONS.md`. `scripts/check-engines-floor.mjs`, also inside `verify`, fails an `engines.node` or `.nvmrc` below the strictest `engines.node` in the lockfile (`engine-strict` refuses that install): a dependency bump that raises the floor raises both files in the same change. It also fails an `engines.npm` below the npm that a `.npmrc` key needs (`min-release-age`: 11.10, first bundled by Node 24.14.1, the `.nvmrc`), because an older npm ignores the key with a warning.

- **Native/Expo packages are SDK-pinned** (`react`, `react-native`, `react-native-*`, `expo-*`, async-storage): versions come from `npx expo install --fix`, never from `npm outdated`. Lift: the SDK upgrade. **`expo install --check` / `expo-doctor` can go red for a patch the cooldown holds**: wait out `min-release-age`, or the operator takes it once with `npm_config_min_release_age=0 npx expo install --fix` and records each version, publish date and provenance in `DECISIONS.md` and in `scripts/lock-age-allowlist.json` (reason + expiry; `lock:age` fails it otherwise). Never lower `min-release-age` in `.npmrc`; `EXPO_OFFLINE=1 npx expo install --check` stays green meanwhile.
- **Jest and `@types/jest` stay 30.x** (`jest-expo` is built on jest 30 internals). **`@babel/core` stays 7.x** (`babel-preset-expo` and `@react-native/jest-preset` still use Babel 7 plugins and babel-jest 29). **Tailwind stays 3.4.x** (NativeWind 4 calls Tailwind 3 internals). **TypeScript stays `~6.0.x`** (typescript-eslint peer range). **`@types/react` stays level with the pinned `react`**. **ESLint is 10.x**: the trailing block in `eslint.config.mjs` pins `settings.react.version` to a literal because `eslint-config-expo`'s `'detect'` crashes every React rule. Do not delete it or set it back to `'detect'`. **`oxlint` has no lockstep partner** (`eslint-plugin-oxlint` is not installed): bump it alone.
- **`overrides` in `package.json` are security floors WITH major caps** (`">=fixed <next-major"`): an uncapped floor ages into its advisory's vulnerable range. Never write one without a cap, never remove a floor to quiet npm; a stale audit allowance fails the gate by design.

## Changes reach master through a pull request

Branch, run the gate, push the branch, open a PR, merge when CI is green. Here `master` has a ruleset requiring the checks named in `.github/ruleset.json`, and the owner role can bypass it with a direct push: don't. **A fork inherits files, not settings:** it arrives with the whole gate and none of the enforcement until you switch it on (`README.md` § "What your fork does not inherit"). **Commit format**: `type(scope): description`, English, imperative, max 96 chars, no `Co-authored-by` trailer (no hook checks the trailer). Types: `feat` `fix` `chore` `docs` `style` `refactor` `perf` `test` `revert` `build` `ci`.

## Maintaining this file

Keep it at most 200 lines (`docs:check` fails above that). Add a rule when an agent or developer makes the same mistake twice: one line tied to the observed failure. Prune stale lines; depth lives in `.cursor/brain/`.
