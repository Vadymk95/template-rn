export const RADII_TOKENS = {
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
    pill: 999
} as const;

// Steps are vocabulary for a product to reach for: an unused step is not dead code.
export const SPACING_TOKENS = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 32
} as const;

export const TYPOGRAPHY_TOKENS = {
    screenTitle: 'text-3xl font-bold tracking-tight text-foreground',
    sectionTitle: 'text-lg font-semibold text-foreground',
    cardTitle: 'text-base font-semibold text-foreground',
    body: 'text-base text-foreground',
    bodyMuted: 'text-sm text-muted-foreground',
    label: 'text-sm font-medium text-foreground',
    button: 'text-sm font-semibold',
    caption: 'text-xs text-muted-foreground'
} as const;

export {
    COLOR_TOKENS,
    COLOR_VALUES,
    getThemeColorValue,
    INTERACTION_STATE_TOKENS,
    type ThemeColorValueRole
} from '@/shared/lib/theme/colors';
export {
    CONTROL_SIZE_TOKENS,
    MAX_FONT_SCALE_IN_FIXED_CONTROL,
    type ControlSize
} from '@/shared/lib/theme/controlSizes';
