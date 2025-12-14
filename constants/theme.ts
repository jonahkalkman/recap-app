/**
 * Legacy theme file - kept for backwards compatibility.
 * Please use '@/constants/colors' for all new color references.
 * @deprecated Use Colors from '@/constants/colors' instead
 */

import { Platform } from 'react-native';
import { Colors as AppColors } from './colors';

const tintColorLight = AppColors.accent.link;
const tintColorDark = AppColors.text.primary;

/**
 * @deprecated Use Colors from '@/constants/colors' instead
 */
export const Colors = {
  light: {
    text: '#11181C',
    background: AppColors.background.white,
    tint: tintColorLight,
    icon: AppColors.icon.default,
    tabIconDefault: AppColors.icon.default,
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: AppColors.text.primary,
    background: AppColors.background.primary,
    tint: tintColorDark,
    icon: AppColors.icon.muted,
    tabIconDefault: AppColors.icon.muted,
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
