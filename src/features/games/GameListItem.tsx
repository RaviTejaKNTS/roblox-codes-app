import { memo } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import type { GameSummary } from "../../api/games";
import { formatRelativeTime } from "../../utils/time";
import { colors, radii, spacing } from "../../styles/theme";

type GameListItemProps = {
  game: GameSummary;
  onPress: () => void;
};

const COVER_PLACEHOLDER =
  "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=800&q=60";

export const GameListItem = memo(({ game, onPress }: GameListItemProps) => {
  const updatedLabel = formatRelativeTime(game.contentUpdatedAt ?? game.updatedAt);
  const latestDrop = formatRelativeTime(game.latestCodeFirstSeenAt ?? game.contentUpdatedAt ?? game.updatedAt);
  const hasFreshCode = Boolean(game.latestCodeFirstSeenAt);

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: colors.accentSoft }}
      accessibilityRole="button"
      accessibilityLabel={`${game.name} codes`}
      accessibilityHint="Opens the detailed guide and codes."
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.mediaWrapper}>
        <Image
          source={{ uri: game.coverImage || COVER_PLACEHOLDER }}
          resizeMode="cover"
          style={styles.cover}
        />
        <LinearGradient
          colors={["rgba(12,14,22,0)", "rgba(12,14,22,0.95)"]}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.mediaBadge}>
          <Feather name="zap" size={13} color="#ffffff" />
          <Text style={styles.badgeText}>{game.activeCount}</Text>
        </View>
        {hasFreshCode ? (
          <View style={styles.freshPill}>
            <Feather name="sunrise" size={12} color={colors.textPrimary} />
            <Text style={styles.freshText}>New drop {latestDrop}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.content}>
        <Text style={styles.categoryLabel}>Roblox Codes</Text>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>
            {game.name} Codes
          </Text>
          <Feather name="arrow-up-right" size={18} color={colors.textMuted} />
        </View>
        <View style={styles.metaRow}>
          <View style={styles.metaLeft}>
            <View style={styles.liveDot} />
            <Text style={styles.subtitle}>
              {game.activeCount} active {game.activeCount === 1 ? "code" : "codes"}
            </Text>
          </View>
          {updatedLabel ? (
            <View style={styles.metaRight}>
              <Feather name="clock" size={12} color={colors.textMuted} />
              <Text style={styles.meta}>Updated {updatedLabel}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
});

GameListItem.displayName = "GameListItem";

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...Platform.select({
      ios: {
        shadowColor: "rgba(10,13,23,0.42)",
        shadowOpacity: 1,
        shadowRadius: 22,
        shadowOffset: { width: 0, height: 12 }
      },
      android: {
        elevation: 10
      }
    })
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
    borderColor: colors.accent
  },
  cover: {
    width: "100%",
    height: 160,
    backgroundColor: colors.surface
  },
  mediaWrapper: {
    position: "relative"
  },
  mediaBadge: {
    position: "absolute",
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  badgeText: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 0.5
  },
  freshPill: {
    position: "absolute",
    left: spacing.md,
    bottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs - 1,
    backgroundColor: colors.accentSoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  freshText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.xs
  },
  categoryLabel: {
    color: colors.textMuted,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    fontWeight: "700"
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md
  },
  title: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: 0.3,
    lineHeight: 24
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm
  },
  metaLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 1
  },
  metaRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.3
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "500"
  }
});
