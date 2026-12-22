// One-off setup of a new project: npm run setup -- --name my-app --title "My App" --id com.example.myapp
// Renames the package (version back to 0.1.0), the slug, the URL scheme, the display title, the bundle id
// (also the Android package) and the first heading of README.md and AGENTS.md, cuts the template's opening
// from README.md, installs the git hooks (`.npmrc` turns install scripts off), then deletes itself. Refuses
// a dirty tree.
// The icon and splash images are not its job.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

// A new project is its own product: it starts at this version, not at the template's.
const NEW_VERSION = '0.1.0';
// README.md holds the template's own opening between these two marks; setup cuts it, marks included.
const [OPENING_START, OPENING_END] = ['<!-- template:start -->', '<!-- template:end -->'];

const fail = (message) => {
    console.error(`setup: ${message}`);
    process.exit(1);
};

const { values } = parseArgs({
    options: { name: { type: 'string' }, title: { type: 'string' }, id: { type: 'string' } },
    strict: true
});
const { name, title, id } = values;
const usage = 'usage: npm run setup -- --name my-app --title "My App" --id com.example.myapp';
if (!name || !title || !id) fail(usage);
// A URL scheme starts with a letter, so the name does too.
if (!/^[a-z][a-z0-9-]*$/.test(name))
    fail(`"${name}" must be lowercase letters, digits and hyphens`);
if (/\p{Cc}|'/u.test(title)) fail('the title has control characters or a quote');
// The common subset of an iOS bundle identifier and an Android package name.
if (!/^[A-Za-z][A-Za-z0-9]*(\.[A-Za-z][A-Za-z0-9]*)+$/.test(id)) {
    fail(`"${id}" is not a reverse domain such as com.example.myapp`);
}
if (execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim() !== '') {
    fail('the working tree is not clean: commit or stash first');
}

// Read everything and check every spot first, so a template that drifted is refused before anything is written.
const files = new Map();
const read = (file) => files.get(file) ?? files.set(file, readFileSync(file, 'utf8')).get(file);
const { name: oldName, version: oldVersion } = JSON.parse(read('package.json'));
const nameKey = (value) => `"name": ${JSON.stringify(value)}`;
const versionKey = (value) => `"version": ${JSON.stringify(value)}`;
// In the lock the version follows the name (at the root and in packages[""]), so a dependency at the
// same version is not touched.
const lockVersion = (indent, version) => `${nameKey(oldName)},\n${indent}${versionKey(version)}`;
// [file, text now, text after, how many times it must appear]
const spots = [
    ['package.json', nameKey(oldName), nameKey(name), 1],
    ['package.json', versionKey(oldVersion), versionKey(NEW_VERSION), 1],
    ...[' '.repeat(4), ' '.repeat(12)].map((indent) => [
        'package-lock.json',
        lockVersion(indent, oldVersion),
        lockVersion(indent, NEW_VERSION),
        1
    ]),
    ['package-lock.json', nameKey(oldName), nameKey(name), 2],
    ['app.config.ts', "'Template RN", `'${title}`, 3],
    ['app.config.ts', 'com.example.templatern', id, 3],
    ['app.config.ts', "slug: 'template-rn'", `slug: '${name}'`, 1],
    ['app.config.ts', "scheme: 'templatern'", `scheme: '${name.replaceAll('-', '')}'`, 1],
    ['README.md', '# template-rn\n', `# ${title}\n`, 1],
    ['README.md', OPENING_START, OPENING_START, 1],
    ['README.md', OPENING_END, OPENING_END, 1],
    ['AGENTS.md', '# template-rn ', `# ${name} `, 1]
];
for (const [file, from, , count] of spots) {
    const found = read(file).split(from).length - 1;
    if (found !== count)
        fail(`${file} holds ${String(found)} of ${from}, expected ${String(count)}`);
}
if (read('README.md').indexOf(OPENING_START) > read('README.md').indexOf(OPENING_END)) {
    fail('README.md holds the end mark before the start mark');
}
for (const [file, from, to] of spots)
    files.set(
        file,
        read(file).replaceAll(from, () => to)
    );
const [before, rest] = read('README.md').split(OPENING_START);
files.set('README.md', before + rest.split(OPENING_END)[1].trimStart());
for (const [file, text] of files) writeFileSync(file, text);

execFileSync('npm', ['run', 'prepare'], { stdio: 'inherit' });

writeFileSync('package.json', read('package.json').replace(/\n {8}"setup": "[^"]*",/, ''));
rmSync(import.meta.filename);
console.log(`setup done: ${name} / ${title} / ${id}. Review with git diff, then commit.`);
