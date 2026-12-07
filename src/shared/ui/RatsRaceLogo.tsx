import React from 'react';

export interface RatsRaceLogoProps {
  /**
   * - `emblem`: Standalone luxury 3D metallic gold/platinum Sovereign Mouse-Crown Crest (Splash Screen, Brand Headers)
   * - `badge`: Framed inside a dark obsidian-gold precision medallion with radial halo (Onboarding, Profile, Modals)
   * - `monochrome`: Crisp single-tone vector stamp (for Coin Sacks, Watermarks, Minimal Pills)
   */
  variant?: 'emblem' | 'badge' | 'monochrome';
  className?: string;
  'data-testid'?: string;
}

/**
 * ============================================================================
 * OFFICIAL RATSRACE SOVEREIGN BRAND EMBLEM (UNIFIED ACROSS APP, SPLASH & COINS)
 * ============================================================================
 * Iconic geometric Crest combining:
 *   • Twin sculpted geometric mouse ears (instant RatsRace silhouette at 14px–120px)
 *   • Apex 3-point Sovereign Racing Crown nestled seamlessly between the ears
 *   • Sharp faceted diamond snout + twin racing-whisker negative-space cuts
 * Zero competitor geometry. Scales cleanly into minted GoldCoinIcon & Splash Screen.
 */
export const RatsRaceLogo: React.FC<RatsRaceLogoProps> = React.memo(
  ({ variant = 'emblem', className = 'w-12 h-12', 'data-testid': testId }) => {
    const uid = React.useId().replace(/:/g, '');

    if (variant === 'monochrome') {
      return (
        <svg
          viewBox="0 0 64 64"
          className={`overflow-visible select-none ${className}`}
          fill="none"
          data-testid={testId}
        >
          {/* 3-Point Sovereign Crown */}
          <path
            d="M23.5 18.5 L25.2 9.5 L30.2 14.5 L32 7 L33.8 14.5 L38.8 9.5 L40.5 18.5 Z"
            fill="currentColor"
          />
          {/* Twin Sculpted Geometric Mouse Ears */}
          <circle cx="15.5" cy="23.5" r="10.2" fill="currentColor" />
          <circle cx="48.5" cy="23.5" r="10.2" fill="currentColor" />
          {/* Inner Ear Cutouts */}
          <circle cx="16.4" cy="24.2" r="5" fill="#0B1324" fillOpacity="0.45" />
          <circle cx="47.6" cy="24.2" r="5" fill="#0B1324" fillOpacity="0.45" />
          {/* Sleek Geometric Apex Mouse Head */}
          <path
            d="M17.5 28.5 C17.5 21.8 23.6 19.2 32 19.2 C40.4 19.2 46.5 21.8 46.5 28.5 C46.5 39.2 38.4 51.5 32 56.2 C25.6 51.5 17.5 39.2 17.5 28.5 Z"
            fill="currentColor"
          />
          {/* Sharp Apex Eyes & Speed-Whisker Slashes */}
          <path d="M22.5 32.5 L28.5 35 L23.5 36.6 Z" fill="#0B1324" fillOpacity="0.72" />
          <path d="M41.5 32.5 L35.5 35 L40.5 36.6 Z" fill="#0B1324" fillOpacity="0.72" />
          <path
            d="M32 45.2 L35.2 49.4 L32 52.8 L28.8 49.4 Z"
            fill="#0B1324"
            fillOpacity="0.78"
          />
        </svg>
      );
    }

    const isBadge = variant === 'badge';

    return (
      <span
        data-testid={testId}
        className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      >
        {isBadge && (
          <span
            aria-hidden="true"
            className="absolute -inset-1.5 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(251,191,36,0.38) 0%, rgba(245,158,11,0.12) 55%, transparent 78%)',
              filter: 'blur(8px)',
            }}
          />
        )}

        <svg
          viewBox="0 0 80 80"
          className="relative z-10 w-full h-full overflow-visible drop-shadow-[0_6px_16px_rgba(0,0,0,0.6)]"
          fill="none"
        >
          <defs>
            <linearGradient id={`rrGoldMain_${uid}`} x1="12" y1="8" x2="68" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="28%" stopColor="#FDE047" />
              <stop offset="68%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id={`rrGoldDeep_${uid}`} x1="16" y1="16" x2="64" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="55%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            <linearGradient id={`rrGoldCrown_${uid}`} x1="28" y1="8" x2="52" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#FEF08A" />
              <stop offset="80%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id={`rrObsidian_${uid}`} x1="40" y1="6" x2="40" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1D2A44" />
              <stop offset="52%" stopColor="#0E172A" />
              <stop offset="100%" stopColor="#060B16" />
            </linearGradient>
            <linearGradient id={`rrFacetLight_${uid}`} x1="20" y1="22" x2="42" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`rrCyanEye_${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>

          {/* Precision Medallion Ring for Badge Mode */}
          {isBadge && (
            <>
              <circle
                cx="40"
                cy="40"
                r="37"
                fill={`url(#rrObsidian_${uid})`}
                stroke={`url(#rrGoldMain_${uid})`}
                strokeWidth="2.8"
              />
              <circle
                cx="40"
                cy="40"
                r="33.2"
                stroke="#FDE68A"
                strokeOpacity="0.28"
                strokeWidth="1"
                strokeDasharray="3 2.5"
              />
            </>
          )}

          <g transform={isBadge ? 'translate(8, 9) scale(0.8)' : 'translate(0, 2) scale(1)'}>
            {/* Twin Geometric Outer Mouse Ears (Metallic Gold Rim + Obsidian Inner Dish) */}
            <circle
              cx="19"
              cy="28"
              r="12.5"
              fill={`url(#rrGoldMain_${uid})`}
              stroke="#FEF9C3"
              strokeWidth="1.2"
            />
            <circle
              cx="19.8"
              cy="28.8"
              r="7.4"
              fill={`url(#rrObsidian_${uid})`}
              stroke={`url(#rrGoldDeep_${uid})`}
              strokeWidth="1.3"
            />

            <circle
              cx="61"
              cy="28"
              r="12.5"
              fill={`url(#rrGoldMain_${uid})`}
              stroke="#FEF9C3"
              strokeWidth="1.2"
            />
            <circle
              cx="60.2"
              cy="28.8"
              r="7.4"
              fill={`url(#rrObsidian_${uid})`}
              stroke={`url(#rrGoldDeep_${uid})`}
              strokeWidth="1.3"
            />

            {/* Sovereign 3-Peak Racing Crown Centered Between the Ears */}
            <path
              d="M29.5 22.5 L31.6 10.5 L37.6 17 L40 7.5 L42.4 17 L48.4 10.5 L50.5 22.5 Z"
              fill={`url(#rrGoldCrown_${uid})`}
              stroke="#FEF9C3"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <circle cx="40" cy="7.2" r="2.1" fill="#FFFFFF" />
            <circle cx="31.3" cy="10.4" r="1.5" fill="#FEF08A" />
            <circle cx="48.7" cy="10.4" r="1.5" fill="#FEF08A" />

            {/* Sculpted Faceted Geometric Mouse Crest Head (Bold Apex Silhouette) */}
            <path
              d="M21.2 33.8 C21.2 25.4 29 21.8 40 21.8 C51 21.8 58.8 25.4 58.8 33.8 C58.8 47.4 48.2 62.6 40 68.5 C31.8 62.6 21.2 47.4 21.2 33.8 Z"
              fill={`url(#rrGoldMain_${uid})`}
              stroke="#FEF9C3"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />

            {/* Inner Deep Obsidian Mask (Creates High-Contrast Luxury Emblem) */}
            <path
              d="M25.4 34.8 C25.4 28.8 31.4 25.8 40 25.8 C48.6 25.8 54.6 28.8 54.6 34.8 C54.6 45.4 46.4 57.6 40 62.8 C33.6 57.6 25.4 45.4 25.4 34.8 Z"
              fill={`url(#rrObsidian_${uid})`}
            />

            {/* Left Facet Specular Sheen */}
            <path
              d="M25.4 34.8 C25.4 28.8 31.4 25.8 40 25.8 V62.8 C33.6 57.6 25.4 45.4 25.4 34.8 Z"
              fill={`url(#rrFacetLight_${uid})`}
            />

            {/* Sharp Geometric Apex Eyes (Fierce, Focused Racer Look) */}
            <path
              d="M28.6 37.8 L36.6 40.6 L30.2 43.2 Z"
              fill={`url(#rrCyanEye_${uid})`}
            />
            <path
              d="M51.4 37.8 L43.4 40.6 L49.8 43.2 Z"
              fill={`url(#rrCyanEye_${uid})`}
            />

            {/* Twin Precision Golden Speed-Whisker Chevrons */}
            <path
              d="M22 44.5 L28.5 46.8 M24.2 50 L30.2 51.4"
              stroke={`url(#rrGoldMain_${uid})`}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M58 44.5 L51.5 46.8 M55.8 50 L49.8 51.4"
              stroke={`url(#rrGoldMain_${uid})`}
              strokeWidth="1.9"
              strokeLinecap="round"
            />

            {/* Center Metallic Gold Nose Diamond */}
            <path
              d="M40 50.8 L44.4 55.6 L40 60.2 L35.6 55.6 Z"
              fill={`url(#rrGoldCrown_${uid})`}
              stroke="#FFFBEB"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </span>
    );
  }
);
