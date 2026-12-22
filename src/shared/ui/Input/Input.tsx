import { useColorScheme } from 'nativewind';
import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { Text, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { cn } from '@/lib/utils';
import {
    CONTROL_SIZE_TOKENS,
    getThemeColorValue,
    RADII_TOKENS,
    SPACING_TOKENS,
    TYPOGRAPHY_TOKENS
} from '@/shared/lib/theme/tokens';

interface InputProps extends Omit<TextInputProps, 'style'> {
    label?: string;
    hint?: string;
    error?: string;
    leadingAccessory?: ReactNode;
    trailingAccessory?: ReactNode;
    containerClassName?: string;
    inputClassName?: string;
}

interface HelperTextProps {
    text: string | undefined;
    hasError: boolean;
}

const HelperText = ({ text, hasError }: HelperTextProps): ReactElement | null =>
    text ? (
        <Text
            accessibilityLiveRegion={hasError ? 'polite' : undefined}
            // The size only: the caption token carries its own colour, and on web two
            // colour classes on one node are settled by stylesheet order, not by this list.
            className={cn('text-xs', hasError ? 'text-destructive' : 'text-muted-foreground')}
        >
            {text}
        </Text>
    ) : null;

export const Input = forwardRef<TextInputInstance, InputProps>(
    (
        {
            label,
            hint,
            error,
            leadingAccessory,
            trailingAccessory,
            containerClassName,
            inputClassName,
            accessibilityLabel,
            accessibilityHint,
            'aria-disabled': ariaDisabled,
            editable,
            ...textInputProps
        },
        ref
    ): ReactElement => {
        const { colorScheme } = useColorScheme();
        const helperText = error ?? hint;
        const hasError = Boolean(error);

        return (
            <View style={{ gap: SPACING_TOKENS.sm }}>
                {label ? <Text className={TYPOGRAPHY_TOKENS.label}>{label}</Text> : null}
                <View
                    className={cn(
                        'flex-row items-center bg-background',
                        hasError ? 'border-destructive' : 'border-border',
                        'border',
                        containerClassName
                    )}
                    style={{
                        minHeight: CONTROL_SIZE_TOKENS.md.height,
                        borderRadius: RADII_TOKENS.lg,
                        paddingHorizontal: SPACING_TOKENS.md,
                        gap: SPACING_TOKENS.sm
                    }}
                >
                    {leadingAccessory ? <View>{leadingAccessory}</View> : null}
                    <TextInput
                        ref={ref}
                        aria-invalid={hasError}
                        accessibilityLabel={accessibilityLabel ?? label}
                        accessibilityHint={accessibilityHint ?? helperText}
                        aria-disabled={ariaDisabled ?? editable === false}
                        className={cn('flex-1 text-base text-foreground', inputClassName)}
                        editable={editable}
                        placeholderTextColor={getThemeColorValue(colorScheme, 'textSecondary')}
                        {...textInputProps}
                    />
                    {trailingAccessory ? <View>{trailingAccessory}</View> : null}
                </View>
                <HelperText text={helperText} hasError={hasError} />
            </View>
        );
    }
);

Input.displayName = 'Input';
