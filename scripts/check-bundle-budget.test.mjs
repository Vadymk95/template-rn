// A comparison with NaN is false both ways, so a missing or mistyped limit would read "not over" and pass.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { checkBudgets, parseBudgets } from './check-bundle-budget.mjs';

const limits = { ios: 10, android: 10 };
const KB = 1024;

describe('checkBudgets', () => {
    it('passes a bundle exactly on the limit and fails one byte over', () => {
        assert.deepEqual(checkBudgets({ ios: 10 * KB, android: 10 * KB }, limits).failures, []);

        const { failures } = checkBudgets({ ios: 10 * KB + 1, android: 10 * KB }, limits);

        assert.equal(failures.length, 1);
        assert.match(failures[0], /^ios: 10241 bytes is over its 10 KB limit/);
    });

    it('fails a platform that was not measured', () => {
        assert.equal(checkBudgets({ ios: 1, android: undefined }, limits).failures.length, 1);
    });
});

describe('parseBudgets', () => {
    it('accepts whole KB limits for both platforms', () => {
        assert.deepEqual(parseBudgets({ limitsKb: limits }), limits);
    });

    for (const [label, value] of [
        ['missing', undefined],
        ['NaN', Number.NaN],
        ['a string', '10'],
        ['zero', 0],
        ['a fraction', 10.5]
    ]) {
        it(`refuses a limit that is ${label}`, () => {
            assert.throws(() => parseBudgets({ limitsKb: { ios: value, android: 10 } }), /ios/);
        });
    }

    it('refuses a file with no limitsKb', () => {
        assert.throws(() => parseBudgets({}), /ios and limitsKb.android/);
    });
});
