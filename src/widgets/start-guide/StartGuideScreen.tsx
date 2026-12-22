import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { SPACING_TOKENS, TYPOGRAPHY_TOKENS } from '@/shared/lib/theme/tokens';
import { Screen } from '@/shared/ui/Screen/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader';
import { START_GUIDE_INSIDE, START_GUIDE_STEPS } from '@/widgets/start-guide/constants';
import { StartGuideSection } from '@/widgets/start-guide/StartGuideSection';

export const StartGuideScreen = (): ReactElement => {
    const { t } = useTranslation('start');

    const insideItems = START_GUIDE_INSIDE.map(({ id, code, copyKey }) => ({
        id,
        code,
        text: t(copyKey)
    }));
    const stepItems = START_GUIDE_STEPS.map(({ id, code, copyKey }) => ({
        id,
        code,
        text: t(copyKey)
    }));

    return (
        <Screen scrollable>
            <View style={{ gap: SPACING_TOKENS['2xl'] }}>
                <View style={{ gap: SPACING_TOKENS.md }}>
                    <ScreenHeader title={t('title')} subtitle={t('description')} />
                    <Text className={TYPOGRAPHY_TOKENS.bodyMuted}>{t('seed')}</Text>
                </View>
                <StartGuideSection title={t('inside.title')} items={insideItems} />
                <StartGuideSection title={t('steps.title')} items={stepItems} />
            </View>
        </Screen>
    );
};
