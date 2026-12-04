import React, { useState } from 'react';
import type { AvatarId } from '../../shared/types';
import { getAvatarOption } from '../utils/avatars';

interface AvatarBadgeProps {
  avatar: AvatarId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  activeTurn?: boolean;
  turnProgress?: number; // 0 to 1
  disconnected?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 28,
  sm: 36,
  md: 44,
  lg: 60,
  xl: 80,
};

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  avatar,
  size = 'md',
  activeTurn = false,
  turnProgress = 1,
  disconnected = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const opt = getAvatarOption(avatar);
  const px = SIZE_MAP[size];
  const ringRadius = px / 2 + 3;
  const ringCirc = 2 * Math.PI * ringRadius;
  const dashOffset = ringCirc * (1 - Math.max(0, Math.min(1, turnProgress)));

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: px, height: px }}
    >
      {activeTurn && (
        <svg
          width={px + 10}
          height={px + 10}
          viewBox={`0 0 ${px + 10} ${px + 10}`}
          className="absolute -inset-[5px] -rotate-90 pointer-events-none"
        >
          <circle
            cx={(px + 10) / 2}
            cy={(px + 10) / 2}
            r={ringRadius}
            fill="none"
            stroke="rgba(212, 168, 75, 0.22)"
            strokeWidth="3"
          />
          <circle
            cx={(px + 10) / 2}
            cy={(px + 10) / 2}
            r={ringRadius}
            fill="none"
            stroke={turnProgress < 0.25 ? '#ef4444' : '#e7c067'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={ringCirc}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-300 linear"
          />
        </svg>
      )}

      <div
        className={`w-full h-full rounded-full overflow-hidden border-2 ${
          activeTurn
            ? 'border-[#f0cf80] shadow-[0_0_16px_rgba(231,192,103,0.45)]'
            : 'border-[#d4a84b]/45'
        } bg-gradient-to-br ${opt.bgGradient} flex items-center justify-center`}
      >
        {opt.imageUrl && !imgError ? (
          <img
            src={opt.imageUrl}
            alt={opt.labelEn}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover ${disconnected ? 'grayscale opacity-60' : ''}`}
          />
        ) : (
          <FallbackSvgAvatar id={avatar} size={px * 0.56} />
        )}
      </div>
    </div>
  );
};

const FallbackSvgAvatar: React.FC<{ id: AvatarId; size: number }> = ({ id, size }) => {
  if (id === 'tea') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M9 10H23L21 25C20.8 26.2 19.8 27 18.6 27H13.4C12.2 27 11.2 26.2 11 25L9 10Z" fill="#B84B1D" stroke="#F6DC93" strokeWidth="1.5" />
        <path d="M9.5 14H22.5" stroke="#F6DC93" strokeWidth="1.2" strokeOpacity="0.6" />
        <path d="M13 6C13 4 15 4 15 2M18 6C18 4 20 4 20 2" stroke="#F6DC93" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'lantern') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M16 3L21 9H11L16 3Z" fill="#E7C067" />
        <path d="M10 9H22L24 21L16 28L8 21L10 9Z" fill="#1C5A37" stroke="#E7C067" strokeWidth="1.6" />
        <circle cx="16" cy="17" r="3" fill="#FFE8A3" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="12" r="5" fill="#F6DC93" />
      <path d="M7 27C7 21.5 11 18 16 18C21 18 25 21.5 25 27" fill="#E7C067" fillOpacity="0.85" />
    </svg>
  );
};
