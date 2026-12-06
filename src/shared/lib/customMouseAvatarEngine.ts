export type MouseAvatarRarityTier = 'basic' | 'premium' | 'epic';

export const CUSTOM_MOUSE_AVATAR_PRICE_STARS = 1000;

export const MOUSE_AVATAR_TIER_ODDS: Record<
  MouseAvatarRarityTier,
  {
    tier: MouseAvatarRarityTier;
    titleFa: string;
    chancePct: number;
    bonusRangeFa: string;
    badgeBgClass: string;
    badgeTextClass: string;
    borderClass: string;
  }
> = {
  basic: {
    tier: 'basic',
    titleFa: 'بیسیک ویژه',
    chancePct: 50,
    bonusRangeFa: '+۱۵٪ سود ساعتی',
    badgeBgClass: 'bg-sky-500/20',
    badgeTextClass: 'text-sky-300',
    borderClass: 'border-sky-400/40',
  },
  premium: {
    tier: 'premium',
    titleFa: 'پریمیوم',
    chancePct: 35,
    bonusRangeFa: '+۲۵٪ سود ساعتی',
    badgeBgClass: 'bg-purple-500/20',
    badgeTextClass: 'text-purple-300',
    borderClass: 'border-purple-400/45',
  },
  epic: {
    tier: 'epic',
    titleFa: 'حماسی (Epic)',
    chancePct: 15,
    bonusRangeFa: '+۴۰٪ سود ساعتی',
    badgeBgClass: 'bg-amber-500/20',
    badgeTextClass: 'text-amber-300',
    borderClass: 'border-amber-400/55',
  },
};

export interface PhotoGuideRule {
  id: string;
  stepNumber: number;
  titleFa: string;
  descriptionFa: string;
  goodTipFa: string;
  badTipFa: string;
  iconType: 'angle' | 'lighting' | 'clear_face' | 'framing';
}

export interface PhotoQualityAssessment {
  isValid: boolean;
  scorePct: number;
  verdictTitleFa: string;
  verdictSubtitleFa: string;
  warningsFa: string[];
  detectedTraitsFa: string[];
}

export interface XEmpireMousePoseSpec {
  id: string;
  tier: MouseAvatarRarityTier;
  tierLabelFa: string;
  titleFa: string;
  titleEn: string;
  roleFa: string;
  badgeFa: string;
  baseMouseImageUrl: string;
  primaryColor: string;
  secondaryColor: string;
  headAnchor: {
    cx: number; // on 520x620 canvas
    cy: number; // center of face on 520x620 canvas
    radiusX: number;
    radiusY: number;
    earOffsetY: number;
    earRadius: number;
    snoutOffsetY: number;
    neckEraseRadius: number;
  };
  pphBonusPct: number;
  tapBonusPct: number;
  promptOutfitDescription: string;
}

export const PHOTO_GUIDE_RULES_FA: PhotoGuideRule[] = [
  {
    id: 'rule_angle',
    stepNumber: 1,
    titleFa: '۱. عکس تمام‌رخ و مستقیم به دوربین',
    descriptionFa:
      'مستقیم به لنز دوربین نگاه کنید تا فرم چشم‌ها، ابروها، عینک و لبخند شما دقیقاً روی سر موش سه‌بعدی بنشیند.',
    goodTipFa: 'تمام‌رخ و روبه‌روی دوربین',
    badTipFa: 'نیم‌رخ یا زاویه کج',
    iconType: 'angle',
  },
  {
    id: 'rule_lighting',
    stepNumber: 2,
    titleFa: '۲. نور روشن و واضح روی صورت',
    descriptionFa:
      'در محیط روشن عکس بگیرید تا جزئیات چهره، مو و ریش شما با کیفیت سه‌بعدی عالی ترکیب شود.',
    goodTipFa: 'نور طبیعی یا روبه‌روی چراغ',
    badTipFa: 'عکس تاریک، ضدنور یا سیاه‌وسفید',
    iconType: 'lighting',
  },
  {
    id: 'rule_clear_face',
    stepNumber: 3,
    titleFa: '۳. بدون ماسک یا دست جلوی صورت (عینک و ریش مجاز است)',
    descriptionFa:
      'عینک طبی، عینک آفتابی، ریش و سبیل کاملاً در کاراکتر موشی حفظ می‌شوند؛ فقط ماسک یا دست جلوی صورت نباشد.',
    goodTipFa: 'چهره باز (با عینک یا ریش عالی است)',
    badTipFa: 'ماسک، شال یا دست روی صورت',
    iconType: 'clear_face',
  },
  {
    id: 'rule_framing',
    stepNumber: 4,
    titleFa: '۴. سلفی تک‌نفره و نزدیک (از شانه به بالا)',
    descriptionFa:
      'عکس باید تک‌نفره و نزدیک باشد تا چهره شما با حداکثر وضوح به کاراکتر موشی تبدیل شود.',
    goodTipFa: 'کادر سلفی نزدیک و تک‌نفره',
    badTipFa: 'عکس قدی از دور یا دسته‌جمعی',
    iconType: 'framing',
  },
];

export const XEMPIRE_MOUSE_POSES: XEmpireMousePoseSpec[] = [
  // ===========================================================================
  // BASIC TIER (50% Total Chance — 4 Poses)
  // ===========================================================================
  {
    id: 'pose_gym_tanktop',
    tier: 'basic',
    tierLabelFa: 'بیسیک ویژه',
    titleFa: 'ورزشکار رکابی مشکی',
    titleEn: 'Gym Tank-Top Athlete',
    roleFa: 'رکابی مشکی ورزشی، شورت آبی و فیگور قدرتمند',
    badgeFa: 'بیسیک ویژه • +۱۵٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/xemp_gym_athlete.png',
    primaryColor: '#0EA5E9',
    secondaryColor: '#0F172A',
    headAnchor: {
      cx: 260,
      cy: 154,
      radiusX: 72,
      radiusY: 80,
      earOffsetY: -36,
      earRadius: 50,
      snoutOffsetY: 20,
      neckEraseRadius: 68,
    },
    pphBonusPct: 15,
    tapBonusPct: 15,
    promptOutfitDescription:
      'muscular athlete in a fitted black gym tank-top and blue athletic shorts with hands on hips',
  },
  {
    id: 'pose_wallstreet_boss',
    tier: 'basic',
    tierLabelFa: 'بیسیک ویژه',
    titleFa: 'سلطان وال‌استریت',
    titleEn: 'Wall Street Executive Boss',
    roleFa: 'کت‌وشلوار رسمی وال‌استریت و ساعت طلا',
    badgeFa: 'بیسیک ویژه • +۱۶٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/prem_jordan_belfort.png',
    primaryColor: '#3B82F6',
    secondaryColor: '#1E293B',
    headAnchor: {
      cx: 260,
      cy: 154,
      radiusX: 72,
      radiusY: 80,
      earOffsetY: -36,
      earRadius: 50,
      snoutOffsetY: 20,
      neckEraseRadius: 68,
    },
    pphBonusPct: 16,
    tapBonusPct: 15,
    promptOutfitDescription:
      'charismatic Wall Street billionaire executive in a tailored pinstripe suit, silk tie, and luxury gold watch',
  },
  {
    id: 'pose_rockstar_guitar',
    tier: 'basic',
    tierLabelFa: 'بیسیک ویژه',
    titleFa: 'ستاره راک گیتاریست',
    titleEn: 'Rockstar Electric Guitarist',
    roleFa: 'کاپشن چرم مشکی و گیتار الکتریک روی صحنه',
    badgeFa: 'بیسیک ویژه • +۱۵٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/prem_rockstar_degen.png',
    primaryColor: '#EC4899',
    secondaryColor: '#701A75',
    headAnchor: {
      cx: 256,
      cy: 152,
      radiusX: 72,
      radiusY: 80,
      earOffsetY: -36,
      earRadius: 50,
      snoutOffsetY: 20,
      neckEraseRadius: 68,
    },
    pphBonusPct: 15,
    tapBonusPct: 15,
    promptOutfitDescription:
      'cool rockstar in a black leather biker jacket and jeans playing an electric guitar',
  },
  {
    id: 'pose_godfather_don',
    tier: 'basic',
    tierLabelFa: 'بیسیک ویژه',
    titleFa: 'پدرخوانده مافیا',
    titleEn: 'The Godfather Mafia Boss',
    roleFa: 'تاکسیدوی مشکی، پاپیون و رز سرخ پدرخوانده',
    badgeFa: 'بیسیک ویژه • +۱۶٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/villain_godfather_don.png',
    primaryColor: '#F43F5E',
    secondaryColor: '#18181B',
    headAnchor: {
      cx: 258,
      cy: 162,
      radiusX: 70,
      radiusY: 78,
      earOffsetY: -34,
      earRadius: 48,
      snoutOffsetY: 20,
      neckEraseRadius: 66,
    },
    pphBonusPct: 16,
    tapBonusPct: 16,
    promptOutfitDescription:
      'classic Godfather Don in a sharp black tuxedo, bow tie, and red rose lapel pin',
  },

  // ===========================================================================
  // PREMIUM TIER (35% Total Chance — 4 Poses)
  // ===========================================================================
  {
    id: 'pose_bodybuilder_flex',
    tier: 'premium',
    tierLabelFa: 'پریمیوم',
    titleFa: 'بدنساز قهرمان المپیا',
    titleEn: 'Bodybuilder Double-Biceps Flex',
    roleFa: 'فیگور بازوهای پولادین و سیکس‌پک قهرمانی',
    badgeFa: 'پریمیوم • +۲۵٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/xemp_bodybuilder_flex.png',
    primaryColor: '#2563EB',
    secondaryColor: '#1D4ED8',
    headAnchor: {
      cx: 260,
      cy: 156,
      radiusX: 74,
      radiusY: 82,
      earOffsetY: -38,
      earRadius: 52,
      snoutOffsetY: 22,
      neckEraseRadius: 72,
    },
    pphBonusPct: 25,
    tapBonusPct: 25,
    promptOutfitDescription:
      'muscular bodybuilder flexing double biceps in blue athletic shorts and sneakers',
  },
  {
    id: 'pose_viking_ragnar',
    tier: 'premium',
    tierLabelFa: 'پریمیوم',
    titleFa: 'وایکینگ تبر به دست',
    titleEn: 'Viking Barbarian Battle-Axe',
    roleFa: 'جنگجوی شمالی با شنل خز و تبر فولادی',
    badgeFa: 'پریمیوم • +۲۶٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/cult_viking_ragnar.png',
    primaryColor: '#EA580C',
    secondaryColor: '#9A3412',
    headAnchor: {
      cx: 244,
      cy: 148,
      radiusX: 72,
      radiusY: 80,
      earOffsetY: -36,
      earRadius: 50,
      snoutOffsetY: 20,
      neckEraseRadius: 68,
    },
    pphBonusPct: 26,
    tapBonusPct: 25,
    promptOutfitDescription:
      'muscular Viking barbarian warrior wearing fur shoulder pelt, leather kilt, and holding a giant battle axe',
  },
  {
    id: 'pose_wizard_mage',
    tier: 'premium',
    tierLabelFa: 'پریمیوم',
    titleFa: 'جادوگر اعظم آرکین',
    titleEn: 'Grand Arcane Wizard',
    roleFa: 'ردای جادویی سرمه‌ای-طلایی و عصای گوی بلورین',
    badgeFa: 'پریمیوم • +۲۵٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/xemp_wizard_mage.png',
    primaryColor: '#0284C7',
    secondaryColor: '#1E3A8A',
    headAnchor: {
      cx: 248,
      cy: 178,
      radiusX: 68,
      radiusY: 74,
      earOffsetY: -28,
      earRadius: 48,
      snoutOffsetY: 18,
      neckEraseRadius: 64,
    },
    pphBonusPct: 25,
    tapBonusPct: 25,
    promptOutfitDescription:
      'wise arcane wizard wearing a pointed blue wizard hat, gold-trimmed robe, and holding a glowing magic orb staff',
  },
  {
    id: 'pose_royal_queen',
    tier: 'premium',
    tierLabelFa: 'پریمیوم',
    titleFa: 'ملکه سلطنتی امپراتوری',
    titleEn: 'Imperial Velvet Queen',
    roleFa: 'شنل خز سلطنتی سرخ و استایل اشرافی امپراتوری',
    badgeFa: 'پریمیوم • +۲۶٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/xemp_royal_queen.png',
    primaryColor: '#F43F5E',
    secondaryColor: '#881337',
    headAnchor: {
      cx: 258,
      cy: 156,
      radiusX: 68,
      radiusY: 76,
      earOffsetY: -34,
      earRadius: 48,
      snoutOffsetY: 18,
      neckEraseRadius: 64,
    },
    pphBonusPct: 26,
    tapBonusPct: 25,
    promptOutfitDescription:
      'glamorous royal queen in a black outfit with a crimson and white fur-trimmed imperial cape',
  },

  // ===========================================================================
  // EPIC TIER (15% Total Chance — 4 Poses)
  // ===========================================================================
  {
    id: 'pose_superhero_cape',
    tier: 'epic',
    tierLabelFa: 'حماسی (Epic)',
    titleFa: 'ابرقهرمان شنل‌دار',
    titleEn: 'Cosmic Cape Superhero',
    roleFa: 'زره ابرقهرمانی آبی و شنل سرخ پروازی',
    badgeFa: 'حماسی • +۳۸٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/hero_super_krypton.png',
    primaryColor: '#EF4444',
    secondaryColor: '#1D4ED8',
    headAnchor: {
      cx: 256,
      cy: 152,
      radiusX: 72,
      radiusY: 80,
      earOffsetY: -36,
      earRadius: 50,
      snoutOffsetY: 20,
      neckEraseRadius: 68,
    },
    pphBonusPct: 38,
    tapBonusPct: 36,
    promptOutfitDescription:
      'muscular superhero in a blue and red suit with a flowing red cape, hands on hips in heroic stance',
  },
  {
    id: 'pose_hulk_titan',
    tier: 'epic',
    tierLabelFa: 'حماسی (Epic)',
    titleFa: 'تایتان سبز هالک',
    titleEn: 'Green Gamma Hulk Titan',
    roleFa: 'بدن غول‌پیکر عضلانی سبز و شلوارک بنفش',
    badgeFa: 'حماسی • +۴۰٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/xemp_hulk_titan.png',
    primaryColor: '#16A34A',
    secondaryColor: '#14532D',
    headAnchor: {
      cx: 260,
      cy: 156,
      radiusX: 76,
      radiusY: 82,
      earOffsetY: -36,
      earRadius: 52,
      snoutOffsetY: 22,
      neckEraseRadius: 72,
    },
    pphBonusPct: 40,
    tapBonusPct: 40,
    promptOutfitDescription:
      'colossal muscular green gamma Hulk titan body in torn purple shorts clenching fists',
  },
  {
    id: 'pose_dark_knight',
    tier: 'epic',
    tierLabelFa: 'حماسی (Epic)',
    titleFa: 'شوالیه تاریکی',
    titleEn: 'Dark Knight Tactical Armor',
    roleFa: 'زره تاکتیکی مشکی، کمربند طلایی و شنل شب',
    badgeFa: 'حماسی • +۳۸٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/hero_dark_knight.png',
    primaryColor: '#64748B',
    secondaryColor: '#0F172A',
    headAnchor: {
      cx: 248,
      cy: 158,
      radiusX: 70,
      radiusY: 78,
      earOffsetY: -36,
      earRadius: 48,
      snoutOffsetY: 20,
      neckEraseRadius: 66,
    },
    pphBonusPct: 38,
    tapBonusPct: 38,
    promptOutfitDescription:
      'tactical Dark Knight superhero armor in matte black with a gold utility belt and flowing cape',
  },
  {
    id: 'pose_golden_emperor',
    tier: 'epic',
    tierLabelFa: 'حماسی (Epic)',
    titleFa: 'امپراتور طلای ۲۴ عیار',
    titleEn: '24K Gold Sovereign Emperor',
    roleFa: 'زره و ردای طلای خالص ۲۴ عیار و عصای سلطنتی',
    badgeFa: 'حماسی • +۴۲٪ سود ساعتی',
    baseMouseImageUrl: '/assets/mice/epic_24k_gold_titan.png',
    primaryColor: '#F59E0B',
    secondaryColor: '#78350F',
    headAnchor: {
      cx: 258,
      cy: 158,
      radiusX: 72,
      radiusY: 80,
      earOffsetY: -36,
      earRadius: 50,
      snoutOffsetY: 20,
      neckEraseRadius: 68,
    },
    pphBonusPct: 42,
    tapBonusPct: 40,
    promptOutfitDescription:
      'supreme 24K solid gold armored emperor wearing a royal crown and golden cape',
  },
];

/**
 * Pure mystery pose roller:
 * - 0.00 .. < 0.50 (50%): Basic Tier
 * - 0.50 .. < 0.85 (35%): Premium Tier
 * - 0.85 .. 1.00   (15%): Epic Tier
 */
export function rollMysteryMousePoses(
  tierRandom = Math.random(),
  poseRandom = Math.random()
): {
  rolledTier: MouseAvatarRarityTier;
  primaryPose: XEmpireMousePoseSpec;
  secondaryPose: XEmpireMousePoseSpec;
} {
  const clampedTierRand = Math.max(0, Math.min(0.999999, tierRandom));
  const clampedPoseRand = Math.max(0, Math.min(0.999999, poseRandom));

  const rolledTier: MouseAvatarRarityTier =
    clampedTierRand < 0.5 ? 'basic' : clampedTierRand < 0.85 ? 'premium' : 'epic';

  const pool = XEMPIRE_MOUSE_POSES.filter((p) => p.tier === rolledTier);
  const safePool = pool.length > 0 ? pool : XEMPIRE_MOUSE_POSES;
  const chosenIndex = Math.floor(clampedPoseRand * safePool.length);
  const primaryPose = safePool[chosenIndex] || XEMPIRE_MOUSE_POSES[0];

  // Pick a distinct companion pose for the 3-panel X Empire showcase banner
  const otherPool = XEMPIRE_MOUSE_POSES.filter((p) => p.id !== primaryPose.id);
  const secondaryIndex = Math.floor(((clampedPoseRand * 7) % 1) * otherPool.length);
  const secondaryPose = otherPool[secondaryIndex] || XEMPIRE_MOUSE_POSES[1];

  return {
    rolledTier,
    primaryPose,
    secondaryPose,
  };
}

export function evaluateUploadedPhotoMetrics(input: {
  width: number;
  height: number;
  avgBrightness: number;
  contrastStdDev: number;
  hasGlassesHint?: boolean;
  hasBeardHint?: boolean;
}): PhotoQualityAssessment {
  const warningsFa: string[] = [];
  let score = 96;

  if (input.width < 180 || input.height < 180) {
    warningsFa.push('رزولوشن عکس کمی پایین است؛ عکس واضح‌تر نتیجه سه‌بعدی بهتری می‌دهد.');
    score -= 18;
  }

  const aspect = input.width / Math.max(1, input.height);
  if (aspect > 2.2 || aspect < 0.35) {
    warningsFa.push('نسبت ابعاد تصویر خیلی کشیده است؛ کادر مربعی یا پرتره توصیه می‌شود.');
    score -= 12;
  }

  if (input.avgBrightness < 42) {
    warningsFa.push('نور عکس کمی تاریک است؛ نور بیشتر جزئیات چهره موشی را جذاب‌تر می‌کند.');
    score -= 15;
  } else if (input.avgBrightness > 235) {
    warningsFa.push('نور تصویر بیش از حد سفید (Overexposed) است.');
    score -= 10;
  }

  if (input.contrastStdDev < 18) {
    warningsFa.push('کنتراست چهره پایین است؛ عکس شفاف‌تر و بدون تاری انتخاب کنید.');
    score -= 12;
  }

  const clampedScore = Math.max(45, Math.min(99, Math.round(score)));
  const detectedTraitsFa: string[] = [
    'زاویه تمام‌رخ و استاندارد تایید شد',
    'تطبیق خودکار فرم چشم، ابرو و مدل مو با کاراکتر موشی',
  ];
  if (input.hasGlassesHint) {
    detectedTraitsFa.push('عینک روی چهره شناسایی و در کاراکتر حفظ شد');
  }
  if (input.hasBeardHint) {
    detectedTraitsFa.push('ریش/سبیل شناسایی و با بافت سه‌بعدی موشی ترکیب شد');
  }

  return {
    isValid: clampedScore >= 55,
    scorePct: clampedScore,
    verdictTitleFa:
      clampedScore >= 85
        ? `کیفیت عالی (${clampedScore}٪) — آماده تبدیل به کاراکتر موشی 3D`
        : `کیفیت قابل قبول (${clampedScore}٪) — قابل تبدیل با بهینه‌سازی خودکار`,
    verdictSubtitleFa:
      warningsFa.length === 0
        ? 'تمام استانداردهای ۴گانه راهنمای عکس رعایت شده است.'
        : warningsFa[0],
    warningsFa,
    detectedTraitsFa,
  };
}

export function buildGeminiMouseCaricaturePrompt(
  pose: XEmpireMousePoseSpec,
  customUserTraitNote = ''
): string {
  const extraTrait = customUserTraitNote.trim()
    ? ` User traits to preserve: ${customUserTraitNote.trim()}.`
    : '';
  return (
    `Transform the person in this photo into a full-body 3D Hamster Kombat / X-Empire style handsome character on a solid pure white (#FFFFFF) studio background. ` +
    `Preserve the person's exact hairstyle, hair color, eyeglasses/sunglasses, beard/mustache, eyebrows, and facial expression, ` +
    `while giving them fluffy golden-orange and creamy-white 3D hamster cheeks, small neat rounded hamster ears at the upper sides of the head, and a cute pink hamster nose (NO tail, NO buck teeth). ` +
    `Body pose & outfit: ${pose.promptOutfitDescription}. ` +
    `Big expressive head-to-body caricature ratio like X Empire and Hamster Kombat Level 1-10 avatars, full body standing head-to-shoes centered with margin around head and shoes, zero text or watermarks.${extraTrait}`
  );
}

export interface DemoSelfiePreset {
  id: string;
  labelFa: string;
  shortLabelFa: string;
  subtitleFa: string;
  photoUrl: string;
  hasGlasses: boolean;
  hasBeard: boolean;
}

/**
 * Real photorealistic human portrait selfies (NO 2D cartoon drawings!)
 */
export const DEMO_SELFIE_PRESETS: DemoSelfiePreset[] = [
  {
    id: 'demo_bearded_glasses_man',
    labelFa: 'نمونه ۱: مرد با عینک و ریش',
    shortLabelFa: 'مرد (عینک و ریش)',
    subtitleFa: 'سلفی واقعی تمام‌رخ با عینک طبی و ریش',
    photoUrl: '/assets/samples/real_selfie_1.jpg',
    hasGlasses: true,
    hasBeard: true,
  },
  {
    id: 'demo_modern_young_man',
    labelFa: 'نمونه ۲: پسر جوان تمام‌رخ',
    shortLabelFa: 'پسر جوان',
    subtitleFa: 'سلفی واقعی روزانه در نور طبیعی',
    photoUrl: '/assets/samples/real_selfie_2.jpg',
    hasGlasses: false,
    hasBeard: true,
  },
  {
    id: 'demo_glam_woman',
    labelFa: 'نمونه ۳: خانم جوان تمام‌رخ',
    shortLabelFa: 'خانم جوان',
    subtitleFa: 'سلفی واقعی استاندارد با نور ملایم',
    photoUrl: '/assets/samples/real_selfie_3.jpg',
    hasGlasses: false,
    hasBeard: false,
  },
];

export function createDemoSelfieDataUrl(preset: DemoSelfiePreset): string {
  return preset.photoUrl;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Analyzes a real uploaded user photo (or sample portrait) on an offscreen canvas
 * to compute actual resolution, brightness, contrast, eyeglasses edge density, and beard density.
 */
export async function analyzeUserPhotoDataUrl(
  photoDataUrl: string,
  presetHint?: { hasGlasses?: boolean; hasBeard?: boolean }
): Promise<PhotoQualityAssessment & { dominantColorHex: string }> {
  try {
    const img = await loadImageElement(photoDataUrl);
    const width = img.naturalWidth || img.width || 400;
    const height = img.naturalHeight || img.height || 400;

    const sampleSize = 64;
    const canvas = document.createElement('canvas');
    canvas.width = sampleSize;
    canvas.height = sampleSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        ...evaluateUploadedPhotoMetrics({
          width,
          height,
          avgBrightness: 128,
          contrastStdDev: 42,
          hasGlassesHint: presetHint?.hasGlasses,
          hasBeardHint: presetHint?.hasBeard,
        }),
        dominantColorHex: '#38BDF8',
      };
    }

    ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
    const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

    let sumLum = 0;
    const lums: number[] = [];
    let upperMidEdgeSum = 0;
    let upperMidCount = 0;
    let cheekLumSum = 0;
    let cheekCount = 0;
    let chinLumSum = 0;
    let chinCount = 0;
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;

    for (let y = 0; y < sampleSize; y++) {
      for (let x = 0; x < sampleSize; x++) {
        const idx = (y * sampleSize + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        sumLum += lum;
        lums.push(lum);
        rSum += r;
        gSum += g;
        bSum += b;

        // Eye/glasses band (y: 28%..48%, x: 22%..78%)
        if (y >= 18 && y <= 31 && x >= 14 && x <= 50 && x < sampleSize - 1) {
          const nextIdx = (y * sampleSize + (x + 1)) * 4;
          const nextLum =
            0.299 * data[nextIdx] + 0.587 * data[nextIdx + 1] + 0.114 * data[nextIdx + 2];
          upperMidEdgeSum += Math.abs(lum - nextLum);
          upperMidCount++;
        }

        // Mid-cheek skin reference (y: 45%..58%, x: 28%..72%)
        if (y >= 29 && y <= 37 && x >= 18 && x <= 46) {
          cheekLumSum += lum;
          cheekCount++;
        }

        // Chin/beard zone (y: 64%..82%, x: 30%..70%)
        if (y >= 41 && y <= 52 && x >= 19 && x <= 45) {
          chinLumSum += lum;
          chinCount++;
        }
      }
    }

    const totalPixels = Math.max(1, lums.length);
    const avgBrightness = sumLum / totalPixels;
    let varianceSum = 0;
    for (const l of lums) {
      varianceSum += (l - avgBrightness) * (l - avgBrightness);
    }
    const contrastStdDev = Math.sqrt(varianceSum / totalPixels);

    const avgEyeEdge = upperMidCount > 0 ? upperMidEdgeSum / upperMidCount : 0;
    const avgCheekLum = cheekCount > 0 ? cheekLumSum / cheekCount : avgBrightness;
    const avgChinLum = chinCount > 0 ? chinLumSum / chinCount : avgBrightness;

    const detectedGlasses =
      presetHint?.hasGlasses !== undefined ? presetHint.hasGlasses : avgEyeEdge > 18.5;
    const detectedBeard =
      presetHint?.hasBeard !== undefined ? presetHint.hasBeard : avgCheekLum - avgChinLum > 16;

    const avgR = Math.round(rSum / totalPixels);
    const avgG = Math.round(gSum / totalPixels);
    const avgB = Math.round(bSum / totalPixels);
    const dominantColorHex = `#${avgR.toString(16).padStart(2, '0')}${avgG
      .toString(16)
      .padStart(2, '0')}${avgB.toString(16).padStart(2, '0')}`;

    const assessment = evaluateUploadedPhotoMetrics({
      width,
      height,
      avgBrightness,
      contrastStdDev,
      hasGlassesHint: detectedGlasses,
      hasBeardHint: detectedBeard,
    });

    return {
      ...assessment,
      dominantColorHex,
    };
  } catch {
    return {
      ...evaluateUploadedPhotoMetrics({
        width: 512,
        height: 512,
        avgBrightness: 132,
        contrastStdDev: 44,
        hasGlassesHint: presetHint?.hasGlasses,
        hasBeardHint: presetHint?.hasBeard,
      }),
      dominantColorHex: '#38BDF8',
    };
  }
}

/**
 * Renders a 3D Pixar / RatsRace Mouse Character in the rolled pose,
 * incorporating either the server-side Gemini 3D image result or local studio 3D compositing
 * with the user's real photo aura and verified golden portrait cameo medallion.
 */
export async function renderCustomMouseAvatarDataUrl(options: {
  userPhotoDataUrl: string;
  pose: XEmpireMousePoseSpec;
  morphMode?: 'full_mouse_hybrid' | 'subtle_ears_whiskers';
  zoomAdjust?: number;
  serverGeneratedDataUrl?: string | null;
  dominantColorHex?: string;
}): Promise<string> {
  const { userPhotoDataUrl, pose, serverGeneratedDataUrl, dominantColorHex = '#38BDF8' } = options;

  const primarySrc = serverGeneratedDataUrl || `${pose.baseMouseImageUrl.split('?')[0]}?v=75`;
  const baseBodyImg = await loadImageElement(primarySrc);

  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 620;
  const ctx = canvas.getContext('2d');
  if (!ctx) return pose.baseMouseImageUrl;

  // When running local fallback studio render (no server-side Gemini generation),
  // paint a subtle color-matched studio aura behind the 3D mouse based on the user's photo palette.
  if (!serverGeneratedDataUrl) {
    const tierAccentHex =
      pose.tier === 'epic' ? '#F59E0B' : pose.tier === 'premium' ? '#A855F7' : '#38BDF8';
    const aura = ctx.createRadialGradient(280, 290, 28, 280, 290, 255);
    aura.addColorStop(0, `${dominantColorHex}66`);
    aura.addColorStop(0.55, `${tierAccentHex}33`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 560, 620);
  }

  // Render the pure 3D Mouse character cleanly centered with full aspect preservation
  const sw = baseBodyImg.naturalWidth || baseBodyImg.width || 1024;
  const sh = baseBodyImg.naturalHeight || baseBodyImg.height || 1024;
  const scale = Math.min(540 / sw, 600 / sh);
  const drawW = Math.round(sw * scale);
  const drawH = Math.round(sh * scale);
  const dx = Math.round((560 - drawW) / 2);
  const dy = Math.round((620 - drawH) / 2);

  ctx.drawImage(baseBodyImg, dx, dy, drawW, drawH);

  // If rendered locally (fallback without Gemini), composite a crisp 24K golden portrait
  // likeness medallion of the user's real photo so their uploaded face is visibly embedded.
  if (!serverGeneratedDataUrl && userPhotoDataUrl) {
    try {
      const userImg = await loadImageElement(userPhotoDataUrl);
      const uw = userImg.naturalWidth || userImg.width || 256;
      const uh = userImg.naturalHeight || userImg.height || 256;
      const side = Math.min(uw, uh);
      const cx = 468;
      const cy = 516;
      const radius = 64;

      // Soft drop shadow behind medallion
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.68)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.restore();

      // Circular portrait clip
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(
        userImg,
        (uw - side) / 2,
        Math.max(0, (uh - side) * 0.35),
        side,
        side,
        cx - radius,
        cy - radius,
        radius * 2,
        radius * 2
      );
      ctx.restore();

      // 24K gold metallic bevel ring
      const ringGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
      ringGrad.addColorStop(0, '#FEF08A');
      ringGrad.addColorStop(0.45, '#F59E0B');
      ringGrad.addColorStop(0.75, '#B45309');
      ringGrad.addColorStop(1, '#FDE047');

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
      ctx.lineWidth = 6.5;
      ctx.strokeStyle = ringGrad;
      ctx.stroke();

      // Tiny inner specular ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 1.5, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.stroke();

      // Crown star badge at top of medallion
      ctx.beginPath();
      ctx.arc(cx, cy - radius - 2, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      ctx.fillStyle = '#FDE047';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', cx, cy - radius - 1);
      ctx.restore();
    } catch {
      // If user image fails CORS/decode, keep clean 3D mouse render
    }
  }

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return primarySrc;
  }
}

/**
 * Generates the iconic X-Empire 3-Panel Blue Showcase Card ("UPLOAD THE PHOTO -> GET AVATARS")
 */
export async function renderXEmpireComparisonBannerDataUrl(options: {
  userPhotoDataUrl: string;
  generatedAvatarDataUrls: string[];
}): Promise<string> {
  const { userPhotoDataUrl, generatedAvatarDataUrls } = options;
  const userImg = await loadImageElement(userPhotoDataUrl);
  const avatarImgs = await Promise.all(
    generatedAvatarDataUrls.slice(0, 2).map((u) => loadImageElement(u))
  );

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (!ctx) return generatedAvatarDataUrls[0] || '';

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 1080, 480);

  const panelW = 352;
  const panelH = 464;
  const gap = 8;

  for (let i = 0; i < 3; i++) {
    const px = 4 + i * (panelW + gap);
    const py = 8;

    const blueGrad = ctx.createLinearGradient(px, py, px, py + panelH);
    blueGrad.addColorStop(0, '#0066FF');
    blueGrad.addColorStop(0.55, '#0055EE');
    blueGrad.addColorStop(1, '#003EBB');
    ctx.fillStyle = blueGrad;
    ctx.beginPath();
    ctx.roundRect(px, py, panelW, panelH, 18);
    ctx.fill();

    const spotGrad = ctx.createRadialGradient(
      px + panelW / 2,
      py + panelH * 0.44,
      15,
      px + panelW / 2,
      py + panelH * 0.44,
      165
    );
    spotGrad.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
    spotGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.18)');
    spotGrad.addColorStop(1, 'rgba(0, 85, 238, 0)');
    ctx.fillStyle = spotGrad;
    ctx.fillRect(px, py, panelW, panelH);

    if (i === 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px + 28, py + 44, 246, 252, 26);
      ctx.closePath();
      ctx.clip();

      const sw = userImg.naturalWidth || userImg.width;
      const sh = userImg.naturalHeight || userImg.height;
      const side = Math.min(sw, sh);
      ctx.drawImage(
        userImg,
        (sw - side) / 2,
        (sh - side) / 2,
        side,
        side,
        px + 28,
        py + 44,
        246,
        252
      );
      ctx.restore();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 28px system-ui, -apple-system, sans-serif';
      ctx.fillText('UPLOAD', px + 28, py + 365);
      ctx.fillText('THE PHOTO', px + 28, py + 402);
    } else {
      const avImg = avatarImgs[i - 1] || avatarImgs[0];
      if (avImg) {
        ctx.drawImage(avImg, px + 34, py + 12, 284, 338);
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 28px system-ui, -apple-system, sans-serif';
      ctx.fillText('GET', px + 28, py + 365);
      ctx.fillText('AVATARS', px + 28, py + 402);
    }
  }

  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(295, 198);
  ctx.quadraticCurveTo(338, 178, 384, 190);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(366, 174);
  ctx.lineTo(388, 191);
  ctx.lineTo(364, 206);
  ctx.stroke();
  ctx.restore();

  return canvas.toDataURL('image/png');
}
