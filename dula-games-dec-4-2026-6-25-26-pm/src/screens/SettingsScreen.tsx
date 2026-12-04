import React from 'react';
import { LogOut, Volume2, VolumeX } from 'lucide-react';
import type { Language } from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { VintageRadioPlayer } from '../components/VintageRadioPlayer';

interface SettingsScreenProps {
  lang: Language;
  t: Translations;
  muted: boolean;
  sfxVolume: number;
  ambienceVolume: number;
  lowPower: boolean;
  hapticsEnabled: boolean;
  onSetLang: (lang: Language) => void;
  onToggleMute: () => void;
  onChangeSfx: (v: number) => void;
  onChangeAmbience: (v: number) => void;
  onToggleLowPower: () => void;
  onToggleHaptics: () => void;
  onSignOut: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  lang,
  t,
  muted,
  sfxVolume,
  ambienceVolume,
  lowPower,
  hapticsEnabled,
  onSetLang,
  onToggleMute,
  onChangeSfx,
  onChangeAmbience,
  onToggleLowPower,
  onToggleHaptics,
  onSignOut,
}) => {
  return (
    <div className="max-w-3xl w-full mx-auto px-4 py-6 space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#f6dc93]">{t.settingsTitle}</h1>

      {/* Vintage Umm Kulthum Radio Player */}
      <VintageRadioPlayer lang={lang} t={t} inlineCard />

      <div className="wood-panel rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#d4a84b]/20">
          <span className="text-sm font-bold text-[#f5efe2]">{t.languageLabel}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSetLang('ar')}
              className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-bold ${
                lang === 'ar'
                  ? 'bg-[#e7c067] text-[#1f1307] border-[#f6dc93]'
                  : 'bg-[#122218] text-[#f5efe2] border-[#d4a84b]/25'
              }`}
            >
              العربية (RTL)
            </button>
            <button
              type="button"
              onClick={() => onSetLang('en')}
              className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-bold ${
                lang === 'en'
                  ? 'bg-[#e7c067] text-[#1f1307] border-[#f6dc93]'
                  : 'bg-[#122218] text-[#f5efe2] border-[#d4a84b]/25'
              }`}
            >
              English (LTR)
            </button>
          </div>
        </div>

        <div className="space-y-4 pb-4 border-b border-[#d4a84b]/20">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#f5efe2]">{t.soundMute}</span>
            <button
              type="button"
              onClick={onToggleMute}
              className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                muted
                  ? 'bg-rose-950/70 border-rose-500/40 text-rose-200'
                  : 'bg-[#183825] border-[#d4a84b]/40 text-[#f6dc93]'
              }`}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{muted ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[#cbbda4]">
              <span>{t.sfxVolume}</span>
              <span className="font-mono-num">{Math.round(sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={sfxVolume}
              onChange={(e) => onChangeSfx(Number(e.target.value))}
              className="w-full accent-[#e7c067]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[#cbbda4]">
              <span>{t.ambienceVolume}</span>
              <span className="font-mono-num">{Math.round(ambienceVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={ambienceVolume}
              onChange={(e) => onChangeAmbience(Number(e.target.value))}
              className="w-full accent-[#e7c067]"
            />
          </div>
        </div>

        <div className="space-y-4 pb-4 border-b border-[#d4a84b]/20">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-[#f5efe2]">{t.lowPowerMode}</div>
              <div className="text-xs text-[#bcae94]">{t.lowPowerDesc}</div>
            </div>
            <button
              type="button"
              onClick={onToggleLowPower}
              className={`min-h-[40px] px-4 rounded-xl border text-xs font-bold shrink-0 ${
                lowPower
                  ? 'bg-[#e7c067] text-[#1f1307] border-[#f6dc93]'
                  : 'bg-[#122218] text-[#f5efe2] border-[#d4a84b]/25'
              }`}
            >
              {lowPower ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-bold text-[#f5efe2]">{t.hapticsLabel}</span>
            <button
              type="button"
              onClick={onToggleHaptics}
              className={`min-h-[40px] px-4 rounded-xl border text-xs font-bold shrink-0 ${
                hapticsEnabled
                  ? 'bg-[#e7c067] text-[#1f1307] border-[#f6dc93]'
                  : 'bg-[#122218] text-[#f5efe2] border-[#d4a84b]/25'
              }`}
            >
              {hapticsEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full min-h-[46px] rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/35 text-rose-200 font-bold text-sm flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.signOut}</span>
        </button>
      </div>
    </div>
  );
};
