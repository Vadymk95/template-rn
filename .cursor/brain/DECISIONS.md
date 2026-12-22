# Decisions

Only decisions that are true today, and only where the next reader would otherwise undo the choice. The rule for each is in `AGENTS.md`; this file holds the reason and the way back. An entry that stops being true is edited or deleted. History is in `git log -p -- .cursor/brain/DECISIONS.md`.

## No `Array#toSorted` in the app

Measured on Expo Go for SDK 57 and again for SDK 58, in the iOS Simulator: `typeof [].toSorted` is `"undefined"` on Hermes, while `toReversed`, `toSpliced` and `with` are functions. Node and Jest have it, so every check passes and only a device throws. ESLint bans `.toSorted` under `src/**` (tests exempt, they run on Node) and says to copy, then sort. Lift when a measured Expo Go on a later SDK has the method.

## Tailwind scans product code, not tests

NativeWind compiles the utilities Tailwind finds in the `content` files. `./src/**/*.{ts,tsx}` also matched every test file and `src/test` helper, so a word in one that spells a utility compiled a rule no screen uses. Measured with Tailwind's own CLI on the real tree: 14,811 bytes of CSS, 14,117 once the tests are left out; nine rules came from tests and helpers only.

`content` keeps the `src` glob and negates `*.test.{ts,tsx}` and `src/test/**`. Everything at the top level stays unscanned, and a new folder under `src` is scanned until it is negated. `scripts/tailwind-scan.test.mjs` copies the real `content` array into a throwaway tree, compiles it with Tailwind's own CLI, and fails when a test file's utility compiles or a product file's does not. One glob per layer was rejected: a layer the list misses loses its styles with no error.

## Dependencies: the SDK list is the authority

`npm outdated` names versions the installed SDK does not support, and taking them breaks Expo Go and the `jest-expo` pairing. Native package versions come from `npx expo install --check` and `--fix`. `.npmrc` has `min-release-age=3` (a release younger than three days is refused) and `ignore-scripts=true` (install scripts are the common supply-chain route; husky is installed by `npm run prepare` instead). Dependabot adds its own 7-day cooldown (14 for a major).

## Held versions

Each hold is an `ignore` in `.github/dependabot.yml`. Lift it, and delete the ignore, in the same commit.

- **Expo SDK packages** (`expo`, `expo-*`, `react`, `react-native*`, async-storage, `jest-expo`, `eslint-config-expo`): the SDK list owns them. Lift: the SDK upgrade.
- **`jest` and `@types/jest` 30.x**: `jest-expo` depends on Jest 30 packages. Jest 30 also collects `.mjs` files, so `jest.testMatch` keeps Jest 29's default, or `npm test` runs the `node:test` specs under `scripts/` and fails on their ESM imports.
- **`@babel/core` 7.x**: `babel-preset-expo` depends on Babel 7 plugins.
- **`tailwindcss` 3.4.x**: NativeWind 4 requires Tailwind 3 internals (`tailwindcss/lib/...`, read in `node_modules/nativewind/dist`). Lift with a NativeWind release that supports Tailwind 4.
- **`typescript` `~6.0.x`**: typescript-eslint peers `typescript <6.1.0`.
- **`eslint` and `@eslint/js` 10.x**: `eslint-config-expo` sets `settings.react.version` to `'detect'`, which calls a method ESLint 10 removed, so every React rule throws at load. A last block in `eslint.config.mjs` sets a literal. `eslint-plugin-react` and `eslint-plugin-import` each have an `overrides` entry mapping their `eslint` peer to `$eslint`; keep them, never `--legacy-peer-deps`.
- **`@types/react`** stays level with `react`.

## Cleartext traffic cannot be enabled unnoticed

`scripts/native-config.test.mjs` reads the text of `app.config.ts` and of the files directly under a local `plugins/` folder, and fails on any line naming `usesCleartextTraffic`, `NSAllowsArbitraryLoads`, `NSExceptionAllowsInsecureHTTPLoads` or `NSTemporaryExceptionAllowsInsecureHTTPLoads` once each plain `<key>: false` is removed. Plain text on purpose: a condition (`false || IS_DEV`, a conditional spread) cannot hide the value. Out of scope: deliberate obfuscation, subfolders of `plugins/`, imports from elsewhere. A mention in a comment counts: reword it. To allow a key, change the test with a reason in the same pull request.

## The bundle budget is Hermes bytes, a limit per platform

`npm run size` runs one `expo export` for both platforms and compares each Hermes bytecode size with the whole-KB limit in `scripts/bundle-budget.json`. The limits are written by hand: measured plus at most 5% (measured 2026-12-22: ios 4263.37 KB, android 4252.86 KB; limits 4476 and 4465). It is in `verify` because a size regression must be red at push and in CI. A missing bundle and a missing or non-numeric limit are red, not a pass: a comparison with NaN is false both ways. A limit moves once, in the change that grows the bundle, with the cause named.

## CI: two jobs, no condition

`verify` runs the same `npm run verify` the pre-push hook runs, and `secrets` runs gitleaks over the whole history. The audit is not in `verify`, so a push does not wait for the network or fail on someone else's advisory: CI runs `npm run audit` as its own step, production dependencies at high and critical, because the Expo and Jest tooling carry 23 moderate and low advisories (measured 2026-12-22) and a full audit would be red for good. Neither has an `if`: a skipped job reports success, so a condition on a required check is a hole. Nothing runs on a push to the default branch. A ruleset needs a public repository or a paid plan; on a free private repository the checks are a habit, not a rule. Dependabot is monthly with one grouped pull request for minor and patch updates (two groups both rewrite `package-lock.json`); a major arrives alone; a person merges each.
