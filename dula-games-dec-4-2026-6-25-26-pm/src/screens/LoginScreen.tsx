import React, { useState } from 'react';
import { Globe } from 'lucide-react';
import type { AvatarId, Language, UserProfile } from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { AvatarBadge } from '../components/AvatarBadge';
import { CafeAtmosphere } from '../components/CafeAtmosphere';
import { DulaLogo } from '../components/DulaLogo';
import { VintageRadioPlayer } from '../components/VintageRadioPlayer';
import { AVATAR_OPTIONS } from '../utils/avatars';
import { soundEngine } from '../utils/audio';

interface LoginScreenProps {
  lang: Language;
  t: Translations;
  savedProfiles: UserProfile[];
  onToggleLang: () => void;
  onSelectSaved: (profileId: string) => void;
  onCreateProfile: (nickname: string, avatar: AvatarId) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  lang,
  t,
  savedProfiles,
  onToggleLang,
  onSelectSaved,
  onCreateProfile,
}) => {
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>('master');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed) {
      setError(lang === 'ar' ? 'اكتب اسمك الأول يا معلم' : 'Please enter a nickname');
      return;
    }
    setError('');
    soundEngine.unlock();
    soundEngine.startAmbience();
    soundEngine.playDominoSlam(false);
    onCreateProfile(trimmed, avatar);
  };

  return (
    <CafeAtmosphere>
      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 py-6 justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <DulaLogo size="md" isRtl={lang === 'ar'} />
          <div className="flex items-center gap-2">
            <VintageRadioPlayer lang={lang} t={t} />
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#1a2c20]/90 border border-[#d4a84b]/30 text-xs font-semibold text-[#f6dc93] flex items-center gap-1.5 hover:bg-[#243d2d]"
            >
              <Globe className="w-4 h-4" />
              <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>
          </div>
        </div>

        <div className="my-auto py-4">
          <div className="wood-panel rounded-3xl p-6 sm:p-8 max-w-lg mx-auto space-y-6">
            <div className="text-center space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f6dc93]">
                {t.welcomeTitle}
              </h1>
              <p className="text-sm text-[#d4c7af]">{t.welcomeSub}</p>
            </div>

            {savedProfiles.length > 0 && (
              <div className="space-y-2.5 pb-4 border-b border-[#d4a84b]/20">
                <span className="block text-xs font-bold text-[#e7c067]">{t.savedProfiles}</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {savedProfiles.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.startAmbience();
                        soundEngine.playDominoSlam(false);
                        onSelectSaved(p.id);
                      }}
                      className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#122218] hover:bg-[#1a3424] border border-[#d4a84b]/30 text-start transition-colors"
                    >
                      <AvatarBadge avatar={p.avatar} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#f5efe2] truncate">{p.nickname}</div>
                        <div className="text-[11px] text-[#cbbda4] tabular-nums">
                          {t.level} {p.level} · {p.points} {t.points}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="text-center text-[11px] text-[#a99b82] pt-1">{t.orCreateNew}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="guest-nickname" className="block text-xs font-bold text-[#e7c067]">
                  {t.nicknameLabel}
                </label>
                <input
                  id="guest-nickname"
                  type="text"
                  maxLength={20}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={t.nicknamePlaceholder}
                  className="w-full h-12 px-4 rounded-xl bg-[#101e15] border border-[#d4a84b]/35 text-[#f5efe2] placeholder-[#8f8470] text-sm focus:outline-none focus:border-[#f0cf80]"
                />
              </div>

              <div className="space-y-2.5">
                <span className="block text-xs font-bold text-[#e7c067]">{t.chooseAvatar}</span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {AVATAR_OPTIONS.map((opt) => {
                    const selected = avatar === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAvatar(opt.id)}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl border transition-all ${
                          selected
                            ? 'bg-[#2a1d0f] border-[#f0cf80] ring-2 ring-[#e7c067]/50 scale-[1.03]'
                            : 'bg-[#122218]/75 border-[#d4a84b]/20 hover:border-[#d4a84b]/45'
                        }`}
                      >
                        <AvatarBadge avatar={opt.id} size="md" />
                        <span className="text-[11px] font-semibold text-[#e6dac3] truncate w-full text-center">
                          {lang === 'ar' ? opt.labelAr : opt.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && <p className="text-xs text-rose-400 font-semibold text-center">{error}</p>}

              <button type="submit" className="gold-btn w-full h-12 rounded-xl font-bold text-base tracking-wide">
                {t.enterCafe}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-xs text-[#a99b82]">{t.tagline}</p>
      </div>
    </CafeAtmosphere>
  );
};
