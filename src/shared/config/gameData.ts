export {
  type CardCategory,
  type CryptoImproveBar,
  CRYPTO_IMPROVE_BARS,
  type CardLevelStep,
  type AcademyCard,
  ACADEMY_CARDS,
} from './academyCurriculum';
import {
  TRADER_AVATARS_CATALOG,
  TRADER_BACKGROUNDS_CATALOG,
  buildTraderAvatarSvgString,
  buildTraderBackgroundSvgString,
} from './traderAvatarsCatalog';

export interface LevelSpec {
  level: number;
  title_fa: string;
  title_en: string;
  badge: string;
  minLifetimeCheese: number;
  minProfitPerHour: number;
  minTotalCardLevels: number;
  baseTap: number;
  baseMaxEnergy: number;
  rewardCheese: number;
  unlocks_fa: string;
  image: string;
  bgImage: string;
  ratImage: string;
}

const getLvlAssets = (avatarId: string, bgId: string) => {
  const spec =
    TRADER_AVATARS_CATALOG.find((a) => a.id === avatarId) || TRADER_AVATARS_CATALOG[0];
  const bgSpec =
    TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === bgId) || TRADER_BACKGROUNDS_CATALOG[0];
  return {
    image: buildTraderAvatarSvgString(spec, 'portrait'),
    bgImage: buildTraderBackgroundSvgString(bgSpec),
    ratImage: buildTraderAvatarSvgString(spec, 'fullbody'),
  };
};

export const LEVEL_SPECS: LevelSpec[] = [
  {
    level: 1,
    title_fa: 'موش تازه‌کارِ حساب دمو (صفر مطلق)',
    title_en: 'Absolute Zero Demo Account Mouse',
    badge: 'ایستگاه ۱ (صفر مطلق): حساب دمو در زیرزمین',
    minLifetimeCheese: 0,
    minProfitPerHour: 0,
    minTotalCardLevels: 0,
    baseTap: 1,
    baseMaxEnergy: 1000,
    rewardCheese: 0,
    unlocks_fa: 'موش سه‌بعدی تازه‌کار حساب دمو + اتاق واقعی زیرزمین شروع ترید',
    ...getLvlAssets('default_rat', 'bg_lvl1_bronze_vault'),
  },
  {
    level: 2,
    title_fa: 'موش بازمانده از کال‌مارجین (جنگجوی چارت)',
    title_en: 'Margin-Call Survivor Warrior Mouse',
    badge: 'ایستگاه ۲ (۱۰٪ مسیر): درس گرفتن از کال‌مارجین و حد ضرر',
    minLifetimeCheese: 1_500_000,
    minProfitPerHour: 6_500,
    minTotalCardLevels: 12,
    baseTap: 2,
    baseMaxEnergy: 1500,
    rewardCheese: 25_000,
    unlocks_fa: 'موش عضلانی بازمانده کال‌مارجین + گاراژ تمرین انضباط معاملاتی',
    ...getLvlAssets('basic_ninja_scalper', 'bg_lvl2_silver_desk'),
  },
  {
    level: 3,
    title_fa: 'موش کارآموز پراپ‌فرم و ژورنال‌نویس',
    title_en: 'Prop-Firm Trainee & Journal Mouse',
    badge: 'ایستگاه ۳ (۲۰٪ مسیر): ژورنال‌نویسی و پاس کردن چالش پراپ',
    minLifetimeCheese: 15_000_000,
    minProfitPerHour: 30_000,
    minTotalCardLevels: 36,
    baseTap: 4,
    baseMaxEnergy: 2100,
    rewardCheese: 180_000,
    unlocks_fa: 'موش کارآموز پراپ‌فرم با کراوات راه‌راه + اتاق مطالعه و کتابخانه چوبی',
    ...getLvlAssets('basic_tuxedo_banker', 'bg_lvl3_gold_lounge'),
  },
  {
    level: 4,
    title_fa: 'موش اسکالپر سشن نیویورک (اولین برداشت سود)',
    title_en: 'NY Session Scalper First Payout Mouse',
    badge: 'ایستگاه ۴ (۳۵٪ مسیر): اولین برداشت سود دلاری (Payout)',
    minLifetimeCheese: 110_000_000,
    minProfitPerHour: 135_000,
    minTotalCardLevels: 75,
    baseTap: 8,
    baseMaxEnergy: 2800,
    rewardCheese: 1_200_000,
    unlocks_fa: 'موش اسکالپر نیویورک با کت‌وشلوار رسمی و عینک + آپارتمان لافت نیویورک',
    ...getLvlAssets('basic_blonde_vc', 'bg_lvl4_platinum_floor'),
  },
  {
    level: 5,
    title_fa: 'موش تریدر فول‌تایم و معمار مدیریت ریسک',
    title_en: 'Full-Time Risk Architect Mouse',
    badge: 'ایستگاه ۵ (۵۰٪ مسیر): استقلال مالی و ترید تمام‌وقت',
    minLifetimeCheese: 800_000_000,
    minProfitPerHour: 600_000,
    minTotalCardLevels: 130,
    baseTap: 16,
    baseMaxEnergy: 3600,
    rewardCheese: 8_000_000,
    unlocks_fa: 'موش تریدر فول‌تایم با کت‌وشلوار آبی سلطنتی + دفتر شیشه‌ای وال‌استریت',
    ...getLvlAssets('basic_redhead_quant', 'bg_lvl5_diamond_office'),
  },
  {
    level: 6,
    title_fa: 'موش مدیر میز پراپ و صندوق وال‌استریت',
    title_en: 'Wall Street Prop Desk Manager Mouse',
    badge: 'ایستگاه ۶ (۶۵٪ مسیر): مدیریت میز معاملاتی و سرمایه کلان',
    minLifetimeCheese: 6_000_000_000,
    minProfitPerHour: 2_800_000,
    minTotalCardLevels: 200,
    baseTap: 32,
    baseMaxEnergy: 4500,
    rewardCheese: 55_000_000,
    unlocks_fa: 'موش مدیر صندوق با پاپیون و ساعت طلا + دفتر چوب ماهون وال‌استریت',
    ...getLvlAssets('basic_area51_visionary', 'bg_lvl6_epic_boardroom'),
  },
  {
    level: 7,
    title_fa: 'موش استراتژیست ارشد و شکارچی نقدینگی بانک‌ها',
    title_en: 'Institutional Liquidity Hunter Mouse',
    badge: 'ایستگاه ۷ (۸۰٪ مسیر): شکار نقدینگی بانک‌ها (Smart Money)',
    minLifetimeCheese: 48_000_000_000,
    minProfitPerHour: 15_000_000,
    minTotalCardLevels: 290,
    baseTap: 65,
    baseMaxEnergy: 5600,
    rewardCheese: 400_000_000,
    unlocks_fa: 'موش استراتژیست با عینک گرد و کت‌وشلوار سرمه‌ای + تالار مرمرین بانک سرمایه‌گذاری',
    ...getLvlAssets('basic_bigbrain_ai', 'bg_lvl7_legendary_ceo'),
  },
  {
    level: 8,
    title_fa: 'موش نهنگ بازار و رئیس هج‌فاند جهانی',
    title_en: 'Market Whale & Hedge Fund Boss Mouse',
    badge: 'ایستگاه ۸ (۹۰٪ مسیر): نهنگ بازار و رئیس هج‌فاند',
    minLifetimeCheese: 420_000_000_000,
    minProfitPerHour: 90_000_000,
    minTotalCardLevels: 400,
    baseTap: 135,
    baseMaxEnergy: 7000,
    rewardCheese: 3_200_000_000,
    unlocks_fa: 'موش نهنگ بازار با عینک دودی و کراوات طلایی + پنت‌هاوس تریپلکس شبانه',
    ...getLvlAssets('basic_fitness_runner', 'bg_lvl8_master_vault'),
  },
  {
    level: 9,
    title_fa: 'موش بنیان‌گذار صرافی جهانی و مارکت‌میکر ارشد',
    title_en: 'Global Exchange Founder & Market Maker Mouse',
    badge: 'ایستگاه ۹ (۹۵٪ مسیر): بنیان‌گذار صرافی و مارکت‌میکر جهانی',
    minLifetimeCheese: 4_500_000_000_000,
    minProfitPerHour: 650_000_000,
    minTotalCardLevels: 530,
    baseTap: 280,
    baseMaxEnergy: 8500,
    rewardCheese: 30_000_000_000,
    unlocks_fa: 'موش بنیان‌گذار صرافی با کت‌وشلوار زمردی و پاپیون + برج شیشه‌ای صرافی جهانی',
    ...getLvlAssets('basic_hippie_hodler', 'bg_lvl9_grandmaster_fed'),
  },
  {
    level: 10,
    title_fa: 'موش امپراتور اقتصاد جهانی و سلطان گرام (۱۰۰ مطلق)',
    title_en: 'Supreme Sovereign of Global Economy (Absolute 100)',
    badge: 'ایستگاه ۱۰ (۱۰۰ مطلق): امپراتور اقتصاد جهانی و سلطان گرام',
    minLifetimeCheese: 50_000_000_000_000,
    minProfitPerHour: 5_000_000_000,
    minTotalCardLevels: 680,
    baseTap: 600,
    baseMaxEnergy: 10500,
    rewardCheese: 300_000_000_000,
    unlocks_fa: 'موش امپراتور با تاج طلای ۲۴ عیار + تالار سلطنتی امپراتوری گرام',
    ...getLvlAssets('basic_rockstar_trader', 'bg_lvl10_lord_citadel'),
  },
];

export interface SkinItem {
  id: string;
  title_fa: string;
  title_en: string;
  bonus_fa: string;
  bonus_en: string;
  priceCheese: number;
  priceKeys: number;
  priceStars?: number;
  image: string;
  cutoutImage: string;
  bgImage?: string;
}

export const SKINS_CATALOG: SkinItem[] = TRADER_AVATARS_CATALOG.map((av) => ({
  id: av.id,
  title_fa: av.title_fa,
  title_en: av.title_en,
  bonus_fa: av.bonus_fa,
  bonus_en: `+${av.pphBonusPct}% PPH / +${av.tapBonusPct}% Tap`,
  priceCheese: av.priceCheese,
  priceKeys: 0,
  priceStars: av.priceStars,
  image: buildTraderAvatarSvgString(av, 'portrait'),
  cutoutImage: buildTraderAvatarSvgString(av, 'fullbody'),
  bgImage: buildTraderAvatarSvgString(av, 'stage_bg'),
}));

export const RAT_SPEECH_BUBBLES_FA: string[] = [
  '🧀 هر کارت را فقط بار اول با پاسخ به سوال باز کن؛ بعدش با یک کلیک لولش را ببر بالا!',
  '🥇 استیبل‌کوین فقط دلار نیست؛ PAXG و XAUT به طلای واقعی متصل هستند!',
  '🔐 هرگز ۱۲ کلمه Seed Phrase کیف پولت را به هیچ‌کس نده!',
  '📉 بدون استاپ‌لاس وارد معامله اهرم‌دار شدن یعنی تقدیم سرمایه به نهنگ‌ها!',
  '🚀 تمام کارت‌های هر بخش را به لول ۳ برسان تا فصل بعدی در نوار بالا ظاهر شود!',
];

export const RAT_SPEECH_BUBBLES_EN: string[] = [
  '🧀 Answer the quiz once to unlock a card, then 1-click upgrade it to grow your RatsRace empire!',
  '🥇 Stablecoins can be pegged to USD (USDT) or physical Gold (PAXG, XAUT)!',
  '🔐 Never share your 12-word Seed Phrase with anyone!',
  '📉 Trading leverage without a Stop-Loss is handing money to whales!',
  '🚀 Reach Level 3 on all cards in your current chapter to reveal the next chapter!',
];

export interface MorseWordItem {
  word: string;
  morse: string;
  hint_fa: string;
  hint_en: string;
  rewardCheese: number;
  rewardKeys: number;
}

export const MORSE_WORDS_CATALOG: MorseWordItem[] = [
  { word: 'FOMO', morse: '..-. --- -- ---', hint_fa: 'ترس از جا ماندن از پامپ بازار', hint_en: 'Fear Of Missing Out', rewardCheese: 100000, rewardKeys: 1 },
  { word: 'HODL', morse: '.... --- -.. .-..', hint_fa: 'نگهداری سرسختانه دارایی در طوفان', hint_en: 'Hold On for Dear Life', rewardCheese: 120000, rewardKeys: 1 },
  { word: 'WHALE', morse: '.-- .... .- .-.. .', hint_fa: 'بازیگر بزرگ صاحب نقدینگی بازار', hint_en: 'Institutional Market Mover', rewardCheese: 150000, rewardKeys: 1 },
];

export interface DailyComboFund {
  id: string;
  title_fa: string;
  title_en: string;
  risk_fa: string;
  risk_en: 'Low' | 'Medium' | 'High';
  roiPercent: number;
  hint_fa: string;
  hint_en: string;
}

export const DAILY_COMBO_FUNDS: DailyComboFund[] = [
  {
    id: 'fund_1_parmesan',
    title_fa: '🧀 شمش‌های پنیر پارمزان کهنه (Aged Parmesan Vault)',
    title_en: '🧀 Aged Parmesan Gold Vault',
    risk_fa: 'کم‌ریسک',
    risk_en: 'Low',
    roiPercent: 45,
    hint_fa: 'ذخیره طلایی پنیرهای ۲۴ ماهه در سردخانه‌های سوئیس (+10% تا +50%)',
    hint_en: '24-month aged Swiss cheese reserve (+10% to +50%)',
  },
  {
    id: 'fund_2_gouda_bonds',
    title_fa: '📜 اوراق قرضه گودای سلطنتی (Royal Gouda Bonds)',
    title_en: '📜 Royal Gouda Treasury Bonds',
    risk_fa: 'کم‌ریسک',
    risk_en: 'Low',
    roiPercent: 35,
    hint_fa: 'اوراق خزانه تضمین‌شده توسط بانک مرکزی شهر موش‌ها (+15% تا +45%)',
    hint_en: 'Guaranteed treasury bonds backed by Rat Central Bank (+15% to +45%)',
  },
  {
    id: 'fund_3_sewer_logistics',
    title_fa: '🚇 شبکه لجستیک تونل‌های زیرزمینی (Subway Logistics)',
    title_en: '🚇 Underground Tunnel Logistics',
    risk_fa: 'کم‌ریسک',
    risk_en: 'Low',
    roiPercent: 50,
    hint_fa: 'خطوط قطار سریع‌السیر حمل پنیر در زیر متروی نیویورک (+20% تا +55%)',
    hint_en: 'High-speed cheese transit under NYC subway (+20% to +55%)',
  },
  {
    id: 'fund_4_cyber_ai',
    title_fa: '🤖 هوش مصنوعی شکارچی تله (Cyber Trap-AI)',
    title_en: '🤖 Cyber Trap-Sniffer AI',
    risk_fa: 'متوسط',
    risk_en: 'Medium',
    roiPercent: 95,
    hint_fa: 'الگوریتم اسکن انبارهای پنیر و ردیابی کیف پول نهنگ‌ها (-15% تا +95%)',
    hint_en: 'AI whale wallet tracker & cheese scanner (-15% to +95%)',
  },
  {
    id: 'fund_5_smuggled_cheddar',
    title_fa: '🕊️ اکسپرس چدار قاچاق (Smuggled Cheddar Express)',
    title_en: '🕊️ Smuggled Cheddar Express',
    risk_fa: 'متوسط',
    risk_en: 'Medium',
    roiPercent: 110,
    hint_fa: 'ناوگان کبوترهای دست‌آموز برای عبور محموله‌های پنیر از گمرک (-25% تا +110%)',
    hint_en: 'Carrier pigeon syndicate across borders (-25% to +110%)',
  },
  {
    id: 'fund_6_subway_racing',
    title_fa: '🏎️ مسابقات موش‌های مترو نیویورک (Subway Rat Racing)',
    title_en: '🏎️ NYC Subway Rat Racing',
    risk_fa: 'متوسط',
    risk_en: 'Medium',
    roiPercent: -20,
    hint_fa: 'شرط‌بندی روی سریع‌ترین موش‌های خط ۳ متروی نیویورک (-30% تا +125%)',
    hint_en: 'High-speed Line 3 subway tournament (-30% to +125%)',
  },
  {
    id: 'fund_7_cheese_moonshot',
    title_fa: '🚀 میم‌کوین پنیری ($CHEESE Moonshot)',
    title_en: '🚀 $CHEESE Meme Moonshot',
    risk_fa: 'پرریسک',
    risk_en: 'High',
    roiPercent: 250,
    hint_fa: 'پامپ جنون‌آمیز تریدرهای موش در صرافی‌های DEX (-60% تا +250%)',
    hint_en: 'Viral DEX meme pump by retail rats (-60% to +250%)',
  },
  {
    id: 'fund_8_spacex_cheese',
    title_fa: '🌕 موشک پنیری کره ماه (SpaceX Cheese Mission)',
    title_en: '🌕 Lunar Cheese Rocket Mission',
    risk_fa: 'پرریسک',
    risk_en: 'High',
    roiPercent: -45,
    hint_fa: 'پرتاب موشک برای استخراج پنیر از دهانه‌های ماه (-70% تا +220%)',
    hint_en: 'SpaceX rocket mission to mine lunar cheese (-70% to +220%)',
  },
  {
    id: 'fund_9_bank_heist',
    title_fa: '🏦 سرقت خزانه بانک مرکزی (Central Bank Heist)',
    title_en: '🏦 Central Bank Vault Heist',
    risk_fa: 'پرریسک',
    risk_en: 'High',
    roiPercent: 280,
    hint_fa: 'نفوذ شبانه به گاوصندوق اصلی پنیر فدرال (-50% تا +300%)',
    hint_en: 'Midnight infiltration of the central cheese vault (-50% to +300%)',
  },
  {
    id: 'fund_10_titan_genetics',
    title_fa: '🧬 بیوتکنولوژی مگا-موش (Titan Rat Genetics)',
    title_en: '🧬 Titan Rat Bio-Genetics',
    risk_fa: 'پرریسک',
    risk_en: 'High',
    roiPercent: 195,
    hint_fa: 'مهندسی ژنتیک موش‌های ضد تله و ضد گربه (-80% تا +280%)',
    hint_en: 'Bio-engineered trap-proof mega rats (-80% to +280%)',
  },
];

export const DAILY_RIDDLE = {
  question_fa: 'من سپری هستم که در روزهای سرخ بازار مانع از مرگ حسابت می‌شوم؛ مرا روی چارت تنظیم می‌کنی تا شب‌ها راحت بخوابی. من کیستم؟',
  question_en: 'I am the shield that saves your account on red market days; set me on the chart so you can sleep in peace. What am I?',
  answer: 'STOPLOSS',
  rewardCheese: 50000,
};

export const DAILY_REBUS = {
  emojis: '🔒 + ⛓️ = ؟',
  hint_fa: 'فناوری دفتر کل غیرمتمرکز که از زنجیره‌ای از بلاک‌های رمزنگاری‌شده ساخته شده است (به انگلیسی)',
  hint_en: 'Decentralized ledger technology made of a chain of cryptographic blocks',
  answer: 'BLOCKCHAIN',
  rewardCheese: 100000,
};

export interface TaskItem {
  id: string;
  title_fa: string;
  title_en: string;
  type: 'taps' | 'upgrade' | 'pvp' | 'referral' | 'social';
  target: number;
  rewardCheese: number;
  rewardKeys: number;
}

export const TASKS_CATALOG: TaskItem[] = [
  { id: 'task_daily_taps', title_fa: 'استخراج ۵۰ پنیر با تپ روی موش', title_en: 'Tap the Rat 50 times today', type: 'taps', target: 50, rewardCheese: 35000, rewardKeys: 0 },
  { id: 'task_daily_upgrade', title_fa: 'ارتقای حداقل ۲ کارت در بخش ارتقا (Improve)', title_en: 'Upgrade 2 cards in Improve', type: 'upgrade', target: 2, rewardCheese: 65000, rewardKeys: 1 },
  { id: 'task_daily_pvp', title_fa: 'شرکت در ۱ نبرد مذاکره PvP در شهر', title_en: 'Complete 1 PvP Negotiation Battle', type: 'pvp', target: 1, rewardCheese: 55000, rewardKeys: 0 },
  { id: 'task_join_channel', title_fa: 'عضویت در کانال تلگرام رسمی RatsRace Alpha', title_en: 'Join Official RatsRace Telegram Channel', type: 'social', target: 1, rewardCheese: 100000, rewardKeys: 1 },
];
