// What the lint configuration promises and nothing else checks, against the real linter: it leaves
// `.cursor/` alone, so an agent's scratch script there cannot red `npm run lint` or the iterate chain's
// ESLint leg (`lint-changed.mjs` lints untracked files too). oxlint needs no case of its own: its script
// reads `src` only.
//
// Runner: `node:test`, not Jest (`jest.testMatch` in `package.json` keeps `.mjs` gate scripts
// out of Jest). Run via `npm run test:scripts`. The file reads this repository's real ESLint
// configuration, so it stays here when the harness tests move to gatelaw.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

import { ESLint } from 'eslint';

const execFileAsync = promisify(execFile);

const { describe, it } = globalThis.describe ? globalThis : await import('node:test');

// Loading the whole repository config is the cost; the suite runs this next to dozens of other
// files, so the default limit would measure machine load, not the code.
describe('the agent scratch folder `.cursor/`', { timeout: 60_000 }, () => {
    it('ESLint ignores it, and still lints the same path anywhere else', async () => {
        const eslint = new ESLint({ cwd: process.cwd() });

        assert.equal(await eslint.isPathIgnored('scripts/probe.mjs'), false, 'outside .cursor/');
        assert.equal(await eslint.isPathIgnored('src/probe.ts'), false, 'a source file');
        assert.equal(
            await eslint.isPathIgnored('.cursor/probe.mjs'),
            true,
            'at the top of .cursor/'
        );
        assert.equal(
            await eslint.isPathIgnored('.cursor/plans/deep/probe.mjs'),
            true,
            'deeper under .cursor/'
        );
    });
});

describe('the import resolver project path', { timeout: 60_000 }, () => {
    it('is absolute and names this repository tsconfig when the config loads from another folder', async () => {
        const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
        const elsewhere = await mkdtemp(path.join(tmpdir(), 'lint-config-'));
        // A child process keeps the other working directory out of this process.
        const program = `
            const { default: config } = await import(${JSON.stringify(
                pathToFileURL(path.join(root, 'eslint.config.mjs')).href
            )});
            const keys = ['import-x/resolver', 'import/resolver'];
            const projects = config.flatMap((entry) =>
                keys.map((key) => entry.settings?.[key]?.typescript?.project)
            );
            console.log(JSON.stringify(projects.filter((project) => project !== undefined)));
        `;

        try {
            const { stdout } = await execFileAsync(
                process.execPath,
                ['--input-type=module', '-e', program],
                { cwd: elsewhere }
            );
            const found = JSON.parse(stdout);

            assert.equal(found.length, 2, 'both resolver settings carry a project');
            for (const project of found) {
                assert.equal(project, path.join(root, 'tsconfig.json'));
            }
        } finally {
            await rm(elsewhere, { recursive: true, force: true });
        }
    });
});
