import React from 'react';

interface StudioBgProps {
  level: number;
  glowColor?: string | null;
  pumpIntensity?: number; // 0..1
}

/**
 * High-Craft 3D Architectural Executive Studio Background SVG
 * Modelled after the X Empire reference video studio: shallow depth-of-field luxury office,
 * curved executive desk with warm lamp on the left, wall-mounted EMPIRE screen & leather chair on the right,
 * and a polished dark studio floor with the rainbow segmented stage reflection arc.
 */
export const ExecutiveStudioBackgroundSvg: React.FC<StudioBgProps> = ({
  level,
  glowColor,
  pumpIntensity = 0,
}) => {
  const levelScreenGrad =
    level >= 8
      ? ['#F59E0B', '#EC4899', '#6366F1']
      : level >= 5
      ? ['#06B6D4', '#8B5CF6', '#EC4899']
      : ['#F97316', '#EF4444', '#4F46E5'];

  return (
    <svg
      data-testid="mining-bg-layer"
      viewBox="0 0 430 932"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 z-0 w-full h-full object-cover pointer-events-none select-none"
    >
      <defs>
        {/* Main Studio Wall & Ceiling Gradient */}
        <linearGradient id="studioWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2A2F3A" />
          <stop offset="22%" stopColor="#232832" />
          <stop offset="58%" stopColor="#1B1F28" />
          <stop offset="75%" stopColor="#14171F" />
          <stop offset="100%" stopColor="#0C0E14" />
        </linearGradient>

        {/* Soft Volumetric Ceiling Light */}
        <radialGradient id="ceilingSoftLight" cx="50%" cy="12%" r="55%">
          <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.12" />
          <stop offset="50%" stopColor="#94A3B8" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Left Desk Warm Lamp Ambient Glow */}
        <radialGradient id="deskLampGlow" cx="18%" cy="48%" r="34%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.32" />
          <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Wall Display Screen Gradient ("EMPIRE") */}
        <linearGradient id="empireScreenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="26%" stopColor="#1E293B" />
          <stop offset="58%" stopColor={levelScreenGrad[0]} />
          <stop offset="82%" stopColor={levelScreenGrad[1]} />
          <stop offset="100%" stopColor={levelScreenGrad[2]} />
        </linearGradient>

        {/* Right TV Screen Ambient Glow */}
        <radialGradient id="tvSpillGlow" cx="86%" cy="42%" r="32%">
          <stop offset="0%" stopColor={levelScreenGrad[1]} stopOpacity="0.22" />
          <stop offset="60%" stopColor={levelScreenGrad[0]} stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Studio Floor Gradient */}
        <linearGradient id="studioFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#151821" />
          <stop offset="35%" stopColor="#1A1E29" />
          <stop offset="75%" stopColor="#10131B" />
          <stop offset="100%" stopColor="#090B10" />
        </linearGradient>

        {/* Dark Stage Platform Under Character */}
        <radialGradient id="floorCenterShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#05060A" stopOpacity="0.95" />
          <stop offset="68%" stopColor="#0B0D14" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#0B0D14" stopOpacity="0" />
        </radialGradient>

        {/* Depth-of-field background blur (like the camera bokeh in the reference video) */}
        <filter id="bgDepthBlur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id="softBlur10" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="softBlur22" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>

      {/* 1. Base Studio Wall */}
      <rect width="430" height="932" fill="url(#studioWallGrad)" />

      {/* 2. Background Studio Architecture (with subtle camera depth-of-field blur like the video) */}
      <g filter="url(#bgDepthBlur)">
        {/* Upper Ceiling Recessed Plane */}
        <polygon points="0,0 430,0 396,178 34,178" fill="#2E3440" opacity="0.55" />
        {/* Recessed Ceiling Spotlights (Circular Pods like Video) */}
        <ellipse cx="145" cy="36" rx="14" ry="4" fill="#F8FAFC" opacity="0.35" />
        <ellipse cx="295" cy="36" rx="14" ry="4" fill="#F8FAFC" opacity="0.35" />
        <ellipse cx="82" cy="96" rx="12" ry="3.5" fill="#FDE68A" opacity="0.3" />
        <ellipse cx="220" cy="96" rx="12" ry="3.5" fill="#FDE68A" opacity="0.3" />
        <ellipse cx="348" cy="96" rx="12" ry="3.5" fill="#FDE68A" opacity="0.3" />

        {/* Left Vertical Wood Slat Wall Paneling */}
        <g opacity="0.48">
          <rect x="0" y="178" width="78" height="445" fill="#171A21" />
          {[8, 18, 28, 38, 48, 58, 68].map((xPos) => (
            <line
              key={xPos}
              x1={xPos}
              y1="178"
              x2={xPos}
              y2="623"
              stroke="#2C323F"
              strokeWidth="4"
            />
          ))}
        </g>

        {/* Center Architectural Matte Glass Partitions */}
        <g opacity="0.5">
          <rect
            x="84"
            y="182"
            width="116"
            height="420"
            fill="#262C38"
            stroke="#161922"
            strokeWidth="3.5"
          />
          <rect
            x="204"
            y="182"
            width="116"
            height="420"
            fill="#232935"
            stroke="#161922"
            strokeWidth="3.5"
          />
          <line x1="84" y1="330" x2="320" y2="330" stroke="#181C26" strokeWidth="3" />
          <line x1="84" y1="472" x2="320" y2="472" stroke="#181C26" strokeWidth="3" />
        </g>

        {/* Right Wall: Large Framed "EMPIRE" Studio Display Screen */}
        <g transform="translate(322, 232)">
          <polygon
            points="0,12 108,-6 108,192 0,178"
            fill="#0C0F16"
            stroke="#2D3444"
            strokeWidth="3"
          />
          <polygon points="5,16 104,0 104,185 5,173" fill="url(#empireScreenGrad)" />
          <text
            x="54"
            y="104"
            textAnchor="middle"
            fill="#FFFFFF"
            fillOpacity="0.32"
            fontSize="20"
            fontWeight="800"
            letterSpacing="3"
            transform="skewY(-5)"
          >
            EMPIRE
          </text>
          <line x1="12" y1="130" x2="98" y2="124" stroke="#FDE047" strokeWidth="1.2" opacity="0.45" />
          <line x1="18" y1="140" x2="92" y2="135" stroke="#EC4899" strokeWidth="1.5" opacity="0.4" />
        </g>

        {/* Left Indoor Tropical Plant */}
        <g transform="translate(46, 430)" opacity="0.82">
          <path d="M28,50 Q4,18 -2,2 Q18,12 28,44 Z" fill="#1E3A2F" />
          <path d="M28,48 Q22,6 28,-10 Q38,10 30,46 Z" fill="#274B3C" />
          <path d="M28,50 Q50,16 60,4 Q46,26 30,48 Z" fill="#1A3329" />
          <polygon points="16,50 40,50 36,86 20,86" fill="#151820" />
        </g>

        {/* Left Curved Executive Desk & Open Laptop */}
        <g transform="translate(-18, 492)">
          <ellipse cx="125" cy="145" rx="118" ry="22" fill="#06080D" opacity="0.85" />
          <path d="M44,54 L178,54 L162,140 L58,140 Z" fill="#191C24" />
          <ellipse cx="116" cy="52" rx="114" ry="20" fill="#2E3440" stroke="#404859" strokeWidth="1.5" />
          <ellipse cx="116" cy="49" rx="110" ry="17" fill="#232833" />
          <path
            d="M30,58 Q116,74 202,58"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="3"
            opacity="0.6"
          />
          {/* Laptop */}
          <polygon points="94,22 134,20 138,44 90,46" fill="#94A3B8" stroke="#CBD5E1" strokeWidth="1" />
          <polygon points="84,46 144,44 150,49 80,50" fill="#64748B" />
          {/* Coffee Cup */}
          <rect x="64" y="34" width="10" height="13" rx="2" fill="#E2E8F0" opacity="0.85" />
        </g>

        {/* Right Executive Leather Chair */}
        <g transform="translate(294, 468)">
          <path
            d="M26,8 Q54,2 64,22 L58,94 Q38,100 18,92 Z"
            fill="#1A1D26"
            stroke="#2D3342"
            strokeWidth="2"
          />
          <line x1="24" y1="34" x2="56" y2="38" stroke="#282E3C" strokeWidth="2.5" />
          <line x1="22" y1="54" x2="54" y2="58" stroke="#282E3C" strokeWidth="2.5" />
          <line x1="20" y1="74" x2="52" y2="78" stroke="#282E3C" strokeWidth="2.5" />
          <ellipse cx="34" cy="98" rx="30" ry="8" fill="#222632" />
          <line x1="34" y1="106" x2="34" y2="140" stroke="#475569" strokeWidth="4.5" />
          <line x1="10" y1="144" x2="58" y2="144" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      </g>

      {/* Ambient Studio Lighting Overlays */}
      <rect width="430" height="650" fill="url(#ceilingSoftLight)" />
      <rect width="430" height="650" fill="url(#deskLampGlow)" />
      <rect width="430" height="650" fill="url(#tvSpillGlow)" />

      {/* 3. Studio Floor & Iconic Rainbow Segmented Stage Ring (00:00-00:16 in Video) */}
      <g transform="translate(0, 612)">
        <rect x="0" y="0" width="430" height="320" fill="url(#studioFloorGrad)" />

        {/* Subtle Perspective Floor Grid Lines */}
        <line x1="215" y1="0" x2="-60" y2="320" stroke="#222634" strokeWidth="1.5" opacity="0.5" />
        <line x1="215" y1="0" x2="90" y2="320" stroke="#222634" strokeWidth="1.5" opacity="0.5" />
        <line x1="215" y1="0" x2="215" y2="320" stroke="#222634" strokeWidth="1.5" opacity="0.5" />
        <line x1="215" y1="0" x2="340" y2="320" stroke="#222634" strokeWidth="1.5" opacity="0.5" />
        <line x1="215" y1="0" x2="490" y2="320" stroke="#222634" strokeWidth="1.5" opacity="0.5" />

        {/* Rainbow Segmented Disco/Studio Stage Arc Under Character's Feet */}
        <g
          transform="translate(215, 138)"
          opacity={0.62 + Math.min(0.35, pumpIntensity * 0.4)}
          filter="url(#softBlur10)"
        >
          <path d="M-205,-18 L-105,-10 L-138,38 L-235,24 Z" fill="#10B981" opacity="0.72" />
          <path d="M-138,38 L-65,12 L-78,72 L-182,66 Z" fill="#FACC15" opacity="0.78" />
          <path d="M-78,72 L0,18 L0,82 L-92,86 Z" fill="#F97316" opacity="0.78" />
          <path d="M0,18 L78,72 L92,86 L0,82 Z" fill="#EF4444" opacity="0.82" />
          <path d="M65,12 L138,38 L182,66 L78,72 Z" fill="#EC4899" opacity="0.78" />
          <path d="M105,-10 L205,-18 L235,24 L138,38 Z" fill="#8B5CF6" opacity="0.72" />
          <path d="M-175,-44 L-70,-28 L-105,-10 L-205,-18 Z" fill="#06B6D4" opacity="0.65" />
          <path d="M70,-28 L175,-44 L205,-18 L105,-10 Z" fill="#3B82F6" opacity="0.65" />
        </g>

        {/* Crisp Stage Floor Rings & Dark Center Platform */}
        <ellipse
          cx="215"
          cy="136"
          rx="190"
          ry="50"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.08"
          strokeWidth="2"
        />
        <ellipse
          cx="215"
          cy="136"
          rx="128"
          ry="35"
          fill="url(#floorCenterShadow)"
          stroke="#FFFFFF"
          strokeOpacity="0.1"
          strokeWidth="1.5"
        />

        {/* Dynamic Floor Reflection Glow when Tapping */}
        {glowColor && (
          <ellipse
            cx="215"
            cy="138"
            rx="155"
            ry="42"
            fill={glowColor}
            opacity={0.32 + pumpIntensity * 0.28}
            filter="url(#softBlur22)"
          />
        )}

        {/* Subtle "EMPIRE" Floor Watermark */}
        <text
          x="215"
          y="108"
          textAnchor="middle"
          fill="#FFFFFF"
          fillOpacity="0.08"
          fontSize="26"
          fontWeight="900"
          letterSpacing="10"
        >
          EMPIRE
        </text>
      </g>
    </svg>
  );
};

interface RatSvgProps {
  level: number;
  skinId?: string;
  isTapped?: boolean;
  glowColor?: string | null;
}

/**
 * Masterpiece 3D-Sculpted Hypebeast Mascot Rat SVG
 * Features sculpted angular cheekbones, tall flared street-rat ears with battle notch,
 * deep-set glossy 3D eyes with smoky sockets, 3D snout bridge with whisker follicles,
 * heavyweight streetwear hoodie with chest emblem & smartphone in hand, distressed denim, and high-top kicks.
 */
export const MasterpieceRatCharacterSvg: React.FC<RatSvgProps> = ({
  level,
  skinId = 'default_rat',
  isTapped = false,
}) => {
  const isGoldSkin = skinId === 'gold_satoshi' || level >= 9;
  const isCyberSkin = skinId === 'cyber_rat' || (level >= 6 && level < 9);
  const isSuitLevel = level >= 4 && level < 6;

  // Crisp alabaster/platinum 3D fur tones like the reference video mascot
  const furHighlight = '#FFFFFF';
  const furLight = isGoldSkin ? '#FEF9C3' : isCyberSkin ? '#F1F5F9' : '#F8FAFC';
  const furMid = isGoldSkin ? '#FDE047' : isCyberSkin ? '#CBD5E1' : '#E2E8F0';
  const furShadow = isGoldSkin ? '#CA8A04' : isCyberSkin ? '#64748B' : '#94A3B8';
  const furDeep = isGoldSkin ? '#713F12' : isCyberSkin ? '#334155' : '#475569';

  const hoodieMain = isSuitLevel ? '#1E293B' : '#23262E';
  const hoodieLight = isSuitLevel ? '#334155' : '#383D49';
  const hoodieDark = '#101217';

  return (
    <svg
      data-testid="mining-rat-layer"
      viewBox="0 0 420 620"
      className="w-full h-full overflow-visible select-none pointer-events-none"
    >
      <defs>
        {/* 3D Sculpted Cranium & Cheekbones Gradient */}
        <radialGradient id="ratHead3D" cx="46%" cy="34%" r="58%" fx="40%" fy="26%">
          <stop offset="0%" stopColor={furHighlight} />
          <stop offset="38%" stopColor={furLight} />
          <stop offset="72%" stopColor={furMid} />
          <stop offset="92%" stopColor={furShadow} />
          <stop offset="100%" stopColor={furDeep} />
        </radialGradient>

        {/* 3D Elongated Muzzle / Snout Gradient */}
        <radialGradient id="ratSnout3D" cx="50%" cy="32%" r="62%" fx="46%" fy="24%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor={furLight} />
          <stop offset="84%" stopColor={furMid} />
          <stop offset="100%" stopColor={furShadow} />
        </radialGradient>

        {/* Nasal Bridge 3D Highlight Gradient */}
        <linearGradient id="nasalBridgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={furShadow} stopOpacity="0.35" />
          <stop offset="28%" stopColor={furHighlight} stopOpacity="0.9" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="72%" stopColor={furHighlight} stopOpacity="0.9" />
          <stop offset="100%" stopColor={furShadow} stopOpacity="0.35" />
        </linearGradient>

        {/* Sculpted Inner Ear 3D Cavity Gradients */}
        <linearGradient id="innerEarLeft" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#F4B8B0" />
          <stop offset="40%" stopColor="#D69E96" />
          <stop offset="78%" stopColor="#8C6D68" />
          <stop offset="100%" stopColor="#4A3B39" />
        </linearGradient>

        <linearGradient id="innerEarRight" x1="85%" y1="10%" x2="15%" y2="90%">
          <stop offset="0%" stopColor="#F4B8B0" />
          <stop offset="40%" stopColor="#D69E96" />
          <stop offset="78%" stopColor="#8C6D68" />
          <stop offset="100%" stopColor="#4A3B39" />
        </linearGradient>

        {/* Glossy 3D Obsidian Nose Gradient */}
        <radialGradient id="glossyNose3D" cx="38%" cy="30%" r="62%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="22%" stopColor="#1E293B" />
          <stop offset="68%" stopColor="#090D14" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>

        {/* Deep 3D Glossy Eye Gradient */}
        <radialGradient id="eyeBall3D" cx="42%" cy="38%" r="56%">
          <stop offset="0%" stopColor="#2E1A0F" />
          <stop offset="42%" stopColor="#140B06" />
          <stop offset="82%" stopColor="#060402" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>

        {/* Dark Smoky Eye Socket Shading (Like Reference Video Mascot) */}
        <radialGradient id="eyeSocketShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#020617" stopOpacity="0.88" />
          <stop offset="58%" stopColor="#1E293B" stopOpacity="0.55" />
          <stop offset="82%" stopColor="#64748B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#94A3B8" stopOpacity="0" />
        </radialGradient>

        {/* Heavyweight Streetwear Hoodie 3D Gradient */}
        <linearGradient id="hoodieBodyGrad" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={hoodieLight} />
          <stop offset="38%" stopColor={hoodieMain} />
          <stop offset="78%" stopColor="#181A20" />
          <stop offset="100%" stopColor={hoodieDark} />
        </linearGradient>

        {/* Hoodie Sleeve Gradient */}
        <linearGradient id="sleeveLeftGrad" x1="0%" y1="15%" x2="100%" y2="85%">
          <stop offset="0%" stopColor={hoodieLight} />
          <stop offset="50%" stopColor={hoodieMain} />
          <stop offset="100%" stopColor={hoodieDark} />
        </linearGradient>

        {/* Designer Denim Jeans 3D Gradient */}
        <linearGradient id="denimLegGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#17253B" />
          <stop offset="28%" stopColor="#3B526E" />
          <stop offset="52%" stopColor="#587391" />
          <stop offset="78%" stopColor="#2B3D54" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Sculpted Rat Tail 3D Gradient */}
        <linearGradient id="ratTailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E5A5A0" />
          <stop offset="55%" stopColor="#B87772" />
          <stop offset="100%" stopColor="#6E423F" />
        </linearGradient>

        {/* Gold Luxury Chain Gradient */}
        <linearGradient id="goldChainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="80%" stopColor="#CA8A04" />
          <stop offset="100%" stopColor="#854D0E" />
        </linearGradient>

        {/* Drop Shadow Under Oversized Head onto Hoodie */}
        <filter id="headDropShadow" x="-20%" y="-15%" width="140%" height="145%">
          <feDropShadow dx="0" dy="16" stdDeviation="11" floodColor="#000000" floodOpacity="0.62" />
        </filter>
        <filter id="softBlur4" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>

      {/* ============================================================
          1. FLOOR CONTACT SHADOWS UNDER SNEAKERS
         ============================================================ */}
      <ellipse cx="212" cy="596" rx="96" ry="14" fill="#000000" opacity="0.7" filter="url(#softBlur4)" />
      <ellipse cx="174" cy="595" rx="38" ry="7.5" fill="#000000" opacity="0.9" />
      <ellipse cx="246" cy="593" rx="44" ry="7.5" fill="#000000" opacity="0.9" />

      {/* ============================================================
          2. SIGNATURE CURVED RAT TAIL (Subtle Street-Rat Detail)
         ============================================================ */}
      <path
        d="M 166 446 C 122 452, 96 420, 106 382 C 112 356, 132 346, 126 322"
        fill="none"
        stroke="url(#ratTailGrad)"
        strokeWidth="7.5"
        strokeLinecap="round"
      />

      {/* ============================================================
          3. HIGH-TOP DESIGNER SNEAKERS (Exact Stance from Video)
         ============================================================ */}
      {/* LEFT SHOE */}
      <g transform="translate(138, 545)">
        <path d="M18,2 L52,2 L56,24 L14,24 Z" fill="#111318" stroke="#2D3340" strokeWidth="1" />
        <rect x="24" y="4" width="18" height="22" rx="4" fill="#F8FAFC" />
        <line x1="22" y1="12" x2="44" y2="12" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="21" y1="18" x2="45" y2="18" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="20" y1="24" x2="46" y2="24" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M14,20 L56,20 C62,28 64,38 60,44 L6,44 C2,36 6,25 14,20 Z" fill="#151821" />
        <path d="M12,32 C18,25 44,25 52,32 L56,42 L8,42 Z" fill="#F8FAFC" />
        <path d="M44,22 L54,36 L48,38 L39,24 Z" fill="#FFFFFF" />
        <rect x="4" y="41" width="58" height="9" rx="4" fill="#FFFFFF" />
        <line x1="6" y1="46" x2="60" y2="46" stroke="#CBD5E1" strokeWidth="1" />
        <rect x="6" y="49" width="54" height="3" rx="1.5" fill="#0F172A" />
      </g>

      {/* RIGHT SHOE (Angled 35° Outward) */}
      <g transform="translate(216, 544)">
        <path d="M6,4 L42,2 L52,24 L8,28 Z" fill="#14171F" stroke="#2D3340" strokeWidth="1" />
        <path d="M6,22 L52,18 C68,22 86,28 90,39 L6,43 Z" fill="#151821" />
        <path d="M62,24 C76,26 88,32 90,40 L60,41 Z" fill="#F8FAFC" />
        <path d="M26,22 L52,36 L42,38 L20,26 Z" fill="#FFFFFF" />
        <line x1="38" y1="14" x2="48" y2="10" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="44" y1="20" x2="54" y2="16" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="50" y1="25" x2="60" y2="21" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="4" y="39" width="88" height="9" rx="4" fill="#FFFFFF" />
        <line x1="6" y1="44" x2="90" y2="44" stroke="#CBD5E1" strokeWidth="1" />
        <rect x="6" y="47" width="84" height="3" rx="1.5" fill="#0F172A" />
      </g>

      {/* ============================================================
          4. SLIM-FIT DISTRESSED DESIGNER DENIM JEANS
         ============================================================ */}
      <g>
        <path
          d="M158,424 L208,424 L201,554 L154,554 C150,510 154,468 158,424 Z"
          fill="url(#denimLegGrad)"
        />
        <path
          d="M210,424 L258,424 C262,468 260,510 256,552 L214,552 Z"
          fill="url(#denimLegGrad)"
        />
        <path d="M158,418 L258,418 L258,446 L209,454 L158,446 Z" fill="url(#denimLegGrad)" />
        <line x1="209" y1="422" x2="209" y2="452" stroke="#0F172A" strokeWidth="2.2" />

        {/* Distressed Denim Whiskers & Knee Creases */}
        <g stroke="#CBD5E1" strokeWidth="1.4" strokeLinecap="round" opacity="0.52">
          <line x1="163" y1="450" x2="195" y2="454" />
          <line x1="161" y1="460" x2="191" y2="462" />
          <line x1="163" y1="486" x2="197" y2="484" />
          <line x1="165" y1="494" x2="193" y2="493" />
          <line x1="159" y1="526" x2="195" y2="529" />
          <line x1="161" y1="536" x2="193" y2="538" />

          <line x1="221" y1="454" x2="253" y2="450" />
          <line x1="223" y1="462" x2="255" y2="459" />
          <line x1="219" y1="484" x2="253" y2="487" />
          <line x1="223" y1="493" x2="251" y2="494" />
          <line x1="219" y1="528" x2="253" y2="526" />
          <line x1="221" y1="537" x2="251" y2="536" />
        </g>

        <path d="M154,544 Q178,550 201,544" fill="none" stroke="#0F172A" strokeWidth="3" />
        <path d="M214,542 Q236,548 256,542" fill="none" stroke="#0F172A" strokeWidth="3" />
      </g>

      {/* ============================================================
          5. STREETWEAR EXECUTIVE HOODIE, CHEST LOGO & SMARTPHONE
         ============================================================ */}
      <g>
        {/* Bunched Hood Collar Around Neck */}
        <path
          d="M144,296 C138,272 282,272 276,296 L284,316 L136,316 Z"
          fill="#1A1D24"
          stroke="#2E3340"
          strokeWidth="1.5"
        />
        <path
          d="M156,298 Q210,318 264,298"
          fill="none"
          stroke="#101217"
          strokeWidth="4"
        />

        {/* Main Hoodie Torso */}
        <path
          d="M144,302 C166,292 254,292 276,302 L266,426 C232,434 188,434 154,426 Z"
          fill="url(#hoodieBodyGrad)"
        />

        {/* Ribbed Waistband Hem */}
        <path
          d="M154,416 C188,423 232,423 266,416 L264,432 C232,439 188,439 156,432 Z"
          fill="#15171D"
          stroke="#252934"
          strokeWidth="1"
        />

        {/* Kangaroo Front Pocket */}
        <path
          d="M168,376 L252,376 L258,415 C230,420 190,420 162,415 Z"
          fill="#1D2027"
          stroke="#2E3340"
          strokeWidth="1.2"
        />

        {/* White Mascot Emblem Printed on Left Chest (Exact Detail from Video) */}
        <g transform="translate(182, 336)" opacity="0.92">
          <path
            d="M4,6 C-1,0 0,-5 6,-4 C9,-3 10,0 12,2 L16,2 C18,0 19,-3 22,-4 C28,-5 29,0 24,6 C26,11 23,18 14,19 C5,18 2,11 4,6 Z"
            fill="#F8FAFC"
          />
          <circle cx="10.5" cy="9" r="1.6" fill="#181A20" />
          <circle cx="17.5" cy="9" r="1.6" fill="#181A20" />
          <ellipse cx="14" cy="14" rx="2.4" ry="1.6" fill="#181A20" />
        </g>

        {/* Hoodie Drawstrings */}
        <path
          d="M196,304 C194,324 195,340 197,356"
          fill="none"
          stroke="#F1F5F9"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M224,304 C226,322 225,336 223,350"
          fill="none"
          stroke="#F1F5F9"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Level 3+ Luxury Gold Cuban Link Chain */}
        {level >= 3 && (
          <path
            d="M178,302 Q210,338 242,302"
            fill="none"
            stroke="url(#goldChainGrad)"
            strokeWidth="5"
            strokeDasharray="6 3"
            strokeLinecap="round"
          />
        )}

        {/* VIEWER'S RIGHT ARM (Relaxed with Hand Tucked in Hoodie Pocket) */}
        <path
          d="M272,304 C294,328 298,364 282,396 L254,406 L248,384 L266,366 L260,324 Z"
          fill="url(#sleeveLeftGrad)"
        />
        <ellipse cx="252" cy="396" rx="9.5" ry="7.5" fill={furMid} />

        {/* VIEWER'S LEFT ARM (Bent Holding Smartphone at Chest Level) */}
        <path
          d="M148,304 C122,330 116,368 132,396 C144,410 176,398 198,386 L192,364 C172,370 156,372 152,360 L158,322 Z"
          fill="url(#sleeveLeftGrad)"
        />
        <path d="M132,356 Q144,364 152,358" fill="none" stroke="#475569" strokeWidth="1.5" opacity="0.5" />
        <path d="M136,374 Q150,380 158,372" fill="none" stroke="#475569" strokeWidth="1.5" opacity="0.5" />

        {/* SLEEK SMARTPHONE IN HAND */}
        <g transform="translate(206, 338) rotate(10)">
          <rect
            x="0"
            y="0"
            width="28"
            height="48"
            rx="5"
            fill="#94A3B8"
            stroke="#E2E8F0"
            strokeWidth="1.2"
          />
          <rect x="1.5" y="1.5" width="25" height="45" rx="4" fill="#64748B" />
          <rect x="4" y="4" width="11" height="13" rx="3" fill="#475569" stroke="#CBD5E1" strokeWidth="0.6" />
          <circle cx="7.2" cy="7.2" r="2" fill="#0F172A" />
          <circle cx="7.2" cy="13.2" r="2" fill="#0F172A" />
          <circle cx="11.8" cy="10.2" r="2" fill="#0F172A" />
        </g>

        {/* Sculpted 3D Fingers Wrapping the Smartphone */}
        <g fill={furLight} stroke={furShadow} strokeWidth="1">
          <rect x="195" y="356" width="13" height="7" rx="3.5" transform="rotate(-12 195 356)" />
          <rect x="220" y="356" width="14" height="6.5" rx="3.2" transform="rotate(8 220 356)" />
          <rect x="218" y="364" width="15" height="6.5" rx="3.2" transform="rotate(8 218 364)" />
          <rect x="215" y="372" width="13" height="6" rx="3" transform="rotate(8 215 372)" />
        </g>
      </g>

      {/* ============================================================
          6. OVERSIZED 3D SCULPTED STREET-RAT MASCOT HEAD
             (Angular Cheekbones, Tall Flared Ears, Smoky 3D Eyes & Long Sculpted Muzzle)
         ============================================================ */}
      <g filter="url(#headDropShadow)">
        {/* --- TALL FLARED 3D EARS (Reaching high in viewBox so max-tap touches the coin balance!) --- */}
        {/* LEFT EAR (Viewer's Left — Flared High & Wide) */}
        <g
          transform={
            isTapped
              ? 'translate(150, 120) rotate(-3.5) translate(-150, -120)'
              : undefined
          }
        >
          {/* Outer Sculpted Ear */}
          <path
            d="M 154 114
               C 118 46, 56 14, 34 26
               C 16 38, 34 114, 68 158
               C 92 188, 124 196, 146 184 Z"
            fill="url(#ratHead3D)"
          />
          {/* Deep Warm Inner Ear Cavity */}
          <path
            d="M 144 124
               C 114 64, 64 36, 48 46
               C 36 56, 50 116, 78 152
               C 98 176, 122 182, 140 172 Z"
            fill="url(#innerEarLeft)"
          />
          {/* Inner Ear Cartilage Ridge & Shadow */}
          <path
            d="M 136 146 C 110 112, 82 116, 92 152 C 98 168, 118 174, 136 166 Z"
            fill="#6E4E4A"
            opacity="0.48"
          />
          {/* Top Rim Specular Edge */}
          <path
            d="M 150 110 C 116 46, 58 18, 38 28"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.82"
          />
        </g>

        {/* RIGHT EAR (Viewer's Right — Flared High with Signature V-Notch Cut!) */}
        <g
          transform={
            isTapped
              ? 'translate(270, 120) rotate(3.5) translate(-270, -120)'
              : undefined
          }
        >
          {/* Outer Sculpted Ear with Street Battle Notch */}
          <path
            d="M 266 114
               C 298 54, 342 24, 368 24
               L 356 46
               L 378 38
               C 396 52, 382 118, 352 158
               C 328 188, 296 196, 274 184 Z"
            fill="url(#ratHead3D)"
          />
          {/* Deep Warm Inner Ear Cavity */}
          <path
            d="M 276 124
               C 304 68, 348 42, 366 52
               C 378 64, 366 118, 342 152
               C 322 176, 298 182, 280 172 Z"
            fill="url(#innerEarRight)"
          />
          {/* Inner Ear Cartilage Fold */}
          <path
            d="M 284 146 C 310 112, 338 116, 328 152 C 322 168, 302 174, 284 166 Z"
            fill="#6E4E4A"
            opacity="0.48"
          />
          {/* Top Rim Specular Edge */}
          <path
            d="M 270 110 C 300 54, 340 26, 364 25"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.82"
          />
          {/* Optional Golden Ear Tag on Level 5+ */}
          {level >= 5 && (
            <circle
              cx="368"
              cy="118"
              r="6"
              fill="url(#goldChainGrad)"
              stroke="#FEF08A"
              strokeWidth="1.2"
            />
          )}
        </g>

        {/* --- SCULPTED 3D CRANIUM, ANGULAR CHEEKBONES & TAPERED JAW --- */}
        <path
          d="M 210 72
             C 266 72, 298 108, 296 162
             C 306 198, 298 238, 270 266
             C 250 286, 236 312, 210 316
             C 184 312, 170 286, 150 266
             C 122 238, 114 198, 124 162
             C 122 108, 154 72, 210 72 Z"
          fill="url(#ratHead3D)"
        />

        {/* Sculpted Crown Fur Tuft */}
        <path
          d="M 198 74 C 204 56, 214 56, 215 72 C 222 60, 232 62, 226 76 Z"
          fill={furHighlight}
        />

        {/* Cheekbone & Temple 3D Contour Shading */}
        <path
          d="M 126 196 C 122 228, 140 256, 166 274"
          fill="none"
          stroke={furShadow}
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.42"
        />
        <path
          d="M 294 196 C 298 228, 280 256, 254 274"
          fill="none"
          stroke={furShadow}
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.42"
        />

        {/* --- 3D NASAL BRIDGE & ELONGATED SCULPTED SNOUT --- */}
        <path
          d="M 182 172
             C 194 162, 226 162, 238 172
             C 256 210, 266 262, 246 294
             C 230 315, 190 315, 174 294
             C 154 262, 164 210, 182 172 Z"
          fill="url(#ratSnout3D)"
        />
        {/* Nasal Bridge Highlight Ridge */}
        <path
          d="M 196 168 L 190 246 L 230 246 L 224 168 Z"
          fill="url(#nasalBridgeGrad)"
          opacity="0.65"
        />

        {/* --- DEEP SMOKY 3D EXPRESSIVE EYES (Like Video Mascot!) --- */}
        {/* Left Smoky Eye Socket */}
        <ellipse
          cx="166"
          cy="184"
          rx="27"
          ry="32"
          transform="rotate(-8 166 184)"
          fill="url(#eyeSocketShadow)"
        />
        {/* Right Smoky Eye Socket */}
        <ellipse
          cx="254"
          cy="184"
          rx="26"
          ry="31"
          transform="rotate(8 254 184)"
          fill="url(#eyeSocketShadow)"
        />

        {/* Left Glossy 3D Eyeball */}
        <ellipse
          cx="167"
          cy="185"
          rx="20"
          ry={isTapped ? 25 : 23.5}
          transform="rotate(-8 167 185)"
          fill="url(#eyeBall3D)"
        />
        {/* Left Eye Specular Studio Catchlights */}
        <ellipse cx="161" cy="174" rx="5.5" ry="7.2" transform="rotate(-14 161 174)" fill="#FFFFFF" opacity="0.94" />
        <circle cx="174" cy="195" r="2.4" fill="#FFFFFF" opacity="0.78" />

        {/* Right Glossy 3D Eyeball */}
        <ellipse
          cx="253"
          cy="185"
          rx="19.5"
          ry={isTapped ? 24.5 : 23}
          transform="rotate(8 253 185)"
          fill="url(#eyeBall3D)"
        />
        {/* Right Eye Specular Studio Catchlights */}
        <ellipse cx="247" cy="174" rx="5.2" ry="7" transform="rotate(-12 247 174)" fill="#FFFFFF" opacity="0.94" />
        <circle cx="260" cy="195" r="2.4" fill="#FFFFFF" opacity="0.78" />

        {/* Sculpted Confident Street-Boss Brow Ridges */}
        <path
          d={
            isTapped
              ? 'M 138 152 Q 166 142 192 158'
              : 'M 138 156 Q 166 148 192 162'
          }
          fill="none"
          stroke={furDeep}
          strokeWidth="4.2"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d={
            isTapped
              ? 'M 282 152 Q 254 142 228 158'
              : 'M 282 156 Q 254 148 228 162'
          }
          fill="none"
          stroke={furDeep}
          strokeWidth="4.2"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Whisker Follicle Dots on Muzzle */}
        <g fill={furDeep} opacity="0.45">
          <circle cx="168" cy="256" r="1.8" />
          <circle cx="164" cy="268" r="1.8" />
          <circle cx="170" cy="278" r="1.8" />
          <circle cx="252" cy="256" r="1.8" />
          <circle cx="256" cy="268" r="1.8" />
          <circle cx="250" cy="278" r="1.8" />
        </g>

        {/* Subtle Mouth Line Under Snout */}
        <path
          d="M 190 299 Q 210 307 232 297"
          fill="none"
          stroke="#1E293B"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* --- GIANT GLOSSY 3D SCULPTED NOSE TIP (Exact Hero Detail from Video!) --- */}
        <g transform="translate(210, 266)">
          <ellipse cx="0" cy="11" rx="31" ry="22" fill="#0F172A" opacity="0.32" />
          <path
            d="M -30 -6
               C -30 -25, 30 -25, 30 -6
               C 32 13, 17 26, 0 26
               C -17 26, -32 13, -30 -6 Z"
            fill="url(#glossyNose3D)"
          />
          {/* Sculpted Nostrils */}
          <ellipse cx="-12.5" cy="6.5" rx="6" ry="3.8" transform="rotate(25 -12.5 6.5)" fill="#000000" opacity="0.9" />
          <ellipse cx="12.5" cy="6.5" rx="6" ry="3.8" transform="rotate(-25 12.5 6.5)" fill="#000000" opacity="0.9" />
          {/* Wet Studio Specular Highlight */}
          <ellipse cx="-7" cy="-10" rx="12.5" ry="5.5" transform="rotate(-12 -7 -10)" fill="#FFFFFF" opacity="0.68" />
          <circle cx="12" cy="-7" r="3" fill="#FFFFFF" opacity="0.38" />
        </g>

        {/* --- SLEEK TRANSLUCENT RAT WHISKERS --- */}
        <g stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.48">
          <path d="M 166 256 Q 116 248 86 258" fill="none" />
          <path d="M 162 268 Q 112 268 80 282" fill="none" />
          <path d="M 168 278 Q 122 284 94 300" fill="none" />
          <path d="M 254 256 Q 304 248 334 258" fill="none" />
          <path d="M 258 268 Q 308 268 340 282" fill="none" />
          <path d="M 252 278 Q 298 284 326 300" fill="none" />
        </g>

        {/* Optional Royal Crown for Level 8+ */}
        {level >= 8 && (
          <g transform="translate(175, 34)">
            <polygon
              points="8,38 2,10 22,24 35,2 48,24 68,10 62,38"
              fill="url(#goldChainGrad)"
              stroke="#FEF08A"
              strokeWidth="1.8"
            />
            <circle cx="35" cy="24" r="3.5" fill="#EF4444" />
            <circle cx="18" cy="28" r="2.5" fill="#38BDF8" />
            <circle cx="52" cy="28" r="2.5" fill="#38BDF8" />
          </g>
        )}
      </g>
    </svg>
  );
};

/**
 * Close-up Head & Shoulders Portrait of the Bespoke 3D SVG Rat Mascot
 * Used in the Top Bar Avatar and Bottom Navigation Bar center button (matching the reference video!).
 */
export const RatAvatarPortraitSvg: React.FC<{ level?: number; className?: string }> = ({
  level = 1,
  className = 'w-full h-full',
}) => {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-b from-[#334155] via-[#1E293B] to-[#0F172A] ${className}`}>
      <div className="w-[150%] h-[185%] -ml-[25%] -mt-[6%]">
        <MasterpieceRatCharacterSvg level={level} />
      </div>
    </div>
  );
};

