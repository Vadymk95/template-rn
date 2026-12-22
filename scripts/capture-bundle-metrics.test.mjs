// Every comparison with NaN is false, so a budget fed a missing size or a mistyped percentage would read
// "not over the limit" and pass. These cases pin the refusal of an input that is not a usable number.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { checkPair, readThresholdPct } from './capture-bundle-metrics.mjs';

const check = (overrides = {}) =>
    checkPair({ name: 'ios', currentBytes: 1000, baseBytes: 1000, thresholdPct: 5, ...overrides });

describe('readThresholdPct', () => {
    it('defaults to 5 and reads a number, zero included', () => {
        assert.equal(readThresholdPct({}), 5);
        assert.equal(readThresholdPct({ PERF_THRESHOLD_PCT: '0' }), 0);
    });

    it('turns text and an empty value into NaN rather than 0', () => {
        assert.ok(Number.isNaN(readThresholdPct({ PERF_THRESHOLD_PCT: 'abc' })));
        assert.ok(Number.isNaN(readThresholdPct({ PERF_THRESHOLD_PCT: '' })));
    });
});

describe('checkPair', () => {
    it('passes a bundle exactly on the limit and fails one byte over', () => {
        assert.equal(check({ currentBytes: 1050 }).ok, true);

        const over = check({ currentBytes: 1051 });

        assert.equal(over.ok, false);
        assert.match(over.message, /FAIL ios: 1051 > baseline\+5% \(1050, baseline 1000\)/);
    });

    for (const [label, value] of [
        ['NaN', Number.NaN],
        ['undefined', undefined],
        ['a numeric string', '1000']
    ]) {
        it(`refuses a threshold, a baseline and a measurement that is ${label}`, () => {
            assert.equal(check({ thresholdPct: value }).ok, false);
            assert.equal(check({ baseBytes: value }).ok, false);
            assert.equal(check({ currentBytes: value }).ok, false);
        });
    }

    it('refuses a missing size even when the threshold is huge', () => {
        assert.equal(check({ thresholdPct: 1e9, currentBytes: undefined }).ok, false);
        assert.equal(check({ thresholdPct: 1e9, baseBytes: undefined }).ok, false);
    });
});
