import React, { useState } from 'react';
import { Bot, Users } from 'lucide-react';
import type {
  BotDifficulty,
  DominoMode,
  GameId,
  Language,
  TableConfig,
} from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { GameMiniEmblem } from './HomeScreen';

interface GameSelectionScreenProps {
  initialGameId: GameId;
  lang: Language;
  t: Translations;
  onStartMatch: (config: TableConfig) => void;
}

const ALL_GAMES: GameId[] = ['dominoes', 'tawla', 'basra', 'connect4', 'tictactoe'];

export const GameSelectionScreen: React.FC<GameSelectionScreenProps> = ({
  initialGameId,
  lang,
  t,
  onStartMatch,
}) => {
  const [gameId, setGameId] = useState<GameId>(initialGameId);
  const [dominoMode, setDominoMode] = useState<DominoMode>('2p');
  const [targetScore, setTargetScore] = useState<number>(
    initialGameId === 'dominoes' ? 101 : initialGameId === 'basra' ? 100 : initialGameId === 'tictactoe' ? 2 : 1,
  );
  const [difficulty, setDifficulty] = useState<BotDifficulty>('medium');
  const [player2Name, setPlayer2Name] = useState<string>(
    lang === 'ar' ? 'اللاعب الثاني' : 'Player 2',
  );

  const handleSelectGame = (gid: GameId) => {
    setGameId(gid);
    if (gid === 'dominoes') setTargetScore(101);
    else if (gid === 'basra') setTargetScore(100);
    else if (gid === 'tictactoe') setTargetScore(2);
    else setTargetScore(1);
  };

  const buildConfig = (matchMode: 'bot' | 'local2p'): TableConfig => {
    const resolvedDominoMode: DominoMode | undefined =
      gameId === 'dominoes' ? (matchMode === 'local2p' ? '2p' : dominoMode) : undefined;
    return {
      gameId,
      matchMode,
      dominoMode: resolvedDominoMode,
      maxPlayers: resolvedDominoMode && resolvedDominoMode !== '2p' ? 4 : 2,
      targetScore,
      turnSeconds: 30,
      botDifficulty: difficulty,
      player2Nickname: player2Name.trim() || (lang === 'ar' ? 'اللاعب الثاني' : 'Player 2'),
    };
  };

  return (
    <div className="max-w-5xl w-full mx-auto px-4 py-6 space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#f6dc93]">{t.featuredGames}</h1>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {ALL_GAMES.map((gid) => {
          const active = gameId === gid;
          return (
            <button
              key={gid}
              type="button"
              onClick={() => handleSelectGame(gid)}
              className={`p-3 rounded-2xl border text-start flex flex-col gap-2 transition-all ${
                active
                  ? 'wood-panel border-[#f0cf80] ring-2 ring-[#e7c067]/45'
                  : 'bg-[#132319]/85 border-[#d4a84b]/20 hover:border-[#d4a84b]/45'
              }`}
            >
              <GameMiniEmblem gameId={gid} />
              <span className="text-xs font-bold text-[#f5efe2] line-clamp-1">
                {t.games[gid].name}
              </span>
            </button>
          );
        })}
      </div>

      <div className="wood-panel rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4a84b]/20 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#f6dc93]">
              {t.games[gameId].name}
            </h2>
            <p className="text-xs sm:text-sm text-[#cbbda4] mt-1">{t.games[gameId].desc}</p>
          </div>
          <span className="text-xs font-semibold text-[#e7c067]">{t.games[gameId].players}</span>
        </div>

        {gameId === 'dominoes' && (
          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#e7c067]">{t.dominoModeLabel}</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(['2p', '4p_solo', '4p_teams'] as DominoMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDominoMode(m)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${
                    dominoMode === m
                      ? 'bg-[#e7c067] text-[#1f1307] border-[#f6dc93]'
                      : 'bg-[#122218] text-[#f5efe2] border-[#d4a84b]/25 hover:border-[#d4a84b]/50'
                  }`}
                >
                  {m === '2p' ? t.mode2p : m === '4p_solo' ? t.mode4pSolo : t.mode4pTeams}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          {(gameId === 'dominoes' || gameId === 'basra' || gameId === 'tictactoe') && (
            <div className="space-y-2">
              <span className="block text-xs font-bold text-[#e7c067]">{t.targetScore}</span>
              <div className="flex gap-2">
                {(gameId === 'dominoes'
                  ? [51, 101]
                  : gameId === 'basra'
                    ? [50, 100]
                    : [1, 2, 3]
                ).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTargetScore(val)}
                    className={`flex-1 min-h-[42px] rounded-xl border text-xs font-bold font-mono-num ${
                      targetScore === val
                        ? 'bg-[#e7c067] text-[#1f1307] border-[#f6dc93]'
                        : 'bg-[#122218] text-[#f5efe2] border-[#d4a84b]/25'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#e7c067]">{t.difficulty}</span>
            <div className="flex gap-2">
              {(['easy', 'medium', 'hard'] as BotDifficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 min-h-[42px] rounded-xl border text-xs font-bold ${
                    difficulty === d
                      ? 'bg-[#e7c067] text-[#1f1307] border-[#f6dc93]'
                      : 'bg-[#122218] text-[#f5efe2] border-[#d4a84b]/25'
                  }`}
                >
                  {d === 'easy' ? t.easy : d === 'medium' ? t.medium : t.hard}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="p2-name" className="block text-xs font-bold text-[#e7c067]">
              {t.player2Label}
            </label>
            <input
              id="p2-name"
              type="text"
              maxLength={20}
              value={player2Name}
              onChange={(e) => setPlayer2Name(e.target.value)}
              placeholder={t.player2Placeholder}
              className="w-full h-[42px] px-3 rounded-xl bg-[#101e15] border border-[#d4a84b]/30 text-xs text-[#f5efe2] focus:outline-none focus:border-[#f0cf80]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => onStartMatch(buildConfig('bot'))}
            className="gold-btn min-h-[48px] px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
          >
            <Bot className="w-4 h-4" />
            <span>{t.vsComputer}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartMatch(buildConfig('local2p'))}
            className="min-h-[48px] px-5 py-3 rounded-xl bg-[#19422a] hover:bg-[#225838] border border-[#d4a84b]/40 text-[#f6dc93] font-bold text-sm flex items-center justify-center gap-2"
          >
            <Users className="w-4 h-4" />
            <span>{t.local2pMode}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
