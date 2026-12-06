import React from 'react';
import { CharacterPreset, VisemeId, VISEME_CHART } from '../utils/lipSyncEngine';

interface VisemeMouthSvgProps {
  viseme: VisemeId;
  character?: CharacterPreset;
  size?: number;
  showFace?: boolean;
  customImageUrl?: string;
}

interface CharacterPalette {
  skin: string;
  skinShadow: string;
  outline: string;
  eye: string;
  cheek: string;
  cavity: string;
  tongue: string;
  lipTint: string;
}

const CHARACTER_PALETTES: Record<CharacterPreset, CharacterPalette> = {
  kai: {
    skin: '#F7D7B5',
    skinShadow: '#E8BC91',
    outline: '#33241B',
    eye: '#29201B',
    cheek: '#F472B6',
    cavity: '#54161B',
    tongue: '#E35D6A',
    lipTint: '#D98A7C',
  },
  mira: {
    skin: '#F4C7A1',
    skinShadow: '#E2AC80',
    outline: '#2E1F27',
    eye: '#261C24',
    cheek: '#FB7185',
    cavity: '#5B1424',
    tongue: '#EC5F74',
    lipTint: '#D45D79',
  },
  bantay: {
    skin: '#6EE7B7',
    skinShadow: '#34D399',
    outline: '#064E3B',
    eye: '#F59E0B',
    cheek: '#10B981',
    cavity: '#45121B',
    tongue: '#FB7185',
    lipTint: '#059669',
  },
  wireframe: {
    skin: '#F8FAFC',
    skinShadow: '#E2E8F0',
    outline: '#334155',
    eye: '#334155',
    cheek: '#94A3B8',
    cavity: '#1E293B',
    tongue: '#94A3B8',
    lipTint: '#64748B',
  },
};

export const VisemeMouthSvg: React.FC<VisemeMouthSvgProps> = ({
  viseme,
  character = 'kai',
  size = 180,
  showFace = true,
  customImageUrl,
}) => {
  const def = VISEME_CHART[viseme] || VISEME_CHART['Rest'];
  const palette = CHARACTER_PALETTES[character] || CHARACTER_PALETTES.kai;
  const isWireframe = character === 'wireframe';

  if (customImageUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="relative flex items-center justify-center rounded-full overflow-hidden border-2 border-slate-300 dark:border-slate-700 bg-amber-50 dark:bg-slate-800"
      >
        <img
          src={customImageUrl}
          alt={`Custom viseme ${viseme}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const clipId = `mouth-clip-${character}-${viseme.replace(/[^a-zA-Z0-9]/g, '')}-${showFace ? 'f' : 'm'}`;
  const teethColor = isWireframe ? '#E2E8F0' : '#FFFFFF';
  const strokeW = character === 'mira' ? 3.2 : 3.6;

  const renderMouthShape = () => {
    switch (viseme) {
      case 'A/I':
        return (
          <g transform="translate(100, 127)">
            <defs>
              <clipPath id={clipId}>
                <path d="M -34 -14 Q 0 -20 34 -14 Q 36 22 0 24 Q -36 22 -34 -14 Z" />
              </clipPath>
            </defs>
            <path
              d="M -34 -14 Q 0 -20 34 -14 Q 36 22 0 24 Q -36 22 -34 -14 Z"
              fill={palette.cavity}
            />
            <g clipPath={`url(#${clipId})`}>
              <rect x="-26" y="-19" width="52" height="10" rx="3" fill={teethColor} />
              <rect x="-20" y="16" width="40" height="7" rx="3" fill={teethColor} opacity="0.9" />
              <ellipse cx="0" cy="14" rx="21" ry="11" fill={palette.tongue} />
            </g>
            <path
              d="M -34 -14 Q 0 -20 34 -14 Q 36 22 0 24 Q -36 22 -34 -14 Z"
              fill="none"
              stroke={palette.outline}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {character === 'mira' && (
              <path
                d="M -36 -14 Q -10 -22 0 -17 Q 10 -22 36 -14"
                fill="none"
                stroke={palette.lipTint}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
          </g>
        );

      case 'E':
        return (
          <g transform="translate(100, 126)">
            <defs>
              <clipPath id={clipId}>
                <rect x="-35" y="-13" width="70" height="26" rx="12" />
              </clipPath>
            </defs>
            <rect x="-35" y="-13" width="70" height="26" rx="12" fill={palette.cavity} />
            <g clipPath={`url(#${clipId})`}>
              <rect x="-32" y="-13" width="64" height="11" rx="2" fill={teethColor} />
              <rect x="-28" y="3" width="56" height="10" rx="2" fill={teethColor} />
            </g>
            <rect
              x="-35"
              y="-13"
              width="70"
              height="26"
              rx="12"
              fill="none"
              stroke={palette.outline}
              strokeWidth={strokeW}
            />
            <path
              d="M -39 -3 Q -37 0 -39 4 M 39 -3 Q 37 0 39 4"
              fill="none"
              stroke={palette.outline}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        );

      case 'O':
        return (
          <g transform="translate(100, 127)">
            <defs>
              <clipPath id={clipId}>
                <ellipse cx="0" cy="0" rx="19" ry="24" />
              </clipPath>
            </defs>
            <ellipse cx="0" cy="0" rx="19" ry="24" fill={palette.cavity} />
            <g clipPath={`url(#${clipId})`}>
              <ellipse cx="0" cy="18" rx="13" ry="8" fill={palette.tongue} opacity="0.85" />
            </g>
            <ellipse
              cx="0"
              cy="0"
              rx="19"
              ry="24"
              fill="none"
              stroke={character === 'mira' ? palette.lipTint : palette.outline}
              strokeWidth={character === 'mira' ? 5 : strokeW}
            />
            {character === 'mira' && (
              <ellipse
                cx="0"
                cy="0"
                rx="19"
                ry="24"
                fill="none"
                stroke={palette.outline}
                strokeWidth="2.2"
              />
            )}
          </g>
        );

      case 'U':
        return (
          <g transform="translate(100, 126)">
            <ellipse
              cx="0"
              cy="0"
              rx="11"
              ry="12"
              fill={palette.cavity}
              stroke={character === 'mira' ? palette.lipTint : palette.outline}
              strokeWidth={character === 'mira' ? 5 : strokeW}
            />
            {character === 'mira' && (
              <ellipse
                cx="0"
                cy="0"
                rx="11"
                ry="12"
                fill="none"
                stroke={palette.outline}
                strokeWidth="2"
              />
            )}
            <path
              d="M -16 -6 Q -19 0 -16 6 M 16 -6 Q 19 0 16 6"
              fill="none"
              stroke={palette.outline}
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        );

      case 'M/B/P':
        return (
          <g transform="translate(100, 126)">
            {character === 'mira' && (
              <path
                d="M -26 0 Q -12 -6 0 -3 Q 12 -6 26 0 Q 12 7 0 7 Q -12 7 -26 0 Z"
                fill={palette.lipTint}
                opacity="0.75"
              />
            )}
            <line
              x1="-31"
              y1="0"
              x2="31"
              y2="0"
              stroke={palette.outline}
              strokeWidth="4.8"
              strokeLinecap="round"
            />
            <path
              d="M -31 -4 L -31 4 M 31 -4 L 31 4"
              stroke={palette.outline}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        );

      case 'F/V':
        return (
          <g transform="translate(100, 126)">
            <defs>
              <clipPath id={clipId}>
                <rect x="-30" y="-10" width="60" height="20" rx="9" />
              </clipPath>
            </defs>
            <rect x="-30" y="-10" width="60" height="20" rx="9" fill={palette.cavity} />
            <g clipPath={`url(#${clipId})`}>
              <ellipse cx="0" cy="8" rx="28" ry="8" fill={palette.lipTint} />
              <rect
                x="-22"
                y="-11"
                width="44"
                height="12"
                rx="2"
                fill={teethColor}
                stroke={palette.outline}
                strokeWidth="1.5"
              />
              <line x1="0" y1="-11" x2="0" y2="1" stroke={palette.outline} strokeWidth="1" opacity="0.35" />
            </g>
            <rect
              x="-30"
              y="-10"
              width="60"
              height="20"
              rx="9"
              fill="none"
              stroke={palette.outline}
              strokeWidth={strokeW}
            />
          </g>
        );

      case 'L':
        return (
          <g transform="translate(100, 126)">
            <defs>
              <clipPath id={clipId}>
                <rect x="-30" y="-15" width="60" height="30" rx="14" />
              </clipPath>
            </defs>
            <rect x="-30" y="-15" width="60" height="30" rx="14" fill={palette.cavity} />
            <g clipPath={`url(#${clipId})`}>
              <rect x="-24" y="-15" width="48" height="9" rx="2" fill={teethColor} />
              <path
                d="M -18 16 Q -12 -6 0 -7 Q 12 -6 18 16 Z"
                fill={palette.tongue}
                stroke={palette.outline}
                strokeWidth="1.6"
              />
            </g>
            <rect
              x="-30"
              y="-15"
              width="60"
              height="30"
              rx="14"
              fill="none"
              stroke={palette.outline}
              strokeWidth={strokeW}
            />
          </g>
        );

      case 'W/Q':
        return (
          <g transform="translate(100, 126)">
            <ellipse
              cx="0"
              cy="0"
              rx="15"
              ry="11"
              fill={palette.cavity}
              stroke={palette.outline}
              strokeWidth={strokeW}
            />
            <path
              d="M -21 -5 Q -24 0 -21 5 M 21 -5 Q 24 0 21 5"
              fill="none"
              stroke={palette.outline}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        );

      case 'Rest':
      default:
        return (
          <g transform="translate(100, 126)">
            {character === 'mira' && (
              <path
                d="M -24 0 Q 0 6 24 0 Q 0 3 -24 0 Z"
                fill={palette.lipTint}
                opacity="0.7"
              />
            )}
            <path
              d="M -26 -1 Q 0 5 26 -1"
              fill="none"
              stroke={palette.outline}
              strokeWidth={strokeW}
              strokeLinecap="round"
            />
          </g>
        );
    }
  };

  if (!showFace) {
    return (
      <svg
        width={size}
        height={size * 0.68}
        viewBox="35 92 130 76"
        className="select-none overflow-visible"
        aria-label={`Mouth shape ${def.id}`}
      >
        <rect
          x="37"
          y="94"
          width="126"
          height="72"
          rx="20"
          fill={palette.skin}
          stroke={palette.outline}
          strokeWidth="2.4"
          opacity={isWireframe ? 0.9 : 1}
        />
        {renderMouthShape()}
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className="select-none overflow-visible"
      aria-label={`Character ${character} showing viseme ${def.id}`}
    >
      {character === 'bantay' && (
        <g>
          <path
            d="M 48 44 L 32 14 L 68 32 Z"
            fill="#F59E0B"
            stroke={palette.outline}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 152 44 L 168 14 L 132 32 Z"
            fill="#F59E0B"
            stroke={palette.outline}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 24 88 Q 10 78 18 102 Q 24 108 32 100 Z"
            fill={palette.skinShadow}
            stroke={palette.outline}
            strokeWidth="2.8"
          />
          <path
            d="M 176 88 Q 190 78 182 102 Q 176 108 168 100 Z"
            fill={palette.skinShadow}
            stroke={palette.outline}
            strokeWidth="2.8"
          />
        </g>
      )}

      {(character === 'kai' || character === 'mira') && (
        <g>
          <circle
            cx="24"
            cy="102"
            r="12"
            fill={palette.skinShadow}
            stroke={palette.outline}
            strokeWidth="3.2"
          />
          <circle
            cx="176"
            cy="102"
            r="12"
            fill={palette.skinShadow}
            stroke={palette.outline}
            strokeWidth="3.2"
          />
        </g>
      )}

      <circle
        cx="100"
        cy="100"
        r="76"
        fill={palette.skin}
        stroke={palette.outline}
        strokeWidth={isWireframe ? 2.4 : 4}
        strokeDasharray={isWireframe ? '6 4' : undefined}
      />

      {character === 'kai' && (
        <path
          d="M 27 82 Q 32 22 100 22 Q 168 22 173 82 Q 152 46 118 48 Q 102 36 82 48 Q 48 48 27 82 Z"
          fill="#2B211B"
          stroke={palette.outline}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}

      {character === 'mira' && (
        <g>
          <path
            d="M 25 90 Q 26 20 100 20 Q 174 20 175 90 Q 154 44 100 50 Q 46 44 25 90 Z"
            fill="#4C1D4B"
            stroke={palette.outline}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </g>
      )}

      {isWireframe && (
        <g stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.85">
          <line x1="100" y1="20" x2="100" y2="180" />
          <line x1="24" y1="82" x2="176" y2="82" />
          <line x1="36" y1="104" x2="164" y2="104" />
          <line x1="38" y1="126" x2="162" y2="126" />
          <path d="M 30 104 L 56 154 L 100 176 L 144 154 L 170 104" fill="none" />
        </g>
      )}

      {!isWireframe && (
        <g opacity="0.28">
          <ellipse cx="54" cy="112" rx="11" ry="6" fill={palette.cheek} />
          <ellipse cx="146" cy="112" rx="11" ry="6" fill={palette.cheek} />
        </g>
      )}

      {isWireframe ? (
        <g fill="none" stroke={palette.outline} strokeWidth="2">
          <circle cx="68" cy="82" r="9" />
          <circle cx="68" cy="82" r="2.5" fill={palette.outline} />
          <circle cx="132" cy="82" r="9" />
          <circle cx="132" cy="82" r="2.5" fill={palette.outline} />
        </g>
      ) : character === 'bantay' ? (
        <g>
          <ellipse cx="68" cy="80" rx="10" ry="11" fill="#FEF3C7" stroke={palette.outline} strokeWidth="2.5" />
          <ellipse cx="68" cy="80" rx="4" ry="8" fill={palette.outline} />
          <circle cx="66" cy="76" r="2" fill="#FFFFFF" />

          <ellipse cx="132" cy="80" rx="10" ry="11" fill="#FEF3C7" stroke={palette.outline} strokeWidth="2.5" />
          <ellipse cx="132" cy="80" rx="4" ry="8" fill={palette.outline} />
          <circle cx="130" cy="76" r="2" fill="#FFFFFF" />

          <circle cx="92" cy="102" r="2.5" fill={palette.outline} />
          <circle cx="108" cy="102" r="2.5" fill={palette.outline} />
        </g>
      ) : (
        <g>
          <circle cx="68" cy="82" r="7.5" fill={palette.eye} />
          <circle cx="65.5" cy="79.5" r="2.4" fill="#FFFFFF" />
          <circle cx="132" cy="82" r="7.5" fill={palette.eye} />
          <circle cx="129.5" cy="79.5" r="2.4" fill="#FFFFFF" />

          <path
            d="M 56 66 Q 68 62 79 66"
            fill="none"
            stroke={palette.outline}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 121 66 Q 132 62 144 66"
            fill="none"
            stroke={palette.outline}
            strokeWidth="3"
            strokeLinecap="round"
          />

          {character === 'mira' && (
            <g stroke={palette.outline} strokeWidth="2.2" strokeLinecap="round">
              <line x1="60" y1="77" x2="55" y2="73" />
              <line x1="140" y1="77" x2="145" y2="73" />
            </g>
          )}

          <path
            d="M 100 92 Q 106 102 97 105"
            fill="none"
            stroke={palette.outline}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>
      )}

      {renderMouthShape()}
    </svg>
  );
};
