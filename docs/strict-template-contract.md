# Strict template contract

This template is intentionally strict. Structure, copy placement, tests, and
verification are part of the product contract of the template itself.

## Read order for agents

Before non-trivial work:

1. `.cursor/brain/PROJECT_CONTEXT.md`
2. `.cursor/brain/MAP.md`
3. `.cursor/brain/VERIFICATION.md`
4. `.cursor/rules/fsd-layers.mdc` when imports or new `src/` paths change
5. `.cursor/brain/SKELETONS.md` when touching native config, stores, env, Metro/Babel, router layouts

Or run `/onboard`, which does the read plus a check of the docs against the code and reports the drift.

## Architecture law

- Layer order is fixed: `app -> widgets -> features -> entities -> shared`
- `src/app/**` stays thin: routes and provider wiring only
- Widgets compose features, not stores
- Zustand client state belongs in `src/store/**`
- Reusable primitives and infra belong in `src/shared/**` or `src/lib/**`
- `@/` imports only inside `src/**`

The blocking source of truth is `eslint.config.mjs` + `eslint-plugin-boundaries`,
not tribal knowledge.

## Copy, constants, and tokens

- User-visible copy belongs in `src/shared/locales/**`
- UI reads that copy through `useTranslation` / `t()`
- Feature `constants.ts` files are for ids, key maps, and derived helpers
- Tokens / reusable variants / spacing / radii belong in theme or scoped constants, not scattered literals
- Both halves of that are now **enforced**, not advised: `@typescript-eslint/no-magic-numbers` blocks bare
  numeric literals in `src/**`, and `no-restricted-syntax` blocks raw hex colours outside
  `src/shared/lib/theme/**`. See `.cursor/rules/constants.mdc` for the allowed set and the exempt paths.

If a string would matter to a user, a translator, a designer, or a future
agent, it should not be a random inline English literal.

## Quality gates

- Typical local code-edit loop: `npm run verify:iter` — the iterate moment (`AGENTS.md` § Commands / the gate)
- Repo-wide blocking contract: `npm run verify` (every offline check) and `npm run verify:ci`,
  which is what husky pre-push runs and what a Dependabot pull request runs in CI
- Native / machine parity: `npm run ci:local`, that Dependabot run on this machine
- CI does not restate the gate: the Dependabot job is ONE step over `verify:ci`. A new check goes into the script,
  never only into the workflow file — that is what keeps a green local run predictive
- Repo-owned lint rules live in `tooling/eslint-plugin-template/` and are part of the contract, not optional extras

Do not weaken local and CI behavior silently. If a gate changes, update the
verification doc and README in the same change.

## Testing policy

- Stores, pure utilities, and non-trivial hooks follow TDD-first
- UI uses behavior-level integration tests
- Copy moves, routing changes, validation changes, and accessibility changes must
  leave at least one test proving the visible contract still works

## Definition of done

A change is not done until:

1. structure still matches the layer contract
2. user copy is in the right place
3. lint, typecheck, formatting, and tests pass for the intended scope; a lint-only residual is proven by the lint run being red on the unfixed copy
4. the push gate (`verify:ci`) ran and printed its stages — it runs at push, never by hand
5. docs / brain files are updated if the architectural contract changed

## After a fork

When the template is adopted into a product, update this file, the verification
matrix, and the agent rules together. The template should teach one coherent way
to work, not several competing ones.
