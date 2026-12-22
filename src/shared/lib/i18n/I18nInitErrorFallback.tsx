import type { ReactElement } from 'react';
import { DevSettings, Pressable, Text, View } from 'react-native';

import { logger } from '@/lib/logger';

// English in code, not in the JSON catalogs: this screen shows when i18next failed, so `t()` is unusable.
const I18N_INIT_FALLBACK_COPY = {
    title: 'Unable to load translations',
    body: 'Close and reopen the app. If the problem persists, check the install or contact support.',
    reloadDev: 'Reload (dev)',
    ok: 'OK'
} as const;

/** Shown when i18next fails before bundles load. */
export const I18nInitErrorFallback = (): ReactElement => (
    <View
        className="flex-1 items-center justify-center bg-background px-6"
        accessibilityRole="alert"
    >
        <Text className="text-center text-2xl font-bold text-foreground">
            {I18N_INIT_FALLBACK_COPY.title}
        </Text>
        <Text className="mt-3 text-center text-muted-foreground">
            {I18N_INIT_FALLBACK_COPY.body}
        </Text>
        <Pressable
            className="mt-6 rounded-md bg-primary px-4 py-3 active:opacity-80"
            onPress={() => {
                if (__DEV__) {
                    DevSettings.reload();
                    return;
                }
                logger.warn('[i18n] User acknowledged init failure from fallback UI');
            }}
        >
            <Text className="font-medium text-primary-foreground">
                {__DEV__ ? I18N_INIT_FALLBACK_COPY.reloadDev : I18N_INIT_FALLBACK_COPY.ok}
            </Text>
        </Pressable>
    </View>
);
