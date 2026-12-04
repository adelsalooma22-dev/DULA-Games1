import React, { useEffect, useState } from 'react';
import { Pause, Play, Radio, Volume2, VolumeX, X } from 'lucide-react';
import type { Language } from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { musicPlayer, type MusicSnapshot } from '../utils/musicPlayer';

interface VintageRadioPlayerProps {
  lang: Language;
  t: Translations;
  compactButtonOnly?: boolean;
  inlineCard?: boolean;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const VintageRadioPlayer: React.FC<VintageRadioPlayerProps> = ({
  lang,
  t,
  inlineCard = false,
}) => {
  const [snap, setSnap] = useState<MusicSnapshot>(() => musicPlayer.getSnapshot());
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    return musicPlayer.subscribe(setSnap);
  }, []);

  const isPlaying = snap.status === 'playing' && !snap.muted;

  const radioFace = (
    <div className="wood-panel rounded-2xl p-4 space-y-3 border border-[#d4a84b]/45 shadow-2xl">
      {/* Top Wooden Trim & Pilot Lamp */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              isPlaying
                ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]'
                : snap.status === 'missing'
                  ? 'bg-amber-700/60'
                  : 'bg-stone-600'
            }`}
          />
          <span className="font-display text-base font-bold text-[#f6dc93] truncate">
            {t.radioTitle}
          </span>
        </div>

        {!inlineCard && (
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="w-8 h-8 rounded-lg bg-black/30 text-[#c7b89c] hover:text-white flex items-center justify-center"
            aria-label="Close Radio"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Backlit Vintage Tuning Dial */}
      <div className="relative rounded-xl bg-gradient-to-b from-[#452e12] via-[#5c3e18] to-[#34210b] border border-[#e7c067]/50 p-3 overflow-hidden shadow-inner">
        <div className="flex items-center justify-between text-[10px] font-mono-num text-[#f6dc93]/75 mb-1.5">
          <span>CAIRO AM</span>
          <span>104.2 MHz</span>
          <span>{snap.duration > 0 ? `${formatTime(snap.currentTime)} / ${formatTime(snap.duration)}` : '∞ LOOP'}</span>
        </div>

        {/* Dial Scale Ticks */}
        <div className="relative h-5 flex items-center justify-between px-1">
          {Array.from({ length: 17 }).map((_, i) => (
            <span
              key={i}
              className={`w-[1.5px] ${i % 4 === 0 ? 'h-3.5 bg-[#f6dc93]/80' : 'h-2 bg-[#f6dc93]/35'}`}
            />
          ))}
          {/* Red Tuning Needle */}
          <span
            className={`absolute top-0 bottom-0 w-0.5 bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.9)] transition-all duration-500 ${
              isPlaying ? 'left-[62%]' : 'left-[35%]'
            }`}
          />
        </div>

        <div className="mt-1.5 text-center text-xs font-bold text-[#fff1c7] truncate">
          {snap.status === 'missing'
            ? t.radioMissingFile
            : snap.status === 'autoplay_blocked'
              ? t.radioTapToPlay
              : t.radioArtistTrack}
        </div>
      </div>

      {/* Controls: Play/Pause, Mute, Volume */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => musicPlayer.togglePlay()}
          className="gold-btn min-h-[42px] px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 shrink-0"
        >
          {snap.status === 'playing' ? (
            <>
              <Pause className="w-4 h-4" />
              <span>{t.pause}</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>{t.play}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => musicPlayer.toggleMute()}
          className="min-h-[42px] min-w-[42px] rounded-xl bg-[#16281c] border border-[#d4a84b]/35 text-[#f6dc93] flex items-center justify-center shrink-0"
          aria-label={t.soundMute}
        >
          {snap.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <div className="flex-1 flex items-center gap-2 min-w-0">
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={snap.volume}
            onChange={(e) => musicPlayer.setVolume(Number(e.target.value))}
            aria-label={t.musicVolume}
            className="w-full accent-[#e7c067] cursor-pointer"
          />
          <span className="text-[11px] font-mono-num text-[#cbbda4] w-8 text-end shrink-0">
            {Math.round(snap.volume * 100)}%
          </span>
        </div>
      </div>

      {snap.status === 'missing' && (
        <p className="text-[11px] text-[#cbbda4] leading-relaxed">
          {lang === 'ar'
            ? 'أضف ملف الصوت في public/audio/umm-kulthum.mp3 وسيعمل الراديو تلقائياً.'
            : 'Place your MP3 at public/audio/umm-kulthum.mp3 to stream continuously.'}
        </p>
      )}
    </div>
  );

  if (inlineCard) {
    return radioFace;
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setDrawerOpen((v) => !v)}
        className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
          isPlaying
            ? 'bg-[#352010] border-[#f0cf80]/70 text-[#f6dc93] shadow-[0_0_12px_rgba(231,192,103,0.25)]'
            : 'bg-[#21140b]/90 border-[#d4a84b]/35 text-[#dfd2b8] hover:border-[#f0cf80]/60'
        }`}
        aria-label={t.radioTitle}
      >
        <Radio className={`w-4 h-4 ${isPlaying ? 'text-amber-300' : 'text-[#d4a84b]'}`} />
        <span className="hidden sm:inline">{t.radioShort}</span>
        {snap.status === 'autoplay_blocked' && (
          <span className="text-[10px] text-amber-300">▶</span>
        )}
      </button>

      {drawerOpen && (
        <div
          className={`fixed sm:absolute top-16 sm:top-12 ${
            lang === 'ar' ? 'left-3 sm:left-0' : 'right-3 sm:right-0'
          } z-50 w-[calc(100vw-24px)] max-w-xs`}
        >
          {radioFace}
        </div>
      )}
    </div>
  );
};
