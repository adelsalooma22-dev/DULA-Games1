import type {
  AvatarId,
  GameId,
  Language,
  LeaderboardEntry,
  MatchHistoryItem,
  MatchMode,
  UserProfile,
} from '../../shared/types';

const KEYS = {
  profiles: 'dula_profiles_v1',
  activeProfileId: 'dula_active_profile_v1',
  history: 'dula_history_v1',
  settings: 'dula_settings_v1',
};

export interface AppSettings {
  lang: Language;
  sfxMuted: boolean;
  sfxVolume: number;
  ambienceVolume: number;
  musicPlayingWanted: boolean;
  musicMuted: boolean;
  musicVolume: number;
  lowPower: boolean;
  hapticsEnabled: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  lang: 'ar',
  sfxMuted: false,
  sfxVolume: 0.75,
  ambienceVolume: 0.25,
  musicPlayingWanted: true,
  musicMuted: false,
  musicVolume: 0.55,
  lowPower: false,
  hapticsEnabled: true,
};

const VALID_AVATARS: AvatarId[] = ['master', 'queen', 'shab', 'effendi', 'tea', 'lantern'];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restriction errors
  }
}

export function sanitizeAvatar(av: string): AvatarId {
  return VALID_AVATARS.includes(av as AvatarId) ? (av as AvatarId) : 'master';
}

export function computeLevelFromXp(xp: number): number {
  let lvl = 1;
  let threshold = 100;
  let remaining = xp;
  while (remaining >= threshold) {
    remaining -= threshold;
    lvl += 1;
    threshold = Math.round(threshold * 1.35);
  }
  return lvl;
}

export function loadSettings(): AppSettings {
  const stored = safeRead<Partial<AppSettings>>(KEYS.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    lang: stored.lang === 'en' ? 'en' : 'ar',
    sfxVolume: typeof stored.sfxVolume === 'number' ? Math.min(1, Math.max(0, stored.sfxVolume)) : DEFAULT_SETTINGS.sfxVolume,
    ambienceVolume:
      typeof stored.ambienceVolume === 'number'
        ? Math.min(1, Math.max(0, stored.ambienceVolume))
        : DEFAULT_SETTINGS.ambienceVolume,
    musicVolume:
      typeof stored.musicVolume === 'number'
        ? Math.min(1, Math.max(0, stored.musicVolume))
        : DEFAULT_SETTINGS.musicVolume,
  };
}

export function saveSettings(settings: AppSettings) {
  safeWrite(KEYS.settings, settings);
}

export function listProfiles(): UserProfile[] {
  const list = safeRead<UserProfile[]>(KEYS.profiles, []);
  return Array.isArray(list) ? list : [];
}

export function getActiveProfile(): UserProfile | null {
  const id = safeRead<string | null>(KEYS.activeProfileId, null);
  const profiles = listProfiles();
  if (id) {
    const found = profiles.find((p) => p.id === id);
    if (found) return found;
  }
  return profiles[0] || null;
}

export function setActiveProfileId(id: string | null) {
  safeWrite(KEYS.activeProfileId, id);
}

export function createLocalProfile(nickname: string, avatar: AvatarId): UserProfile {
  const cleanName = nickname.trim().slice(0, 20) || 'المعلم';
  const profile: UserProfile = {
    id: `local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    nickname: cleanName,
    avatar: sanitizeAvatar(avatar),
    xp: 0,
    level: 1,
    points: 100,
    wins: 0,
    losses: 0,
    draws: 0,
    gamesPlayed: 0,
    createdAt: Date.now(),
  };
  const profiles = listProfiles();
  profiles.unshift(profile);
  safeWrite(KEYS.profiles, profiles);
  setActiveProfileId(profile.id);
  return profile;
}

export function updateLocalProfile(id: string, nickname: string, avatar: AvatarId): UserProfile | null {
  const profiles = listProfiles();
  const idx = profiles.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const cleanName = nickname.trim().slice(0, 20) || profiles[idx].nickname;
  const updated: UserProfile = {
    ...profiles[idx],
    nickname: cleanName,
    avatar: sanitizeAvatar(avatar),
  };
  profiles[idx] = updated;
  safeWrite(KEYS.profiles, profiles);
  return updated;
}

export function switchLocalProfile(id: string): UserProfile | null {
  const found = listProfiles().find((p) => p.id === id) || null;
  if (found) setActiveProfileId(found.id);
  return found;
}

export function getMatchHistoryForUser(userId: string): MatchHistoryItem[] {
  const all = safeRead<MatchHistoryItem[]>(KEYS.history, []);
  if (!Array.isArray(all)) return [];
  return all.filter((m) => m.players.some((p) => p.id === userId)).slice(0, 40);
}

export function recordLocalMatchResult(params: {
  activeUserId: string;
  gameId: GameId;
  mode: MatchMode;
  players: Array<{
    id: string;
    nickname: string;
    avatar: AvatarId;
    score: number;
    isBot: boolean;
    team?: number;
  }>;
  winnerIds: string[];
  isDraw: boolean;
  durationSec: number;
}): { updatedUser: UserProfile | null; pointsEarned: number; xpEarned: number } {
  const didWin = !params.isDraw && params.winnerIds.includes(params.activeUserId);
  const pointsEarned = params.isDraw ? 15 : didWin ? (params.mode === 'local2p' ? 40 : 35) : 10;
  const xpEarned = params.isDraw ? 25 : didWin ? 50 : 15;

  const entry: MatchHistoryItem = {
    id: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    gameId: params.gameId,
    mode: params.mode,
    players: params.players,
    winnerIds: params.winnerIds,
    didWin,
    isDraw: params.isDraw,
    pointsEarned,
    durationSec: Math.max(1, Math.round(params.durationSec)),
    createdAt: Date.now(),
  };

  const allHistory = safeRead<MatchHistoryItem[]>(KEYS.history, []);
  const nextHistory = [entry, ...(Array.isArray(allHistory) ? allHistory : [])].slice(0, 80);
  safeWrite(KEYS.history, nextHistory);

  const profiles = listProfiles();
  const idx = profiles.findIndex((p) => p.id === params.activeUserId);
  let updatedUser: UserProfile | null = null;
  if (idx !== -1) {
    const cur = profiles[idx];
    const nextXp = cur.xp + xpEarned;
    updatedUser = {
      ...cur,
      xp: nextXp,
      level: computeLevelFromXp(nextXp),
      points: cur.points + pointsEarned,
      wins: cur.wins + (didWin ? 1 : 0),
      losses: cur.losses + (!params.isDraw && !didWin ? 1 : 0),
      draws: cur.draws + (params.isDraw ? 1 : 0),
      gamesPlayed: cur.gamesPlayed + 1,
    };
    profiles[idx] = updatedUser;
    safeWrite(KEYS.profiles, profiles);
  }

  return { updatedUser, pointsEarned, xpEarned };
}

const CAFE_LEGENDS: LeaderboardEntry[] = [
  { id: 'legend_1', nickname: 'المعلم عبده الفيشاوي', avatar: 'master', level: 14, points: 920, wins: 24, gamesPlayed: 30, isLegend: true },
  { id: 'legend_2', nickname: 'ست الكل أمينة', avatar: 'queen', level: 11, points: 680, wins: 17, gamesPlayed: 23, isLegend: true },
  { id: 'legend_3', nickname: 'الباشا زكي', avatar: 'effendi', level: 8, points: 450, wins: 11, gamesPlayed: 16, isLegend: true },
  { id: 'legend_4', nickname: 'كريم خان الخليلي', avatar: 'shab', level: 5, points: 260, wins: 6, gamesPlayed: 10, isLegend: true },
];

export function getLocalLeaderboard(): LeaderboardEntry[] {
  const localEntries: LeaderboardEntry[] = listProfiles().map((p) => ({
    id: p.id,
    nickname: p.nickname,
    avatar: p.avatar,
    level: p.level,
    points: p.points,
    wins: p.wins,
    gamesPlayed: p.gamesPlayed,
    isLegend: false,
  }));

  return [...localEntries, ...CAFE_LEGENDS].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return b.wins - a.wins;
  });
}
