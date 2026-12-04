/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Gamepad2, Home, Settings, Trophy, User } from 'lucide-react';
import type {
  AvatarId,
  GameId,
  Language,
  LeaderboardEntry,
  MatchHistoryItem,
  ReactionMessage,
  SanitizedGameState,
  TableConfig,
  TableSeat,
  UserProfile,
} from '../shared/types';
import { CafeAtmosphere } from './components/CafeAtmosphere';
import { DulaLogo } from './components/DulaLogo';
import { VintageRadioPlayer } from './components/VintageRadioPlayer';
import {
  applyBasraAction,
  chooseBasraBotMove,
  createBasraGame,
  sanitizeBasraForSeat,
  type BasraEngineState,
} from './engine/basra';
import {
  applyConnect4Action,
  chooseConnect4BotMove,
  createConnect4Game,
  sanitizeConnect4ForSeat,
  type Connect4EngineState,
} from './engine/connect4';
import {
  applyDominoAction,
  chooseDominoBotAction,
  createDominoGame,
  sanitizeDominoForSeat,
  type DominoEngineState,
} from './engine/dominoes';
import {
  applyTawlaAction,
  chooseTawlaBotAction,
  createTawlaGame,
  sanitizeTawlaForSeat,
  type TawlaEngineState,
} from './engine/tawla';
import {
  applyTicTacToeAction,
  chooseTicTacToeBotMove,
  createTicTacToeGame,
  sanitizeTicTacToeForSeat,
  type TicTacToeEngineState,
} from './engine/tictactoe';
import { TRANSLATIONS } from './i18n/translations';
import { GameSelectionScreen } from './screens/GameSelectionScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { LoadingScreen } from './screens/LoadingScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MatchScreen } from './screens/MatchScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { soundEngine } from './utils/audio';
import { musicPlayer } from './utils/musicPlayer';
import {
  createLocalProfile,
  getActiveProfile,
  getLocalLeaderboard,
  getMatchHistoryForUser,
  listProfiles,
  loadSettings,
  recordLocalMatchResult,
  saveSettings,
  setActiveProfileId,
  switchLocalProfile,
  updateLocalProfile,
  type AppSettings,
} from './utils/storage';

type Screen =
  | 'loading'
  | 'login'
  | 'home'
  | 'games'
  | 'match'
  | 'results'
  | 'profile'
  | 'leaderboard'
  | 'settings';

type AnyEngineState =
  | DominoEngineState
  | TawlaEngineState
  | BasraEngineState
  | TicTacToeEngineState
  | Connect4EngineState;

interface ActiveMatch {
  matchId: string;
  config: TableConfig;
  seats: TableSeat[];
  engine: AnyEngineState;
  startedAt: number;
}

const BOT_CAST: Array<{ ar: string; en: string; avatar: AvatarId }> = [
  { ar: 'المعلم حنفي', en: 'Maestro Hanafy', avatar: 'effendi' },
  { ar: 'ست الكل أمينة', en: 'Lady Amina', avatar: 'queen' },
  { ar: 'الأسطى كريم', en: 'Usta Kareem', avatar: 'shab' },
];

function createEngineForConfig(config: TableConfig): AnyEngineState {
  switch (config.gameId) {
    case 'dominoes':
      return createDominoGame(config.dominoMode || '2p', config.targetScore || 101);
    case 'tawla':
      return createTawlaGame();
    case 'basra':
      return createBasraGame(config.targetScore || 100);
    case 'connect4':
      return createConnect4Game();
    case 'tictactoe':
      return createTicTacToeGame(config.targetScore || 2);
  }
}

function buildSeats(user: UserProfile, config: TableConfig, lang: Language): TableSeat[] {
  const playerSeat: TableSeat = {
    seatIndex: 0,
    userId: user.id,
    nickname: user.nickname,
    avatar: user.avatar,
    level: user.level,
    isBot: false,
    connected: true,
    team: 0,
  };

  if (config.matchMode === 'local2p') {
    const p2Name =
      config.player2Nickname?.trim() || (lang === 'ar' ? 'اللاعب الثاني' : 'Player 2');
    return [
      playerSeat,
      {
        seatIndex: 1,
        userId: 'local_p2',
        nickname: p2Name,
        avatar: 'shab',
        level: 1,
        isBot: false,
        connected: true,
        team: 1,
      },
    ];
  }

  const totalSeats = config.gameId === 'dominoes' && config.dominoMode && config.dominoMode !== '2p' ? 4 : 2;
  const seats: TableSeat[] = [playerSeat];
  for (let i = 1; i < totalSeats; i++) {
    const cast = BOT_CAST[(i - 1) % BOT_CAST.length];
    seats.push({
      seatIndex: i,
      userId: `bot_${i}`,
      nickname: lang === 'ar' ? cast.ar : cast.en,
      avatar: cast.avatar,
      level: config.botDifficulty === 'hard' ? 12 : config.botDifficulty === 'medium' ? 6 : 2,
      isBot: true,
      botDifficulty: config.botDifficulty,
      connected: true,
      team: config.dominoMode === '4p_teams' ? i % 2 : i,
    });
  }
  return seats;
}

function sanitizeMatchState(match: ActiveMatch): SanitizedGameState {
  const { engine, config } = match;
  const viewSeat =
    config.matchMode === 'local2p' && (engine.gameId === 'dominoes' || engine.gameId === 'basra')
      ? engine.turnSeat
      : 0;

  switch (engine.gameId) {
    case 'dominoes':
      return sanitizeDominoForSeat(engine, viewSeat);
    case 'tawla':
      return sanitizeTawlaForSeat(engine, 0);
    case 'basra':
      return sanitizeBasraForSeat(engine, viewSeat);
    case 'connect4':
      return sanitizeConnect4ForSeat(engine, 0);
    case 'tictactoe':
      return sanitizeTicTacToeForSeat(engine, 0);
  }
}

export default function App() {
  const initialSettings = useMemo(() => loadSettings(), []);
  const [settings, setSettings] = useState<AppSettings>(initialSettings);
  const [screen, setScreen] = useState<Screen>('loading');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);
  const [selectedGameId, setSelectedGameId] = useState<GameId>('dominoes');
  const [activeMatch, setActiveMatch] = useState<ActiveMatch | null>(null);
  const [reactions, setReactions] = useState<ReactionMessage[]>([]);
  const [rewards, setRewards] = useState<{ pointsEarned: number; xpEarned: number }>({
    pointsEarned: 0,
    xpEarned: 0,
  });
  const [history, setHistory] = useState<MatchHistoryItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const matchRecordedRef = useRef<string | null>(null);

  const lang = settings.lang;
  const t = TRANSLATIONS[lang];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const updateAppSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const refreshProfileData = useCallback((activeId?: string | null) => {
    const profiles = listProfiles();
    setAllProfiles(profiles);
    setLeaderboard(getLocalLeaderboard());
    if (activeId) {
      setHistory(getMatchHistoryForUser(activeId));
    } else {
      setHistory([]);
    }
  }, []);

  // Initialize audio & music player once on mount and load local profile
  useEffect(() => {
    soundEngine.setMuted(initialSettings.sfxMuted);
    soundEngine.setSfxVolume(initialSettings.sfxVolume);
    soundEngine.setAmbienceVolume(initialSettings.ambienceVolume);
    musicPlayer.init();

    const active = getActiveProfile();
    const profiles = listProfiles();
    setAllProfiles(profiles);
    setLeaderboard(getLocalLeaderboard());

    if (active) {
      setUser(active);
      setHistory(getMatchHistoryForUser(active.id));
      setScreen('home');
    } else {
      setScreen('login');
    }

    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [initialSettings]);

  // Sync RTL/LTR direction & language attribute
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    if (settings.lowPower) document.body.classList.add('low-power');
    else document.body.classList.remove('low-power');
  }, [settings.lowPower]);

  // Start a new local or vs-Bot match
  const startMatch = useCallback(
    (config: TableConfig) => {
      if (!user) return;
      soundEngine.unlock();
      soundEngine.startAmbience();
      matchRecordedRef.current = null;
      setReactions([]);
      setRewards({ pointsEarned: 0, xpEarned: 0 });
      setActiveMatch({
        matchId: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        config,
        seats: buildSeats(user, config, lang),
        engine: createEngineForConfig(config),
        startedAt: Date.now(),
      });
      setScreen('match');
    },
    [user, lang],
  );

  const handleRestartMatch = useCallback(() => {
    if (!activeMatch || !user) return;
    matchRecordedRef.current = null;
    setReactions([]);
    setRewards({ pointsEarned: 0, xpEarned: 0 });
    setActiveMatch({
      matchId: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      config: activeMatch.config,
      seats: buildSeats(user, activeMatch.config, lang),
      engine: createEngineForConfig(activeMatch.config),
      startedAt: Date.now(),
    });
    setScreen('match');
  }, [activeMatch, user, lang]);

  const handleLeaveTable = useCallback(() => {
    setActiveMatch(null);
    setScreen('home');
    refreshProfileData(user?.id);
  }, [refreshProfileData, user?.id]);

  // Apply player action to the local game engine
  const handleGameAction = useCallback(
    (action: Record<string, unknown>) => {
      let passedNoMovesToast = false;
      let errorToast: string | null = null;

      setActiveMatch((prev) => {
        if (!prev) return prev;
        const { engine, config } = prev;
        const actingSeat = config.matchMode === 'local2p' ? engine.turnSeat : 0;

        if (engine.gameId === 'dominoes') {
          const res = applyDominoAction(
            engine,
            actingSeat,
            action as Parameters<typeof applyDominoAction>[2],
          );
          if (!res.ok) {
            errorToast = res.error || null;
            return prev;
          }
          return { ...prev, engine: res.state };
        }

        if (engine.gameId === 'tawla') {
          const res = applyTawlaAction(
            engine,
            actingSeat,
            action as Parameters<typeof applyTawlaAction>[2],
          );
          if (!res.ok) {
            errorToast = res.error || null;
            return prev;
          }
          if (res.passedNoMoves) passedNoMovesToast = true;
          return { ...prev, engine: res.state };
        }

        if (engine.gameId === 'basra') {
          const res = applyBasraAction(
            engine,
            actingSeat,
            action as Parameters<typeof applyBasraAction>[2],
          );
          if (!res.ok) {
            errorToast = res.error || null;
            return prev;
          }
          return { ...prev, engine: res.state };
        }

        if (engine.gameId === 'connect4') {
          const res = applyConnect4Action(
            engine,
            actingSeat,
            action as Parameters<typeof applyConnect4Action>[2],
          );
          if (!res.ok) {
            errorToast = res.error || null;
            return prev;
          }
          return { ...prev, engine: res.state };
        }

        const res = applyTicTacToeAction(
          engine,
          actingSeat,
          action as Parameters<typeof applyTicTacToeAction>[2],
        );
        if (!res.ok) {
          errorToast = res.error || null;
          return prev;
        }
        return { ...prev, engine: res.state };
      });

      if (passedNoMovesToast) {
        showToast(lang === 'ar' ? 'لا توجد نقلات متاحة — انتقل الدور' : 'No legal moves — turn passed');
      } else if (errorToast) {
        showToast(errorToast);
      }
    },
    [lang, showToast],
  );

  // Bot turn scheduler
  useEffect(() => {
    if (screen !== 'match' || !activeMatch) return;
    const { engine, seats, config } = activeMatch;
    if (config.matchMode !== 'bot') return;

    const isActivePhase =
      engine.phase === 'playing' || engine.phase === 'rolling' || engine.phase === 'moving';
    if (!isActivePhase) return;

    const turnSeatObj = seats[engine.turnSeat];
    if (!turnSeatObj?.isBot) return;

    const difficulty = turnSeatObj.botDifficulty || config.botDifficulty;
    const delayMs =
      engine.gameId === 'tawla'
        ? engine.phase === 'rolling'
          ? 560
          : 480
        : engine.gameId === 'connect4'
          ? 460
          : 640;

    let passedNoMoves = false;
    let botRolledTawla = false;
    let botMovedTawla = false;

    const timer = setTimeout(() => {
      setActiveMatch((prev) => {
        if (!prev || prev.matchId !== activeMatch.matchId) return prev;
        const cur = prev.engine;
        const seat = cur.turnSeat;
        const curSeatObj = prev.seats[seat];
        if (!curSeatObj?.isBot) return prev;

        if (cur.gameId === 'dominoes' && cur.phase === 'playing') {
          const act = chooseDominoBotAction(cur, seat, difficulty);
          if (act.type === 'draw') soundEngine.playTileDraw();
          const res = applyDominoAction(cur, seat, act);
          return res.ok ? { ...prev, engine: res.state } : prev;
        }

        if (cur.gameId === 'tawla' && (cur.phase === 'rolling' || cur.phase === 'moving')) {
          const act = chooseTawlaBotAction(cur, seat, difficulty);
          if (act.type === 'roll') botRolledTawla = true;
          else botMovedTawla = true;
          const res = applyTawlaAction(cur, seat, act);
          if (res.passedNoMoves) passedNoMoves = true;
          return res.ok ? { ...prev, engine: res.state } : prev;
        }

        if (cur.gameId === 'basra' && cur.phase === 'playing') {
          const act = chooseBasraBotMove(cur, seat, difficulty);
          const res = applyBasraAction(cur, seat, act);
          return res.ok ? { ...prev, engine: res.state } : prev;
        }

        if (cur.gameId === 'connect4' && cur.phase === 'playing') {
          const act = chooseConnect4BotMove(cur, seat, difficulty);
          const res = applyConnect4Action(cur, seat, act);
          return res.ok ? { ...prev, engine: res.state } : prev;
        }

        if (cur.gameId === 'tictactoe' && cur.phase === 'playing') {
          const act = chooseTicTacToeBotMove(cur, seat, difficulty);
          const res = applyTicTacToeAction(cur, seat, act);
          return res.ok ? { ...prev, engine: res.state } : prev;
        }

        return prev;
      });

      if (botRolledTawla) soundEngine.playDiceRoll();
      if (botMovedTawla) soundEngine.playDominoSlam(false);
      if (passedNoMoves) {
        showToast(lang === 'ar' ? 'لا توجد نقلات للكمبيوتر — دورك' : 'Bot had no legal moves — your turn');
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [screen, activeMatch, lang, showToast]);

  // Match End transition & localStorage stats persistence
  useEffect(() => {
    if (screen !== 'match' || !activeMatch || !user) return;
    if (activeMatch.engine.phase !== 'match_end') return;
    if (matchRecordedRef.current === activeMatch.matchId) return;

    matchRecordedRef.current = activeMatch.matchId;

    const { engine, seats, config, startedAt } = activeMatch;
    const winnerSeats = engine.winnerSeats || [];
    const winnerIds = winnerSeats.map((s) => seats[s]?.userId).filter(Boolean) as string[];
    const isDraw = winnerSeats.length === 0;

    const players = seats.map((s) => {
      let score = 0;
      if (engine.gameId === 'dominoes') {
        score =
          engine.mode === '4p_teams'
            ? engine.teamScores[s.team] ?? 0
            : engine.scores[s.seatIndex] ?? 0;
      } else if (engine.gameId === 'basra' || engine.gameId === 'tictactoe') {
        score = engine.scores[s.seatIndex] ?? 0;
      } else if (engine.gameId === 'tawla') {
        score = engine.off[s.seatIndex] ?? 0;
      } else {
        score = winnerSeats.includes(s.seatIndex) ? 1 : 0;
      }
      return {
        id: s.userId,
        nickname: s.nickname,
        avatar: s.avatar,
        score,
        isBot: s.isBot,
        team: s.team,
      };
    });

    const outcome = recordLocalMatchResult({
      activeUserId: user.id,
      gameId: engine.gameId,
      mode: config.matchMode,
      players,
      winnerIds,
      isDraw,
      durationSec: Math.max(1, (Date.now() - startedAt) / 1000),
    });

    if (outcome.updatedUser) {
      setUser(outcome.updatedUser);
      refreshProfileData(outcome.updatedUser.id);
    }
    setRewards({ pointsEarned: outcome.pointsEarned, xpEarned: outcome.xpEarned });

    const timer = setTimeout(() => {
      setScreen('results');
    }, 650);

    return () => clearTimeout(timer);
  }, [screen, activeMatch, user, refreshProfileData]);

  // Café chat / emoji reactions inside match
  const handleReact = useCallback(
    (phraseKey: string, emoji?: string) => {
      if (!activeMatch) return;
      const actingSeat =
        activeMatch.config.matchMode === 'local2p' ? activeMatch.engine.turnSeat : 0;
      const seatObj = activeMatch.seats[actingSeat];
      if (!seatObj) return;

      const msg: ReactionMessage = {
        id: `rx_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        seatIndex: actingSeat,
        nickname: seatObj.nickname,
        phraseKey,
        emoji,
        timestamp: Date.now(),
      };
      setReactions((prev) => [...prev.slice(-16), msg]);

      if (activeMatch.config.matchMode === 'bot' && Math.random() < 0.65) {
        const botSeats = activeMatch.seats.filter((s) => s.isBot);
        if (botSeats.length > 0) {
          const responder = botSeats[Math.floor(Math.random() * botSeats.length)];
          const replies = ['ahlan', 'shai', 'ash', 'teslam', 'luck'];
          const replyKey = replies[Math.floor(Math.random() * replies.length)];
          setTimeout(() => {
            setReactions((prev) => [
              ...prev.slice(-16),
              {
                id: `rx_${Date.now()}_b`,
                seatIndex: responder.seatIndex,
                nickname: responder.nickname,
                phraseKey: replyKey,
                timestamp: Date.now(),
              },
            ]);
          }, 850);
        }
      }
    },
    [activeMatch],
  );

  // Profile handlers
  const handleCreateProfile = (nickname: string, avatar: AvatarId) => {
    const profile = createLocalProfile(nickname, avatar);
    setUser(profile);
    refreshProfileData(profile.id);
    setScreen('home');
  };

  const handleSelectSavedProfile = (profileId: string) => {
    const found = switchLocalProfile(profileId);
    if (found) {
      setUser(found);
      refreshProfileData(found.id);
      setScreen('home');
    }
  };

  const handleUpdateProfile = (nickname: string, avatar: AvatarId) => {
    if (!user) return;
    const updated = updateLocalProfile(user.id, nickname, avatar);
    if (updated) {
      setUser(updated);
      refreshProfileData(updated.id);
    }
  };

  const handleSignOut = () => {
    setActiveProfileId(null);
    setUser(null);
    setActiveMatch(null);
    setScreen('login');
  };

  const handleToggleSfxMute = () => {
    const next = !settings.sfxMuted;
    soundEngine.setMuted(next);
    updateAppSettings({ sfxMuted: next });
  };

  if (screen === 'loading') {
    return <LoadingScreen lang={lang} t={t} />;
  }

  if (screen === 'login' || !user) {
    return (
      <LoginScreen
        lang={lang}
        t={t}
        savedProfiles={allProfiles}
        onToggleLang={() => updateAppSettings({ lang: lang === 'ar' ? 'en' : 'ar' })}
        onSelectSaved={handleSelectSavedProfile}
        onCreateProfile={handleCreateProfile}
      />
    );
  }

  const sanitizedMatch: SanitizedGameState | null = activeMatch
    ? sanitizeMatchState(activeMatch)
    : null;

  if (screen === 'match' && activeMatch && sanitizedMatch) {
    return (
      <>
        <MatchScreen
          gameState={sanitizedMatch}
          seats={activeMatch.seats}
          matchMode={activeMatch.config.matchMode}
          reactions={reactions}
          lang={lang}
          t={t}
          muted={settings.sfxMuted}
          hapticsEnabled={settings.hapticsEnabled}
          onToggleMute={handleToggleSfxMute}
          onAction={handleGameAction}
          onReact={handleReact}
          onRestart={handleRestartMatch}
          onLeave={handleLeaveTable}
        />
        {toast && <ToastBanner message={toast} />}
      </>
    );
  }

  if (screen === 'results' && activeMatch && sanitizedMatch) {
    return (
      <>
        <ResultsScreen
          gameState={sanitizedMatch}
          seats={activeMatch.seats}
          matchMode={activeMatch.config.matchMode}
          user={user}
          pointsEarned={rewards.pointsEarned}
          xpEarned={rewards.xpEarned}
          lang={lang}
          t={t}
          onPlayAgain={handleRestartMatch}
          onBackHome={handleLeaveTable}
        />
        {toast && <ToastBanner message={toast} />}
      </>
    );
  }

  return (
    <CafeAtmosphere>
      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="w-full border-b border-[#d4a84b]/20 bg-[#111e15]/85">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="whitespace-nowrap shrink-0 cursor-pointer"
          >
            <DulaLogo size="sm" isRtl={lang === 'ar'} />
          </button>

          {/* Zone 2: 4 Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#dfd2b8]">
            {(
              [
                ['home', t.navHome],
                ['games', t.navGames],
                ['leaderboard', t.navLeaderboard],
                ['profile', t.navProfile],
              ] as Array<[Screen, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setScreen(key);
                  if (key === 'leaderboard' || key === 'profile') refreshProfileData(user.id);
                }}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  screen === key
                    ? 'text-[#f6dc93] border-[#e7c067]'
                    : 'border-transparent hover:text-[#f6dc93]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Persistent Vintage Radio + Settings */}
          <div className="flex items-center gap-2 shrink-0">
            <VintageRadioPlayer lang={lang} t={t} />
            <button
              type="button"
              onClick={() => setScreen('settings')}
              className={`min-h-[40px] px-3 sm:px-4 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                screen === 'settings'
                  ? 'bg-[#e7c067] text-[#1f1307] border-[#f6dc93]'
                  : 'bg-[#27160c] hover:bg-[#382012] border-[#d4a84b]/35 text-[#f6dc93]'
              }`}
              aria-label={t.navSettings}
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">{t.navSettings}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Active Screen Body */}
      <main className="flex-1 pb-20 md:pb-6">
        {screen === 'home' && (
          <HomeScreen
            user={user}
            history={history}
            lang={lang}
            t={t}
            onPlayBot={(gid) =>
              startMatch({
                gameId: gid,
                matchMode: 'bot',
                maxPlayers: 2,
                dominoMode: gid === 'dominoes' ? '2p' : undefined,
                targetScore: gid === 'dominoes' ? 101 : gid === 'basra' ? 100 : gid === 'tictactoe' ? 2 : 1,
                turnSeconds: 30,
                botDifficulty: 'medium',
              })
            }
            onPlayLocal2p={(gid) =>
              startMatch({
                gameId: gid,
                matchMode: 'local2p',
                maxPlayers: 2,
                dominoMode: gid === 'dominoes' ? '2p' : undefined,
                targetScore: gid === 'dominoes' ? 101 : gid === 'basra' ? 100 : gid === 'tictactoe' ? 2 : 1,
                turnSeconds: 30,
                botDifficulty: 'medium',
                player2Nickname: lang === 'ar' ? 'اللاعب الثاني' : 'Player 2',
              })
            }
            onSelectGame={(gid) => {
              setSelectedGameId(gid);
              setScreen('games');
            }}
          />
        )}

        {screen === 'games' && (
          <GameSelectionScreen
            initialGameId={selectedGameId}
            lang={lang}
            t={t}
            onStartMatch={startMatch}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            user={user}
            allProfiles={allProfiles}
            history={history}
            lang={lang}
            t={t}
            onUpdateProfile={handleUpdateProfile}
            onSwitchProfile={handleSelectSavedProfile}
            onCreateAnother={handleSignOut}
          />
        )}

        {screen === 'leaderboard' && (
          <LeaderboardScreen
            entries={leaderboard}
            currentUser={user}
            lang={lang}
            t={t}
            onRefresh={() => refreshProfileData(user.id)}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            lang={lang}
            t={t}
            muted={settings.sfxMuted}
            sfxVolume={settings.sfxVolume}
            ambienceVolume={settings.ambienceVolume}
            lowPower={settings.lowPower}
            hapticsEnabled={settings.hapticsEnabled}
            onSetLang={(nextLang) => updateAppSettings({ lang: nextLang })}
            onToggleMute={handleToggleSfxMute}
            onChangeSfx={(v) => {
              soundEngine.setSfxVolume(v);
              updateAppSettings({ sfxVolume: v });
            }}
            onChangeAmbience={(v) => {
              soundEngine.setAmbienceVolume(v);
              updateAppSettings({ ambienceVolume: v });
            }}
            onToggleLowPower={() => updateAppSettings({ lowPower: !settings.lowPower })}
            onToggleHaptics={() => updateAppSettings({ hapticsEnabled: !settings.hapticsEnabled })}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb Navigation Bar (56px height <= 15% cap) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#111e15]/95 border-t border-[#d4a84b]/25 grid grid-cols-5 items-center">
        {(
          [
            ['home', t.navHome, Home],
            ['games', t.navGames, Gamepad2],
            ['leaderboard', t.navLeaderboard, Trophy],
            ['profile', t.navProfile, User],
            ['settings', t.navSettings, Settings],
          ] as Array<[Screen, string, React.ComponentType<{ className?: string }>]>
        ).map(([key, label, Icon]) => {
          const active = screen === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setScreen(key);
                if (key === 'leaderboard' || key === 'profile') refreshProfileData(user.id);
              }}
              className={`h-full flex flex-col items-center justify-center gap-0.5 ${
                active ? 'text-[#f6dc93]' : 'text-[#a99b82]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold truncate max-w-[64px]">{label}</span>
            </button>
          );
        })}
      </nav>

      {toast && <ToastBanner message={toast} />}
    </CafeAtmosphere>
  );
}

const ToastBanner: React.FC<{ message: string }> = ({ message }) => (
  <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#29170b] border border-[#f0cf80]/60 text-[#f6dc93] text-xs font-bold shadow-2xl">
    {message}
  </div>
);
