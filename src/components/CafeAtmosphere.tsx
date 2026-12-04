import React, { useState } from 'react';
import { CAFE_IMAGES } from '../utils/avatars';

interface CafeAtmosphereProps {
  children: React.ReactNode;
  variant?: 'lobby' | 'table';
}

export const CafeAtmosphere: React.FC<CafeAtmosphereProps> = ({
  children,
  variant = 'lobby',
}) => {
  const [bgFailed, setBgFailed] = useState(false);

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#0c1610] text-[#f5efe2] flex flex-col">
      {/* Egyptian Baladi Café Backdrop Layer */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {!bgFailed && (
          <img
            src={CAFE_IMAGES.backdrop}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className={`w-full h-full object-cover ${
              variant === 'table' ? 'opacity-25 scale-105' : 'opacity-40'
            } transition-opacity duration-500`}
          />
        )}
        {/* Warm Lantern Vignette & Mashrabiya Scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              variant === 'table'
                ? 'radial-gradient(ellipse at 50% 35%, rgba(28, 72, 45, 0.35) 0%, rgba(10, 20, 14, 0.92) 70%, rgba(7, 13, 9, 0.98) 100%)'
                : 'linear-gradient(180deg, rgba(11, 22, 15, 0.72) 0%, rgba(11, 20, 14, 0.86) 55%, rgba(9, 16, 11, 0.97) 100%)',
          }}
        />
        {/* Subtle Warm Overhead Lamp Glow */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[620px] h-[320px] rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, rgba(244, 194, 92, 0.55) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Decorative Egyptian Café Props on Desktop Side Rails */}
      {variant === 'table' && (
        <>
          {/* Left Desktop Prop: Vintage Wooden Radio & Mint Tea */}
          <div className="hidden xl:flex flex-col items-center gap-6 fixed left-5 bottom-8 z-10 pointer-events-none opacity-80">
            <MintTeaGlass />
            <VintageRadio />
          </div>

          {/* Right Desktop Prop: Decorative Brass Shisha */}
          <div className="hidden xl:flex flex-col items-center fixed right-6 bottom-8 z-10 pointer-events-none opacity-80">
            <BrassShisha />
          </div>
        </>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col w-full">{children}</div>
    </div>
  );
};

const MintTeaGlass: React.FC = () => (
  <div className="relative flex flex-col items-center">
    <div className="flex gap-1 mb-0.5">
      <span className="w-1 h-4 rounded-full bg-amber-100/35 animate-steam" />
      <span className="w-1 h-5 rounded-full bg-amber-100/25 animate-steam" style={{ animationDelay: '1.1s' }} />
    </div>
    <svg width="46" height="58" viewBox="0 0 46 58" fill="none" aria-hidden="true">
      <path d="M11 8H35L32 45C31.7 47.8 29.3 50 26.5 50H19.5C16.7 50 14.3 47.8 14 45L11 8Z" fill="rgba(255,255,255,0.12)" stroke="#e7c067" strokeOpacity="0.45" strokeWidth="1.4" />
      <path d="M12.5 21H33.5L31.5 44C31.3 46.2 29.4 48 27.2 48H18.8C16.6 48 14.7 46.2 14.5 44L12.5 21Z" fill="#A3380E" fillOpacity="0.88" />
      <path d="M19 20C21 15 26 14 27 18C24 20 22 22 19 20Z" fill="#3B8F4E" />
      <ellipse cx="23" cy="52" rx="18" ry="3.5" fill="#d4a84b" fillOpacity="0.45" />
    </svg>
  </div>
);

const VintageRadio: React.FC = () => (
  <svg width="76" height="54" viewBox="0 0 76 54" fill="none" aria-hidden="true">
    <rect x="3" y="8" width="70" height="42" rx="7" fill="#3A2213" stroke="#C8983E" strokeWidth="1.6" />
    <rect x="9" y="14" width="32" height="28" rx="4" fill="#231309" stroke="#C8983E" strokeOpacity="0.4" />
    <line x1="13" y1="19" x2="37" y2="19" stroke="#C8983E" strokeOpacity="0.4" strokeWidth="1.5" />
    <line x1="13" y1="24" x2="37" y2="24" stroke="#C8983E" strokeOpacity="0.4" strokeWidth="1.5" />
    <line x1="13" y1="29" x2="37" y2="29" stroke="#C8983E" strokeOpacity="0.4" strokeWidth="1.5" />
    <line x1="13" y1="34" x2="37" y2="34" stroke="#C8983E" strokeOpacity="0.4" strokeWidth="1.5" />
    <rect x="46" y="15" width="20" height="12" rx="2" fill="#F2DCA6" fillOpacity="0.82" />
    <line x1="54" y1="15" x2="54" y2="27" stroke="#A62B1D" strokeWidth="1.6" />
    <circle cx="51" cy="36" r="4" fill="#D4A84B" />
    <circle cx="62" cy="36" r="4" fill="#D4A84B" />
  </svg>
);

const BrassShisha: React.FC = () => (
  <svg width="64" height="128" viewBox="0 0 64 128" fill="none" aria-hidden="true">
    {/* Bowl */}
    <path d="M25 14H39L36 26H28L25 14Z" fill="#7D2D1D" stroke="#D4A84B" strokeWidth="1.3" />
    <circle cx="32" cy="11" r="4" fill="#E96B2B" fillOpacity="0.7" />
    {/* Brass stem */}
    <rect x="29.5" y="26" width="5" height="44" rx="2" fill="#D4A84B" />
    <ellipse cx="32" cy="35" rx="9" ry="2.2" fill="#E7C067" />
    {/* Glass vase */}
    <path d="M22 70H42L49 108C50 116 42 122 32 122C22 122 14 116 15 108L22 70Z" fill="rgba(26, 92, 58, 0.68)" stroke="#E7C067" strokeWidth="1.6" />
    <path d="M18 102H46" stroke="#E7C067" strokeOpacity="0.35" strokeWidth="1.5" />
    {/* Hose */}
    <path d="M35 62C49 62 56 80 51 99C48 109 42 114 42 114" stroke="#8C4B24" strokeWidth="3.2" strokeLinecap="round" fill="none" />
  </svg>
);
