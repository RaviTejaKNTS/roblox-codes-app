import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import type { CodeEntry } from "../../api/games";
import { formatRelativeTime } from "../../utils/time";
import { colors, radii, spacing } from "../../styles/theme";
import { CopyCodeButton } from "../../components/CopyCodeButton";

type CodeSectionProps = {
  title: string;
  status: CodeEntry["status"];
  codes: CodeEntry[];
};

const STATUS_COLORS: Record<CodeEntry["status"], string> = {
  active: colors.success,
  check: colors.warning,
  expired: colors.danger
};

const REWARD_BACKGROUND: Record<CodeEntry["status"], string> = {
  active: colors.surfaceMuted,
  check: "rgba(250,204,21,0.08)",
  expired: "rgba(248,113,113,0.06)"
};

export const CodeSection = memo(({ title, codes, status }: CodeSectionProps) => {
  if (!codes.length) {
    return null;
  }

  const borderTint =
    status === "active"
      ? colors.accent
      : status === "check"
        ? "rgba(250,204,21,0.45)"
        : "rgba(248,113,113,0.45)";

  return (
    <View style={[styles.section, { borderColor: borderTint }]}>
      <View style={styles.sectionHeader}>
        <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[status] }]} />
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionCount}>{codes.length}</Text>
      </View>
      <View style={styles.sectionContent}>
        {codes.map((code) => {
          const refreshedAt = formatRelativeTime(code.lastSeenAt);
          const isActive = code.status === "active";
          const cardStyle =
            code.status === "active"
              ? styles.codeCardActive
              : code.status === "check"
                ? styles.codeCardCheck
                : styles.codeCardExpired;

          return (
            <View key={code.id} style={[styles.codeCard, cardStyle]}>
              <View style={styles.headerRow}>
                <View style={styles.codeBadgeWrapper}>
                  <LinearGradient
                    colors={
                      isActive
                        ? [colors.accent, colors.accentDark]
                        : [colors.surfaceMuted, colors.surfaceContrast]
                    }
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.codeBadge}
                  >
                    <Text selectable style={styles.codeText}>
                      {code.code}
                    </Text>
                  </LinearGradient>
                  {code.isNew ? <Text style={styles.newRibbon}>NEW</Text> : null}
                </View>
                <View style={styles.codeHeaderActions}>
                  {code.levelRequirement != null ? (
                    <Text style={styles.levelBadge}>Level {code.levelRequirement}+</Text>
                  ) : null}
                  <CopyCodeButton value={code.code} tone={isActive ? "accent" : "surface"} />
                </View>
              </View>
              <View
                style={[
                  styles.rewardContainer,
                  { backgroundColor: REWARD_BACKGROUND[code.status] },
                  code.status === "expired" && styles.rewardExpiredBorder
                ]}
              >
                <Text style={styles.rewards} numberOfLines={4}>
                  {code.rewardsText ?? "No reward listed"}
                </Text>
              </View>
              {refreshedAt ? (
                <View style={styles.metaRow}>
                  <Feather name="clock" size={12} color={colors.textMuted} />
                  <Text style={styles.metaText}>Updated {refreshedAt}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
});

CodeSection.displayName = "CodeSection";

const styles = StyleSheet.create({
  section: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
    flexShrink: 1
  },
  sectionCount: {
    backgroundColor: colors.accentSoft,
    color: colors.textPrimary,
    fontSize: 12,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    fontWeight: "700",
    letterSpacing: 0.6
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5
  },
  sectionContent: {
    gap: spacing.md
  },
  codeCard: {
    borderRadius: radii.md,
    padding: spacing.md,
    borderWidth: 1,
    gap: spacing.sm,
    backgroundColor: colors.surfaceMuted
  },
  codeCardActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surface
  },
  codeCardCheck: {
    borderColor: "rgba(250,204,21,0.45)"
  },
  codeCardExpired: {
    borderColor: "rgba(248,113,113,0.35)"
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  codeBadgeWrapper: {
    flexShrink: 1,
    position: "relative"
  },
  codeBadge: {
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    justifyContent: "center"
  },
  codeText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase"
  },
  newRibbon: {
    position: "absolute",
    top: -spacing.xs * 2,
    right: -spacing.xs * 2,
    transform: [{ rotate: "3deg" }],
    backgroundColor: colors.background,
    color: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs - 2,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.accent,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2
  },
  codeHeaderActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  levelBadge: {
    color: colors.accent,
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase"
  },
  rewardContainer: {
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border
  },
  rewardExpiredBorder: {
    borderColor: "rgba(248,113,113,0.35)"
  },
  rewards: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20
  },
  metaRow: {
    flexDirection: "row",
    gap: spacing.xs,
    alignItems: "center"
  },
  metaText: {
    color: colors.textMuted,
    fontSize: 12
  }
});
