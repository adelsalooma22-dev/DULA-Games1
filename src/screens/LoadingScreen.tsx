import React from 'react';
import type { Language } from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { CafeAtmosphere } from '../components/CafeAtmosphere';
import { DulaLogo } from '../components/DulaLogo';

interface LoadingScreenProps {
  lang: Language;
  t: Translations;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ lang, t }) => {
  return (
    <CafeAtmosphere>
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-6">
        <div className="animate-pulse">
          <DulaLogo size="lg" isRtl={lang === 'ar'} />
        </div>
        <div className="space-y-2 max-w-xs w-full">
          <p className="text-sm text-[#dfd2b8] font-medium">{t.loadingCafe}</p>
          <div className="h-1.5 w-full rounded-full bg-[#193022] overflow-hidden border border-[#d4a84b]/25">
            <div className="h-full w-2/3 bg-gradient-to-r from-[#c6922c] via-[#f6dc93] to-[#c6922c] rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    </CafeAtmosphere>
  );
};
