import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { CAFE_PHRASES, REACTION_EMOJIS, type Language } from '../../shared/types';

interface ReactionsBarProps {
  lang: Language;
  onSend: (phraseKey: string, emoji?: string) => void;
}

export const ReactionsBar: React.FC<ReactionsBarProps> = ({ lang, onSend }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="min-h-[42px] px-3 py-2 rounded-xl bg-[#27170c]/90 border border-[#d4a84b]/35 text-[#f6dc93] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#362011] active:scale-95 transition-transform whitespace-nowrap"
      >
        <MessageSquare className="w-4 h-4 text-[#e7c067]" />
        <span>{lang === 'ar' ? 'كلام القهوة' : 'Chat'}</span>
      </button>

      {open && (
        <div
          className={`absolute bottom-12 ${
            lang === 'ar' ? 'left-0' : 'right-0'
          } z-50 w-72 wood-panel rounded-2xl p-3 shadow-2xl`}
        >
          {/* Emojis Row */}
          <div className="grid grid-cols-4 gap-1.5 mb-2.5 pb-2.5 border-b border-[#d4a84b]/20">
            {REACTION_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  onSend('', em);
                  setOpen(false);
                }}
                className="h-10 rounded-lg bg-[#16271d]/80 hover:bg-[#23412f] text-xl flex items-center justify-center active:scale-90 transition-transform"
              >
                {em}
              </button>
            ))}
          </div>

          {/* Egyptian Café Phrases */}
          <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto cafe-scroll">
            {CAFE_PHRASES.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => {
                  onSend(p.key, p.emoji);
                  setOpen(false);
                }}
                className="px-2.5 py-2 rounded-lg bg-[#14241b] hover:bg-[#1f3b2b] border border-[#d4a84b]/20 text-start text-xs text-[#f5efe2] flex items-center gap-1.5 transition-colors"
              >
                <span className="shrink-0">{p.emoji}</span>
                <span className="truncate">{lang === 'ar' ? p.ar : p.en}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
