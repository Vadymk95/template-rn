// Guards the native config against plain-HTTP network access by reading SOURCE TEXT: both platforms block
// cleartext HTTP unless the app opts out, and `app.config.ts` is where this template can opt out.
//
// Scanned: `app.config.ts` and the files directly under a local `plugins/` directory, if there is one.
// Nothing is evaluated, so a value gated on an env var or set inside a function plugin sits in the text like
// any other. A finding is every line that still names one of the four keys after each plain `<key>: false`
// (followed by `,`, `}`, a `//` comment or the end of the line) is removed; a mention in a comment counts.
// Out of scope: deliberate obfuscation, a file outside those two places, a static `app.json` (none here).
import assert from 'node:assert/strict';
import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(import.meta.dirname, '..');

// Android `usesCleartextTraffic`, and the iOS App Transport Security switches (top level and per domain).
const KEYS = [
    'usesCleartextTraffic',
    'NSAllowsArbitraryLoads',
    'NSExceptionAllowsInsecureHTTPLoads',
    'NSTemporaryExceptionAllowsInsecureHTTPLoads'
];

/** The files to scan, as { path: text }: the config, plus each file directly under `plugins/`. */
const readSources = (root) => {
    const plugins = join(root, 'plugins');
    const paths = [
        'app.config.ts',
        ...(existsSync(plugins)
            ? readdirSync(plugins, { withFileTypes: true })
                  .filter((entry) => entry.isFile())
                  .map(({ name }) => `plugins/${name}`)
            : [])
    ];

    return Object.fromEntries(paths.map((path) => [path, readFileSync(join(root, path), 'utf8')]));
};

/** Every line that still names a cleartext key once each plain `<key>: false` is removed. */
const findCleartext = (sources) =>
    Object.entries(sources).flatMap(([path, text]) =>
        text
            .split('\n')
            .flatMap((line, index) =>
                KEYS.filter((key) =>
                    line
                        .replace(new RegExp(`${key}\\s*:\\s*false(?=\\s*(?:[,}]|//|$))`, 'g'), '')
                        .includes(key)
                ).map((key) => `${key} at ${path}:${String(index + 1)}`)
            )
    );

const config = (text) => ({ 'app.config.ts': text });

describe('cleartext key scan', () => {
    it('flags a literal true, an env-gated value, a conditional spread and a function plugin', () => {
        const forms = [
            'android: { usesCleartextTraffic: true }',
            `android: { usesCleartextTraffic: process.env.ALLOW_HTTP === '1' }`,
            'android: { usesCleartextTraffic: false || IS_DEV }',
            '...(IS_DEV ? { usesCleartextTraffic: true } : { usesCleartextTraffic: false })',
            'plugins: [(c) => {\n        c.android = { usesCleartextTraffic: true };\n        return c;\n    }]'
        ];

        for (const form of forms) {
            const findings = findCleartext(config(`export default {\n    ${form}\n};`));

            assert.equal(findings.length, 1, form);
            assert.match(findings[0], /^usesCleartextTraffic at app\.config\.ts:[23]$/, form);
        }
    });

    it('flags each of the four keys when true, passes it when `: false`, and counts a comment', () => {
        for (const key of KEYS) {
            assert.equal(findCleartext(config(`{ ${key}: true }`)).length, 1, key);
            assert.deepEqual(findCleartext(config(`{ ${key} :  false, }`)), [], key);
        }

        assert.equal(findCleartext(config('// never set usesCleartextTraffic here')).length, 1);
    });

    it('reads app.config.ts and every file directly under plugins/, and only those', () => {
        const root = mkdtempSync(join(tmpdir(), 'native-config-'));

        try {
            writeFileSync(join(root, 'app.config.ts'), 'export default {};');
            mkdirSync(join(root, 'plugins/nested'), { recursive: true });
            writeFileSync(join(root, 'plugins/http.js'), 'usesCleartextTraffic: true');
            writeFileSync(join(root, 'plugins/nested/deep.js'), 'x');
            const sources = readSources(root);

            assert.deepEqual(Object.keys(sources), ['app.config.ts', 'plugins/http.js']);
            assert.deepEqual(findCleartext(sources), ['usesCleartextTraffic at plugins/http.js:1']);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('finds nothing in the real app.config.ts and local plugins', () => {
        assert.deepEqual(findCleartext(readSources(ROOT)), []);
    });
});
