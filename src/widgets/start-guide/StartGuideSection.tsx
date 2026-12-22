import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { SPACING_TOKENS, TYPOGRAPHY_TOKENS } from '@/shared/lib/theme/tokens';
import { Card } from '@/shared/ui/Card/Card';
import { SectionHeader } from '@/shared/ui/SectionHeader/SectionHeader';
import { START_GUIDE_CODE_CLASS_NAME } from '@/widgets/start-guide/constants';

export interface StartGuideItem {
    id: string;
    /** A path or a command, rendered in monospace above the text. */
    code: string;
    text: string;
}

interface StartGuideSectionProps {
    title: string;
    items: readonly StartGuideItem[];
}

export const StartGuideSection = ({ title, items }: StartGuideSectionProps): ReactElement => (
    <View style={{ gap: SPACING_TOKENS.md }}>
        <SectionHeader title={title} />
        <Card accessibilityRole="list" style={{ gap: SPACING_TOKENS.md }}>
            {items.map((item, index) => (
                // `accessible` groups a row into one announcement: the code and the text together,
                // instead of two stops per row.
                <View
                    key={item.id}
                    accessible
                    className={cn(index > 0 && 'border-t border-border pt-3')}
                    style={{ gap: SPACING_TOKENS.xs }}
                >
                    <Text className={START_GUIDE_CODE_CLASS_NAME}>{item.code}</Text>
                    <Text className={TYPOGRAPHY_TOKENS.bodyMuted}>{item.text}</Text>
                </View>
            ))}
        </Card>
    </View>
);
