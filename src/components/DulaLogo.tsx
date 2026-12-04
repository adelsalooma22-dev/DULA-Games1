import React from 'react';

interface DulaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  isRtl?: boolean;
}

export const DulaLogo: React.FC<DulaLogoProps> = ({
  size = 'md',
  showWordmark = true,
  isRtl = false,
}) => {
  const iconDim = size === 'lg' ? 56 : size === 'md' ? 36 : 28;
  const textSize = size === 'lg' ? 'text-3xl' : size === 'md' ? 'text-xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.55)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dulaWood" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4c2c17" />
            <stop offset="100%" stopColor="#211209" />
          </linearGradient>
          <linearGradient id="dulaGold" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f6dc93" />
            <stop offset="50%" stopColor="#d4a23d" />
            <stop offset="100%" stopColor="#9c6c18" />
          </linearGradient>
          <linearGradient id="dulaGreen" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1b5936" />
            <stop offset="100%" stopColor="#0c2a19" />
          </linearGradient>
        </defs>
        {/* Octagonal Mashrabiya Wood Medallion */}
        <path
          d="M32 3L51 11L61 32L51 53L32 61L13 53L3 32L13 11L32 3Z"
          fill="url(#dulaWood)"
          stroke="url(#dulaGold)"
          strokeWidth="2.4"
        />
        {/* Inner Emerald Felt Inlay */}
        <path
          d="M32 9L47 15.5L55 32L47 48.5L32 55L17 48.5L9 32L17 15.5L32 9Z"
          fill="url(#dulaGreen)"
          stroke="url(#dulaGold)"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
        {/* Tilted Ivory Domino / Café Emblem */}
        <g transform="rotate(-14 32 32)">
          <rect
            x="22"
            y="16"
            width="20"
            height="32"
            rx="3.5"
            fill="#FAF3E2"
            stroke="url(#dulaGold)"
            strokeWidth="1.5"
          />
          <line x1="25" y1="32" x2="39" y2="32" stroke="#8C6726" strokeWidth="1.6" strokeLinecap="round" />
          {/* Top pips (2) */}
          <circle cx="27.5" cy="21.5" r="2.1" fill="#1F1308" />
          <circle cx="36.5" cy="26.5" r="2.1" fill="#1F1308" />
          {/* Bottom center gold star/pip */}
          <circle cx="32" cy="40" r="2.7" fill="#B57E1A" />
        </g>
      </svg>

      {showWordmark && (
        <span
          className={`font-display font-bold tracking-wide text-[#f6dc93] whitespace-nowrap ${textSize}`}
        >
          {isRtl ? 'قهوة دولا' : 'DULA'}
        </span>
      )}
    </div>
  );
};
