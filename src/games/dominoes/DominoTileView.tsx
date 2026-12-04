import React from 'react';

interface DominoTileViewProps {
  a: number;
  b: number;
  orientation?: 'vertical' | 'horizontal';
  size?: 'sm' | 'md' | 'lg';
  playable?: boolean;
  selected?: boolean;
  isNew?: boolean;
  faceDown?: boolean;
  onClick?: () => void;
  onPointerDown?: (e: React.PointerEvent) => void;
  className?: string;
}

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  0: [],
  1: [[50, 50]],
  2: [
    [26, 26],
    [74, 74],
  ],
  3: [
    [26, 26],
    [50, 50],
    [74, 74],
  ],
  4: [
    [26, 26],
    [74, 26],
    [26, 74],
    [74, 74],
  ],
  5: [
    [26, 26],
    [74, 26],
    [50, 50],
    [26, 74],
    [74, 74],
  ],
  6: [
    [26, 22],
    [74, 22],
    [26, 50],
    [74, 50],
    [26, 78],
    [74, 78],
  ],
};

function pipColor(val: number): string {
  if (val === 6) return '#8b1e14'; // Classic Egyptian crimson 6s
  if (val === 1) return '#1d4d2f'; // Classic dark green 1
  return '#1a120a';
}

const HalfSquare: React.FC<{ value: number; rotated?: boolean; pipSize: number }> = ({
  value,
  rotated = false,
  pipSize,
}) => {
  const pips = PIP_POSITIONS[value] || [];
  return (
    <div
      className="relative w-full h-full flex-1"
      style={rotated ? { transform: 'rotate(-90deg)' } : undefined}
    >
      {pips.map(([x, y], idx) => (
        <span
          key={idx}
          className="absolute rounded-full -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: pipSize,
            height: pipSize,
            backgroundColor: pipColor(value),
            boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.7), 0 0.5px 0 rgba(255,255,255,0.65)',
          }}
        />
      ))}
    </div>
  );
};

export const DominoTileView: React.FC<DominoTileViewProps> = ({
  a,
  b,
  orientation = 'vertical',
  size = 'md',
  playable = false,
  selected = false,
  isNew = false,
  faceDown = false,
  onClick,
  onPointerDown,
  className = '',
}) => {
  const dims =
    size === 'sm'
      ? orientation === 'vertical'
        ? { w: 30, h: 58, pip: 4.2 }
        : { w: 58, h: 30, pip: 4.2 }
      : size === 'lg'
        ? orientation === 'vertical'
          ? { w: 46, h: 88, pip: 6.5 }
          : { w: 88, h: 46, pip: 6.5 }
        : orientation === 'vertical'
          ? { w: 38, h: 74, pip: 5.2 }
          : { w: 74, h: 38, pip: 5.2 };

  if (faceDown) {
    return (
      <div
        className={`domino-back rounded-md border border-[#d4a84b]/45 flex items-center justify-center shrink-0 ${className}`}
        style={{ width: dims.w, height: dims.h }}
      >
        <div className="w-2 h-2 rounded-full bg-[#d4a84b]/45" />
      </div>
    );
  }

  const isHorizontal = orientation === 'horizontal';

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerDown={onPointerDown}
      disabled={!onClick && !onPointerDown}
      className={`relative domino-ivory rounded-[7px] flex ${
        isHorizontal ? 'flex-row' : 'flex-col'
      } items-center justify-between p-[2px] select-none shrink-0 transition-transform duration-150 ${
        playable
          ? 'cursor-pointer ring-2 ring-[#e7c067] hover:-translate-y-1.5 active:scale-95'
          : 'cursor-default'
      } ${selected ? '-translate-y-2.5 ring-2 ring-[#fff1c2] shadow-[0_12px_24px_rgba(231,192,103,0.45)]' : ''} ${
        isNew ? 'ring-2 ring-[#f0cf80] scale-[1.03]' : ''
      } ${className}`}
      style={{ width: dims.w, height: dims.h }}
      aria-label={`Domino ${a}-${b}`}
    >
      <HalfSquare value={a} rotated={isHorizontal} pipSize={dims.pip} />

      {/* Divider + Brass Spinner Pin */}
      <div
        className={`relative flex items-center justify-center shrink-0 ${
          isHorizontal ? 'w-[1.5px] h-[78%]' : 'h-[1.5px] w-[78%]'
        } bg-[#8a7048]/65`}
      >
        <span className="w-[4.5px] h-[4.5px] rounded-full bg-[#c99634] shadow-inner" />
      </div>

      <HalfSquare value={b} rotated={isHorizontal} pipSize={dims.pip} />
    </button>
  );
};
