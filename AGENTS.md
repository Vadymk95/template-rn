# template-rn - agent guide

A React Native + Expo SDK 58 starter: Expo Router, strict TypeScript, NativeWind, Zustand, TanStack Query, i18next, Jest and Maestro. A scaffold: `ios/` and `android/` are generated and never committed. Exact versions live in `package.json`.

This file is the only rule file. `CLAUDE.md` points here. Code is ground truth: a line here that disagrees with the code is stale, so follow the code and fix the line in the same change. Name a path or a symbol, never a line number.

## Commands

The scripts of `package.json`. `npm run verify` is the one check: the pre-push hook and CI both run it.

```bash
npm start              # Expo dev server; press i or a for a simulator or emulator
npm run prebuild       # expo prebuild --clean: regenerate ios/ and android/ from app.config.ts
npm run typecheck      # tsc --noEmit
npm run lint           # ESLint, zero warnings
npm run format:check   # Prettier, check only
npm run fix            # eslint --fix, then prettier --write
npm test               # jest, 2 workers
npm run test:watch     # jest in watch mode
npm run test:scripts   # node --test over scripts/: native config guard, Tailwind scan, budget script
npm run perf:check     # one expo export of both platforms, Hermes bytes against scripts/perf-baseline.json, +5% fails
npm run perf:baseline  # write the baseline again after a size change you accept
npm run audit          # npm audit, production dependencies, high and critical
npm run hooks:check    # fails when git would skip the hooks
npm run prepare        # install the git hooks, once after cloning
npm run doctor         # expo-doctor: dependencies match the SDK; not in verify
npm run verify         # hooks:check, typecheck, lint, format:check, test, test:scripts, perf:check, audit
```

Lint one path with `npx --no-install eslint <path>`, run one test file with `npm test -- <path>`, run a script from another folder with `npm --prefix <dir> run <script>`. Native flows: `maestro test .maestro` (a simulator or device; not in `verify`). The `i` and `a` keys: [Expo CLI](https://docs.expo.dev/more/expo-cli/).

Hooks: `pre-commit` runs lint-staged (autofix of staged files), `commit-msg` runs commitlint, `pre-push` runs `verify` and then gitleaks over the pushed commits when it is installed. CI (`.github/workflows/ci.yml`) has two jobs, `verify` and `secrets`, both required by `.github/ruleset.json`.

## Tree and import rules

```
src/app/          routes only: the root layout, route groups such as (tabs), +not-found. Every file is a route
src/widgets/      screen-sized compositions of features, one folder each (start-guide and todo-workspace are demo)
src/features/     user actions, one flat folder per feature, its components, hook and constants together (todo is demo)
src/hooks/        hooks shared by features; the layer lint counts them as features
src/store/        Zustand stores, one folder per domain (the entities layer)
src/lib/          infrastructure: query client, logger, secure token, storage keys, api/ (schema-checked fetch)
src/shared/       ui/ primitives, one folder each with its test; lib/ i18n and theme tokens; locales/{lng}/{ns}.json
src/test/         jest setup and the helpers the kept tests import
src/env.ts        the one reader of EXPO_PUBLIC_* (Zod)
tooling/          eslint-plugin-template: no process.env outside env.ts, no raw copy in UI
.maestro/         native flows, outside verify
scripts/          check-hooks, setup, the bundle budget, the script specs
```

- `src/app` holds only route modules: expo-router loads every file there as a route and warns on one with no default export (`src/test/app/routeModules.test.ts` fails it). A shared component goes to `src/widgets` or `src/shared`.
- Layers run `app` > `widgets` > `features` (`src/features`, `src/hooks`) > entities (`src/store`) > shared (`src/lib`, `src/shared`), downward only. App and widgets do not import stores: a screen reads store state through a hook. `boundaries/dependencies` in `eslint.config.mjs` fails each break.
- `@/` alias only, never `../../`. `tsconfig.json` `paths` is the one definition: add no `babel-plugin-module-resolver`, and keep `types: ["jest", "node"]`.
- Every user-visible string goes through `t()`, JSON under `src/shared/locales/` (only the init-failure screen is English in code). Colours are a NativeWind class, or `COLOR_VALUES` from `src/shared/lib/theme/colors.ts` where an API needs a real value; raw hex elsewhere under `src/` fails lint. `COLOR_VALUES` and the HSL variables in `global.css` are two hand-kept copies: change both, light and dark. `no-magic-numbers` is on across `src/**` (`-1 0 1 2 100 1000` and enum, index and default positions are free; exempt: `src/shared/lib/theme/**`, tests, root configs).
- Components are arrows with explicit props and return types (`const Screen = (): ReactElement => ...; export default Screen`), callback props in property style; ESLint enforces both. Logic of a heavy screen goes to a `useComponentName.ts` beside it.
- Reuse first: search for an existing function, component or constant before making one, and match the file beside it.

## Rules of this stack

- **React Compiler is on** (`experiments.reactCompiler`): no manual `useMemo`, `useCallback` or `React.memo` unless you hit a regression; a file opts out with `"use no memo"`.
- **NativeWind** is `className` only, no `StyleSheet`; `hover:` does nothing on native, use `active:` or `pressed:`.
- **Env**: all runtime config through `src/env.ts`; never read `process.env.*` elsewhere (lint). **Logger**: never raw `console.error`; `logger.error(message, error, context)`. Release builds strip `console.*` except `warn` and `error` (`babel.config.js`), and the logger writes only through those.
- **Forms**: a small form uses `useState` as `TodoEditDialog` does; a form with several fields adds `react-hook-form` with `zodResolver`. **Stores**: Zustand read with plain selectors, `useStore((s) => s.field)`, `useShallow` for several fields.
- **Server data** lives in TanStack Query, client state in Zustand; never copy an API answer into a store. `safeFetch(path, schema, init)` and `safeFetchQueryFn(path, schema)` in `src/lib/api` take a path, never a URL: the client builds the address from `EXPO_PUBLIC_API_URL`, so the token can only go to our own API. They parse every answer with a Zod schema, send `Authorization: Bearer <token>` from `getAuthToken` when a token exists, and throw `HttpError` (non-2xx) or `SchemaValidationError`; the query client's retry skips 4xx.
- **Accessibility**: every interactive primitive in `src/shared/ui` calls `expectAccessibleControl` (`src/test/a11y.ts`) in its own test, and `src/test/uiA11yCoverage.test.ts` fails a new Pressable or TextInput primitive that does not. The accessibility check lives in tests, not in lint. Cap a summary line (`numberOfLines`, `ellipsizeMode`); never `allowFontScaling={false}`.
- **Tests**: Jest, jest-expo, RNTL 14, mocks in `src/test/setup.ts`. A new native module needs a mock there or every suite that imports it fails. The `react-i18next` mock returns the key (`namespace:key`): assert on keys, never on English copy. Queries skip accessibility-hidden nodes: pass `{ includeHiddenElements: true }` for one you hid on purpose.
- **Samples**: a form with a refusal (empty trimmed title keeps the typed text and shows the message; a save shows the trimmed value) is `TodoEditDialog` in `src/features/todo`. A request with a schema is `safeFetch`. Both are demo code a fork replaces. This template has no server and no reload: there is no saved-then-reloaded test.

## Product before scaffolding

- Order: one user path working, tests of the rules (money, dates, access, statuses) and of saved data, polish. No test of wording, look or a helper for tests.
- A gate, script, CI job or command needs two real failures of its class and no ready-made tool.
- Danger zones (the recorded failures below) and a new architecture first get a `PLAN.md` (2-7 slices under about 400 changed lines) in `.cursor/<feature-slug>/`, approved by review of the pull request that adds it. Other work opens its pull request with its acceptance criteria.

## What gets a test first

Write the failing test before the code for a rule that moves money, dates, access or a status, for a save or submit path, and for a parser of a server answer (on a recorded real answer). Nothing else needs a test by default. One home per rule: the lowest level that can see it fail.

- One test, then its implementation, then repeat. Test behaviour through the public interface, so tests survive refactors.
- A fix whose only residual is a lint finding has no behaviour to assert: the red is the lint run on the unfixed copy. For any other fix the regression test is written first and must fail without the fix.
- A flake is fixed by waiting for the state it means (`findBy*`, `waitFor`), never by a sleep, a retry, a raised timeout or a quarantine.

## When a new file is made

Pure computation that decides money, dates, access or a status is a utility with its own test. Everything else stays in the file that uses it until a second user appears; a folder holds one file only when a rule here forces it. Logic leaves a component for a second user or for a rule that earns its own test, never for a line count. Limits over `src/**` (tests exempt): `complexity` 15, `max-depth` 3, `max-params` 4, `max-lines-per-function` 120, `max-lines` 200. A hit means new drift: split the function. Raising one needs a fresh measurement and a line in `.cursor/brain/DECISIONS.md`.

## When documents change

- This file changes when a folder or a command changes, and when a failure repeats (see Recorded failures).
- `.cursor/brain/DECISIONS.md` gets an entry only when the next reader would otherwise undo the choice: at most 30 lines, with a link to the evidence. A superseded entry is deleted, not archived.
- The usual case is no document change. Add a rule here when an agent or a person makes the same mistake twice: one line tied to the failure. Keep this file at 170 lines or fewer.

## Recorded failures of this stack

- **CNG**: `app.config.ts` is the source of truth; never hand-edit `ios/` or `android/` (regenerate with `npx expo prebuild --clean`, [why](https://docs.expo.dev/workflow/continuous-native-generation/)). New Architecture is mandatory since SDK 55: don't re-add `newArchEnabled`. Splash is configured only by the `expo-splash-screen` plugin. `EAS_PROJECT_ID` is optional build-time metadata (it enables `updates.url`). A new `plugins` entry needs a prebuild before the next native build.
- **Identity does not move.** Changing `bundleIdentifier` or `package`, `scheme` (every deep link carries it), `runtimeVersion.policy` ([runtime versions](https://docs.expo.dev/eas-update/runtime-versions/)) or a key in `src/lib/storageKeys.ts` (saved data and tokens are orphaned) is a migration, not an edit. A native change needs a rebuild and a new `version`; an update over the air does not carry it.
- **Reanimated 4**: `react-native-worklets/plugin` is the last plugin in `babel.config.js`, never the removed `react-native-reanimated/plugin` path. Break it and animations fail silently.
- **NativeWind**: `nativewind/babel` is in `presets`, not `plugins`, and the `withNativeWind` input path in `metro.config.js` is `global.css`. A wrong path means no styles and no error.
- **Tailwind scans product files only** (`tailwind.config.js` `content`): a class in a test file ships a rule no screen uses, and a class in a folder outside the globs loses its styles with no error. `scripts/tailwind-scan.test.mjs` pins both.
- **`Array#toSorted` is `undefined` on a Hermes device** (measured on Expo Go, SDK 57 and 58), while Node and Jest have it, so only a phone throws. Copy, then sort: `[...items].sort(...)`. ESLint bans `.toSorted` under `src/**`.
- **`useStore.use.field()`** is cached by the React Compiler, which cannot see it as a hook: lint bans it, use a plain selector.
- **`accessibilityState` is ignored on web** (react-native-web): write state as `aria-selected`, `aria-busy`, `aria-disabled`; lint bans the old prop.
- **RNTL 14 is async**: `render`, `renderHook`, `fireEvent`, `act` and `unmount` return promises, always `await` them. An un-awaited `unmount()` poisons the next test.
- **Tokens go to `expo-secure-store`** ([encrypted on the device](https://docs.expo.dev/versions/latest/sdk/securestore/)), never AsyncStorage. A token in a store's `partialize` is a plaintext leak; `src/store/user/userStore.test.ts` fails it.
- **`QueryClientAppStateBridge`** (`src/lib/queryClient.ts`) stays mounted from the root layout, or queries never refetch when the app returns to the foreground: native apps emit no window focus.
- **Root layout order**: `GestureHandlerRootView`, `SafeAreaProvider`, the i18n gate (error screen, loading, then `I18nextProvider`), `QueryClientProvider`, the root `Stack`. `QueryClientProvider` stays inside the i18n gate, so no screen queries before `t()` exists. `ErrorBoundary` is re-exported by name from the layout, as Expo Router expects of a route ([error handling](https://docs.expo.dev/router/error-handling/)).
- **`EXPO_PUBLIC_*` is inlined into the bundle and is not secret** ([Expo](https://docs.expo.dev/guides/environment-variables/)). A new variable goes in `.env.example`, the schema and `runtimeEnv` in `src/env.ts`, and Metro is restarted.
- **Native packages are SDK-pinned**: install with `npx expo install <pkg>`, repair with `npx expo install --fix`; versions never come from `npm outdated`, and `npm audit fix --force` rolls Expo back.
- **ESLint 10**: `settings.react.version` is a literal in the last block of `eslint.config.mjs`; `eslint-config-expo` sets `'detect'`, which crashes every React rule. Never set it back.
- **Install scripts are off** (`.npmrc` `ignore-scripts=true`), so husky does not install itself: `npm run prepare` once after cloning, or a push runs no gate; `hooks:check` fails loudly without them. `min-release-age=3` blocks a package younger than three days.
- **Jest does not reset mocks between tests** (measured: `resetMocks` wipes the safe-area, async-storage and splash mocks). A test that sets a return value, a spy or a `...Once` value resets it itself. `jest.testMatch` keeps Jest 29's default, or Jest 30 collects the `node:test` specs under `scripts/`.
- **Cleartext HTTP stays off**: `usesCleartextTraffic` and the `NSAllowsArbitraryLoads` family may appear in `app.config.ts` only as `false`; `scripts/native-config.test.mjs` reads the file as text and fails on any other mention.
- **Advisories close with capped override floors** in `package.json` `overrides`: `">=fixed <next-major"`. Never write a floor without a cap: it ages into the next vulnerable range. Never remove a floor to quiet npm.

## Held packages

Each `ignore` in `.github/dependabot.yml` is a hold. Lift it, and delete the ignore, in the same commit that its reason goes away; a stale hold withholds security patches.

Held: `expo` and the SDK list, `jest` 30, `@babel/core` 7, `tailwindcss` 3.4, `typescript` 6.0, `eslint` 10, `@types/react`. The reasons are in `.cursor/brain/DECISIONS.md`.

`expo install --check` and `expo-doctor` can go red for a patch the cooldown holds: wait out `min-release-age`, or the operator takes it once with `npm_config_min_release_age=0 npx expo install --fix` and records each version, publish date and provenance in `.cursor/brain/DECISIONS.md`.

## Bans for agents

- **What an agent may not do:** read .env files but the example, force push (a `+branch` refspec too), `--no-verify` or `-n` on a commit, `--no-verify` on a push, `git reset --hard`, `git clean -f`, edit the file that holds the agent-side limits, or edit a gate file without asking first. A deny rule is no security boundary (`sh -c`, a full binary path, `grep -r` walk past it), the required check on the default branch is.
- Gate files: the `package.json` scripts, `overrides` and jest block, `.husky/`, `.github/workflows/`, `.github/ruleset.json`, `.npmrc`, and the ESLint, TypeScript and commitlint configs.
- An agent never runs the `--min-release-age=0` install; the operator runs the bypass install. Never lower `min-release-age` in `.npmrc`.
- **Zero warnings** (`eslint --max-warnings 0`): fix the cause; never downgrade a rule or sprinkle `eslint-disable`. A directive that must stay names its rules and carries `-- reason`. A rule wrong for a class of files gets a documented file-scoped override (`eslint.config.mjs`).
- **Ask before** weakening the gate or a lint severity to get green, hand-editing `ios/` / `android/`, or bumping the Node engine (`engines.node`).

## Changes reach the default branch through a pull request

Branch, push the branch (the push runs `verify`), open a pull request, merge when CI is green. The owner role can bypass the ruleset with a direct push: don't. **A fork inherits files, not settings:** rulesets, Actions and secret scanning are switched on in the repository's own settings (`README.md`). Commit format: `type(scope): description`, at most 96 characters, no `Co-authored-by` trailer. Types: `feat` `fix` `chore` `docs` `style` `refactor` `perf` `test` `revert` `build` `ci`.
