# MAP — Where things live

## FSD layers (lint: `boundaries/dependencies`)

| Layer    | Directory                               |
| -------- | --------------------------------------- |
| app      | `src/app/`                              |
| widgets  | `src/widgets/`                          |
| features | `src/features/`, `src/hooks/`           |
| entities | `src/store/`                            |
| shared   | `src/lib/`, `src/shared/`, `src/env.ts` |

Imports flow **down-stack only** (app may use shared; shared must not import entities). Full rules: `.cursor/rules/fsd-layers.mdc`. Layer folders above may not exist until the first slice; boundaries still define where new files belong.

## i18n

| Need                                     | Where                                                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Bundled strings (per language)           | `src/shared/locales/<lng>/*.json`                                                                  |
| Init, `i18nInitPromise`, resource wiring | `src/shared/lib/i18n/index.ts`                                                                     |
| Typed keys (`t()` autocomplete)          | `src/shared/lib/i18n/resources.ts` + namespaces in `src/shared/lib/i18n/constants.ts`              |
| Init failure UI (no `t()`)               | `src/shared/lib/i18n/I18nInitErrorFallback.tsx`                                                    |
| Initial language from device             | `expo-localization` inside `index.ts` (add more `SUPPORTED_LANGUAGES` + JSON when you add locales) |

## Start guide (template seed, the first tab)

| Concern                              | Where                                                                                |
| ------------------------------------ | ------------------------------------------------------------------------------------ |
| Route (Start tab)                    | `src/app/(tabs)/index.tsx` — thin, mounts the widget                                 |
| Screen composition                   | `src/widgets/start-guide/StartGuideScreen.tsx`                                       |
| Section + rows (list, grouped rows)  | `src/widgets/start-guide/StartGuideSection.tsx`                                      |
| Commands, paths, package names, keys | `src/widgets/start-guide/constants.ts` — the tests prove each one exists in the tree |
| Copy namespace                       | `src/shared/locales/en/start.json`                                                   |

## Todo vertical slice (reference implementation)

| Concern                 | Where                                                   |
| ----------------------- | ------------------------------------------------------- |
| Route (Tasks tab)       | `src/app/(tabs)/tasks.tsx` — thin, mounts the widget    |
| Screen orchestration    | `src/widgets/todo-workspace/TodoWorkspaceScreen.tsx`    |
| Feature actions/dialogs | `src/features/todo-*/` + `src/features/todo/`           |
| Client state            | `src/store/todo/todoStore.ts` + helpers in `store/todo` |
| Derived workspace logic | `src/features/todo/useTodoWorkspace.ts`                 |
| Copy namespace          | `src/shared/locales/en/todo.json`                       |

## Navigation & theme (no literals in layouts)

| Need                         | Where                                                                       |
| ---------------------------- | --------------------------------------------------------------------------- |
| Typed `href` / path literals | `src/shared/lib/constants/routes.ts`                                        |
| Expo Router segment names    | `src/shared/lib/constants/expoRouter.ts`                                    |
| Tab Ionicons glyph names     | `src/shared/lib/constants/tabBarIcons.ts`                                   |
| Tab bar active tint          | none — `(tabs)/_layout.tsx` reads the scheme and calls `getThemeColorValue` |
| i18n init failure copy       | `src/shared/lib/constants/initFallbackCopy.ts`                              |

## Entry points

| What                                   | Where                                           |
| -------------------------------------- | ----------------------------------------------- |
| App entry                              | `expo-router/entry` (via `package.json` `main`) |
| Root layout (providers, ErrorBoundary) | `src/app/_layout.tsx`                           |
| Root stack & modal presentation        | `src/widgets/root-stack/RootStack.tsx`          |
| First visible screen (Start tab)       | `src/app/(tabs)/index.tsx`                      |
| Tabs, in order: Start, Tasks, Settings | `src/app/(tabs)/_layout.tsx`                    |
| Expo runtime config                    | `app.config.ts` (dynamic, env-driven)           |
| Env validation                         | `src/env.ts`                                    |

## Routing

| Need             | Where                                                                         |
| ---------------- | ----------------------------------------------------------------------------- |
| Add a new screen | Create file in `src/app/` — path = file path                                  |
| Add a tab        | File in `src/app/(tabs)/` + entry in `src/app/(tabs)/_layout.tsx`             |
| Add a modal      | New route under `src/app/` + `presentation: 'modal'` on the declaring `Stack` |
| 404              | `src/app/+not-found.tsx`                                                      |
| Typed navigation | `Link` / `router.push` — types generated from file tree                       |

## State

| Kind                                 | Lives in                                                                                |
| ------------------------------------ | --------------------------------------------------------------------------------------- |
| Client state (UI, user session stub) | `src/store/<domain>/` (Zustand) — **entities**                                          |
| Server state (API data)              | `src/features/<name>/` or `src/hooks/<domain>/` — **features**                          |
| Form state                           | `react-hook-form` + `@hookform/resolvers` (Zod); TanStack Form per product if preferred |
| Secrets that grant API access        | `src/lib/secureToken.ts` (thin `expo-secure-store` wrapper — extend keys per product)   |
| Persistent non-secrets               | `AsyncStorage` (Zustand `persist` middleware)                                           |

## Styling

| Need                   | Where                                                                 |
| ---------------------- | --------------------------------------------------------------------- |
| Tailwind config        | `tailwind.config.js`                                                  |
| Global CSS tokens      | `global.css` (imported once in `_layout.tsx`)                         |
| Dark mode              | `useColorScheme` + `.dark` class at root                              |
| Class merging          | `cn()` in `src/lib/utils.ts` (clsx-only)                              |
| Theme token source     | `src/shared/lib/theme/` (`colors`, `spacing`, `typography`, `tokens`) |
| Reusable UI primitives | `src/shared/ui/` (`Button`, `Input`, `Dialog`, `Screen`, etc.)        |

## Infrastructure

| What                          | Where                                                                                                                                                                                                                                                             |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Native iOS permissions        | `app.config.ts` → `ios.infoPlist`                                                                                                                                                                                                                                 |
| Native Android permissions    | `app.config.ts` → `android.permissions`                                                                                                                                                                                                                           |
| Bundle IDs (dev/preview/prod) | `app.config.ts` → `APP_VARIANT` env                                                                                                                                                                                                                               |
| EAS build profiles            | `eas.json`                                                                                                                                                                                                                                                        |
| OTA update channel            | `app.config.ts` → `updates.url` + `runtimeVersion`                                                                                                                                                                                                                |
| CI (GitHub Actions)           | `.github/workflows/ci.yml` (`build`: bundle check and secret scan; a Dependabot-only job over the CI gate command, plus an advisory doctor step), `security.yml` (weekly gitleaks and CodeQL, zizmor), `mutation.yml`; moments: `AGENTS.md` § Commands / the gate |
| Local E2E smoke (Maestro)     | `.maestro/*.yaml` — not part of default CI; run when adopting flows                                                                                                                                                                                               |
| Bundle metrics and budget     | `scripts/capture-bundle-metrics.mjs`, `npm run perf:*`, `scripts/perf-program.md` — baseline/check; `perf:check` runs in CI inside the `build` job                                                                                                                |
| Accessibility guard           | `src/test/a11y.ts` (`expectAccessibleControl`) + `src/test/uiA11yCoverage.test.ts` — every interactive primitive asserts role and name; `src/test/webDom.ts` reads web DOM attributes                                                                             |
| Extending past the template   | `.cursor/brain/EXTENSIONS.md` — phased recipes: backend, auth, crash reporting, offline, OTA, push, deep links, SVG icons                                                                                                                                         |
| Path alias `@/*`              | `tsconfig.json` `paths` (single source of truth)                                                                                                                                                                                                                  |

## Content variance

| Path                                   | Role                                                                                                                                                                            |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/test/contentStress.ts`            | The content states and their transforms — text lengths, collection counts, and the OS font scale. No browser here, so tests assert the props that bound a layout, never pixels. |
| `src/shared/lib/theme/controlSizes.ts` | Fixed control heights plus `MAX_FONT_SCALE_IN_FIXED_CONTROL`, derived from the smallest of them.                                                                                |
| `scripts/check-coverage.mjs`           | Runs the coverage suite and refuses a report that silently dropped a file jest could not parse.                                                                                 |
