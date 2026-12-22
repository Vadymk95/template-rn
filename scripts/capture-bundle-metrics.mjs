// Bundle budget: one `expo export` for ios and android, Hermes bytes per platform against
// scripts/perf-baseline.json, +5% fails. Lower is better.
//   node scripts/capture-bundle-metrics.mjs --check            export, compare with the baseline
//   node scripts/capture-bundle-metrics.mjs --write-baseline   export, record the sizes as the baseline
// Env: PERF_THRESHOLD_PCT (default 5).
import { spawnSync } from 'node:child_process';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const BASELINE_PATH = join(import.meta.dirname, 'perf-baseline.json');
const OUTPUT_DIR = join(ROOT, '.bundle-check');
const PLATFORMS = ['ios', 'android'];
const DEFAULT_THRESHOLD_PCT = 5;

/** The allowed growth in percent: NaN for a set but non-numeric value (`Number('')` is 0), so `checkPair` refuses it. */
export function readThresholdPct(env) {
    const raw = env['PERF_THRESHOLD_PCT'];
    if (raw === undefined) return DEFAULT_THRESHOLD_PCT;
    return raw.trim() === '' ? Number.NaN : Number(raw);
}

const isPositiveFinite = (value) => Number.isFinite(value) && value > 0;

/**
 * Judges one platform against its baseline. A comparison with NaN is false both ways, so a missing or
 * mistyped number would pass as "within budget": every input must be a usable number first.
 */
export function checkPair({ name, currentBytes, baseBytes, thresholdPct }) {
    if (!isPositiveFinite(currentBytes)) {
        return {
            ok: false,
            message: `[perf] FAIL ${name}: measured bundle bytes is not a finite positive number (got ${String(currentBytes)})`
        };
    }
    if (!isPositiveFinite(baseBytes)) {
        return {
            ok: false,
            message: `[perf] FAIL ${name}: baseline bytes in scripts/perf-baseline.json is not a finite positive number (got ${String(baseBytes)})`
        };
    }
    if (!Number.isFinite(thresholdPct) || thresholdPct < 0) {
        return {
            ok: false,
            message: `[perf] FAIL ${name}: PERF_THRESHOLD_PCT is not a finite number of 0 or more (got ${String(thresholdPct)})`
        };
    }
    const limit = Math.floor(baseBytes * (1 + thresholdPct / 100));
    if (currentBytes > limit) {
        return {
            ok: false,
            message: `[perf] FAIL ${name}: ${currentBytes} > baseline+${thresholdPct}% (${limit}, baseline ${baseBytes})`
        };
    }
    return {
        ok: true,
        message: `[perf] OK ${name}: within +${thresholdPct}% of baseline (${baseBytes} bytes)`
    };
}

// One export with `--platform` twice (no web bundle) writes one metadata.json naming the Hermes bundle of each.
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
    const [mode] = process.argv.slice(2);
    if (mode !== '--check' && mode !== '--write-baseline') {
        throw new Error('usage: capture-bundle-metrics.mjs --check | --write-baseline');
    }
    const sizes = measure();
    if (mode === '--write-baseline') {
        writeFileSync(BASELINE_PATH, `${JSON.stringify(sizes, null, 4)}\n`);
        console.log(`[perf] wrote ${BASELINE_PATH}: ${JSON.stringify(sizes)}`);
        return;
    }
    const baseline = JSON.parse(readFileSync(BASELINE_PATH, 'utf8'));
    const thresholdPct = readThresholdPct(process.env);
    const results = PLATFORMS.map((name) =>
        checkPair({ name, currentBytes: sizes[name], baseBytes: baseline[name], thresholdPct })
    );
    for (const { message } of results) console.log(message);
    if (results.some(({ ok }) => !ok)) process.exit(1);
};

// Guarded so importing this module for a test runs no export.
if (process.argv[1] === import.meta.filename) {
    try {
        main();
    } catch (error) {
        console.error(error instanceof Error ? error.message : error);
        process.exit(1);
    }
}
