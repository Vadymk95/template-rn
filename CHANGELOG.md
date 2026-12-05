# Changelog

## [0.4.0](https://github.com/Vadymk95/template-rn/compare/v0.3.7...v0.4.0) (2026-12-05)


### Features

* **deps:** move to Expo SDK 58, closing the decode-uri-component and zod advisories ([#86](https://github.com/Vadymk95/template-rn/issues/86)) ([fa5b75f](https://github.com/Vadymk95/template-rn/commit/fa5b75fea278c585be393e4f9381bb09097276ed))
* **gate:** a push that changes no harness file leaves out the pure harness tests ([#82](https://github.com/Vadymk95/template-rn/issues/82)) ([e20c2b5](https://github.com/Vadymk95/template-rn/commit/e20c2b5a8cfa61bc20699f9cc503d24f79c91f00))
* **gate:** iterate runs the commit hook's checks ([#76](https://github.com/Vadymk95/template-rn/issues/76)) ([8f0798a](https://github.com/Vadymk95/template-rn/commit/8f0798ac25a0faf59f328f8a1292372fcaa70c40))
* **gate:** list the last pushes in trace:report, guard the moments map ([#95](https://github.com/Vadymk95/template-rn/issues/95)) ([5b1b949](https://github.com/Vadymk95/template-rn/commit/5b1b9494aa06ff8791823ac8f13c77cb770dc657))
* **gate:** log the commit and the red step in every gate trace row ([#94](https://github.com/Vadymk95/template-rn/issues/94)) ([766ab2a](https://github.com/Vadymk95/template-rn/commit/766ab2abf1e432bd4572a2d27b4e31c569842c47))
* **gate:** run the push through a step runner, ACT lines, text-summary coverage ([#93](https://github.com/Vadymk95/template-rn/issues/93)) ([26518ff](https://github.com/Vadymk95/template-rn/commit/26518ff716d53850b228c9a16b5e38f5c2d8fb56))
* **gate:** take the harness from gatelaw and keep the repository halves of split tests ([#96](https://github.com/Vadymk95/template-rn/issues/96)) ([0792434](https://github.com/Vadymk95/template-rn/commit/0792434e9357069d267cb67ff32c43fc38842959))
* **gate:** take the vendor-neutral law and the test-one and lint-cache guards from gatelaw ([#99](https://github.com/Vadymk95/template-rn/issues/99)) ([04c0a5b](https://github.com/Vadymk95/template-rn/commit/04c0a5b7879c44874796181dbbf892e0e65a4508))
* **lint:** fail on timers leaked by effects, and format .mjs, .cjs and .css files at commit ([#73](https://github.com/Vadymk95/template-rn/issues/73)) ([bb19754](https://github.com/Vadymk95/template-rn/commit/bb197542223e277f4e21a2595eb598fc5cd68dab))
* **scripts:** add fork:init, the local part of fork day in one command ([#79](https://github.com/Vadymk95/template-rn/issues/79)) ([2576a8d](https://github.com/Vadymk95/template-rn/commit/2576a8db8fabc2e6f971b9376b10b4af9331c9d7))


### Bug fixes

* **deps:** drop the picomatch allowance, GitHub withdrew the advisory ([#90](https://github.com/Vadymk95/template-rn/issues/90)) ([a52c7ff](https://github.com/Vadymk95/template-rn/commit/a52c7ffadbbccb7083101352e31f9cbf60a15099))
* **deps:** take cross-spawn 7.1.2, which closes three advisories ([#105](https://github.com/Vadymk95/template-rn/issues/105)) ([6fd67f6](https://github.com/Vadymk95/template-rn/commit/6fd67f68b48f1d99e902f5d4725d62864e86955b))
* **gate:** read a child's whole output and run the push lint without its cache ([#91](https://github.com/Vadymk95/template-rn/issues/91)) ([2a71b33](https://github.com/Vadymk95/template-rn/commit/2a71b338bb46eec264f869195308b4940ecf1525))
* **hooks,ci:** pass commits of linter-ignored files; read gate labels when the job runs ([#75](https://github.com/Vadymk95/template-rn/issues/75)) ([7a0110b](https://github.com/Vadymk95/template-rn/commit/7a0110be9ca994b4b78fe65e9196fd95787aa572))
* **hooks:** the hooks check refuses when a hook file is missing or not executable ([#83](https://github.com/Vadymk95/template-rn/issues/83)) ([64e1ad5](https://github.com/Vadymk95/template-rn/commit/64e1ad5e5d8609d945fa3ba2cecec76892e66745))
* **lint:** anchor the import resolver tsconfig at the config folder ([#100](https://github.com/Vadymk95/template-rn/issues/100)) ([b709625](https://github.com/Vadymk95/template-rn/commit/b709625dcbaaf26ec84e68d1b9b824ac5c09869b))


### Maintenance

* **deps:** bump the minor-and-patch group across 1 directory with 12 updates ([#98](https://github.com/Vadymk95/template-rn/issues/98)) ([1e992b7](https://github.com/Vadymk95/template-rn/commit/1e992b75c007ef010709026e7d9c917b32880fa4))
* **deps:** take the Expo SDK 58 patches that left the cooldown ([#106](https://github.com/Vadymk95/template-rn/issues/106)) ([96dbea1](https://github.com/Vadymk95/template-rn/commit/96dbea1d77ef314c00232ac478d8fe1bd29899ba))
* **review:** run /review in a fresh subagent context ([#89](https://github.com/Vadymk95/template-rn/issues/89)) ([00fba27](https://github.com/Vadymk95/template-rn/commit/00fba2713baba4ef53d0de85b3ae26c4e66f8361))


### Documentation

* **agents:** spec and plan from two slices; one slice carries its criteria in the PR ([#77](https://github.com/Vadymk95/template-rn/issues/77)) ([cf0e6d8](https://github.com/Vadymk95/template-rn/commit/cf0e6d83daf865f01d613782be48b6865de488b4))
* **rules:** point resilience at the Phase 1 example, not the seed path ([#81](https://github.com/Vadymk95/template-rn/issues/81)) ([5ead65e](https://github.com/Vadymk95/template-rn/commit/5ead65e16106a44349719eaf5a541dde48702f6e))
* **rules:** record the Expo SDK 58 re-measures behind the toSorted ban and the React pin ([#88](https://github.com/Vadymk95/template-rn/issues/88)) ([ed57040](https://github.com/Vadymk95/template-rn/commit/ed57040b2859775a674b36a904a81e086d5882a6))


### Tests

* **scripts:** give the lock-age command-line cases their own time budget ([#80](https://github.com/Vadymk95/template-rn/issues/80)) ([c57c60e](https://github.com/Vadymk95/template-rn/commit/c57c60ebbda9455d4ce8f314b50d72ecb18d55be))


### CI

* **deps:** auto-merge Dependabot patch and minor updates after the required checks ([#78](https://github.com/Vadymk95/template-rn/issues/78)) ([8b2356e](https://github.com/Vadymk95/template-rn/commit/8b2356e58806dfb971b0473e145d0a054411d00a))

## [0.3.7](https://github.com/Vadymk95/template-rn/compare/v0.3.6...v0.3.7) (2026-11-07)


### Maintenance

* **deps:** bump the minor-and-patch group across 1 directory with 17 updates ([#69](https://github.com/Vadymk95/template-rn/issues/69)) ([3c351a1](https://github.com/Vadymk95/template-rn/commit/3c351a1c6cc3a02488b3336e4febc00108a6f793))


### CI

* **deps:** bump the actions group across 1 directory with 3 updates ([#61](https://github.com/Vadymk95/template-rn/issues/61)) ([694fd0b](https://github.com/Vadymk95/template-rn/commit/694fd0b0d6a35e082099315d5c672c87ec532fba))

## [0.3.6](https://github.com/Vadymk95/template-rn/compare/v0.3.5...v0.3.6) (2026-11-07)


### Bug fixes

* **gate:** audit severity, intent-to-add siblings, bundle budget input checks, node-forge floor ([#70](https://github.com/Vadymk95/template-rn/issues/70)) ([873f70b](https://github.com/Vadymk95/template-rn/commit/873f70b2ff7b51c845a22608f86e653e03278ec3))

## [0.3.5](https://github.com/Vadymk95/template-rn/compare/v0.3.4...v0.3.5) (2026-10-29)


### Bug fixes

* **gate:** lessons from a fork build: shared docs rules, iterate jest, git-root refusal ([#66](https://github.com/Vadymk95/template-rn/issues/66)) ([1f04842](https://github.com/Vadymk95/template-rn/commit/1f0484231ad335da6d5480900534485b3f2469de))

## [0.3.4](https://github.com/Vadymk95/template-rn/compare/v0.3.3...v0.3.4) (2026-10-25)


### Bug fixes

* **deps:** bump zod, undici and body-parser for three high advisories ([#63](https://github.com/Vadymk95/template-rn/issues/63)) ([bcab665](https://github.com/Vadymk95/template-rn/commit/bcab66577679ffe883bce6e17f11ce422ac0aaa8))


### Maintenance

* **deps:** bump @testing-library/react-native from 14.0.1 to 14.1.0 ([#56](https://github.com/Vadymk95/template-rn/issues/56)) ([d40c374](https://github.com/Vadymk95/template-rn/commit/d40c3745f4ed5122c738de03de2cefcc3ffbc233))


### Documentation

* name the Actions switch a fork needs for release pull requests ([#65](https://github.com/Vadymk95/template-rn/issues/65)) ([d2e035c](https://github.com/Vadymk95/template-rn/commit/d2e035cdc6a8c1d3873019fa7285ed5e1dad6491))


### CI

* **deps:** bump the actions group with 3 updates ([#57](https://github.com/Vadymk95/template-rn/issues/57)) ([746f15c](https://github.com/Vadymk95/template-rn/commit/746f15c4cdfcf7377ae882cca0521f499acfb0e2))

## [0.3.3](https://github.com/Vadymk95/template-rn/compare/v0.3.2...v0.3.3) (2026-10-17)


### Bug fixes

* **gate:** self-tests keep expected failures out of the terminal; CodeQL note for forks ([#58](https://github.com/Vadymk95/template-rn/issues/58)) ([de44945](https://github.com/Vadymk95/template-rn/commit/de44945d47b42d4518b68e0e9b0074462fa7c8b8))

## [0.3.2](https://github.com/Vadymk95/template-rn/compare/v0.3.1...v0.3.2) (2026-10-16)


### Bug fixes

* **app:** defects a real fork hit: route warning, web a11y state, store reads, iOS sort ([#54](https://github.com/Vadymk95/template-rn/issues/54)) ([aefb66d](https://github.com/Vadymk95/template-rn/commit/aefb66d38d31eb6d81d15abfd1d4d6562302c81b))

## [0.3.1](https://github.com/Vadymk95/template-rn/compare/v0.3.0...v0.3.1) (2026-10-16)


### Bug fixes

* **api:** stop retrying 4xx through safeFetch; refuse agent-memory imports in docs ([#43](https://github.com/Vadymk95/template-rn/issues/43)) ([1c2a134](https://github.com/Vadymk95/template-rn/commit/1c2a134bcfd1a31d1c1cf38038f075c05ebae87f))
* **ci:** audit workflows with zizmor and stop persisting checkout credentials ([#41](https://github.com/Vadymk95/template-rn/issues/41)) ([32af113](https://github.com/Vadymk95/template-rn/commit/32af1136d07068d0f0c681bde4128266b2813955))
* **deps:** floor handlebars at 4.7.10 for three new advisories ([#46](https://github.com/Vadymk95/template-rn/issues/46)) ([fb2e4bf](https://github.com/Vadymk95/template-rn/commit/fb2e4bf382e590b4aceaead2df63269b23c84205))
* **gate:** docs-check runs inside verify; hook edits trigger it at pre-commit ([#52](https://github.com/Vadymk95/template-rn/issues/52)) ([e6ddb15](https://github.com/Vadymk95/template-rn/commit/e6ddb150f5b0dc66c447bc2e28f6337e569a6fa4))
* **gate:** docs:check flags CI steps that bypass the gate and ruleset drift ([#36](https://github.com/Vadymk95/template-rn/issues/36)) ([bb1584c](https://github.com/Vadymk95/template-rn/commit/bb1584cf34159215f632d0aaca082b777f765101))
* **gate:** suppressions need a reason, bundle budget in CI, a11y guard on UI primitives ([#45](https://github.com/Vadymk95/template-rn/issues/45)) ([448bca0](https://github.com/Vadymk95/template-rn/commit/448bca01c1f5a325c34f628b8d611db6fbacbf1f))
* **harness:** gate edits need a gate-change label; sibling, marker and date guards tightened ([#50](https://github.com/Vadymk95/template-rn/issues/50)) ([c4688a6](https://github.com/Vadymk95/template-rn/commit/c4688a64537bb301d1489b41345399c4257ec697))
* **harness:** lock-age and Node-floor guards, private-fork gitleaks permission ([#49](https://github.com/Vadymk95/template-rn/issues/49)) ([516b466](https://github.com/Vadymk95/template-rn/commit/516b4660bbe4ed8463b19471bc61b22b5cb14c02))
* **native:** guard cleartext config, drop four unused native deps, pin actions by SHA ([#39](https://github.com/Vadymk95/template-rn/issues/39)) ([a5afcd2](https://github.com/Vadymk95/template-rn/commit/a5afcd2ca94a7e80cca6a573610699dd923ebde7))
* **theme:** native colours match global.css, enable no-empty, fix stale docs ([#38](https://github.com/Vadymk95/template-rn/issues/38)) ([4ae66e3](https://github.com/Vadymk95/template-rn/commit/4ae66e3ea29c62069ceeb3cf5d4530f4f906fcf5))


### Performance

* **gate:** split the slowest test suite; re-date audit allowances after a fresh check ([#53](https://github.com/Vadymk95/template-rn/issues/53)) ([317b133](https://github.com/Vadymk95/template-rn/commit/317b1332a9de2d45849c3b2cf4e90362dbd313cb))


### Maintenance

* **deps:** newest Expo SDK 57 patches and compatible packages; holds recorded ([#44](https://github.com/Vadymk95/template-rn/issues/44)) ([aa1f7de](https://github.com/Vadymk95/template-rn/commit/aa1f7deea2bc7565b4318240ddbf85863c906be1))


### Documentation

* **brain:** integration recipes for icons, device info, auth, OTA and crash reports ([#42](https://github.com/Vadymk95/template-rn/issues/42)) ([2990832](https://github.com/Vadymk95/template-rn/commit/2990832711cacc2d89920429c2e2b8a95da81058))
* **brain:** record the rejected RN accessibility engine ([#48](https://github.com/Vadymk95/template-rn/issues/48)) ([db70ca4](https://github.com/Vadymk95/template-rn/commit/db70ca44db40dd858f2ffa143d0078ac1719f811))
* **harness:** one readable home for the gate chain; docs-check flags retold chains ([#51](https://github.com/Vadymk95/template-rn/issues/51)) ([7cc5aa6](https://github.com/Vadymk95/template-rn/commit/7cc5aa6302c4883982da3cc37fa334c059e9dd59))
* **harness:** slim agent docs, enforce version holds, resolve section pointers ([#47](https://github.com/Vadymk95/template-rn/issues/47)) ([580df4d](https://github.com/Vadymk95/template-rn/commit/580df4d61746d6dc03789f48ad7bc90c7aec8fc2))

## [0.3.0](https://github.com/Vadymk95/template-rn/compare/v0.2.2...v0.3.0) (2026-10-02)


### Features

* **agents:** committed limits deny force pushes, skipped hooks and env reads in every mode ([e05f975](https://github.com/Vadymk95/template-rn/commit/e05f9757d9d3b2bb7e6190c9bc47a9af5cf3b6a5))


### Bug fixes

* **deps:** raise the brace-expansion floor and date-allow node-forge, which has no fix ([1f90e46](https://github.com/Vadymk95/template-rn/commit/1f90e469025f92e1bcbbd544017af59b9d42a0fc))


### Maintenance

* **deps:** bump the minor-and-patch group with 2 updates ([#33](https://github.com/Vadymk95/template-rn/issues/33)) ([4d31cf8](https://github.com/Vadymk95/template-rn/commit/4d31cf870f9b73e8ed8698c6053c74b4b2431975))


### Documentation

* **agents:** a red push re-runs only what failed, then pushes again ([ff0a2fc](https://github.com/Vadymk95/template-rn/commit/ff0a2fc6633e3da39edc79b6d4871b81b6633d39))


### CI

* **deps:** one weekly Dependabot PR for minor and patch, so the lock file stops conflicting ([268bd6e](https://github.com/Vadymk95/template-rn/commit/268bd6e3cc8f4c79884b30174c58ac65797ce7b1))
* **release:** release-please prefers a RELEASE_PLEASE_TOKEN secret when one is set ([1ea8ee4](https://github.com/Vadymk95/template-rn/commit/1ea8ee40c401d0373cc15986119547259ccc7376))

## [0.2.2](https://github.com/Vadymk95/template-rn/compare/v0.2.1...v0.2.2) (2026-09-27)


### Maintenance

* **deps:** bump the development-dependencies group across 1 directory with 7 updates ([#30](https://github.com/Vadymk95/template-rn/issues/30)) ([d0538d3](https://github.com/Vadymk95/template-rn/commit/d0538d391e64479dea6c5d1e094d7a9b82c55456))
* **deps:** bump the production-dependencies group with 4 updates ([#27](https://github.com/Vadymk95/template-rn/issues/27)) ([48e1a1d](https://github.com/Vadymk95/template-rn/commit/48e1a1d8234c0f88177793f825fcbd01895cde7c))


### CI

* **deps:** bump googleapis/release-please-action in the actions group ([#26](https://github.com/Vadymk95/template-rn/issues/26)) ([68855af](https://github.com/Vadymk95/template-rn/commit/68855af466403b73bead8835680adc0624c4df36))

## [0.2.1](https://github.com/Vadymk95/template-rn/compare/v0.2.0...v0.2.1) (2026-09-13)


### Bug fixes

* **ci:** a fork that renames its default branch no longer loses CI and protection ([#25](https://github.com/Vadymk95/template-rn/issues/25)) ([d86894a](https://github.com/Vadymk95/template-rn/commit/d86894a0865629fe0f02d92710c273f6936017fb))
* **gate:** give the push budget a recency window so it can recover ([ef8821f](https://github.com/Vadymk95/template-rn/commit/ef8821f74104d564b63c3c0ae58522ab08c4d3a4))
* **gate:** let release-please own the changelog format instead of the checker ([c5a14c2](https://github.com/Vadymk95/template-rn/commit/c5a14c2258f39f5c7a47a20c3bdadaa08eb184e4))
* **gate:** make jest and eslint blind to an agent worktree inside the repo ([ad638a3](https://github.com/Vadymk95/template-rn/commit/ad638a3f40aae7a0d946a7d87a1c12593e8dd667))
* **gate:** the push budget calibrates to the machine it runs on, not to mine ([#23](https://github.com/Vadymk95/template-rn/issues/23)) ([26e538d](https://github.com/Vadymk95/template-rn/commit/26e538d5c9cbd644086d5ce1303b6a2271c697b4))


### Documentation

* **agents:** say what a fork does NOT inherit, because settings do not travel ([#24](https://github.com/Vadymk95/template-rn/issues/24)) ([91f0a55](https://github.com/Vadymk95/template-rn/commit/91f0a5575e46a0efc7843896ced5dd8922bc396c))
* **gate:** record why the push budget is not raised on today's window reading ([e1d4d48](https://github.com/Vadymk95/template-rn/commit/e1d4d484d6223908033da9919b40a784ffc7e22a))

## [0.2.0](https://github.com/Vadymk95/template-rn/compare/v0.1.0...v0.2.0) (2026-09-13)


### Features

* **docs-check:** focused tests never land; an unconditional skip carries a dated quarantine ([309618a](https://github.com/Vadymk95/template-rn/commit/309618aa1197c3f330594eacc21751e953b5c252))
* **gate:** docs:check in a docs class; the tracer records the phase ([1d0c6a3](https://github.com/Vadymk95/template-rn/commit/1d0c6a30c7d83fd2090c61225e7ea28b66fd7f87))
* **gate:** the browser suite has a ceiling in the tier data; push budgets are per phase ([b64a5cb](https://github.com/Vadymk95/template-rn/commit/b64a5cbad6145271e8a5c1080a0f0e0c9163045f))
* **start:** the first tab is the start guide; the Tasks demo moves to its own tab ([a96c4f3](https://github.com/Vadymk95/template-rn/commit/a96c4f39026f628268cdba603574a3972372912d))


### Bug fixes

* **docs-check:** relative markdown link targets are checked like backticked paths ([40937ac](https://github.com/Vadymk95/template-rn/commit/40937ac75b959f8307361f85d86e5c8dc4bbe4fc))


### Maintenance

* **deps:** in-range update; the 3-day cooldown lifted once by operator decision ([edf00af](https://github.com/Vadymk95/template-rn/commit/edf00af7f316c9db74dd2ae5d6192afc9fd91a48))


### CI

* **release:** release-please keeps a release PR with the version, changelog and tag ([f2887f3](https://github.com/Vadymk95/template-rn/commit/f2887f3be1990e0f3df0c7145455e5fca2fa6ecd))
