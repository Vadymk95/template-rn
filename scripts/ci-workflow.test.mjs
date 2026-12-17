import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import { deriveWorkflowContexts } from './docs-check.mjs';

// Run from the repo root, as `npm run test:scripts` does.
const CI_PATH = '.github/workflows/ci.yml';
const TIERS_PATH = 'scripts/gate-tiers.json';

// The script the verify job runs: gate-tiers.json describes `verify:ci` as what a Dependabot pull
// request runs in CI, and it has no field that names it, so the name is held here.
const CI_GATE = 'verify:ci';

const AUTHOR = 'github.event.pull_request.user.login';
const DEPENDABOT_ONLY = `${AUTHOR} == 'dependabot[bot]'`;
const NOT_DEPENDABOT = `${AUTHOR} != 'dependabot[bot]'`;

const ci = readFileSync(path.join(process.cwd(), CI_PATH), 'utf8');

const codeLines = (text) => text.split('\n').filter((line) => !line.trim().startsWith('#'));

/** The trigger names under the top-level `on:` key. */
const triggers = (text) => {
    const lines = codeLines(text);
    const start = lines.findIndex((line) => /^on:\s*$/.test(line));
    if (start === -1) return [];
    const names = [];
    for (const line of lines.slice(start + 1)) {
        if (line.trim() === '') continue;
        if (!line.startsWith(' ')) break;
        const key = /^ {4}([A-Za-z_]+):/.exec(line);
        if (key) names.push(key[1]);
    }
    return names;
};

/** The lines of one job: from its `    <name>:` key up to the next 4-space-indented line. */
const jobLines = (text, name) => {
    const lines = codeLines(text);
    const start = lines.indexOf(`    ${name}:`);
    if (start === -1) return [];
    let end = start + 1;
    while (end < lines.length && !/^ {4}\S/.test(lines[end])) end += 1;
    return lines.slice(start + 1, end);
};

/** The `if:` of the job itself (8 spaces), not of a step; undefined when it has none. */
const jobCondition = (text, name) =>
    jobLines(text, name)
        .find((line) => line.startsWith('        if:'))
        ?.replace(/^\s*if:\s*/, '')
        .trim();

/** The `fetch-depth:` value of a job's checkout step; undefined when the job sets none. */
const fetchDepth = (text, name) =>
    jobLines(text, name)
        .map((line) => /^\s*fetch-depth:\s*(\S+)/.exec(line))
        .find(Boolean)?.[1];

/** Every `run:` command of a job: the one-line form, and each line of a `run: |` block. */
const jobRuns = (text, name) => {
    const lines = jobLines(text, name);
    const runs = [];
    lines.forEach((line, index) => {
        const one = /^\s*run:\s*(\S.*)$/.exec(line);
        if (one && !/^[|>]/.test(one[1])) runs.push(one[1].trim());
        if (!/^\s*run:\s*[|>]/.test(line)) return;
        const indent = line.search(/\S/);
        for (const next of lines.slice(index + 1)) {
            if (next.trim() !== '' && next.search(/\S/) <= indent) break;
            if (next.trim() !== '') runs.push(next.trim());
        }
    });
    return runs;
};

/** One list of every fact the workflow shape pins, so a copy with one fact flipped is read the same way. */
const shapeOf = (text) => ({
    triggers: triggers(text),
    jobs: deriveWorkflowContexts(text).contexts,
    verifyIf: jobCondition(text, 'verify'),
    buildIf: jobCondition(text, 'build'),
    buildFetchDepth: fetchDepth(text, 'build'),
    // `--exit-code 1` on that line is what turns a found leak into a red job; 0 can never fail.
    buildScansHistory: jobRuns(text, 'build').some(
        (run) => /gitleaks"? git(\s|$)/.test(run) && /--exit-code 1(\s|$)/.test(run)
    ),
    verifyRuns: jobRuns(text, 'verify')
});

const flip = (text, from, to) => {
    assert.ok(text.includes(from), `the workflow no longer holds: ${from}`);
    return text.replace(from, to);
};

describe('ci.yml shape', () => {
    it('triggers on a pull request only', () => {
        assert.deepEqual(shapeOf(ci).triggers, ['pull_request']);
    });

    it('has exactly the jobs build and verify, each named by its id', () => {
        assert.deepEqual(shapeOf(ci).jobs, ['build', 'verify']);
    });

    it('runs verify for a Dependabot pull request only, by the pull request author', () => {
        assert.equal(shapeOf(ci).verifyIf, DEPENDABOT_ONLY);
    });

    it('skips build for a Dependabot pull request, by the same author expression as verify', () => {
        assert.equal(shapeOf(ci).buildIf, NOT_DEPENDABOT);
    });

    it('runs exactly one of build and verify: the same expression with opposite operators', () => {
        const { buildIf, verifyIf } = shapeOf(ci);
        assert.notEqual(buildIf, undefined);
        assert.notEqual(verifyIf, undefined);
        assert.equal(buildIf.replace('!=', '=='), verifyIf);
        assert.ok(buildIf.includes('!='));
        assert.ok(verifyIf.includes('=='));
    });

    it('checks out the full history in build, because the secret scan reads past commits', () => {
        assert.equal(shapeOf(ci).buildFetchDepth, '0');
    });

    it('scans the git history with gitleaks in build', () => {
        assert.equal(shapeOf(ci).buildScansHistory, true);
    });

    it('runs the CI gate chain in verify, the script the gate tiers name for it', () => {
        const tiers = JSON.parse(readFileSync(path.join(process.cwd(), TIERS_PATH), 'utf8'));
        assert.ok(tiers.checks[CI_GATE], `${TIERS_PATH} no longer names ${CI_GATE}`);
        assert.ok(shapeOf(ci).verifyRuns.includes(`npm run ${CI_GATE}`));
    });
});

describe('the shape check reads a copy with one fact flipped', () => {
    it('sees a push trigger', () => {
        const copy = flip(
            ci,
            '    pull_request:',
            '    push:\n        branches: [main]\n    pull_request:'
        );
        assert.notDeepEqual(shapeOf(copy).triggers, ['pull_request']);
    });

    it('sees a third job', () => {
        const copy = `${ci}\n    extra:\n        runs-on: ubuntu-latest\n        steps: []\n`;
        assert.notDeepEqual(shapeOf(copy).jobs, ['build', 'verify']);
    });

    it('sees a job renamed away from its id', () => {
        const copy = flip(ci, '    build:\n', '    build:\n        name: Clean build\n');
        assert.notDeepEqual(shapeOf(copy).jobs, ['build', 'verify']);
    });

    it('sees a verify condition that is no longer the Dependabot author', () => {
        const copy = flip(ci, "== 'dependabot[bot]'", "!= 'dependabot[bot]'");
        assert.notEqual(shapeOf(copy).verifyIf, DEPENDABOT_ONLY);
    });

    it('sees build keyed on another expression than the verify one', () => {
        const copy = flip(
            ci,
            `        if: ${NOT_DEPENDABOT}\n`,
            "        if: github.actor != 'dependabot[bot]'\n"
        );
        const { buildIf, verifyIf } = shapeOf(copy);
        assert.notEqual(buildIf.replace('!=', '=='), verifyIf);
    });

    it('sees build without its condition', () => {
        const copy = flip(ci, `        if: ${NOT_DEPENDABOT}\n`, '');
        assert.equal(shapeOf(copy).buildIf, undefined);
    });

    it('sees a build checkout that is no longer the full history', () => {
        const copy = flip(ci, 'fetch-depth: 0', 'fetch-depth: 1');
        assert.equal(shapeOf(copy).buildFetchDepth, '1');
    });

    it('sees build without its gitleaks history scan', () => {
        const copy = flip(
            ci,
            '"${RUNNER_TEMP}/gitleaks" git --redact',
            '"${RUNNER_TEMP}/true" --redact'
        );
        assert.equal(shapeOf(copy).buildScansHistory, false);
    });

    it('sees a gitleaks run that exits 0 on a leak', () => {
        const copy = flip(ci, '--verbose --exit-code 1', '--verbose --exit-code 0');
        assert.equal(shapeOf(copy).buildScansHistory, false);
    });

    it('sees a verify job that no longer runs the CI gate chain', () => {
        const copy = flip(ci, `run: npm run ${CI_GATE}`, 'run: npm run build');
        assert.equal(shapeOf(copy).verifyRuns.includes(`npm run ${CI_GATE}`), false);
    });
});
