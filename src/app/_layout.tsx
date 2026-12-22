import '../../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, type Theme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { type ReactElement, useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useStoreReady } from '@/hooks/useStoreReady';
import { logger } from '@/lib/logger';
import { queryClient, QueryClientAppStateBridge } from '@/lib/queryClient';
import i18n, { i18nInitPromise } from '@/shared/lib/i18n';
import { I18nInitErrorFallback } from '@/shared/lib/i18n/I18nInitErrorFallback';
import { COLOR_VALUES } from '@/shared/lib/theme/colors';

export { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary';

// Keep the native splash visible until the first real frame (i18n ready or error).
// Rejections are non-fatal — the call can race with the OS auto-hiding the splash.
SplashScreen.preventAutoHideAsync().catch((reason: unknown) => {
    logger.warn('[splash] preventAutoHideAsync failed', {
        reason: reason instanceof Error ? reason.message : String(reason)
    });
});

// Must match the folder name under `src/app/`.
const TABS_GROUP = '(tabs)';

export const unstable_settings = {
    anchor: TABS_GROUP
};

// The navigator paints its own background, header and tab bar from this theme, so it must carry
// our tokens in both schemes or a dark screen flashes white between routes.
const toNavigationTheme = (base: Theme, scheme: keyof typeof COLOR_VALUES): Theme => {
    const c = COLOR_VALUES[scheme];
    return {
        ...base,
        colors: {
            ...base.colors,
            background: c.background,
            card: c.surface,
            text: c.textPrimary,
            border: c.border,
            primary: c.accent
        }
    };
};

const NAVIGATION_THEMES = {
    light: toNavigationTheme(DefaultTheme, 'light'),
    dark: toNavigationTheme(DarkTheme, 'dark')
};

const RootLayout = (): ReactElement | null => {
    const [isI18nReady, setIsI18nReady] = useState(i18n.isInitialized);
    const [i18nInitError, setI18nInitError] = useState<Error | null>(null);
    const isStoreHydrated = useStoreReady();
    const { colorScheme } = useColorScheme();

    useEffect(() => {
        let cancelled = false;

        void i18nInitPromise
            .then(() => {
                if (!cancelled) {
                    setIsI18nReady(true);
                }
                return undefined;
            })
            .catch((error: unknown) => {
                if (cancelled) {
                    return;
                }
                logger.error(
                    '[i18n] Failed to initialize i18next',
                    error instanceof Error ? error : undefined,
                    {
                        reason: error instanceof Error ? error.message : String(error)
                    }
                );
                setI18nInitError(error instanceof Error ? error : new Error(String(error)));
            });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if ((isI18nReady && isStoreHydrated) || i18nInitError !== null) {
            SplashScreen.hideAsync().catch((reason: unknown) => {
                logger.warn('[splash] hideAsync failed', {
                    reason: reason instanceof Error ? reason.message : String(reason)
                });
            });
        }
    }, [isI18nReady, isStoreHydrated, i18nInitError]);

    if (!i18nInitError && !(isI18nReady && isStoreHydrated)) {
        return null;
    }

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            {i18nInitError ? (
                <I18nInitErrorFallback />
            ) : (
                <I18nextProvider i18n={i18n}>
                    <QueryClientProvider client={queryClient}>
                        <StatusBar style="auto" />
                        <QueryClientAppStateBridge />
                        <ThemeProvider
                            value={NAVIGATION_THEMES[colorScheme === 'dark' ? 'dark' : 'light']}
                        >
                            <Stack>
                                <Stack.Screen name={TABS_GROUP} options={{ headerShown: false }} />
                            </Stack>
                        </ThemeProvider>
                    </QueryClientProvider>
                </I18nextProvider>
            )}
        </GestureHandlerRootView>
    );
};

export default RootLayout;
