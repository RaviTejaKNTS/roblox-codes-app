import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { fetchGameSummaries, type GameSummary } from "../src/api/games";
import { SearchInput } from "../src/components/SearchInput";
import { GameListItem } from "../src/features/games/GameListItem";
import { colors, spacing, radii } from "../src/styles/theme";
import { formatRelativeTime } from "../src/utils/time";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [searchTerm, setSearchTerm] = useState("");

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["games"],
    queryFn: fetchGameSummaries
  });

  const filtered = useMemo(() => {
    const games = data ?? [];
    const term = searchTerm.trim().toLowerCase();
    if (!term) return games;
    return games.filter((game) => {
      const name = game.name.toLowerCase();
      const slug = game.slug.toLowerCase();
      return name.includes(term) || slug.includes(term);
    });
  }, [data, searchTerm]);

  const totalActiveCodes = useMemo(() => {
    if (!data?.length) return 0;
    return data.reduce((sum, game) => sum + (game.activeCount ?? 0), 0);
  }, [data]);

  const mostRecentGame = data?.[0];
  const refreshedLabel = mostRecentGame
    ? formatRelativeTime(mostRecentGame.contentUpdatedAt ?? mostRecentGame.updatedAt)
    : null;

  const handlePress = useCallback(
    (game: GameSummary) => {
      router.push({
        pathname: "/[slug]",
        params: {
          slug: game.slug,
          gameId: game.id,
          name: game.name,
          coverImage: game.coverImage ?? "",
          updatedAt: game.contentUpdatedAt ?? game.updatedAt
        }
      });
    },
    [router]
  );

  const renderItem = useCallback(
    ({ item }: { item: GameSummary }) => (
      <GameListItem game={item} onPress={() => handlePress(item)} />
    ),
    [handlePress]
  );

  const listKeyExtractor = useCallback((item: GameSummary) => item.id, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={listKeyExtractor}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: insets.top + spacing.xl,
            paddingBottom: insets.bottom + spacing["2xl"],
            maxWidth: Math.min(width, 960)
          }
        ]}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            <View style={styles.headerSurface}>
              <LinearGradient
                colors={[colors.accentSoft, "rgba(12,14,22,0)"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={styles.headerGlow}
              />
              <View style={styles.headerContent}>
                <Text style={styles.tagline}>Roblox Codes Hub</Text>
                <Text style={styles.title}>Fresh Roblox game codes, updated daily</Text>
                <Text style={styles.subtitle}>
                  Everything you love about the Bloxodes website, wrapped in a native experience.
                  Browse, copy, and redeem the latest rewards without missing a drop.
                </Text>
                <View style={styles.statRow}>
                  <View style={styles.statChip}>
                    <Feather name="grid" size={14} color={colors.accent} />
                    <Text style={styles.statText}>Tracking {data?.length ?? 0} games</Text>
                  </View>
                  <View style={styles.statChip}>
                    <Feather name="zap" size={14} color={colors.accent} />
                    <Text style={styles.statText}>{totalActiveCodes} active rewards</Text>
                  </View>
                  {refreshedLabel ? (
                    <View style={[styles.statChip, styles.refreshChip]}>
                      <Feather name="clock" size={13} color={colors.textMuted} />
                      <Text style={styles.refreshText}>Updated {refreshedLabel}</Text>
                    </View>
                  ) : null}
                </View>
                <View style={styles.searchWrapper}>
                  <SearchInput
                    value={searchTerm}
                    onChangeText={setSearchTerm}
                    placeholder="Search games or creators…"
                  />
                </View>
                {error ? (
                  <Text style={styles.errorText}>
                    Unable to load games. Pull to refresh or try again later.
                  </Text>
                ) : null}
                {isLoading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator color={colors.accentSecondary} />
                    <Text style={styles.loadingText}>Loading latest games…</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyState}>
              <Feather name="search" size={28} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>No games found</Text>
              <Text style={styles.emptySubtitle}>Try a different search term or refresh the catalog.</Text>
            </View>
          ) : null
        }
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        ListFooterComponent={<View />}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => {
              setSearchTerm("");
              refetch();
            }}
            tintColor={colors.textPrimary}
            titleColor={colors.textPrimary}
          />
        }
        showsVerticalScrollIndicator={false}
        windowSize={8}
        initialNumToRender={8}
        removeClippedSubviews
        ListFooterComponentStyle={styles.footerSpacer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    alignSelf: "center",
    width: "100%"
  },
  headerContainer: {
    paddingBottom: spacing.xl
  },
  headerSurface: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden"
  },
  headerGlow: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.6
  },
  headerContent: {
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl
  },
  tagline: {
    color: colors.textMuted,
    fontSize: 12,
    letterSpacing: 3,
    textTransform: "uppercase",
    fontWeight: "800"
  },
  title: {
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 36,
    letterSpacing: -0.5
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24
  },
  statRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  statChip: {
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
  statText: {
    color: colors.textSecondary,
    fontWeight: "600",
    letterSpacing: 0.4,
    fontSize: 13
  },
  refreshChip: {
    backgroundColor: colors.backgroundSoft,
    borderColor: colors.border
  },
  refreshText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.3
  },
  searchWrapper: {
    marginTop: spacing.sm
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xs
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: "600"
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: spacing.xl,
    gap: spacing.sm
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "600"
  },
  emptySubtitle: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: "center"
  },
  footerSpacer: {
    height: spacing["2xl"]
  }
});
