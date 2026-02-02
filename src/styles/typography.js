import { StyleSheet } from 'react-native';

/**
 * Typography styles from theme (no hardcoded sizes or colors).
 * Usage: const styles = typographyStyles(theme);
 */
export function typographyStyles(theme) {
  const { colors, fontSizes, fontWeights, fonts } = theme;
  return StyleSheet.create({
    caption: {
      ...(fonts.regular && { fontFamily: fonts.regular }),
      fontSize: fontSizes.caption,
      fontWeight: fontWeights.regular,
      color: colors.textSecondary,
    },
    body: {
      ...(fonts.regular && { fontFamily: fonts.regular }),
      fontSize: fontSizes.body,
      fontWeight: fontWeights.regular,
      color: colors.text,
    },
    bodyMedium: {
      ...(fonts.medium && { fontFamily: fonts.medium }),
      fontSize: fontSizes.body,
      fontWeight: fontWeights.medium,
      color: colors.text,
    },
    subtitle: {
      ...(fonts.medium && { fontFamily: fonts.medium }),
      fontSize: fontSizes.subtitle,
      fontWeight: fontWeights.medium,
      color: colors.text,
    },
    title: {
      ...(fonts.semibold && { fontFamily: fonts.semibold }),
      fontSize: fontSizes.title,
      fontWeight: fontWeights.semibold,
      color: colors.text,
    },
    header: {
      ...(fonts.bold && { fontFamily: fonts.bold }),
      fontSize: fontSizes.header,
      fontWeight: fontWeights.bold,
      color: colors.text,
    },
    display: {
      ...(fonts.bold && { fontFamily: fonts.bold }),
      fontSize: fontSizes.display,
      fontWeight: fontWeights.bold,
      color: colors.text,
    },
  });
}
