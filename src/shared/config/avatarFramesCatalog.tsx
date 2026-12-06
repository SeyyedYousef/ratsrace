import React from 'react';
import { AvatarTier } from './traderAvatarsCatalog';

export interface AvatarFrameSpec {
  id: string;
  tier: AvatarTier;
  title_fa: string;
  title_en: string;
  subtitle_fa: string;
  story_fa: string;
  bonus_fa: string;
  pphBonusPct: number;
  tapBonusPct: number;
  unlockType: 'free_starter' | 'level' | 'lucky_box';
  unlockLevel?: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
  ornamentStyle:
    | 'bronze_rivet'
    | 'gold_bevel'
    | 'emerald_neon'
    | 'cyber_hex'
    | 'silver_crest'
    | 'sapphire_orbit'
    | 'ruby_flare'
    | 'titanium_gear'
    | 'mint_aurora'
    | 'obsidian_edge'
    | 'royal_laurel'
    | 'diamond_halo'
    | 'phoenix_wings'
    | 'viper_fangs'
    | 'samurai_crest'
    | 'bull_horns'
    | 'amethyst_crown'
    | 'poseidon_trident'
    | 'neon_glitch'
    | 'rose_gold_lace'
    | 'dragon_sovereign'
    | 'persepolis_wings'
    | 'blackhole_singularity'
    | 'valhalla_thor'
    | 'satoshi_genesis'
    | 'archangel_seraph'
    | 'pharaoh_nemes'
    | 'cyber_overlord'
    | 'infinity_gems'
    | 'king_of_rats'
    | 'carbon_stealth'
    | 'amber_honeycomb'
    | 'frost_crystal'
    | 'sakura_petal'
    | 'retro_arcade'
    | 'eclipse_solar'
    | 'thunder_volt'
    | 'emerald_serpent'
    | 'celestial_astrolabe'
    | 'crimson_katana'
    | 'phoenix_inferno'
    | 'prism_hologram'
    | 'aurora_borealis'
    | 'obsidian_crown'
    | 'chronos_clockwork';
}

export const AVATAR_FRAMES_CATALOG: AvatarFrameSpec[] = [
  // ===========================================================================
  // TIER 1: BASIC FRAMES (بیسیک — ۱۰ فریم)
  // ===========================================================================
  {
    id: 'frame_basic_starter_bronze',
    tier: 'basic',
    title_fa: 'قاب برنزی زیرزمین',
    title_en: 'Basement Bronze Frame',
    subtitle_fa: 'قاب پیش‌فرض شروع استخراج',
    story_fa: 'قاب فلزی مقاوم با پرچ‌های برنزی مخصوص تریدرهای تازه‌نفس زیرزمین.',
    bonus_fa: '+۲٪ سود ساعتی دائمی',
    pphBonusPct: 2,
    tapBonusPct: 1,
    unlockType: 'free_starter',
    unlockLevel: 1,
    primaryColor: '#D97706',
    secondaryColor: '#78350F',
    accentColor: '#FDE68A',
    glowColor: 'rgba(217,119,6,0.35)',
    ornamentStyle: 'bronze_rivet',
  },
  {
    id: 'frame_basic_gold_ring',
    tier: 'basic',
    title_fa: 'حلقه طلایی وال‌استریت',
    title_en: 'Wall Street Gold Ring',
    subtitle_fa: 'طوق طلای صیقل‌خورده با نگین الماس',
    story_fa: 'حلقه کلاسیک طلای ۲۴ عیار که نشان‌دهنده اولین برداشت سود موفق در بازار است.',
    bonus_fa: '+۴٪ سود ساعتی دائمی',
    pphBonusPct: 4,
    tapBonusPct: 2,
    unlockType: 'lucky_box',
    primaryColor: '#FBBF24',
    secondaryColor: '#B45309',
    accentColor: '#FEF08A',
    glowColor: 'rgba(251,191,36,0.45)',
    ornamentStyle: 'gold_bevel',
  },
  {
    id: 'frame_basic_emerald_pulse',
    tier: 'basic',
    title_fa: 'طوق زمردین نئون',
    title_en: 'Emerald Pulse Frame',
    subtitle_fa: 'سنگ زمرد سبز با درخشش کندل صعودی',
    story_fa: 'الهام‌گرفته از کندل‌های سبز پامپ بازار؛ نماد پورتفولیوی همیشه در سود.',
    bonus_fa: '+۵٪ سود ساعتی دائمی',
    pphBonusPct: 5,
    tapBonusPct: 3,
    unlockType: 'lucky_box',
    primaryColor: '#10B981',
    secondaryColor: '#065F46',
    accentColor: '#6EE7B7',
    glowColor: 'rgba(16,185,129,0.45)',
    ornamentStyle: 'emerald_neon',
  },
  {
    id: 'frame_basic_cyber_hex',
    tier: 'basic',
    title_fa: 'مدار شش‌ضلعی سایبری',
    title_en: 'Cyber Hex Frame',
    subtitle_fa: 'مدار نوری آبی کوانتومی',
    story_fa: 'طراحی‌شده برای الگوریتم‌نویسان و شکارچیان نقدینگی در صرافی‌های غیرمتمرکز.',
    bonus_fa: '+۵٪ سود ساعتی دائمی',
    pphBonusPct: 5,
    tapBonusPct: 3,
    unlockType: 'lucky_box',
    primaryColor: '#06B6D4',
    secondaryColor: '#155E75',
    accentColor: '#67E8F9',
    glowColor: 'rgba(6,182,212,0.45)',
    ornamentStyle: 'cyber_hex',
  },
  {
    id: 'frame_basic_silver_crest',
    tier: 'basic',
    title_fa: 'تاج نقره‌ای پلاتینیوم',
    title_en: 'Platinum Crest Frame',
    subtitle_fa: 'سپر پلاتینیوم با نشان نقره‌ای',
    story_fa: 'فلز سرد و اصیل پلاتینیوم برای تریدرهایی که احساسات را در معاملات دخالت نمی‌دهند.',
    bonus_fa: '+۶٪ سود ساعتی دائمی',
    pphBonusPct: 6,
    tapBonusPct: 4,
    unlockType: 'lucky_box',
    primaryColor: '#E2E8F0',
    secondaryColor: '#475569',
    accentColor: '#F8FAFC',
    glowColor: 'rgba(226,232,240,0.42)',
    ornamentStyle: 'silver_crest',
  },
  {
    id: 'frame_basic_sapphire_orbit',
    tier: 'basic',
    title_fa: 'مدار یاقوت کبود',
    title_en: 'Sapphire Orbit Frame',
    subtitle_fa: 'نگین‌های یاقوت کبود سلطنتی',
    story_fa: 'ترکیب آبی عمیق اقیانوسی با ستاره‌های درخشان در چهار گوشه قاب پروفایل.',
    bonus_fa: '+۶٪ سود ساعتی دائمی',
    pphBonusPct: 6,
    tapBonusPct: 4,
    unlockType: 'lucky_box',
    primaryColor: '#3B82F6',
    secondaryColor: '#1E3A8A',
    accentColor: '#93C5FD',
    glowColor: 'rgba(59,130,246,0.48)',
    ornamentStyle: 'sapphire_orbit',
  },
  {
    id: 'frame_basic_ruby_flare',
    tier: 'basic',
    title_fa: 'حلقه یاقوت سرخ',
    title_en: 'Ruby Flare Frame',
    subtitle_fa: 'یاقوت سرخ تراش‌خورده با زره طلایی',
    story_fa: 'جلوه‌ای آتشین و جسورانه برای شکارچیان نوسانات سنگین بازار.',
    bonus_fa: '+۷٪ سود ساعتی دائمی',
    pphBonusPct: 7,
    tapBonusPct: 5,
    unlockType: 'lucky_box',
    primaryColor: '#F43F5E',
    secondaryColor: '#881337',
    accentColor: '#FDA4AF',
    glowColor: 'rgba(244,63,94,0.48)',
    ornamentStyle: 'ruby_flare',
  },
  {
    id: 'frame_basic_titanium_gear',
    tier: 'basic',
    title_fa: 'چرخ‌دنده تیتانیوم کوانت',
    title_en: 'Titanium Quant Gear',
    subtitle_fa: 'حلقه مهندسی تیتانیوم با رگه‌های کهربایی',
    story_fa: 'نماد موتورهای معاملاتی پرسرعت که بدون توقف در حال استخراج سود هستند.',
    bonus_fa: '+۷٪ سود ساعتی دائمی',
    pphBonusPct: 7,
    tapBonusPct: 5,
    unlockType: 'lucky_box',
    primaryColor: '#F59E0B',
    secondaryColor: '#334155',
    accentColor: '#FDE047',
    glowColor: 'rgba(245,158,11,0.42)',
    ornamentStyle: 'titanium_gear',
  },
  {
    id: 'frame_basic_mint_aurora',
    tier: 'basic',
    title_fa: 'شفق قطبی نعنایی',
    title_en: 'Mint Aurora Frame',
    subtitle_fa: 'درخشش دوگانه فیروزه‌ای و زمردی',
    story_fa: 'طیف نوری آرامش‌بخش و لوکس که نگاه هر رقیبی را در جدول رتبه‌بندی خیره می‌کند.',
    bonus_fa: '+۸٪ سود ساعتی دائمی',
    pphBonusPct: 8,
    tapBonusPct: 6,
    unlockType: 'lucky_box',
    primaryColor: '#2DD4BF',
    secondaryColor: '#0F766E',
    accentColor: '#99F6E4',
    glowColor: 'rgba(45,212,191,0.48)',
    ornamentStyle: 'mint_aurora',
  },
  {
    id: 'frame_basic_obsidian_edge',
    tier: 'basic',
    title_fa: 'تیغه ابسیدین تاریک',
    title_en: 'Obsidian Gold Edge',
    subtitle_fa: 'سنگ ابسیدین سیاه با لبه‌های طلاکوب',
    story_fa: 'طراحی مینیمال، تیره و قدرتمند مخصوص نهنگ‌های خاموش بازار.',
    bonus_fa: '+۸٪ سود ساعتی دائمی',
    pphBonusPct: 8,
    tapBonusPct: 6,
    unlockType: 'lucky_box',
    primaryColor: '#EAB308',
    secondaryColor: '#0F172A',
    accentColor: '#FEF08A',
    glowColor: 'rgba(234,179,8,0.45)',
    ornamentStyle: 'obsidian_edge',
  },

  // ===========================================================================
  // TIER 2: PREMIUM FRAMES (پریمیوم — ۱۰ فریم)
  // ===========================================================================
  {
    id: 'frame_prem_royal_laurel',
    tier: 'premium',
    title_fa: 'تاج برگ بو امپراتور',
    title_en: 'Imperial Laurel Wreath',
    subtitle_fa: 'شاخه‌های برگ بو طلایی سزار با تاج ستاره',
    story_fa: 'نشان پیروزی امپراتوران روم باستان که بر گرد تصویر پروفایل بزرگان بازار می‌درخشد.',
    bonus_fa: '+۱۲٪ سود ساعتی دائمی / +۸٪ قدرت ضربه',
    pphBonusPct: 12,
    tapBonusPct: 8,
    unlockType: 'lucky_box',
    primaryColor: '#FBBF24',
    secondaryColor: '#92400E',
    accentColor: '#FEF9C3',
    glowColor: 'rgba(251,191,36,0.58)',
    ornamentStyle: 'royal_laurel',
  },
  {
    id: 'frame_prem_diamond_halo',
    tier: 'premium',
    title_fa: 'هاله الماس سلطنتی',
    title_en: 'Royal Diamond Halo',
    subtitle_fa: 'ردیف الماس‌های برلیان با نیم‌تاج بلورین',
    story_fa: 'تراش‌های ۲۴ وجهی الماس خالص که با هر نگاه در جدول امتیازات می‌درخشند.',
    bonus_fa: '+۱۳٪ سود ساعتی دائمی / +۹٪ قدرت ضربه',
    pphBonusPct: 13,
    tapBonusPct: 9,
    unlockType: 'lucky_box',
    primaryColor: '#38BDF8',
    secondaryColor: '#0284C7',
    accentColor: '#E0F2FE',
    glowColor: 'rgba(56,189,248,0.6)',
    ornamentStyle: 'diamond_halo',
  },
  {
    id: 'frame_prem_phoenix_wings',
    tier: 'premium',
    title_fa: 'بال‌های ققنوس آتشین',
    title_en: 'Blazing Phoenix Wings',
    subtitle_fa: 'بال‌های شعله‌ور طلایی و یاقوتی در دو طرف',
    story_fa: 'نماد تریدری که از دل هر ریزش بازار، قدرتمندتر و ثروتمندتر از قبل برمی‌خیزد.',
    bonus_fa: '+۱۴٪ سود ساعتی دائمی / +۱۰٪ قدرت ضربه',
    pphBonusPct: 14,
    tapBonusPct: 10,
    unlockType: 'lucky_box',
    primaryColor: '#F97316',
    secondaryColor: '#9A3412',
    accentColor: '#FDE047',
    glowColor: 'rgba(249,115,22,0.6)',
    ornamentStyle: 'phoenix_wings',
  },
  {
    id: 'frame_prem_viper_fangs',
    tier: 'premium',
    title_fa: 'نیش افعی زمردین',
    title_en: 'Emerald Viper Fang',
    subtitle_fa: 'طوق افعی طلایی-زمردی با چشمان جواهرنشان',
    story_fa: 'دقت و سرعت عمل بی‌رحمانه در شکار نقاط ورود دقیق بازار.',
    bonus_fa: '+۱۴٪ سود ساعتی دائمی / +۱۰٪ قدرت ضربه',
    pphBonusPct: 14,
    tapBonusPct: 10,
    unlockType: 'lucky_box',
    primaryColor: '#10B981',
    secondaryColor: '#064E3B',
    accentColor: '#A7F3D0',
    glowColor: 'rgba(16,185,129,0.58)',
    ornamentStyle: 'viper_fangs',
  },
  {
    id: 'frame_prem_samurai_crest',
    tier: 'premium',
    title_fa: 'نشان شوگان سامورایی',
    title_en: 'Shogun Kabuto Crest',
    subtitle_fa: 'هلال طلایی کلاه‌خود سامورایی و زره لاکی سرخ',
    story_fa: 'انضباط آهنین سامورایی‌های کیوتو در مدیریت ریسک و حفاظت از سرمایه.',
    bonus_fa: '+۱۵٪ سود ساعتی دائمی / +۱۱٪ قدرت ضربه',
    pphBonusPct: 15,
    tapBonusPct: 11,
    unlockType: 'lucky_box',
    primaryColor: '#EF4444',
    secondaryColor: '#7F1D1D',
    accentColor: '#FBBF24',
    glowColor: 'rgba(239,68,68,0.58)',
    ornamentStyle: 'samurai_crest',
  },
  {
    id: 'frame_prem_bull_horns',
    tier: 'premium',
    title_fa: 'شاخ گاو وال‌استریت',
    title_en: 'Charging Bull Horns',
    subtitle_fa: 'شاخ‌های طلایی گاو خشمگین بازار صعودی',
    story_fa: 'نشان رسمی رهبران بازار گاوی (Bull Run) در قلب منهتن نیویورک.',
    bonus_fa: '+۱۵٪ سود ساعتی دائمی / +۱۲٪ قدرت ضربه',
    pphBonusPct: 15,
    tapBonusPct: 12,
    unlockType: 'lucky_box',
    primaryColor: '#F59E0B',
    secondaryColor: '#78350F',
    accentColor: '#34D399',
    glowColor: 'rgba(245,158,11,0.6)',
    ornamentStyle: 'bull_horns',
  },
  {
    id: 'frame_prem_amethyst_crown',
    tier: 'premium',
    title_fa: 'تاج آمیتیست اشرافی',
    title_en: 'Royal Amethyst Crown',
    subtitle_fa: 'نگین‌های بنفش سلطنتی با تاج طلایی',
    story_fa: 'شکوه اشرافی تالارهای سلطنتی اروپا بر گرد تصویر پروفایل شما.',
    bonus_fa: '+۱۶٪ سود ساعتی دائمی / +۱۲٪ قدرت ضربه',
    pphBonusPct: 16,
    tapBonusPct: 12,
    unlockType: 'lucky_box',
    primaryColor: '#A855F7',
    secondaryColor: '#581C87',
    accentColor: '#E9D5FF',
    glowColor: 'rgba(168,85,247,0.6)',
    ornamentStyle: 'amethyst_crown',
  },
  {
    id: 'frame_prem_poseidon_trident',
    tier: 'premium',
    title_fa: 'طوق نیزه پوزئیدون',
    title_en: 'Poseidon Trident Crest',
    subtitle_fa: 'تاج سه‌شاخه طلایی فرمانروای اقیانوس‌ها',
    story_fa: 'مخصوص نهنگ‌های عمیق اقیانوس نقدینگی که امواج بازار را کنترل می‌کنند.',
    bonus_fa: '+۱۶٪ سود ساعتی دائمی / +۱۳٪ قدرت ضربه',
    pphBonusPct: 16,
    tapBonusPct: 13,
    unlockType: 'lucky_box',
    primaryColor: '#0EA5E9',
    secondaryColor: '#0C4A6E',
    accentColor: '#FDE047',
    glowColor: 'rgba(14,165,233,0.6)',
    ornamentStyle: 'poseidon_trident',
  },
  {
    id: 'frame_prem_neon_glitch',
    tier: 'premium',
    title_fa: 'هولوگرام سایبرپانک ۲۰۷۷',
    title_en: 'Cyberpunk Hologram Frame',
    subtitle_fa: 'نئون دوگانه سرخابی و فیروزه‌ای با تاج لیزری',
    story_fa: 'فناوری هولوگرافیک آینده‌نگرانه با کنتراست خیره‌کننده در شبکه‌های اجتماعی.',
    bonus_fa: '+۱۷٪ سود ساعتی دائمی / +۱۴٪ قدرت ضربه',
    pphBonusPct: 17,
    tapBonusPct: 14,
    unlockType: 'lucky_box',
    primaryColor: '#EC4899',
    secondaryColor: '#06B6D4',
    accentColor: '#F472B6',
    glowColor: 'rgba(236,72,153,0.6)',
    ornamentStyle: 'neon_glitch',
  },
  {
    id: 'frame_prem_rose_gold_lace',
    tier: 'premium',
    title_fa: 'نگین رزگلد ورسای',
    title_en: 'Versailles Rose Gold',
    subtitle_fa: 'ملیله‌کاری طلای رزگلد با مروارید و یاقوت',
    story_fa: 'ظرافت خیره‌کننده کاخ ورسای پاریس برای کلکسیونرهای خاص‌پسند.',
    bonus_fa: '+۱۸٪ سود ساعتی دائمی / +۱۵٪ قدرت ضربه',
    pphBonusPct: 18,
    tapBonusPct: 15,
    unlockType: 'lucky_box',
    primaryColor: '#FB7185',
    secondaryColor: '#9F1239',
    accentColor: '#FFE4E6',
    glowColor: 'rgba(251,113,133,0.58)',
    ornamentStyle: 'rose_gold_lace',
  },

  // ===========================================================================
  // TIER 3: EPIC FRAMES (حماسی — ۱۰ فریم اسطوره‌ای)
  // ===========================================================================
  {
    id: 'frame_epic_dragon_sovereign',
    tier: 'epic',
    title_fa: 'اژدهای طلایی امپراتور',
    title_en: 'Golden Dragon Sovereign',
    subtitle_fa: 'فلس‌ها و شاخ‌های اژدهای طلایی با گوی آتشین',
    story_fa: 'قدرتمندترین نماد ثروت و فرمانروایی شرق که تنها در جعبه‌های شانس کمیاب یافت می‌شود.',
    bonus_fa: '+۲۴٪ سود ساعتی دائمی / +۲۰٪ قدرت ضربه',
    pphBonusPct: 24,
    tapBonusPct: 20,
    unlockType: 'lucky_box',
    primaryColor: '#F59E0B',
    secondaryColor: '#991B1B',
    accentColor: '#FEF08A',
    glowColor: 'rgba(245,158,11,0.72)',
    ornamentStyle: 'dragon_sovereign',
  },
  {
    id: 'frame_epic_persepolis_wings',
    tier: 'epic',
    title_fa: 'بال‌های طلایی هخامنشی',
    title_en: 'Persepolis Royal Wings',
    subtitle_fa: 'بال‌های شاهانه تخت جمشید با فیروزه نیشابور و طلای ناب',
    story_fa: 'میراث جاودان شاهان پارس؛ بال‌های گشوده طلایی با نگین‌های فیروزه سلطنتی.',
    bonus_fa: '+۲۵٪ سود ساعتی دائمی / +۲۲٪ قدرت ضربه',
    pphBonusPct: 25,
    tapBonusPct: 22,
    unlockType: 'lucky_box',
    primaryColor: '#FBBF24',
    secondaryColor: '#0D9488',
    accentColor: '#5EEAD4',
    glowColor: 'rgba(251,191,36,0.72)',
    ornamentStyle: 'persepolis_wings',
  },
  {
    id: 'frame_epic_blackhole_singularity',
    tier: 'epic',
    title_fa: 'افق رویداد سیاه‌چاله',
    title_en: 'Blackhole Singularity Halo',
    subtitle_fa: 'حلقه‌های گرانشی کیهانی بنفش و طلایی',
    story_fa: 'جاذبه‌ای بی‌نهایت که تمام نقدینگی و سکه‌های کهکشان را به سمت خزانه شما می‌کشد.',
    bonus_fa: '+۲۶٪ سود ساعتی دائمی / +۲۲٪ قدرت ضربه',
    pphBonusPct: 26,
    tapBonusPct: 22,
    unlockType: 'lucky_box',
    primaryColor: '#C084FC',
    secondaryColor: '#3B0764',
    accentColor: '#FDE047',
    glowColor: 'rgba(192,132,252,0.75)',
    ornamentStyle: 'blackhole_singularity',
  },
  {
    id: 'frame_epic_valhalla_thor',
    tier: 'epic',
    title_fa: 'صاعقه تالار والهالا',
    title_en: 'Valhalla Thunder Crest',
    subtitle_fa: 'بال‌های کلاه‌خود ازگارد و صاعقه‌های آبی الکتریکی',
    story_fa: 'طلسم باستانی خدایان شمال با قوس‌های الکتریکی زنده و تاج طلایی والهالا.',
    bonus_fa: '+۲۶٪ سود ساعتی دائمی / +۲۳٪ قدرت ضربه',
    pphBonusPct: 26,
    tapBonusPct: 23,
    unlockType: 'lucky_box',
    primaryColor: '#38BDF8',
    secondaryColor: '#1E3A8A',
    accentColor: '#FDE047',
    glowColor: 'rgba(56,189,248,0.75)',
    ornamentStyle: 'valhalla_thor',
  },
  {
    id: 'frame_epic_satoshi_genesis',
    tier: 'epic',
    title_fa: 'حلقه جنسیس ساتوشی',
    title_en: 'Satoshi Genesis Halo',
    subtitle_fa: 'تاج خورشیدی بلاک جنسیس و مدارهای طلایی کریپتو',
    story_fa: 'یادگار خالق افسانه‌ای بلاکچین؛ حلقه‌ای از طلای خالص و کدهای رمزنگاری جاودان.',
    bonus_fa: '+۲۷٪ سود ساعتی دائمی / +۲۴٪ قدرت ضربه',
    pphBonusPct: 27,
    tapBonusPct: 24,
    unlockType: 'lucky_box',
    primaryColor: '#F59E0B',
    secondaryColor: '#B45309',
    accentColor: '#FFFBEB',
    glowColor: 'rgba(245,158,11,0.75)',
    ornamentStyle: 'satoshi_genesis',
  },
  {
    id: 'frame_epic_archangel_seraph',
    tier: 'epic',
    title_fa: 'بال‌های فرشته نگهبان',
    title_en: 'Archangel Seraphim Wings',
    subtitle_fa: 'شش بال نورانی سفید و طلایی با هاله مقدس',
    story_fa: 'شکوه آسمانی و درخشش خیره‌کننده که پروفایل شما را از تمام بازیکنان متمایز می‌سازد.',
    bonus_fa: '+۲۸٪ سود ساعتی دائمی / +۲۵٪ قدرت ضربه',
    pphBonusPct: 28,
    tapBonusPct: 25,
    unlockType: 'lucky_box',
    primaryColor: '#FEF08A',
    secondaryColor: '#D97706',
    accentColor: '#FFFFFF',
    glowColor: 'rgba(254,240,138,0.75)',
    ornamentStyle: 'archangel_seraph',
  },
  {
    id: 'frame_epic_pharaoh_nemes',
    tier: 'epic',
    title_fa: 'تاج طلایی فرعون مصر',
    title_en: 'Pharaoh Golden Nemes',
    subtitle_fa: 'سربند طلا و لاجورد فرعون با نشان کبرای سلطنتی',
    story_fa: 'گنجینه اسرارآمیز اهرام مصر با رگه‌های طلای ۲۴ عیار و سنگ لاجورد.',
    bonus_fa: '+۲۸٪ سود ساعتی دائمی / +۲۵٪ قدرت ضربه',
    pphBonusPct: 28,
    tapBonusPct: 25,
    unlockType: 'lucky_box',
    primaryColor: '#FACC15',
    secondaryColor: '#1D4ED8',
    accentColor: '#38BDF8',
    glowColor: 'rgba(250,204,21,0.75)',
    ornamentStyle: 'pharaoh_nemes',
  },
  {
    id: 'frame_epic_cyber_overlord',
    tier: 'epic',
    title_fa: 'فرمانروای نئون ۲۰۹۹',
    title_en: 'Cyber Overlord 2099',
    subtitle_fa: 'بال‌های پلاسمایی مکا و تاج لیزری سرخ و فیروزه‌ای',
    story_fa: 'زره سایبرنتیک ابرفرمانروای سال ۲۰۹۹ با هسته انرژی پلاسما.',
    bonus_fa: '+۲۹٪ سود ساعتی دائمی / +۲۶٪ قدرت ضربه',
    pphBonusPct: 29,
    tapBonusPct: 26,
    unlockType: 'lucky_box',
    primaryColor: '#F43F5E',
    secondaryColor: '#06B6D4',
    accentColor: '#FDE047',
    glowColor: 'rgba(244,63,94,0.75)',
    ornamentStyle: 'cyber_overlord',
  },
  {
    id: 'frame_epic_infinity_gems',
    tier: 'epic',
    title_fa: 'طوق سنگ‌های ابدیت',
    title_en: 'Infinity Gems Gauntlet',
    subtitle_fa: 'تاج طلایی مزین به ۶ گوهر کیهانی درخشان',
    story_fa: 'شش سنگ قدرت کیهانی که بر روی طوق طلایی امپراتوری می‌درخشند.',
    bonus_fa: '+۳۰٪ سود ساعتی دائمی / +۲۸٪ قدرت ضربه',
    pphBonusPct: 30,
    tapBonusPct: 28,
    unlockType: 'lucky_box',
    primaryColor: '#FBBF24',
    secondaryColor: '#7C3AED',
    accentColor: '#34D399',
    glowColor: 'rgba(251,191,36,0.78)',
    ornamentStyle: 'infinity_gems',
  },
  {
    id: 'frame_epic_king_of_rats',
    tier: 'epic',
    title_fa: 'تاج امپراتور کلان‌شهر',
    title_en: 'Sovereign Emperor Frame',
    subtitle_fa: 'تاج سلطنتی جواهرنشان با شنل و عصای پادشاهی',
    story_fa: 'کمیاب‌ترین و باشکوه‌ترین فریم کل بازی؛ مخصوص فرمانروایان مطلق جدول امتیازات.',
    bonus_fa: '+۳۲٪ سود ساعتی دائمی / +۳۰٪ قدرت ضربه',
    pphBonusPct: 32,
    tapBonusPct: 30,
    unlockType: 'lucky_box',
    primaryColor: '#FDE047',
    secondaryColor: '#DC2626',
    accentColor: '#FEF9C3',
    glowColor: 'rgba(253,224,71,0.85)',
    ornamentStyle: 'king_of_rats',
  },

  // ===========================================================================
  // NEW SPECIAL COLLECTION (+15 UNIQUE SIGNATURE FRAMES — TOTAL 45 FRAMES)
  // ===========================================================================
  {
    id: 'frame_basic_carbon_stealth',
    tier: 'basic',
    title_fa: 'فریم کربن فرمول ۱',
    title_en: 'Formula-1 Carbon Stealth',
    subtitle_fa: 'فیبر کربن مات با نوار مسابقه‌ای قرمز',
    story_fa: 'طراحی‌شده برای اسکالپرهایی که در کسری از ثانیه وارد پوزیشن می‌شوند و سود می‌گیرند.',
    bonus_fa: '+۶٪ سود ساعتی دائمی / +۳٪ قدرت ضربه',
    pphBonusPct: 6,
    tapBonusPct: 3,
    unlockType: 'lucky_box',
    primaryColor: '#EF4444',
    secondaryColor: '#1E293B',
    accentColor: '#FCA5A5',
    glowColor: 'rgba(239,68,68,0.45)',
    ornamentStyle: 'carbon_stealth',
  },
  {
    id: 'frame_basic_amber_honeycomb',
    tier: 'basic',
    title_fa: 'کندوی طلایی پنیر',
    title_en: 'Golden Cheese Honeycomb',
    subtitle_fa: 'شبکه شش‌ضلعی طلای عسلی با تراش الماس',
    story_fa: 'الهام‌گرفته از انبار طلایی خزانه RatsRace که سکه‌ها را قطره قطره به ثروت تبدیل می‌کند.',
    bonus_fa: '+۶٪ سود ساعتی دائمی / +۴٪ قدرت ضربه',
    pphBonusPct: 6,
    tapBonusPct: 4,
    unlockType: 'lucky_box',
    primaryColor: '#F59E0B',
    secondaryColor: '#92400E',
    accentColor: '#FEF08A',
    glowColor: 'rgba(245,158,11,0.48)',
    ornamentStyle: 'amber_honeycomb',
  },
  {
    id: 'frame_basic_frost_crystal',
    tier: 'basic',
    title_fa: 'کریستال یخ‌بندان قطبی',
    title_en: 'Arctic Frost Crystal',
    subtitle_fa: 'بلورهای یخی تیز با درخشش آبی یخچالی',
    story_fa: 'مخصوص معامله‌گران خونسردی که در وسط ریزش شدید بازار هم آرامش خود را حفظ می‌کنند.',
    bonus_fa: '+۷٪ سود ساعتی دائمی / +۴٪ قدرت ضربه',
    pphBonusPct: 7,
    tapBonusPct: 4,
    unlockType: 'lucky_box',
    primaryColor: '#38BDF8',
    secondaryColor: '#0C4A6E',
    accentColor: '#E0F2FE',
    glowColor: 'rgba(56,189,248,0.52)',
    ornamentStyle: 'frost_crystal',
  },
  {
    id: 'frame_basic_sakura_petal',
    tier: 'basic',
    title_fa: 'شکوفه ساکورای توکیو',
    title_en: 'Tokyo Sakura Blossom',
    subtitle_fa: 'گلبرگ‌های درخشان ساکورا با قاب طلای سفید',
    story_fa: 'الهام‌گرفته از سشن معاملاتی توکیو؛ ترکیبی خاص از ظرافت شرقی و نظم آهنین.',
    bonus_fa: '+۷٪ سود ساعتی دائمی / +۵٪ قدرت ضربه',
    pphBonusPct: 7,
    tapBonusPct: 5,
    unlockType: 'lucky_box',
    primaryColor: '#F472B6',
    secondaryColor: '#9D174D',
    accentColor: '#FCE7F3',
    glowColor: 'rgba(244,114,182,0.52)',
    ornamentStyle: 'sakura_petal',
  },
  {
    id: 'frame_basic_retro_arcade',
    tier: 'basic',
    title_fa: 'نئون سینت‌ویو ۸۰',
    title_en: 'Synthwave Retro Neon',
    subtitle_fa: 'دوقاب لیزری فیروزه‌ای و سرخابی',
    story_fa: 'حس و حال کلاسیک آرکید و سایبرپانک برای تریدرهای نسل جدید کریپتو.',
    bonus_fa: '+۸٪ سود ساعتی دائمی / +۵٪ قدرت ضربه',
    pphBonusPct: 8,
    tapBonusPct: 5,
    unlockType: 'lucky_box',
    primaryColor: '#EC4899',
    secondaryColor: '#06B6D4',
    accentColor: '#67E8F9',
    glowColor: 'rgba(236,72,153,0.55)',
    ornamentStyle: 'retro_arcade',
  },
  {
    id: 'frame_prem_eclipse_solar',
    tier: 'premium',
    title_fa: 'هاله کسوف خورشیدی',
    title_en: 'Solar Eclipse Corona',
    subtitle_fa: 'اشعه‌های فروزان تاج خورشید پیرامون پروفایل',
    story_fa: 'درخشش خیره‌کننده لحظه کسوف کامل؛ وقتی یک نهنگ جهت کل بازار را تغییر می‌دهد.',
    bonus_fa: '+۱۶٪ سود ساعتی دائمی / +۱۴٪ قدرت ضربه',
    pphBonusPct: 16,
    tapBonusPct: 14,
    unlockType: 'lucky_box',
    primaryColor: '#FB923C',
    secondaryColor: '#7C2D12',
    accentColor: '#FEF08A',
    glowColor: 'rgba(251,146,60,0.68)',
    ornamentStyle: 'eclipse_solar',
  },
  {
    id: 'frame_prem_thunder_volt',
    tier: 'premium',
    title_fa: 'صاعقه ولتاژ بالا',
    title_en: 'High-Voltage Lightning',
    subtitle_fa: 'جرقه‌های الکتریکی زنده در چهار ضلع قاب',
    story_fa: 'سرعت اجرای سفارش در حد رعدوبرق؛ نماد تریدرهایی که قبل از همه پامپ را شکار می‌کنند.',
    bonus_fa: '+۱۷٪ سود ساعتی دائمی / +۱۵٪ قدرت ضربه',
    pphBonusPct: 17,
    tapBonusPct: 15,
    unlockType: 'lucky_box',
    primaryColor: '#38BDF8',
    secondaryColor: '#1D4ED8',
    accentColor: '#FEF08A',
    glowColor: 'rgba(56,189,248,0.7)',
    ornamentStyle: 'thunder_volt',
  },
  {
    id: 'frame_prem_emerald_serpent',
    tier: 'premium',
    title_fa: 'افعی زمردین خزانه',
    title_en: 'Emerald Vault Serpent',
    subtitle_fa: 'نگهبان زمردین با فلس‌های طلایی و نیش الماس',
    story_fa: 'نگهبان خاموش گنجینه‌های زیرزمینی که هیچ معامله‌ای را بدون سود ترک نمی‌کند.',
    bonus_fa: '+۱۸٪ سود ساعتی دائمی / +۱۶٪ قدرت ضربه',
    pphBonusPct: 18,
    tapBonusPct: 16,
    unlockType: 'lucky_box',
    primaryColor: '#10B981',
    secondaryColor: '#064E3B',
    accentColor: '#A7F3D0',
    glowColor: 'rgba(16,185,129,0.68)',
    ornamentStyle: 'emerald_serpent',
  },
  {
    id: 'frame_prem_celestial_astrolabe',
    tier: 'premium',
    title_fa: 'اسطرلاب کیهانی طلا',
    title_en: 'Celestial Gold Astrolabe',
    subtitle_fa: 'مدارهای نجومی، ستاره‌قطبی و قطب‌نمای ثروت',
    story_fa: 'ابزار اسرارآمیز پیش‌بینی چرخه‌های بازار؛ مخصوص تحلیل‌گران چرخه‌های زمانی.',
    bonus_fa: '+۱۹٪ سود ساعتی دائمی / +۱۶٪ قدرت ضربه',
    pphBonusPct: 19,
    tapBonusPct: 16,
    unlockType: 'lucky_box',
    primaryColor: '#EAB308',
    secondaryColor: '#312E81',
    accentColor: '#E0E7FF',
    glowColor: 'rgba(234,179,8,0.65)',
    ornamentStyle: 'celestial_astrolabe',
  },
  {
    id: 'frame_prem_crimson_katana',
    tier: 'premium',
    title_fa: 'کاتانای شکارچی نهنگ',
    title_en: 'Crimson Katana Edge',
    subtitle_fa: 'دو تیغه کاتانای متقاطع با هاله یاقوت سرخ',
    story_fa: 'تیزی بی‌رحمانه در قطع ضرر و صبر سامورایی در نگه‌داری پوزیشن‌های برنده.',
    bonus_fa: '+۲۰٪ سود ساعتی دائمی / +۱۸٪ قدرت ضربه',
    pphBonusPct: 20,
    tapBonusPct: 18,
    unlockType: 'lucky_box',
    primaryColor: '#F43F5E',
    secondaryColor: '#4C0519',
    accentColor: '#FECDD3',
    glowColor: 'rgba(244,63,94,0.7)',
    ornamentStyle: 'crimson_katana',
  },
  {
    id: 'frame_epic_phoenix_inferno',
    tier: 'epic',
    title_fa: 'ققنوس شعله‌ور جاودان',
    title_en: 'Immortal Phoenix Inferno',
    subtitle_fa: 'تاج آتشین چندلایه با بال‌های گداخته ققنوس',
    story_fa: 'از خاکستر هر ریزش بازار قدرتمندتر برمی‌خیزد؛ یکی از خاص‌ترین فریم‌های حماسی RatsRace.',
    bonus_fa: '+۳۳٪ سود ساعتی دائمی / +۳۰٪ قدرت ضربه',
    pphBonusPct: 33,
    tapBonusPct: 30,
    unlockType: 'lucky_box',
    primaryColor: '#F97316',
    secondaryColor: '#991B1B',
    accentColor: '#FEF08A',
    glowColor: 'rgba(249,115,22,0.85)',
    ornamentStyle: 'phoenix_inferno',
  },
  {
    id: 'frame_epic_prism_hologram',
    tier: 'epic',
    title_fa: 'منشور هولوگرافیک ۷ رنگ',
    title_en: 'Prismatic Holo Diamond',
    subtitle_fa: 'تراش الماس رنگین‌کمانی با بازتاب لیزری طیف نور',
    story_fa: 'قاب کریستالی کمیاب که زیر نور هر زاویه رنگ عوض می‌کند؛ نشان کلکسیونرهای واقعی.',
    bonus_fa: '+۳۴٪ سود ساعتی دائمی / +۳۱٪ قدرت ضربه',
    pphBonusPct: 34,
    tapBonusPct: 31,
    unlockType: 'lucky_box',
    primaryColor: '#A855F7',
    secondaryColor: '#06B6D4',
    accentColor: '#FDE047',
    glowColor: 'rgba(168,85,247,0.82)',
    ornamentStyle: 'prism_hologram',
  },
  {
    id: 'frame_epic_aurora_borealis',
    tier: 'epic',
    title_fa: 'شفق قطبی کیهانی',
    title_en: 'Cosmic Aurora Borealis',
    subtitle_fa: 'امواج نورانی زمردی و بنفش با ستاره‌های درخشان',
    story_fa: 'جادوی آسمان شب قطب شمال در قاب پروفایل تو؛ آرامش مطلق در اوج قدرت مالی.',
    bonus_fa: '+۳۵٪ سود ساعتی دائمی / +۳۲٪ قدرت ضربه',
    pphBonusPct: 35,
    tapBonusPct: 32,
    unlockType: 'lucky_box',
    primaryColor: '#2DD4BF',
    secondaryColor: '#6D28D9',
    accentColor: '#C4B5FD',
    glowColor: 'rgba(45,212,191,0.8)',
    ornamentStyle: 'aurora_borealis',
  },
  {
    id: 'frame_epic_obsidian_crown',
    tier: 'epic',
    title_fa: 'تاج ابسیدین پادشاه سایه',
    title_en: 'Shadow Obsidian Sovereign',
    subtitle_fa: 'مناره‌های گوتیک ابسیدین سیاه با رگه‌های طلای مذاب',
    story_fa: 'هیبت تاریک و سلطنتی فرمانروایان پشت‌پرده وال‌استریت؛ مخصوص برترین‌های لیگ بالا.',
    bonus_fa: '+۳۶٪ سود ساعتی دائمی / +۳۴٪ قدرت ضربه',
    pphBonusPct: 36,
    tapBonusPct: 34,
    unlockType: 'lucky_box',
    primaryColor: '#F59E0B',
    secondaryColor: '#090D16',
    accentColor: '#FDE68A',
    glowColor: 'rgba(245,158,11,0.82)',
    ornamentStyle: 'obsidian_crown',
  },
  {
    id: 'frame_epic_chronos_clockwork',
    tier: 'epic',
    title_fa: 'چرخ‌دنده زمان کرونوس',
    title_en: 'Chronos Royal Clockwork',
    subtitle_fa: 'چرخ‌دنده‌های طلایی ساعت‌سازی سوئیس با عقربه زمان',
    story_fa: 'زمان ارزشمندترین دارایی جهان است؛ این فریم افسانه‌ای مخصوص اربابان زمان و سود مرکب است.',
    bonus_fa: '+۳۸٪ سود ساعتی دائمی / +۳۵٪ قدرت ضربه',
    pphBonusPct: 38,
    tapBonusPct: 35,
    unlockType: 'lucky_box',
    primaryColor: '#FBBF24',
    secondaryColor: '#451A03',
    accentColor: '#38BDF8',
    glowColor: 'rgba(251,191,36,0.88)',
    ornamentStyle: 'chronos_clockwork',
  },
];

export function getAvatarFrameById(frameId?: string | null): AvatarFrameSpec {
  if (!frameId) return AVATAR_FRAMES_CATALOG[0];
  return AVATAR_FRAMES_CATALOG.find((f) => f.id === frameId) || AVATAR_FRAMES_CATALOG[0];
}

/**
 * Deterministic helper to assign a signature Avatar Frame to leaderboard rivals
 * based on their rank and league level so the leaderboard showcases the full variety of frames.
 */
export function getDeterministicRivalFrame(level: number, rank: number): AvatarFrameSpec {
  if (rank === 1) {
    const epicPool = AVATAR_FRAMES_CATALOG.filter((f) => f.tier === 'epic');
    return epicPool[(level + rank) % epicPool.length];
  }
  if (rank <= 3 || level >= 8) {
    const highPool = AVATAR_FRAMES_CATALOG.filter((f) => f.tier === 'epic' || f.tier === 'premium');
    return highPool[(level * 3 + rank) % highPool.length];
  }
  if (rank <= 15 || level >= 4) {
    const midPool = AVATAR_FRAMES_CATALOG.filter((f) => f.tier === 'premium' || f.tier === 'basic');
    return midPool[(level * 7 + rank) % midPool.length];
  }
  const basicPool = AVATAR_FRAMES_CATALOG.filter((f) => f.tier === 'basic');
  return basicPool[(level * 5 + rank) % basicPool.length];
}

/**
 * Renders the ornate 3D-styled SVG ornamental overlay ring, wings, crowns & gems
 * around any square/rounded-square or circular avatar container.
 */
export const AvatarFrameOrnamentSvg: React.FC<{
  frame: AvatarFrameSpec;
  className?: string;
}> = ({ frame, className = 'w-full h-full' }) => {
  const uid = React.useId().replace(/:/g, '');
  const { primaryColor, secondaryColor, accentColor, tier, ornamentStyle } = frame;

  const isEpic = tier === 'epic';
  const isPremium = tier === 'premium';

  return (
    <svg
      viewBox="0 0 120 120"
      className={`pointer-events-none select-none overflow-visible ${className}`}
      fill="none"
    >
      <defs>
        <linearGradient id={`frm_main_${uid}`} x1="10" y1="6" x2="110" y2="114" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accentColor} />
          <stop offset="45%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={secondaryColor} />
        </linearGradient>
        <linearGradient id={`frm_inner_${uid}`} x1="110" y1="10" x2="10" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={primaryColor} />
          <stop offset="50%" stopColor={accentColor} />
          <stop offset="100%" stopColor={secondaryColor} />
        </linearGradient>
        <radialGradient id={`frm_gem_${uid}`} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor={accentColor} />
          <stop offset="100%" stopColor={primaryColor} />
        </radialGradient>
        <linearGradient id={`frm_prism_${uid}`} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F43F5E" />
          <stop offset="25%" stopColor="#FACC15" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="75%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
      </defs>

      {/* =====================================================================
          LAYER 1: BESPOKE SILHOUETTES — WINGS, CORONA RAYS, LIGHTNING, FLAMES,
                   CLOCKWORK GEARS, ASTROLABE, SAKURA, FROST, AURORA
          ===================================================================== */}
      {(ornamentStyle === 'phoenix_wings' ||
        ornamentStyle === 'persepolis_wings' ||
        ornamentStyle === 'archangel_seraph' ||
        ornamentStyle === 'cyber_overlord' ||
        ornamentStyle === 'valhalla_thor' ||
        ornamentStyle === 'phoenix_inferno') && (
        <g>
          <path
            d="M14 68 C2 58, 0 40, 8 24 C12 34, 15 38, 18 42 C8 32, 8 18, 18 10 C19 22, 22 29, 25 34"
            stroke={`url(#frm_main_${uid})`}
            strokeWidth="4.5"
            strokeLinecap="round"
            fill={primaryColor}
            fillOpacity="0.32"
          />
          <path d="M14 82 C4 74, 2 60, 10 48" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
          <path
            d="M106 68 C118 58, 120 40, 112 24 C108 34, 105 38, 102 42 C112 32, 112 18, 102 10 C101 22, 98 29, 95 34"
            stroke={`url(#frm_main_${uid})`}
            strokeWidth="4.5"
            strokeLinecap="round"
            fill={primaryColor}
            fillOpacity="0.32"
          />
          <path d="M106 82 C116 74, 118 60, 110 48" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {ornamentStyle === 'phoenix_inferno' && (
        <g>
          {/* Living Flame Crown Crest */}
          <path
            d="M42 13 C44 2, 50 5, 53 0 C56 6, 60 -6, 63 -6 C66 1, 69 5, 72 0 C74 6, 78 4, 79 13 Z"
            fill="#F97316"
            stroke="#FEF08A"
            strokeWidth="1.5"
          />
          <path
            d="M52 12 C55 4, 59 -1, 61 4 C64 -1, 66 5, 68 12 Z"
            fill="#FEF08A"
          />
        </g>
      )}

      {ornamentStyle === 'eclipse_solar' && (
        <g stroke={`url(#frm_main_${uid})`} strokeLinecap="round">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="5"
              x2="60"
              y2={deg % 60 === 0 ? '-4' : '0'}
              stroke={deg % 60 === 0 ? '#FEF08A' : primaryColor}
              strokeWidth={deg % 60 === 0 ? '3' : '2'}
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
        </g>
      )}

      {ornamentStyle === 'thunder_volt' && (
        <g stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points="8,36 3,48 11,53 5,68 12,74" />
          <polyline points="112,36 117,48 109,53 115,68 108,74" />
          <polyline points="42,8 50,2 54,10 64,1 69,10 78,5" />
        </g>
      )}

      {ornamentStyle === 'frost_crystal' && (
        <g stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round">
          {[
            [14, 14],
            [106, 14],
            [14, 106],
            [106, 106],
          ].map(([cx, cy], i) => (
            <g key={i} transform={`translate(${cx},${cy})`}>
              <line x1="-8" y1="0" x2="8" y2="0" />
              <line x1="0" y1="-8" x2="0" y2="8" />
              <line x1="-5.5" y1="-5.5" x2="5.5" y2="5.5" />
              <line x1="-5.5" y1="5.5" x2="5.5" y2="-5.5" />
              <circle cx="0" cy="0" r="2.5" fill="#38BDF8" />
            </g>
          ))}
        </g>
      )}

      {ornamentStyle === 'sakura_petal' && (
        <g>
          {[
            { cx: 18, cy: 18, rot: -20 },
            { cx: 102, cy: 18, rot: 20 },
            { cx: 18, cy: 102, rot: 35 },
            { cx: 102, cy: 102, rot: -35 },
            { cx: 60, cy: 10, rot: 0 },
          ].map((p, idx) => (
            <g key={idx} transform={`translate(${p.cx},${p.cy}) rotate(${p.rot})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse
                  key={a}
                  cx="0"
                  cy="-5"
                  rx="2.6"
                  ry="4.2"
                  fill="#F9A8D4"
                  stroke="#F472B6"
                  strokeWidth="0.7"
                  transform={`rotate(${a})`}
                />
              ))}
              <circle cx="0" cy="0" r="2" fill="#FEF08A" />
            </g>
          ))}
        </g>
      )}

      {ornamentStyle === 'celestial_astrolabe' && (
        <g>
          <circle
            cx="60"
            cy="60"
            r="56"
            stroke="#EAB308"
            strokeOpacity="0.65"
            strokeWidth="1.8"
            strokeDasharray="3 5"
          />
          <polygon points="60,-4 63,6 73,9 63,12 60,22 57,12 47,9 57,6" fill="#FEF08A" />
          <circle cx="6" cy="60" r="3" fill="#E0E7FF" />
          <circle cx="114" cy="60" r="3" fill="#E0E7FF" />
        </g>
      )}

      {ornamentStyle === 'crimson_katana' && (
        <g>
          <line x1="24" y1="-2" x2="96" y2="18" stroke="#E2E8F0" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="96" y1="-2" x2="24" y2="18" stroke="#F43F5E" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="60" cy="8" r="5" fill="#9F1239" stroke="#FECDD3" strokeWidth="1.5" />
        </g>
      )}

      {ornamentStyle === 'emerald_serpent' && (
        <g fill="none" stroke={`url(#frm_main_${uid})`} strokeWidth="3.4" strokeLinecap="round">
          <path d="M10 85 C3 68, 17 56, 8 40 C2 28, 16 14, 34 10" />
          <path d="M110 85 C117 68, 103 56, 112 40 C118 28, 104 14, 86 10" />
          <circle cx="34" cy="10" r="3.2" fill="#A7F3D0" />
          <circle cx="86" cy="10" r="3.2" fill="#A7F3D0" />
        </g>
      )}

      {ornamentStyle === 'aurora_borealis' && (
        <g fill="none" strokeLinecap="round">
          <path d="M6 34 C24 2, 96 2, 114 34" stroke="#2DD4BF" strokeWidth="3.5" strokeOpacity="0.8" />
          <path d="M8 26 C30 -4, 90 -4, 112 26" stroke="#A855F7" strokeWidth="2.5" strokeOpacity="0.75" />
          <circle cx="26" cy="6" r="2" fill="#FFFFFF" />
          <circle cx="94" cy="6" r="2" fill="#FFFFFF" />
          <circle cx="60" cy="-2" r="2.8" fill="#5EEAD4" />
        </g>
      )}

      {ornamentStyle === 'obsidian_crown' && (
        <g>
          <path
            d="M32 14 L38 -2 L48 9 L60 -7 L72 9 L82 -2 L88 14 Z"
            fill="#0F172A"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="60,-3 63,5 60,11 57,5" fill="#FDE68A" />
        </g>
      )}

      {ornamentStyle === 'chronos_clockwork' && (
        <g>
          {/* Left & Right Mechanical Gears */}
          {[
            { cx: 10, cy: 60 },
            { cx: 110, cy: 60 },
          ].map((gPos, i) => (
            <g key={i} transform={`translate(${gPos.cx},${gPos.cy})`}>
              <circle r="8" fill="#451A03" stroke="#FBBF24" strokeWidth="2.4" strokeDasharray="3 2.2" />
              <circle r="3.2" fill="#38BDF8" />
            </g>
          ))}
          <circle cx="60" cy="8" r="7.5" fill="#1E1B4B" stroke="#FBBF24" strokeWidth="2" />
          <line x1="60" y1="8" x2="60" y2="3.5" stroke="#FEF08A" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="60" y1="8" x2="64" y2="9.5" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {ornamentStyle === 'retro_arcade' && (
        <rect
          x="8"
          y="8"
          width="104"
          height="104"
          rx="27"
          stroke="#06B6D4"
          strokeWidth="2.2"
          strokeOpacity="0.8"
          strokeDasharray="12 4"
        />
      )}

      {ornamentStyle === 'royal_laurel' && (
        <g stroke={`url(#frm_main_${uid})`} strokeWidth="3" strokeLinecap="round">
          <path d="M12 84 C5 62, 6 38, 20 20" fill="none" />
          <path d="M108 84 C115 62, 114 38, 100 20" fill="none" />
          <circle cx="9" cy="68" r="2.8" fill={accentColor} />
          <circle cx="8" cy="52" r="2.8" fill={accentColor} />
          <circle cx="12" cy="36" r="2.8" fill={accentColor} />
          <circle cx="111" cy="68" r="2.8" fill={accentColor} />
          <circle cx="112" cy="52" r="2.8" fill={accentColor} />
          <circle cx="108" cy="36" r="2.8" fill={accentColor} />
        </g>
      )}

      {(ornamentStyle === 'blackhole_singularity' || ornamentStyle === 'satoshi_genesis') && (
        <g>
          <ellipse
            cx="60"
            cy="60"
            rx="56"
            ry="22"
            transform="rotate(-18 60 60)"
            stroke={accentColor}
            strokeOpacity="0.55"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
          <ellipse
            cx="60"
            cy="60"
            rx="56"
            ry="22"
            transform="rotate(18 60 60)"
            stroke={primaryColor}
            strokeOpacity="0.55"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
        </g>
      )}

      {/* =====================================================================
          LAYER 2: MAIN LUXURY BEZEL (CUSTOM SHAPE FOR PRISM / HONEYCOMB / CARBON)
          ===================================================================== */}
      {ornamentStyle === 'amber_honeycomb' || ornamentStyle === 'prism_hologram' ? (
        <polygon
          points="32,11 88,11 109,32 109,88 88,109 32,109 11,88 11,32"
          stroke={ornamentStyle === 'prism_hologram' ? `url(#frm_prism_${uid})` : `url(#frm_main_${uid})`}
          strokeWidth={isEpic ? '6.8' : '5'}
          strokeLinejoin="round"
        />
      ) : (
        <rect
          x="12"
          y="12"
          width="96"
          height="96"
          rx={ornamentStyle === 'carbon_stealth' ? '14' : '24'}
          stroke={`url(#frm_main_${uid})`}
          strokeWidth={isEpic ? '6.5' : isPremium ? '5.5' : '4.5'}
        />
      )}

      <rect
        x="16.5"
        y="16.5"
        width="87"
        height="87"
        rx={ornamentStyle === 'carbon_stealth' ? '11' : '20'}
        stroke={ornamentStyle === 'prism_hologram' ? `url(#frm_prism_${uid})` : `url(#frm_inner_${uid})`}
        strokeWidth="1.6"
        strokeOpacity="0.85"
        strokeDasharray={
          ornamentStyle === 'titanium_gear' ||
          ornamentStyle === 'cyber_hex' ||
          ornamentStyle === 'carbon_stealth' ||
          ornamentStyle === 'chronos_clockwork'
            ? '5 3'
            : ornamentStyle === 'diamond_halo' || ornamentStyle === 'celestial_astrolabe'
            ? '2 3'
            : undefined
        }
      />

      {/* Corner Filigree / Rivets / Infinity Gems */}
      {[
        { cx: 18, cy: 18, color: '#EF4444' },
        { cx: 102, cy: 18, color: '#3B82F6' },
        { cx: 18, cy: 102, color: '#10B981' },
        { cx: 102, cy: 102, color: '#A855F7' },
      ].map((corner, idx) => (
        <g key={idx}>
          <circle
            cx={corner.cx}
            cy={corner.cy}
            r={isEpic ? '4.8' : isPremium ? '4' : '3.2'}
            fill={ornamentStyle === 'infinity_gems' ? corner.color : `url(#frm_gem_${uid})`}
            stroke={secondaryColor}
            strokeWidth="1.2"
          />
        </g>
      ))}

      {/* =====================================================================
          LAYER 3: TOP CROWN / HORNS / CREST / TIARA ORNAMENTS
          ===================================================================== */}
      {(isEpic ||
        ornamentStyle === 'amethyst_crown' ||
        ornamentStyle === 'diamond_halo' ||
        ornamentStyle === 'royal_laurel' ||
        ornamentStyle === 'poseidon_trident') && (
        <g>
          {/* Sovereign / Royal Crown on Top Center */}
          <path
            d="M38 14 L43 2 L52 10 L60 -2 L68 10 L77 2 L82 14 Z"
            fill={`url(#frm_main_${uid})`}
            stroke={accentColor}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="0" r="3.2" fill={`url(#frm_gem_${uid})`} />
          <circle cx="43" cy="3" r="2.2" fill={accentColor} />
          <circle cx="77" cy="3" r="2.2" fill={accentColor} />
        </g>
      )}

      {(ornamentStyle === 'bull_horns' ||
        ornamentStyle === 'samurai_crest' ||
        ornamentStyle === 'dragon_sovereign') && (
        <g>
          {/* Left Horn */}
          <path
            d="M34 14 C22 8, 16 -2, 24 -6 C25 2, 32 8, 42 12 Z"
            fill={`url(#frm_main_${uid})`}
            stroke={accentColor}
            strokeWidth="1.2"
          />
          {/* Right Horn */}
          <path
            d="M86 14 C98 8, 104 -2, 96 -6 C95 2, 88 8, 78 12 Z"
            fill={`url(#frm_main_${uid})`}
            stroke={accentColor}
            strokeWidth="1.2"
          />
        </g>
      )}

      {!isEpic &&
        ornamentStyle !== 'amethyst_crown' &&
        ornamentStyle !== 'diamond_halo' &&
        ornamentStyle !== 'royal_laurel' &&
        ornamentStyle !== 'poseidon_trident' &&
        ornamentStyle !== 'bull_horns' &&
        ornamentStyle !== 'samurai_crest' && (
          /* Clean Top Center Diamond Medallion for Basic & Other Premium Frames */
          <g>
            <polygon
              points="60,4 67,12 60,20 53,12"
              fill={`url(#frm_gem_${uid})`}
              stroke={secondaryColor}
              strokeWidth="1.4"
            />
          </g>
        )}

      {/* =====================================================================
          LAYER 4: BOTTOM ROYAL CREST GEM / SHIELD EMBLEM
          ===================================================================== */}
      <g>
        <path
          d="M46 107 L60 101 L74 107 L60 116 Z"
          fill={`url(#frm_main_${uid})`}
          stroke={accentColor}
          strokeWidth="1.2"
        />
        <circle cx="60" cy="108.5" r="3" fill={`url(#frm_gem_${uid})`} />
      </g>
    </svg>
  );
};

/**
 * Universal Framed Avatar Wrapper Component
 * Used in:
 * 1. Top Header Profile Button (`HeaderStatsWidget`)
 * 2. Store Frames Showcase (`PremiumStoreView`)
 * 3. Leaderboard Rows & Sticky Rank Bar (`LeaderboardLeaguesPage`)
 * 4. User Profile Identity Hero & Owned Frames Inventory (`UserProfilePage`)
 */
export const FramedAvatarBox: React.FC<{
  avatarSrc: string;
  alt: string;
  frameId?: string | null;
  sizeClass?: string;
  sizePx?: number;
  roundedClassName?: string;
  bgClassName?: string;
  className?: string;
  imgClassName?: string;
  children?: React.ReactNode;
}> = ({
  avatarSrc,
  alt,
  frameId,
  sizeClass = 'w-12 h-12',
  sizePx,
  roundedClassName = 'rounded-[20%]',
  bgClassName = 'bg-[#0B1622]',
  className = '',
  imgClassName = 'w-full h-full object-contain object-bottom',
  children,
}) => {
  const frame = getAvatarFrameById(frameId);
  const normalizedAvatarSrc = React.useMemo(() => {
    if (!avatarSrc || avatarSrc.startsWith('data:')) return avatarSrc;
    const base = avatarSrc.split('?')[0];
    return base.startsWith('/assets/mice/') ? `${base}?v=75` : avatarSrc;
  }, [avatarSrc]);

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        sizePx ? '' : sizeClass
      } ${className}`}
      style={{
        ...(sizePx ? { width: `${sizePx}px`, height: `${sizePx}px` } : {}),
        filter: `drop-shadow(0 2px 8px ${frame.glowColor})`,
      }}
    >
      {/* Inner Clipped Avatar Image */}
      <div
        className={`w-[82%] h-[82%] ${roundedClassName} overflow-hidden ${bgClassName} relative z-10`}
      >
        <img
          src={normalizedAvatarSrc}
          alt={alt}
          loading="eager"
          decoding="sync"
          referrerPolicy="no-referrer"
          className={imgClassName}
        />
        {children}
      </div>

      {/* Ornate Multi-Layered SVG Frame Overlay */}
      <AvatarFrameOrnamentSvg
        frame={frame}
        className="absolute inset-0 w-full h-full z-20 pointer-events-none"
      />
    </div>
  );
};
