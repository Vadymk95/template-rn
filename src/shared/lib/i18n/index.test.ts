import i18next, { i18nInitPromise } from '@/shared/lib/i18n';

// The global setup mocks react-i18next; this test needs the real plugin so init runs as in the app.
jest.mock('react-i18next', () => jest.requireActual('react-i18next'));

describe('i18n init', () => {
    it('keeps an empty translation empty so a screen can hide an unused copy slot', async () => {
        await i18nInitPromise;

        expect(i18next.t('home:subtitle')).toBe('');
    });
});
