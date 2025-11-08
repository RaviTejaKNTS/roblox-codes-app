import { supabase } from "../lib/supabase";

export type GameSummary = {
  id: string;
  name: string;
  slug: string;
  coverImage: string | null;
  createdAt: string;
  updatedAt: string;
  contentUpdatedAt: string | null;
  activeCount: number;
  latestCodeFirstSeenAt: string | null;
};

export type CodeEntry = {
  id: string;
  code: string;
  status: "active" | "expired" | "check";
  rewardsText: string | null;
  levelRequirement: number | null;
  isNew: boolean | null;
  firstSeenAt: string;
  lastSeenAt: string;
  postedOnline: boolean;
};

type GameCodeStatsRow = {
  id: string;
  name: string;
  slug: string;
  cover_image: string | null;
  created_at: string;
  updated_at: string;
  content_updated_at: string | null;
  active_count: number | null;
  latest_code_first_seen_at: string | null;
};

type CodeRow = {
  id: string;
  game_id: string;
  code: string;
  status: "active" | "expired" | "check";
  rewards_text: string | null;
  level_requirement: number | null;
  is_new: boolean | null;
  first_seen_at: string;
  last_seen_at: string;
  posted_online: boolean;
};

function mapRowToGameSummary(row: GameCodeStatsRow): GameSummary {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    coverImage: row.cover_image,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    contentUpdatedAt: row.content_updated_at,
    activeCount: row.active_count ?? 0,
    latestCodeFirstSeenAt: row.latest_code_first_seen_at
  };
}

function mapRowToCode(row: CodeRow): CodeEntry {
  return {
    id: row.id,
    code: row.code,
    status: row.status,
    rewardsText: row.rewards_text,
    levelRequirement: row.level_requirement,
    isNew: row.is_new,
    firstSeenAt: row.first_seen_at,
    lastSeenAt: row.last_seen_at,
    postedOnline: row.posted_online
  };
}

export async function fetchGameSummaries(): Promise<GameSummary[]> {
  const { data, error } = await supabase
    .from("game_code_stats")
    .select("*")
    .order("content_updated_at", { ascending: false, nullsLast: true })
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapRowToGameSummary);
}

export async function fetchGameBySlug(slug: string): Promise<GameSummary | null> {
  const { data, error } = await supabase
    .from("game_code_stats")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return mapRowToGameSummary(data as GameCodeStatsRow);
}

export async function fetchCodesForGame(gameId: string): Promise<CodeEntry[]> {
  const { data, error } = await supabase
    .from("codes")
    .select("*")
    .eq("game_id", gameId)
    .order("status", { ascending: true })
    .order("last_seen_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => mapRowToCode(row as CodeRow));
}
