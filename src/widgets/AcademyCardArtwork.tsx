import React from 'react';
import { AcademyCard, CardCategory } from '../shared/config/gameData';

interface AcademyCardArtworkProps {
  card: AcademyCard;
  size?: 'sm' | 'lg';
  currentLevel?: number;
  isLocked?: boolean;
}

const CATEGORY_3D_PALETTE: Record<
  CardCategory,
  {
    bgFrom: string;
    bgTo: string;
    glow: string;
    primary: string;
    secondary: string;
    highlight: string;
  }
> = {
  mining: {
    bgFrom: '#3B1D06',
    bgTo: '#131C2E',
    glow: 'rgba(251, 191, 36, 0.32)',
    primary: '#FBBF24',
    secondary: '#D97706',
    highlight: '#FEF08A',
  },
  basics: {
    bgFrom: '#082F49',
    bgTo: '#131C2E',
    glow: 'rgba(56, 189, 248, 0.32)',
    primary: '#38BDF8',
    secondary: '#0284C7',
    highlight: '#E0F2FE',
  },
  trading: {
    bgFrom: '#064E3B',
    bgTo: '#131C2E',
    glow: 'rgba(52, 211, 153, 0.32)',
    primary: '#34D399',
    secondary: '#059669',
    highlight: '#A7F3D0',
  },
  technical: {
    bgFrom: '#1E1B4B',
    bgTo: '#131C2E',
    glow: 'rgba(129, 140, 248, 0.32)',
    primary: '#818CF8',
    secondary: '#4F46E5',
    highlight: '#E0E7FF',
  },
  smartmoney: {
    bgFrom: '#3B0764',
    bgTo: '#131C2E',
    glow: 'rgba(192, 132, 252, 0.32)',
    primary: '#C084FC',
    secondary: '#9333EA',
    highlight: '#F3E8FF',
  },
  risk: {
    bgFrom: '#4C0519',
    bgTo: '#131C2E',
    glow: 'rgba(251, 113, 133, 0.32)',
    primary: '#FB7185',
    secondary: '#E11D48',
    highlight: '#FFE4E6',
  },
  onchain: {
    bgFrom: '#042F2E',
    bgTo: '#131C2E',
    glow: 'rgba(45, 212, 191, 0.32)',
    primary: '#2DD4BF',
    secondary: '#0D9488',
    highlight: '#CCFBF1',
  },
  web3: {
    bgFrom: '#431407',
    bgTo: '#131C2E',
    glow: 'rgba(251, 146, 60, 0.32)',
    primary: '#FB923C',
    secondary: '#EA580C',
    highlight: '#FFEDD5',
  },
};

/**
 * 3D Glossy Fintech & Crypto Emblem Artwork for all Academy Cards
 */
export const AcademyCardArtwork: React.FC<AcademyCardArtworkProps> = ({
  card,
  size = 'sm',
  isLocked = false,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const pal = CATEGORY_3D_PALETTE[card.category] || CATEGORY_3D_PALETTE.mining;

  const p1 = isLocked ? '#94A3B8' : pal.primary;
  const p2 = isLocked ? '#475569' : pal.secondary;
  const hi = isLocked ? '#CBD5E1' : pal.highlight;
  const glow = isLocked ? 'rgba(148, 163, 184, 0.12)' : pal.glow;

  const render3DGlyph = () => {
    switch (card.id) {
      // MINING
      case 'm01_energy':
      case 'm06_energy_extra':
        return (
          <>
            <rect
              x="6.5"
              y="5.5"
              width="11"
              height="14.5"
              rx="3"
              fill={`url(#grad_${uid})`}
              stroke={hi}
              strokeWidth="1.2"
            />
            <rect x="9.5" y="3.2" width="5" height="2.3" rx="1" fill={hi} />
            <path
              d="M12.8 8.5L9.8 13H12.5L11.2 17.2L14.5 12.2H11.8L12.8 8.5Z"
              fill="#0F172A"
            />
          </>
        );

      case 'm02_profit_per_tap':
      case 'm07_profit_per_tap_extra':
        return (
          <>
            <circle cx="12" cy="12" r="8" fill={`url(#grad_${uid})`} stroke={hi} strokeWidth="1.3" />
            <circle cx="12" cy="12" r="5.5" stroke="#0F172A" strokeOpacity="0.35" strokeWidth="1" />
            <path
              d="M12 8V16M9.2 10.8L12 8L14.8 10.8"
              stroke="#0F172A"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );

      case 'm03_energy_recovery':
      case 'm08_energy_recovery_extra':
        return (
          <path
            d="M13.2 3L5.8 13.5H11.8L10.8 21L18.2 10.5H12.2L13.2 3Z"
            fill={`url(#grad_${uid})`}
            stroke={hi}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        );

      case 'm04_bonus_chance':
      case 'm09_bonus_chance_extra':
        return (
          <>
            <rect
              x="4.5"
              y="4.5"
              width="15"
              height="15"
              rx="4"
              fill={`url(#grad_${uid})`}
              stroke={hi}
              strokeWidth="1.3"
            />
            <circle cx="8.5" cy="8.5" r="1.4" fill="#0F172A" />
            <circle cx="15.5" cy="8.5" r="1.4" fill="#0F172A" />
            <circle cx="12" cy="12" r="1.5" fill="#0F172A" />
            <circle cx="8.5" cy="15.5" r="1.4" fill="#0F172A" />
            <circle cx="15.5" cy="15.5" r="1.4" fill="#0F172A" />
          </>
        );

      case 'm05_bonus_size':
      case 'm10_bonus_size_extra':
        return (
          <>
            <polygon
              points="5,9 8.5,4.5 15.5,4.5 19,9 12,19.5"
              fill={`url(#grad_${uid})`}
              stroke={hi}
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M5 9H19M8.5 4.5L12 19.5L15.5 4.5" stroke="#0F172A" strokeOpacity="0.35" strokeWidth="1.1" />
          </>
        );

      // BASICS
      case 'c03_bitcoin_digital_gold':
        return (
          <>
            <circle cx="12" cy="12" r="8.2" fill={`url(#grad_${uid})`} stroke={hi} strokeWidth="1.3" />
            <path
              d="M9.5 8.5H13C14.1 8.5 15 9.3 15 10.25C15 11.2 14.1 12 13 12H9.5M9.5 12H13.5C14.6 12 15.5 12.8 15.5 13.75C15.5 14.7 14.6 15.5 13.5 15.5H9.5M10.8 7V17"
              stroke="#0F172A"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );

      case 'c04_ethereum_smart_contracts':
        return (
          <path
            d="M12 3L6.2 12L12 15.2L17.8 12L12 3ZM12 21L6.2 13.6L12 16.8L17.8 13.6L12 21Z"
            fill={`url(#grad_${uid})`}
            stroke={hi}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        );

      case 'c04b_gram_ton_ecosystem':
        return (
          <>
            <polygon
              points="4.5,6 19.5,6 12,19.5"
              fill={`url(#grad_${uid})`}
              stroke={hi}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M12 6V19.5" stroke="#0F172A" strokeOpacity="0.45" strokeWidth="1.4" />
          </>
        );

      default: {
        if (card.category === 'trading') {
          return (
            <>
              <rect x="4" y="5" width="16" height="14" rx="3.5" fill={`url(#grad_${uid})`} stroke={hi} strokeWidth="1.2" />
              <path
                d="M7 14.5L10.2 10.8L13 13.2L17 8.5M17 8.5H14M17 8.5V11.5"
                stroke="#0F172A"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          );
        }
        if (card.category === 'technical') {
          return (
            <>
              <path d="M8 4.5V19.5M16 4.5V19.5" stroke={hi} strokeWidth="1.6" strokeLinecap="round" />
              <rect x="5.5" y="7.5" width="5" height="8.5" rx="1.5" fill={`url(#grad_${uid})`} stroke={hi} strokeWidth="1.2" />
              <rect x="13.5" y="6.5" width="5" height="7.5" rx="1.5" fill={`url(#grad_${uid})`} stroke={hi} strokeWidth="1.2" />
            </>
          );
        }
        if (card.category === 'smartmoney') {
          return (
            <>
              <polygon
                points="12,3.5 20,8.2 12,12.8 4,8.2"
                fill={`url(#grad_${uid})`}
                stroke={hi}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <polyline
                points="4,12.8 12,17.2 20,12.8"
                stroke={p1}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="4,16.2 12,20.5 20,16.2"
                stroke={hi}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          );
        }
        if (card.category === 'risk') {
          return (
            <>
              <path
                d="M12 3.2L19.2 6.2V11.5C19.2 16.2 16 19.4 12 20.8C8 19.4 4.8 16.2 4.8 11.5V6.2L12 3.2Z"
                fill={`url(#grad_${uid})`}
                stroke={hi}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M9.2 12L11.2 14L15 9.8"
                stroke="#0F172A"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          );
        }
        return (
          <>
            <polygon
              points="12,3.5 19.5,7.8 19.5,16.2 12,20.5 4.5,16.2 4.5,7.8"
              fill={`url(#grad_${uid})`}
              stroke={hi}
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="3.2" fill="#0F172A" stroke={hi} strokeWidth="1.2" />
          </>
        );
      }
    }
  };

  return (
    <div
      style={{
        background: `radial-gradient(circle at 50% 30%, ${glow}, ${pal.bgTo} 80%)`,
      }}
      className="w-full h-full flex items-center justify-center select-none overflow-hidden"
    >
      <svg
        viewBox="0 0 24 24"
        className={`${
          size === 'lg' ? 'w-9 h-9' : 'w-7 h-7 -translate-y-1'
        } select-none pointer-events-none drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]`}
        fill="none"
      >
        <defs>
          <linearGradient id={`grad_${uid}`} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={hi} />
            <stop offset="45%" stopColor={p1} />
            <stop offset="100%" stopColor={p2} />
          </linearGradient>
        </defs>
        {render3DGlyph()}
      </svg>
    </div>
  );
};
