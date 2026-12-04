import React from 'react';
import { LogOut, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { Language, MatchMode, ReactionMessage, SanitizedGameState, TableSeat } from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { CafeAtmosphere } from '../components/CafeAtmosphere';
import { ReactionsBar } from '../components/ReactionsBar';
import { VintageRadioPlayer } from '../components/VintageRadioPlayer';
import { BasraBoard } from '../games/basra/BasraBoard';
import { Connect4Board } from '../games/connect4/Connect4Board';
import { DominoesBoard } from '../games/dominoes/DominoesBoard';
import { TawlaBoard } from '../games/tawla/TawlaBoard';
import { TicTacToeBoard } from '../games/tictactoe/TicTacToeBoard';

interface MatchScreenProps {
  gameState: SanitizedGameState;
  seats: TableSeat[];
  matchMode: MatchMode;
  reactions: ReactionMessage[];
  lang: Language;
  t: Translations;
  muted: boolean;
  hapticsEnabled: boolean;
  onToggleMute: () => void;
  onAction: (action: Record<string, unknown>) => void;
  onReact: (phraseKey: string, emoji?: string) => void;
  onRestart: () => void;
  onLeave: () => void;
}

export const MatchScreen: React.FC<MatchScreenProps> = ({
  gameState,
  seats,
  matchMode,
  reactions,
  lang,
  t,
  muted,
  hapticsEnabled,
  onToggleMute,
  onAction,
  onReact,
  onRestart,
  onLeave,
}) => {
  return (
    <CafeAtmosphere variant="table">
      <div className="flex-1 flex flex-col w-full">
        <header className="w-full max-w-6xl mx-auto px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onLeave}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#27160c]/90 border border-[#d4a84b]/30 text-xs font-bold text-[#f5efe2] flex items-center gap-1.5 hover:bg-[#382112]"
            >
              <LogOut className="w-3.5 h-3.5 text-[#e7c067]" />
              <span className="hidden sm:inline">{t.leaveTable}</span>
            </button>

            <button
              type="button"
              onClick={onRestart}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#1a2f22]/90 border border-[#d4a84b]/30 text-xs font-bold text-[#f6dc93] flex items-center gap-1.5 hover:bg-[#223e2d]"
              title={t.restartMatch}
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#e7c067]" />
              <span className="hidden sm:inline">{t.restartMatch}</span>
            </button>

            <div className="text-xs sm:text-sm font-bold text-[#f6dc93] truncate ms-1">
              {t.games[gameState.gameId].name}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <VintageRadioPlayer lang={lang} t={t} />
            <ReactionsBar lang={lang} onSend={onReact} />
            <button
              type="button"
              onClick={onToggleMute}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-[#27160c]/90 border border-[#d4a84b]/30 text-[#f6dc93] flex items-center justify-center"
              aria-label={t.soundMute}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 flex flex-col">
          {gameState.gameId === 'dominoes' && (
            <DominoesBoard
              state={gameState}
              seats={seats}
              matchMode={matchMode}
              reactions={reactions}
              lang={lang}
              t={t}
              hapticsEnabled={hapticsEnabled}
              onAction={onAction}
            />
          )}

          {gameState.gameId === 'tawla' && (
            <TawlaBoard
              state={gameState}
              seats={seats}
              matchMode={matchMode}
              lang={lang}
              t={t}
              onAction={onAction}
            />
          )}

          {gameState.gameId === 'basra' && (
            <BasraBoard
              state={gameState}
              seats={seats}
              matchMode={matchMode}
              lang={lang}
              t={t}
              onAction={onAction}
            />
          )}

          {gameState.gameId === 'connect4' && (
            <Connect4Board
              state={gameState}
              seats={seats}
              matchMode={matchMode}
              lang={lang}
              t={t}
              onAction={onAction}
            />
          )}

          {gameState.gameId === 'tictactoe' && (
            <TicTacToeBoard
              state={gameState}
              seats={seats}
              matchMode={matchMode}
              lang={lang}
              t={t}
              onAction={onAction}
            />
          )}
        </main>
      </div>
    </CafeAtmosphere>
  );
};
