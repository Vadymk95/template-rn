/** Monospace treatment for a path or a command; the token ladder has no code step yet. */
export const START_GUIDE_CODE_CLASS_NAME = 'font-mono text-sm text-foreground';

/** What ships, one row per package the copy names: nothing here that package.json does not have. */
export const START_GUIDE_INSIDE = [
    { id: 'expo', code: 'expo-router', copyKey: 'inside.expo' },
    { id: 'react', code: 'react-native', copyKey: 'inside.react' },
    { id: 'typescript', code: 'typescript', copyKey: 'inside.typescript' },
    { id: 'styling', code: 'nativewind', copyKey: 'inside.styling' },
    { id: 'state', code: 'zustand', copyKey: 'inside.state' },
    { id: 'env', code: '@t3-oss/env-core', copyKey: 'inside.env' },
    { id: 'i18n', code: 'i18next', copyKey: 'inside.i18n' },
    { id: 'testing', code: 'jest', copyKey: 'inside.testing' }
] as const;

/** First steps after a clone: only commands that exist in package.json. */
export const START_GUIDE_STEPS = [
    { id: 'prepare', code: 'npm run prepare', copyKey: 'steps.prepare' },
    { id: 'dev', code: 'npm start', copyKey: 'steps.dev' },
    { id: 'verify', code: 'npm run verify', copyKey: 'steps.verify' }
] as const;
