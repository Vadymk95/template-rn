// The iterate chain is data in package.json (`verify:iter:inner`), and docs:check keeps its readable view in
// gate-tiers.json equal to it. Nothing says WHICH stages it has to hold, so a stage dropped from both stays
// consistent and silent. Three were once missing, each for a reason that is easy to forget:
//   - ESLint on the changed files: oxlint has no types, so type-aware findings reached the commit hook first;
//   - the layer-scope test by name: it reads configs as text, nothing imports it, `--onlyChanged` never selects it;
//   - the test leg that runs the whole suite when a config jest cannot trace is dirty: a raw
//     `jest --onlyChanged --passWithNoTests` selects nothing for such a change and exits 0.
//
// Runner: `node:test`, not Jest (`jest.testMatch` in `package.json` keeps `.mjs` gate scripts
// out of Jest). Run via `npm run test:scripts`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
const iterateSteps = scripts['verify:iter:inner'].split(/\s+&&\s+/);
const hookCommands = readFileSync('.husky/pre-commit', 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => !line.startsWith('#'))
    .flatMap((line) => [
        ...line.matchAll(
            /(?:^|[\s!|;&]|if )(node scripts\/[\w.-]+\.mjs|npm run [\w:-]+|npx --no-install [\w-]+)/g
        )
    ])
    .map((match) => match[1]);

// Every check the commit hook runs, and the step of the iterate chain that finds the same refusal first.
// A hook command with no row here fails the "runs every check" case: add its iterate counterpart, or say why it has none.
// A row the hook lost fails the last case: the table pins both directions.
// The sibling and docs checks have none: the commit hook is their one place, and the iterate chain
// does not run them.
// The repo-wide oxlint, format and type passes are not the hook's: the push runs them (verify:ci).
const HOOK_COUNTERPART = {
    'npx --no-install lint-staged': null,
    'node scripts/check-test-siblings.mjs': null,
    'node scripts/docs-trigger.mjs': null,
    // Only named in the hook's remedy message.
    'npm run fix': null
};

describe('the iterate chain', () => {
    it('lints the changed files with ESLint, after the type check', () => {
        const lint = iterateSteps.indexOf('node scripts/lint-changed.mjs');
        const typecheck = iterateSteps.indexOf('npm run typecheck');

        assert.ok(lint > -1, 'node scripts/lint-changed.mjs is not a step');
        assert.ok(typecheck > -1, 'npm run typecheck is not a step');
        assert.ok(lint > typecheck, 'the ESLint leg runs before the type check');
        assert.equal(existsSync('scripts/lint-changed.mjs'), true);
    });

    it('runs the layer-scope test by name, because `--onlyChanged` never selects it', () => {
        const scope = 'scripts/mutation-scope.test.mjs';

        assert.ok(iterateSteps.includes(`node ${scope}`), `${scope} is not a step`);
        assert.equal(existsSync(scope), true);
    });

    it('selects tests through the step that widens to the whole suite on a dirty config', () => {
        const selection = iterateSteps.indexOf('node scripts/iterate-tests.mjs');

        assert.ok(selection > -1, 'node scripts/iterate-tests.mjs is not a step');
        assert.equal(existsSync('scripts/iterate-tests.mjs'), true);
        // A raw jest step beside it would bring the empty selection back for a config change.
        assert.deepEqual(
            iterateSteps.filter((step) => /(^|\s)jest(\s|$)/.test(step)),
            []
        );
    });

    it('leaves the repo-wide oxlint, format and type passes to the push', () => {
        const pushSteps = scripts['verify:inner'].split(/\s+&&\s+/);
        for (const step of ['npm run lint:oxlint', 'npm run format:check', 'npm run typecheck']) {
            assert.ok(pushSteps.includes(step), `${step} is not a step of the push chain`);
            assert.ok(!hookCommands.includes(step), `the commit hook runs "${step}" again`);
        }
    });

    it('runs every check the commit hook runs (lint-staged is its autofix, not a check)', () => {
        assert.ok(hookCommands.length > 0, 'no command was read from the hook');
        for (const command of hookCommands) {
            assert.ok(command in HOOK_COUNTERPART, `the hook runs "${command}", which has no row`);
            const counterpart = HOOK_COUNTERPART[command];
            if (counterpart !== null) {
                assert.ok(
                    iterateSteps.includes(counterpart),
                    `counterpart of "${command}" is not a step`
                );
            }
        }
    });

    it('still finds in the hook every command the table names, so a check dropped from the hook fails here', () => {
        for (const command of Object.keys(HOOK_COUNTERPART)) {
            assert.ok(
                hookCommands.includes(command),
                `the table names "${command}", the hook no longer does`
            );
        }
    });
});
