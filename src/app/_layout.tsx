import '../../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { type ReactElement, useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useStoreReady } from '@/hooks/useStoreReady';
import { logger } from '@/lib/logger';
import { queryClient, QueryClientAppStateBridge } from '@/lib/queryClient';
import i18n, { i18nInitPromise } from '@/shared/lib/i18n';
import { I18nInitErrorFallback } from '@/shared/lib/i18n/I18nInitErrorFallback';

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

const RootLayout = (): ReactElement => {
    const [isI18nReady, setIsI18nReady] = useState(i18n.isInitialized);
    const [i18nInitError, setI18nInitError] = useState<Error | null>(null);
    const isStoreHydrated = useStoreReady();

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

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                {i18nInitError ? (
                    <I18nInitErrorFallback />
                ) : !isI18nReady || !isStoreHydrated ? (
                    <View className="flex-1 items-center justify-center bg-background">
                        <ActivityIndicator />
                    </View>
                ) : (
                    <I18nextProvider i18n={i18n}>
                        <QueryClientProvider client={queryClient}>
                            <StatusBar style="auto" />
                            <QueryClientAppStateBridge />
                            <Stack>
                                <Stack.Screen name={TABS_GROUP} options={{ headerShown: false }} />
                            </Stack>
                        </QueryClientProvider>
                    </I18nextProvider>
                )}
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
};

export default RootLayout;
