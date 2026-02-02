import { StyleSheet } from 'react-native';

/**
 * Common layout and container styles built from theme.
 * Usage: const styles = commonStyles(theme);
 */
export function commonStyles(theme) {
  const { colors, spacing, radii } = theme;
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.lg,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.radiusMd,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardElevated: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: radii.radiusMd,
      padding: spacing.md,
      shadowColor: colors.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    center: {
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
