#!/usr/bin/env node
/**
 * A size budget for the Hermes bundle of each platform. One `expo export` for ios and android
 * (no web bundle) writes a `metadata.json` that names the bundle file of each; its size on disk is
 * the number. 1 KB = 1024 bytes.
 *
 * Limits live in `scripts/bundle-budget.json`, written by hand: measured + at most 5%, a whole KB,
 * with the measurement recorded in `.cursor/brain/DECISIONS.md`. A size you accept means editing
 * that file in the same change.
 *
 * Fail closed: a failed export, a missing bundle, or a missing or non-numeric limit is an error,
 * never a pass.
 *
 * Usage: node scripts/check-bundle-budget.mjs
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { join } from 'node:path';

const KB = 1024;
const ROOT = join(import.meta.dirname, '..');
const BUDGET_PATH = join(import.meta.dirname, 'bundle-budget.json');
const OUTPUT_DIR = join(ROOT, '.bundle-check');
const PLATFORMS = ['ios', 'android'];

const isWholeKb = (value) => Number.isInteger(value) && value > 0;

/** Validates the budget file: a typo there must fail the gate, not silently disable it. */
export const parseBudgets = (budgets) => {
    const { limitsKb } = budgets ?? {};
    const broken = PLATFORMS.filter((name) => !isWholeKb(limitsKb?.[name]));
    if (broken.length > 0) {
        throw new Error(
            `bundle-budget.json: limitsKb.${broken.join(' and limitsKb.')} must be whole KB, above 0`
        );
    }
    return limitsKb;
};

/** Compares the measured bytes of each platform with its limit. `failures` empty means within budget. */
export const checkBudgets = (sizes, limitsKb) => {
    const failures = [];
    const rows = PLATFORMS.map((name) => {
        const bytes = sizes[name];
        if (!Number.isFinite(bytes) || bytes <= 0) {
            failures.push(`${name}: the measured bundle size is not a positive number`);
            return `${name}  not measured`;
        }
        if (bytes > limitsKb[name] * KB) {
            failures.push(`${name}: ${bytes} bytes is over its ${limitsKb[name]} KB limit`);
        }
        return `${name}  ${(bytes / KB).toFixed(2)} KB  (limit ${limitsKb[name]} KB)`;
    });
    return { failures, rows };
};

const measure = () => {
    const result = spawnSync(
        'npx',
        [
            'expo',
            'export',
            ...PLATFORMS.flatMap((name) => ['--platform', name]),
            '--output-dir',
            OUTPUT_DIR
        ],
        { cwd: ROOT, stdio: 'inherit' }
    );
    if (result.status !== 0) throw new Error('expo export failed');
    const { fileMetadata } = JSON.parse(readFileSync(join(OUTPUT_DIR, 'metadata.json'), 'utf8'));
    return Object.fromEntries(
        PLATFORMS.map((name) => [name, statSync(join(OUTPUT_DIR, fileMetadata[name].bundle)).size])
    );
};

const main = () => {
    try {
        const limitsKb = parseBudgets(JSON.parse(readFileSync(BUDGET_PATH, 'utf8')));
        const { failures, rows } = checkBudgets(measure(), limitsKb);

        for (const row of rows) console.log(row);
        for (const failure of failures) console.error(`FAIL ${failure}`);
        if (failures.length > 0) process.exitCode = 1;
    } catch (error) {
        console.error(
            `FAIL bundle budget: ${error instanceof Error ? error.message : String(error)}`
        );
        process.exitCode = 1;
    }
};

// Real paths on both sides, so a test import measures nothing.
if (realpathSync(process.argv[1]) === import.meta.filename) main();
