import React from 'react';

export interface RatsRaceLogoProps {
  /**
   * - `emblem`: Sculpted 3D Bullion Sovereign Mouse-King Crest (Splash Screen, Headers, Floating Seals)
   * - `badge`: Framed inside a Luxury 3D Milled Royal Medallion Shield with ambient aura (Onboarding, Menus, Modals)
   * - `monochrome`: High-contrast bold vector die stamp (Watermarks, Minimal Stamps)
   */
  variant?: 'emblem' | 'badge' | 'monochrome';
  className?: string;
  'data-testid'?: string;
}

/**
 * ============================================================================
 * OFFICIAL RATSRACE 3D BULLION SOVEREIGN MOUSE-KING CREST
 * ============================================================================
 * Designed on a precision 100x100 heraldic grid:
 *   • Sculpted organic cupped Mouse-King ears (gracefully arched 3D bullion dishes —
 *     unmistakably royal rat/mouse, zero detached cartoon circles & zero wolf/cat spikes)
 *   • 5-facet 3D Imperial Sovereign Crown with gothic arches, pearl finials & royal cyan gem
 *   • Chiseled multi-plane 24K gold skull & V-tapered aristocratic muzzle with split x=50 ridge
 *   • Illuminated electric-cyan apex eyes + razor-sharp swept aerodynamic speed whiskers
 */
export const RatsRaceLogo: React.FC<RatsRaceLogoProps> = React.memo(
  ({ variant = 'emblem', className = 'w-12 h-12', 'data-testid': testId }) => {
    const uid = React.useId().replace(/:/g, '');

    if (variant === 'monochrome') {
      return (
        <svg
          viewBox="0 0 100 100"
          className={`overflow-visible select-none ${className}`}
          fill="none"
          data-testid={testId}
        >
          {/* 3-Spire Imperial Crown */}
          <path
            d="M31 31 L28 14 Q39 23 42 22 L50 6.5 L58 22 Q61 23 72 14 L69 31 Z"
            fill="currentColor"
          />
          {/* Sculpted Rounded Mouse Ears + Tapered Sovereign Muzzle */}
          <path
            d="M31 32 C22 18 6.5 18.5 6 31.5 C5.5 42.5 14 50.5 25.5 52.5 C23.5 58 26 64.5 32 70.5 L45.5 85.5 Q50 91 54.5 85.5 L68 70.5 C74 64.5 76.5 58 74.5 52.5 C86 50.5 94.5 42.5 94 31.5 C93.5 18.5 78 18 69 32 Z"
            fill="currentColor"
          />
          {/* Swept Speed Whiskers */}
          <path d="M30 62 Q15 58.5 4.5 60.5 Q16.5 63 31.5 65.5 Z" fill="currentColor" />
          <path d="M33 67.5 Q18.5 66.5 8.5 70.5 Q20 70.8 35 71 Z" fill="currentColor" />
          <path d="M70 62 Q85 58.5 95.5 60.5 Q83.5 63 68.5 65.5 Z" fill="currentColor" />
          <path d="M67 67.5 Q81.5 66.5 91.5 70.5 Q80 70.8 65 71 Z" fill="currentColor" />
          {/* Negative-Space Inner Ear Hollows, Fierce Eyes & Nose Gem */}
          <path
            d="M28 36 C21.5 25.5 11.8 25 11.2 33.5 C10.8 40.8 16.8 46.8 25.2 48.5 Z"
            fill="#070D1A"
            fillOpacity="0.72"
          />
          <path
            d="M72 36 C78.5 25.5 88.2 25 88.8 33.5 C89.2 40.8 83.2 46.8 74.8 48.5 Z"
            fill="#070D1A"
            fillOpacity="0.72"
          />
          <path d="M29.5 48.5 L43.5 53.8 L40.2 57.8 L28.2 52.4 Z" fill="#070D1A" fillOpacity="0.88" />
          <path d="M70.5 48.5 L56.5 53.8 L59.8 57.8 L71.8 52.4 Z" fill="#070D1A" fillOpacity="0.88" />
          <polygon points="50,76.5 55.2,81.8 50,87.5 44.8,81.8" fill="#070D1A" fillOpacity="0.85" />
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
            className="absolute -inset-2 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(251,191,36,0.44) 0%, rgba(56,189,248,0.16) 54%, transparent 76%)',
              filter: 'blur(9px)',
            }}
          />
        )}

        <svg
          viewBox="0 0 100 100"
          className="relative z-10 w-full h-full overflow-visible drop-shadow-[0_8px_18px_rgba(0,0,0,0.72)]"
          fill="none"
        >
          <defs>
            {/* Top-Left Specular Champagne 24K Bullion */}
            <linearGradient id={`rrChampagne_${uid}`} x1="14" y1="6" x2="54" y2="86" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="22%" stopColor="#FEF9C3" />
              <stop offset="58%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>

            {/* Right-Side Rich Burnished 24K Bullion */}
            <linearGradient id={`rrBurnished_${uid}`} x1="46" y1="10" x2="88" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="34%" stopColor="#F59E0B" />
              <stop offset="76%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#6B2B06" />
            </linearGradient>

            {/* Deep Cast Bronze Under-Bevel */}
            <linearGradient id={`rrDeepBronze_${uid}`} x1="50" y1="22" x2="50" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="55%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#361302" />
            </linearGradient>

            {/* Royal Midnight-Sapphire Vault Core */}
            <radialGradient id={`rrVaultCore_${uid}`} cx="50" cy="36" r="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E3A6E" />
              <stop offset="52%" stopColor="#0C172E" />
              <stop offset="100%" stopColor="#040711" />
            </radialGradient>

            {/* Recessed Obsidian Velvet Ear Hollow */}
            <linearGradient id={`rrEarCavity_${uid}`} x1="50" y1="18" x2="50" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#070D1C" />
              <stop offset="65%" stopColor="#162544" />
              <stop offset="100%" stopColor="#2A1B0E" />
            </linearGradient>

            {/* Electric Royal Cyan Diamond & Eye Glow */}
            <linearGradient id={`rrCyanGem_${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="36%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>

          {/* =================================================================
              LUXURY 3D ROYAL MILLED MEDALLION SHIELD (Badge Mode)
             ================================================================= */}
          {isBadge && (
            <g>
              {/* Outer 3D Gold Medallion-Shield Bezel (Burnished Base) */}
              <path
                d="M50 2.5 L86.5 13.5 C91.5 15 94.5 19.5 94.5 25 L94.5 52 C94.5 74.5 76 90.5 50 97.5 C24 90.5 5.5 74.5 5.5 52 L5.5 25 C5.5 19.5 8.5 15 13.5 13.5 Z"
                fill={`url(#rrBurnished_${uid})`}
              />
              {/* Left Specular Lit Bevel Half */}
              <path
                d="M50 2.5 L13.5 13.5 C8.5 15 5.5 19.5 5.5 25 L5.5 52 C5.5 74.5 24 90.5 50 97.5 V2.5 Z"
                fill={`url(#rrChampagne_${uid})`}
                fillOpacity="0.88"
              />
              {/* Deep Bronze Inner Step Rim */}
              <path
                d="M50 6.8 L83.2 16.8 C87.2 18 89.8 21.6 89.8 26 L89.8 51.6 C89.8 71.8 73.2 86.2 50 92.6 C26.8 86.2 10.2 71.8 10.2 51.6 L10.2 26 C10.2 21.6 12.8 18 16.8 16.8 Z"
                fill={`url(#rrDeepBronze_${uid})`}
              />
              {/* Royal Midnight-Sapphire Vault Core */}
              <path
                d="M50 8.6 L81.8 18.2 C85.4 19.3 87.8 22.5 87.8 26.5 L87.8 51.4 C87.8 70.5 72 84.3 50 90.5 C28 84.3 12.2 70.5 12.2 51.4 L12.2 26.5 C12.2 22.5 14.6 19.3 18.2 18.2 Z"
                fill={`url(#rrVaultCore_${uid})`}
              />
              {/* Milled Bullion Coin Track Hairline */}
              <path
                d="M50 12.2 L78.8 20.9 C81.6 21.8 83.6 24.4 83.6 27.6 L83.6 51 C83.6 68.1 69.5 80.5 50 86.2 C30.5 80.5 16.4 68.1 16.4 51 L16.4 27.6 C16.4 24.4 18.4 21.8 21.2 20.9 Z"
                stroke="#FDE68A"
                strokeOpacity="0.32"
                strokeWidth="1.05"
                strokeDasharray="2.4 2.1"
              />
              {/* Subtle Glass Top Gloss Arc */}
              <path
                d="M19 21.5 L50 12.2 L81 21.5 C68 26 32 26 19 21.5 Z"
                fill="#FFFFFF"
                fillOpacity="0.07"
              />
            </g>
          )}

          {/* =================================================================
              SCULPTED 3D BULLION SOVEREIGN MOUSE-KING CREST
             ================================================================= */}
          <g transform={isBadge ? 'translate(13, 13) scale(0.74)' : 'translate(0, 0) scale(1)'}>
            {/* Cast Obsidian Armor Backing Plate (Guarantees Razor Contrast Over Any Art) */}
            <path
              d="M50 4.5 C51.8 4.5 53.2 5.9 53.2 7.6 C53.2 8.5 52.8 9.2 52.2 9.8 L58.2 21.5 Q62.2 22.2 69.2 14.2 C69.7 13.1 70.8 12.4 72 12.4 C73.7 12.4 75 13.7 75 15.4 C75 16.4 74.5 17.3 73.7 17.8 L70.8 29.8 C81 18.2 95.2 19.5 95.8 32.5 C96.3 43.2 88.2 51.5 76.8 53.8 C77.5 56.5 77.2 59.4 76 62.2 C83.5 60.2 90.5 60 96.5 61.2 C90.2 63.2 82.8 65 74.2 66.5 C81 67 87.2 68.4 92.8 71 C85.8 71.5 78 71.6 70.2 71.4 L55.4 87.2 Q50 93 44.6 87.2 L29.8 71.4 C22 71.6 14.2 71.5 7.2 71 C12.8 68.4 19 67 25.8 66.5 C17.2 65 9.8 63.2 3.5 61.2 C9.5 60 16.5 60.2 24 62.2 C22.8 59.4 22.5 56.5 23.2 53.8 C11.8 51.5 3.7 43.2 4.2 32.5 C4.8 19.5 19 18.2 29.2 29.8 L26.3 17.8 C25.5 17.3 25 16.4 25 15.4 C25 13.7 26.3 12.4 28 12.4 C29.2 12.4 30.3 13.1 30.8 14.2 Q37.8 22.2 41.8 21.5 L47.8 9.8 C47.2 9.2 46.8 8.5 46.8 7.6 C46.8 5.9 48.2 4.5 50 4.5 Z"
              fill="#050A15"
              stroke={`url(#rrBurnished_${uid})`}
              strokeWidth="1.35"
              strokeLinejoin="round"
            />

            {/* =============================================================
                1. SCULPTED ORGANIC ARCHED MOUSE-KING EARS (3D Bullion Dishes)
               ============================================================= */}
            {/* Left Sculpted Outer Ear Pavilion (Bright Champagne Lit) */}
            <path
              d="M31.5 32.5 C22.5 19.2 6.8 19.5 6.2 32.2 C5.7 42.6 13.8 50.4 26.2 52.4 L34 48 L34 34 Z"
              fill={`url(#rrChampagne_${uid})`}
            />
            {/* Left Ear Lower Gold Rim Bevel */}
            <path
              d="M6.2 32.2 C5.7 42.6 13.8 50.4 26.2 52.4 L27.5 49.2 C16.5 47.4 10.2 40.8 10.8 33.2 Z"
              fill={`url(#rrBurnished_${uid})`}
              fillOpacity="0.65"
            />
            {/* Left Deep Recessed Obsidian Inner Ear Dish */}
            <path
              d="M28.2 36.2 C21.8 25.8 11.6 25.4 11 33.6 C10.5 40.8 16.5 46.8 25.4 48.6 C26.8 44.2 27.6 40.2 28.2 36.2 Z"
              fill={`url(#rrEarCavity_${uid})`}
              stroke="#FDE047"
              strokeOpacity="0.7"
              strokeWidth="0.95"
            />
            {/* Left Inner Ear Sculpted Rim Catchlight */}
            <path
              d="M12.6 31.8 C13.6 27.5 19.5 27.8 25.2 34.2"
              stroke="#FFFBEB"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Right Sculpted Outer Ear Pavilion (Rich Burnished 24K Gold) */}
            <path
              d="M68.5 32.5 C77.5 19.2 93.2 19.5 93.8 32.2 C94.3 42.6 86.2 50.4 73.8 52.4 L66 48 L66 34 Z"
              fill={`url(#rrBurnished_${uid})`}
            />
            {/* Right Ear Top Rim Specular Catchlight */}
            <path
              d="M68.5 32.5 C77.5 19.2 92.4 19.5 93.6 30.8 C90.2 22.8 78.2 22.6 70.4 34.2 Z"
              fill={`url(#rrChampagne_${uid})`}
              fillOpacity="0.72"
            />
            {/* Right Deep Recessed Obsidian Inner Ear Dish */}
            <path
              d="M71.8 36.2 C78.2 25.8 88.4 25.4 89 33.6 C89.5 40.8 83.5 46.8 74.6 48.6 C73.2 44.2 72.4 40.2 71.8 36.2 Z"
              fill={`url(#rrEarCavity_${uid})`}
              stroke="#D97706"
              strokeOpacity="0.8"
              strokeWidth="0.95"
            />

            {/* =============================================================
                2. 5-FACET 3D IMPERIAL SOVEREIGN CROWN
               ============================================================= */}
            {/* Left Crown Gothic Wing */}
            <path
              d="M30.5 31.5 L28 15.2 Q37.5 23.8 41.8 22.5 L42.5 31.5 Z"
              fill={`url(#rrChampagne_${uid})`}
            />
            {/* Right Crown Gothic Wing */}
            <path
              d="M69.5 31.5 L72 15.2 Q62.5 23.8 58.2 22.5 L57.5 31.5 Z"
              fill={`url(#rrBurnished_${uid})`}
            />
            {/* Center Sovereign Spire — Left Lit Champagne Plane */}
            <path
              d="M50 7.6 L41.2 23.5 L42.2 31.5 L50 31.5 Z"
              fill={`url(#rrChampagne_${uid})`}
            />
            {/* Center Sovereign Spire — Right Shaded Burnished Plane */}
            <path
              d="M50 7.6 L58.8 23.5 L57.8 31.5 L50 31.5 Z"
              fill={`url(#rrBurnished_${uid})`}
            />
            {/* 3 Royal Bullion Finial Pearls */}
            <circle cx="50" cy="7.4" r="2.2" fill="#FFFFFF" />
            <circle cx="50.5" cy="7.7" r="1.8" fill={`url(#rrChampagne_${uid})`} />
            <circle cx="28" cy="15.2" r="1.7" fill={`url(#rrChampagne_${uid})`} />
            <circle cx="72" cy="15.2" r="1.7" fill={`url(#rrBurnished_${uid})`} />

            {/* Sculpted Arched Crown Base Band */}
            <path
              d="M29.5 29.8 Q50 26.2 70.5 29.8 L68.8 34.6 Q50 31.4 31.2 34.6 Z"
              fill={`url(#rrDeepBronze_${uid})`}
            />
            <path
              d="M29.5 29.8 Q39.8 28 50 28 V32.9 Q40.5 32.9 31.2 34.6 Z"
              fill={`url(#rrChampagne_${uid})`}
              fillOpacity="0.72"
            />
            <path
              d="M29.8 29.8 Q50 26.4 70.2 29.8"
              stroke="#FFFBEB"
              strokeOpacity="0.7"
              strokeWidth="0.85"
            />

            {/* Crown Centerpiece Faceted Cyan Diamond + Flanking Gold Studs */}
            <polygon
              points="50,19.2 54.4,24.4 50,29.6 45.6,24.4"
              fill={`url(#rrCyanGem_${uid})`}
              stroke="#FFFBEB"
              strokeWidth="0.95"
            />
            <circle cx="37.2" cy="30.8" r="1.15" fill="#FEF9C3" />
            <circle cx="62.8" cy="30.8" r="1.15" fill="#FDE047" />

            {/* =============================================================
                3. CHISELED 3D BULLION MOUSE SKULL, CHEEKBONES & TAPERED SNOUT
               ============================================================= */}
            {/* Left Brow & Sculpted Cheekbone (Lit Champagne Gold) */}
            <path
              d="M31.2 33.8 Q40.5 32.2 50 32.2 L42.5 50.4 L25.1 50.4 C24.8 43.8 27.5 37.8 31.2 33.8 Z"
              fill={`url(#rrChampagne_${uid})`}
            />
            {/* Right Brow & Sculpted Cheekbone (Burnished 24K Gold) */}
            <path
              d="M68.8 33.8 Q59.5 32.2 50 32.2 L57.5 50.4 L74.9 50.4 C75.2 43.8 72.5 37.8 68.8 33.8 Z"
              fill={`url(#rrBurnished_${uid})`}
            />

            {/* Left Sleek V-Tapered Mouse Muzzle */}
            <path
              d="M25.1 49.8 L42.4 49.8 L45.2 77.5 L50 88.2 L32.2 69.8 C26.4 64.2 24.4 57.2 25.1 49.8 Z"
              fill={`url(#rrChampagne_${uid})`}
              fillOpacity="0.96"
            />
            {/* Left Cheek Lower Contour Depth */}
            <path
              d="M26.2 58.5 C27.4 63 29.5 66.8 32.8 70.2 L46.2 84.2 L45.2 77.5 L32 63 Z"
              fill={`url(#rrBurnished_${uid})`}
              fillOpacity="0.35"
            />

            {/* Right Sleek V-Tapered Mouse Muzzle */}
            <path
              d="M74.9 49.8 L57.6 49.8 L54.8 77.5 L50 88.2 L67.8 69.8 C73.6 64.2 75.6 57.2 74.9 49.8 Z"
              fill={`url(#rrDeepBronze_${uid})`}
            />
            <path
              d="M74.9 49.8 L57.6 49.8 L54.8 77.5 L67.8 69.8 C73.6 64.2 75.6 57.2 74.9 49.8 Z"
              fill={`url(#rrBurnished_${uid})`}
              fillOpacity="0.86"
            />

            {/* Central Raised 3D Nose-Bridge Bullion Ridge (Split Left/Right at x=50) */}
            <polygon
              points="50,32.2 42.2,49.5 45,77.5 50,80.8"
              fill="#FFFBEB"
            />
            <polygon
              points="50,32.2 42.2,49.5 45,77.5 50,80.8"
              fill={`url(#rrChampagne_${uid})`}
              fillOpacity="0.68"
            />
            <polygon
              points="50,32.2 57.8,49.5 55,77.5 50,80.8"
              fill={`url(#rrBurnished_${uid})`}
            />

            {/* =============================================================
                4. SWEPT AERODYNAMIC GOLDEN SPEED WHISKERS ("RACE" BLADES)
               ============================================================= */}
            {/* Left Upper & Lower Swept Whisker Arcs */}
            <path
              d="M31.5 61.5 Q16.5 58.2 4.5 60.8 Q16.8 63.2 33 65.4 Z"
              fill={`url(#rrChampagne_${uid})`}
            />
            <path
              d="M34 67.2 Q19.5 66.8 8.2 70.6 Q20.2 71 36.2 70.8 Z"
              fill={`url(#rrChampagne_${uid})`}
              fillOpacity="0.92"
            />
            {/* Right Upper & Lower Swept Whisker Arcs */}
            <path
              d="M68.5 61.5 Q83.5 58.2 95.5 60.8 Q83.2 63.2 67 65.4 Z"
              fill={`url(#rrBurnished_${uid})`}
            />
            <path
              d="M66 67.2 Q80.5 66.8 91.8 70.6 Q79.8 71 63.8 70.8 Z"
              fill={`url(#rrBurnished_${uid})`}
              fillOpacity="0.92"
            />

            {/* =============================================================
                5. FIERCE ILLUMINATED APEX EYES & 4-FACET GEM MOUSE NOSE
               ============================================================= */}
            {/* Left Recessed Obsidian Eye Socket + Glowing Cyan Gem Eye */}
            <path d="M27.4 47.4 L43.4 53 L40.2 58 L26.2 51.8 Z" fill="#050A14" />
            <path d="M29 48.6 L42 53.4 L39.6 56.5 L28 51.4 Z" fill={`url(#rrCyanGem_${uid})`} />
            <path d="M31.6 49.8 L38.8 52.5 L37.5 54.1 L30.8 51.2 Z" fill="#FFFFFF" />

            {/* Right Recessed Obsidian Eye Socket + Glowing Cyan Gem Eye */}
            <path d="M72.6 47.4 L56.6 53 L59.8 58 L73.8 51.8 Z" fill="#050A14" />
            <path d="M71 48.6 L58 53.4 L60.4 56.5 L72 51.4 Z" fill={`url(#rrCyanGem_${uid})`} />
            <path d="M68.4 49.8 L61.2 52.5 L62.5 54.1 L69.2 51.2 Z" fill="#FFFFFF" />

            {/* 4-Facet Diamond Mouse Snout Tip */}
            <polygon points="50,74.8 43.8,80.4 50,81.6" fill="#FFFFFF" />
            <polygon points="50,74.8 56.2,80.4 50,81.6" fill="#FDE047" />
            <polygon points="43.8,80.4 50,89.2 50,81.6" fill="#F59E0B" />
            <polygon points="56.2,80.4 50,89.2 50,81.6" fill="#78350F" />

            {/* Crisp Central Specular Bullion Highlight Line */}
            <line
              x1="50"
              y1="9.6"
              x2="50"
              y2="74.8"
              stroke="#FFFFFF"
              strokeOpacity="0.62"
              strokeWidth="0.75"
            />
          </g>
        </svg>
      </span>
    );
  }
);
