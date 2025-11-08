import { useCallback, useMemo } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { CodeSection } from "../src/features/games/CodeSection";
import {
  fetchCodesForGame,
  fetchGameBySlug,
  type CodeEntry,
  type GameSummary
} from "../src/api/games";
import { env } from "../src/utils/env";
import { formatDate, formatRelativeTime } from "../src/utils/time";
import { colors, radii, spacing } from "../src/styles/theme";

type RouteParams = {
  slug?: string;
  gameId?: string;
  name?: string;
  coverImage?: string;
  updatedAt?: string;
};

function ensureString(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default function GameCodesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<RouteParams>();

  const slug = ensureString(params.slug) ?? "";
  const initialGameId = ensureString(params.gameId);
  const initialName = ensureString(params.name);
  const initialCoverImage = ensureString(params.coverImage);
  const initialUpdatedAt = ensureString(params.updatedAt);

  const gameQuery = useQuery({
    queryKey: ["game", slug],
    queryFn: () => fetchGameBySlug(slug),
    enabled: !initialGameId && Boolean(slug),
    staleTime: 1000 * 60 * 5
  });

  const game = useMemo(() => {
    if (gameQuery.data) return gameQuery.data;
    if (!initialGameId) return null;

    const now = new Date().toISOString();
    return {
      id: initialGameId,
      name: initialName ?? slug,
      slug,
      coverImage: initialCoverImage ?? null,
      createdAt: initialUpdatedAt ?? now,
      updatedAt: initialUpdatedAt ?? now,
      contentUpdatedAt: initialUpdatedAt ?? null,
      activeCount: 0,
      latestCodeFirstSeenAt: initialUpdatedAt ?? null
    } satisfies GameSummary;
  }, [gameQuery.data, initialGameId, initialName, slug, initialCoverImage, initialUpdatedAt]);

  const codesQuery = useQuery({
    queryKey: ["codes", game?.id],
    queryFn: () => fetchCodesForGame(game!.id),
    enabled: Boolean(game?.id),
    staleTime: 1000 * 30
  });

  const grouped = useMemo(() => {
    const codes = codesQuery.data ?? [];
    const group = (status: CodeEntry["status"]) => codes.filter((code) => code.status === status);
    return {
      active: group("active"),
      check: group("check"),
      expired: group("expired")
    };
  }, [codesQuery.data]);

  const lastUpdatedLabel = formatRelativeTime(game?.contentUpdatedAt ?? game?.updatedAt);
  const lastUpdatedDate = formatDate(game?.contentUpdatedAt ?? game?.updatedAt);
  const webUrl = `${env.webBaseUrl}/${slug}`;

  const handleOpenGuide = useCallback(() => {
    Linking.openURL(webUrl).catch((openError) => {
      console.warn("Failed to open guide", openError);
    });
  }, [webUrl]);

  if (!game && !gameQuery.isLoading) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={[styles.content, styles.notFound]}>
        <View style={styles.inner}>
          <View style={styles.errorPanel}>
            <Text style={styles.errorTitle}>Game not found</Text>
            <Text style={styles.errorSubtitle}>This game might have been unpublished.</Text>
            <Pressable
              style={styles.secondaryButton}
              onPress={() => router.back()}
              android_ripple={{ color: colors.accentSoft }}
              accessibilityRole="button"
              accessibilityLabel="Go back to the games list"
            >
              <Text style={styles.secondaryButtonLabel}>Go back</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={codesQuery.isFetching}
          onRefresh={() => codesQuery.refetch()}
          tintColor={colors.textPrimary}
          titleColor={colors.textPrimary}
        />
      }
    >
      <View style={styles.inner}>
        <View style={styles.heroWrapper}>
          <ImageBackground
            source={{
              uri:
                game?.coverImage ||
                "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=800&q=60"
            }}
            resizeMode="cover"
            style={styles.hero}
          >
            <LinearGradient
              colors={["rgba(7, 11, 31, 0.35)", "rgba(4, 7, 21, 0.92)"]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroContent}>
              <Text style={styles.heroLabel}>Roblox Codes</Text>
              <Text style={styles.heroTitle} numberOfLines={2}>
                {game?.name ?? "Game codes"}
              </Text>
              <View style={styles.heroChipRow}>
                {game?.activeCount ? (
                  <View style={[styles.heroChip, styles.heroChipAccent]}>
                    <Feather name="zap" size={14} color={colors.accent} />
                    <Text style={styles.heroChipText}>
                      {game.activeCount} active {game.activeCount === 1 ? "code" : "codes"}
                    </Text>
                  </View>
                ) : null}
                {lastUpdatedLabel ? (
                  <View style={styles.heroChip}>
                    <Feather name="clock" size={14} color={colors.textMuted} />
                    <Text style={styles.heroChipText}>
                      Updated {lastUpdatedLabel}
                      {lastUpdatedDate ? ` • ${lastUpdatedDate}` : ""}
                    </Text>
                  </View>
                ) : null}
              </View>
              <View style={styles.heroActions}>
                <Pressable
                  style={styles.primaryButton}
                  onPress={handleOpenGuide}
                  android_ripple={{ color: "rgba(12,14,22,0.15)" }}
                  accessibilityRole="button"
                  accessibilityLabel="Open the full guide on the website"
                >
                  <Text style={styles.primaryButtonLabel}>View full guide</Text>
                </Pressable>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => router.back()}
                  android_ripple={{ color: colors.accentSoft }}
                  accessibilityRole="button"
                  accessibilityLabel="Go back to the games list"
                >
                  <Text style={styles.secondaryButtonLabel}>Back</Text>
                </Pressable>
              </View>
            </View>
          </ImageBackground>
        </View>

        {codesQuery.isLoading ? (
          <View style={styles.loadingPanel}>
            <ActivityIndicator color={colors.accentSecondary} />
            <Text style={styles.loadingLabel}>Loading codes…</Text>
          </View>
        ) : null}

        {codesQuery.error ? (
          <View style={styles.errorPanel}>
            <Text style={styles.errorTitle}>Failed to load codes</Text>
            <Text style={styles.errorSubtitle}>Check your connection and pull to refresh.</Text>
          </View>
        ) : null}

        <View style={styles.sectionGroup}>
          <CodeSection title="Active codes" status="active" codes={grouped.active} />
          <CodeSection title="Check these codes" status="check" codes={grouped.check} />
          <CodeSection title="Expired codes" status="expired" codes={grouped.expired} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing["2xl"],
    paddingTop: spacing.xl,
    alignItems: "center"
  },
  inner: {
    width: "100%",
    maxWidth: 960,
    gap: spacing.xl
  },
  heroWrapper: {
    borderRadius: radii.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border
  },
  hero: {
    height: 260,
    justifyContent: "flex-end"
  },
  heroContent: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    gap: spacing.md
  },
  heroLabel: {
    color: colors.textMuted,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700"
  },
  heroTitle: {
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: 0.2
  },
  heroChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  heroChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border
  },
  heroChipAccent: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent
  },
  heroChipText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.4
  },
  heroActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md
  },
  primaryButton: {
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm
  },
  primaryButtonLabel: {
    color: colors.background,
    fontWeight: "700",
    fontSize: 15
  },
  secondaryButton: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceMuted
  },
  secondaryButtonLabel: {
    color: colors.textMuted,
    fontWeight: "600",
    fontSize: 15
  },
  loadingBlock: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xl
  },
  loadingLabel: {
    color: colors.textMuted,
    fontSize: 14
  },
  loadingPanel: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.xl,
    alignItems: "center",
    gap: spacing.sm
  },
  errorPanel: {
    backgroundColor: "rgba(248,113,113,0.08)",
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.25)",
    gap: spacing.xs
  },
  errorTitle: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: "600"
  },
  errorSubtitle: {
    color: "rgba(252,165,165,0.8)",
    fontSize: 14
  },
  sectionGroup: {
    gap: spacing.lg
  },
  notFound: {
    flexGrow: 1,
    justifyContent: "center"
  }
});
