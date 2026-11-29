import {
  LEVEL_HOURLY_BENCHMARKS,
  UserActivitySnapshot,
  calculateUserActivityMultiplier,
  roundCleanEconomyAmount,
} from './economyEngine';
import { getToday365CalendarEntry } from './daily365CalendarEngine';

export interface MorseLetterBreakdown {
  char: string;
  morse: string; // e.g. ".-"
  symbols: Array<'.' | '-'>;
}

export interface DailyMorseCipherSpec {
  id: string;
  word: string;
  morse: string;
  letters: MorseLetterBreakdown[];
  hint_fa: string;
  hint_en: string;
  category_fa: string;
  insight_fa: string;
  rewardCheese: number;
  rewardKeys: number;
  dayIndex: number;
  dateLabelFa?: string;
  historicalTitleFa?: string;
}

export const CHAR_TO_MORSE: Record<string, string> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
};

export const MORSE_TO_CHAR: Record<string, string> = Object.entries(CHAR_TO_MORSE).reduce(
  (acc, [char, code]) => {
    acc[code] = char;
    return acc;
  },
  {} as Record<string, string>
);

export const MORSE_ALPHABET_LIST: Array<{ char: string; morse: string }> = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
].map((c) => ({
  char: c,
  morse: CHAR_TO_MORSE[c],
}));

export interface RawMorseCatalogEntry {
  word: string;
  morse: string;
  hint_fa: string;
  hint_en: string;
  category_fa: string;
  insight_fa: string;
  baseRewardCheese: number;
  rewardKeys: number;
}

const RAW_CRYPTO_MORSE_CATALOG: Array<Omit<RawMorseCatalogEntry, 'morse'>> = [
  {
    word: 'BTC',
    hint_fa: 'پادشاه اول بازار کریپتو و طلای دیجیتال با عرضه محدود ۲۱ میلیون واحد',
    hint_en: 'Digital Gold with a 21M hard cap',
    category_fa: 'دارایی پایه',
    insight_fa: 'بیت‌کوین (BTC) اولین پول غیرمتمرکز جهان است که هیچ بانک مرکزی قادر به چاپ بیش از ۲۱ میلیون واحد از آن نیست.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'TON',
    hint_fa: 'بلاکچین فوق‌سریع تلگرام و بستر اصلی ایردراپ‌های وب۳',
    hint_en: 'The Open Network blockchain integrated with Telegram',
    category_fa: 'شبکه بلاکچین',
    insight_fa: 'شبکه TON (The Open Network) با معماری شاردینگ پویا توان پردازش میلیون‌ها تراکنش در ثانیه را برای کاربران تلگرام فراهم می‌کند.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'HODL',
    hint_fa: 'استراتژی نگهداری سرسختانه دارایی در طوفان‌ها و ریزش‌های بازار',
    hint_en: 'Hold On for Dear Life through market volatility',
    category_fa: 'روانشناسی بازار',
    insight_fa: 'واژه HODL در سال ۲۰۱۳ از یک تایپ اشتباه کلمه HOLD در انجمن بیت‌کوین متولد شد و به شعار سرمایه‌گذاران بلندمدت تبدیل گشت.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'FOMO',
    hint_fa: 'ترس از جا ماندن از پامپ بازار که باعث خرید هیجانی در سقف قیمت می‌شود',
    hint_en: 'Fear Of Missing Out during parabolic green candles',
    category_fa: 'روانشناسی ترید',
    insight_fa: 'معامله‌گران حرفه‌ای در زمان اوج FOMO سیو سود می‌کنند و هرگز روی کندل‌های سبز هیجانی بدون اصلاح وارد نمی‌شوند.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'WHALE',
    hint_fa: 'بازیگر غول‌پیکر صاحب نقدینگی که با یک سفارش جهت چارت را تغییر می‌دهد',
    hint_en: 'Institutional market mover with massive liquidity',
    category_fa: 'اسمارت مانی',
    insight_fa: 'ردگیری کیف پول نهنگ‌ها (Whale Tracking) و جریان ورود و خروج ارز از صرافی‌ها یکی از قوی‌ترین ابزارهای تحلیل آن‌چین است.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'PUMP',
    hint_fa: 'جهش انفجاری و صعود پرقدرت قیمت همراه با حجم معاملات سنگین',
    hint_en: 'Explosive upward price surge backed by high volume',
    category_fa: 'پرایس اکشن',
    insight_fa: 'پامپ‌های واقعی با افزایش حجم تراکنش‌های شبکه و شکست معتبر مقاومت‌ها همراه هستند، نه صرفاً تبلیغات پرهیاهو.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'DEFI',
    hint_fa: 'امور مالی غیرمتمرکز بدون نیاز به بانک یا واسطه‌های سنتی',
    hint_en: 'Decentralized Finance powered by smart contracts',
    category_fa: 'اکوسیستم وب۳',
    insight_fa: 'در دنیای DeFi تمام وام‌دهی‌ها، تبادلات و سودهای سپرده توسط قراردادهای هوشمند شفاف و بدون دخالت انسان انجام می‌شود.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'SWAP',
    hint_fa: 'تبدیل مستقیم و آنی یک ارز دیجیتال به ارز دیگر در استخرهای نقدینگی',
    hint_en: 'Instant token exchange across liquidity pools',
    category_fa: 'صرافی غیرمتمرکز',
    insight_fa: 'در صرافی‌های غیرمتمرکز (DEX)، عملیات Swap بدون دفتر سفارش و از طریق فرمول ریاضی بازارساز خودکار (AMM) انجام می‌گیرد.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'MINT',
    hint_fa: 'ضرب و ثبت اولیه یک توکن یا دارایی دیجیتال جدید روی بلاکچین',
    hint_en: 'Creating and registering a new asset on-chain',
    category_fa: 'توکنومیکس',
    insight_fa: 'فرآیند Mint باعث ایجاد شناسه یکتای رمزنگاری‌شده در بلاکچین می‌شود که مالکیت دارایی را برای همیشه قابل اثبات می‌کند.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'BULL',
    hint_fa: 'نماد بازار صعودی و خریدارانی که قیمت را به سمت بالا شاخ می‌زنند',
    hint_en: 'Upward trending market dominated by buyers',
    category_fa: 'چرخه بازار',
    insight_fa: 'در بازار گاوی (Bull Market) کف‌های قیمتی بالاتر از کف قبلی تشکیل می‌شوند و استراتژی خرید در اصلاح‌ها بیشترین بازدهی را دارد.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'BEAR',
    hint_fa: 'نماد بازار نزولی و فروشندگانی که قیمت را به سمت پایین پنجه می‌کشند',
    hint_en: 'Downward trending market dominated by sellers',
    category_fa: 'چرخه بازار',
    insight_fa: 'ثروت‌های بزرگ کریپتو در بازار خرسی (Bear Market) و زمانی که اکثر افراد ناامید شده‌اند با انباشت پله‌ای ساخته می‌شوند.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'ALPHA',
    hint_fa: 'اطلاعات ناب و مزیت رقابتی که قبل از عموم بازار به دست تریدرهای نخبه می‌رسد',
    hint_en: 'Early market edge and high-value intelligence',
    category_fa: 'تحلیل پیشرفته',
    insight_fa: 'در بازار کریپتو، آلفا (Alpha) یعنی کشف پروژه‌ها و روندهای بنیادی پیش از آن‌که در رسانه‌های عمومی ترند شوند.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'YIELD',
    hint_fa: 'سود و بازدهی سالانه حاصل از تأمین نقدینگی یا قفل کردن دارایی',
    hint_en: 'Passive return generated from staking or liquidity provision',
    category_fa: 'درآمد غیرفعال',
    insight_fa: 'سنجش دقیق ریسک قرارداد هوشمند و بررسی منبع واقعی سود (Real Yield) کلید موفقیت در کشت سود دیفای است.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'DEX',
    hint_fa: 'صرافی غیرمتمرکز که کلید خصوصی دارایی‌ها همیشه در کیف پول خودت می‌ماند',
    hint_en: 'Decentralized Exchange with self-custody',
    category_fa: 'امنیت دارایی',
    insight_fa: 'برخلاف صرافی‌های متمرکز، در DEX شما هرگز کنترل کلید خصوصی و دارایی‌های خود را به شخص ثالث واگذار نمی‌کنید.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'WEB3',
    hint_fa: 'نسل سوم اینترنت مبتنی بر بلاکچین و مالکیت واقعی کاربران بر دارایی و داده',
    hint_en: 'Decentralized user-owned internet built on blockchain',
    category_fa: 'آینده دیجیتال',
    insight_fa: 'در Web3 کاربران نه تنها مصرف‌کننده محتوا هستند، بلکه از طریق توکن‌ها در ارزش اقتصادی پلتفرم شریک می‌شوند.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'MOON',
    hint_fa: 'اصطلاح معروف کریپتو برای صعود نجومی یک ارز به قیمت‌های باورنکردنی',
    hint_en: 'Astronomical price rally to new all-time highs',
    category_fa: 'فرهنگ کریپتو',
    insight_fa: 'حتی در قوی‌ترین صعودهای به سمت ماه (To The Moon)، داشتن برنامه خروج پله‌ای (Take Profit) مرز بین سود کاغذی و ثروت واقعی است.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'VAULT',
    hint_fa: 'خزانه امن رمزنگاری‌شده برای نگهداری دارایی‌های کلان و استراتژی‌های خودکار',
    hint_en: 'Secure cryptographic treasury for asset storage',
    category_fa: 'امنیت و خزانه',
    insight_fa: 'خزانه‌های چندامضایی (Multi-Sig Vaults) نیازمند تأیید هم‌زمان چند کلید مجزا هستند تا هیچ فردی به تنهایی نتواند سرمایه را جابه‌جا کند.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'CHAIN',
    hint_fa: 'زنجیره‌ای تغییرناپذیر از بلاک‌های اطلاعاتی که تاریخچه تمام تراکنش‌ها را نگه می‌دارد',
    hint_en: 'Immutable cryptographic ledger of linked blocks',
    category_fa: 'معماری بلاکچین',
    insight_fa: 'هر بلاک حاوی هش رمزنگاری‌شده بلاک قبلی است؛ بنابراین تغییر حتی یک تراکنش قدیمی نیازمند بازنویسی کل زنجیره است.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'TOKEN',
    hint_fa: 'واحد ارزش دیجیتال صادرشده بر بستر یک شبکه بلاکچین هوشمند',
    hint_en: 'Programmable digital asset issued on a blockchain',
    category_fa: 'توکنومیکس',
    insight_fa: 'بررسی جدول آزادسازی توکن‌ها (Vesting Schedule) و درصد سهم تیم و سرمایه‌گذاران پیش از خرید هر توکن الزامی است.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'MINER',
    hint_fa: 'استخراج‌کننده و تأییدکننده تراکنش‌های شبکه که امنیت زنجیره را تضمین می‌کند',
    hint_en: 'Network validator securing the blockchain for block rewards',
    category_fa: 'استخراج',
    insight_fa: 'ماینرها با اختصاص توان پردازشی یا امتیاز فعالیت، امنیت شبکه را حفظ کرده و پاداش بلاک‌های جدید را دریافت می‌کنند.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'SMART',
    hint_fa: 'قرارداد خودکار بلاکچینی یا پول هوشمند مؤسسات بزرگ مالی',
    hint_en: 'Self-executing code or institutional Smart Money',
    category_fa: 'اسمارت مانی',
    insight_fa: 'ردپای پول هوشمند (Smart Money) در چارت از طریق نواحی عرضه و تقاضا (Order Blocks) و شکاف ارزش منصفانه (FVG) قابل تشخیص است.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'GWEI',
    hint_fa: 'واحد سنجش کارمزد گس (Gas Fee) در شبکه‌های سازگار با ماشین مجازی اتریوم',
    hint_en: 'Unit of gas fee pricing on EVM networks',
    category_fa: 'زیرساخت شبکه',
    insight_fa: 'انجام تراکنش‌ها در ساعات خلوت شبکه که عدد Gwei پایین‌تر است، هزینه‌های کارمزد تریدرها را به شدت کاهش می‌دهد.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'NODES',
    hint_fa: 'سرورها و گره‌های مستقل سراسر جهان که نسخه کامل دفتر کل بلاکچین را نگه می‌دارند',
    hint_en: 'Distributed servers maintaining consensus across the network',
    category_fa: 'غیرمتمرکزسازی',
    insight_fa: 'هرچه تعداد نودهای (Nodes) مستقل یک شبکه بیشتر باشد، مقاومت آن بلاکچین در برابر سانسور و قطعی بالاتر است.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
  {
    word: 'RATS',
    hint_fa: 'امپراتوری معامله‌گران زیرک که از کف بازار تا قله وال‌استریت پیش می‌روند',
    hint_en: 'The fearless underground syndicate of elite crypto traders',
    category_fa: 'امپراتوری JustRats',
    insight_fa: 'در ایردراپ ۳۶۵ روزه JustRats، استمرار روزانه، سود ساعتی (PPH) و کلیدهای طلایی مهم‌ترین ضرایب تخصیص توکن هستند.',
    baseRewardCheese: 1_000_000,
    rewardKeys: 1,
  },
];

/**
 * Converts any alphanumeric word (A-Z, 0-9) into a structured per-letter Morse breakdown.
 */
export function buildWordMorseBreakdown(rawWord: string): {
  cleanWord: string;
  morseString: string;
  letters: MorseLetterBreakdown[];
} {
  const cleanWord = (rawWord || 'BTC')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10) || 'BTC';

  const letters: MorseLetterBreakdown[] = cleanWord.split('').map((char) => {
    const morse = CHAR_TO_MORSE[char] || '.';
    return {
      char,
      morse,
      symbols: morse.split('') as Array<'.' | '-'>,
    };
  });

  return {
    cleanWord,
    morseString: letters.map((l) => l.morse).join(' '),
    letters,
  };
}

export const CRYPTO_MORSE_CATALOG: RawMorseCatalogEntry[] = RAW_CRYPTO_MORSE_CATALOG.map((item) => ({
  ...item,
  morse: buildWordMorseBreakdown(item.word).morseString,
}));

/**
 * Deterministically selects today's Morse Cipher word (supports admin override or daily UTC rotation).
 * Scales coin reward dynamically based on characterLevel, profitPerHour, and cumulative Bot Activity Multiplier,
 * while guaranteeing at least 1,000,000 coins on Day 1.
 */
export function getDailyMorseCipher(
  nowTimestamp: number = Date.now(),
  customWordOverride?: string | null,
  characterLevel: number = 1,
  profitPerHour: number = 0,
  activitySnapshot?: UserActivitySnapshot
): DailyMorseCipherSpec {
  const calendarEntry = getToday365CalendarEntry(nowTimestamp);
  const catalogIndex = (calendarEntry.dayOfYear - 1) % CRYPTO_MORSE_CATALOG.length;

  const clampedIdx = Math.min(
    LEVEL_HOURLY_BENCHMARKS.length - 1,
    Math.max(0, Math.floor(characterLevel || 1) - 1)
  );
  const levelHourly = LEVEL_HOURLY_BENCHMARKS[clampedIdx];
  const { activityMultiplier } = calculateUserActivityMultiplier(activitySnapshot);
  const effectiveHourly = Math.max(levelHourly, Math.max(0, profitPerHour));

  const computeDynamicMorseReward = (baseCheese: number) => {
    const levelBonusMultiplier = 1 + Math.max(0, characterLevel - 1) * 0.25;
    const baselineFloor = Math.round((baseCheese * levelBonusMultiplier) / 10_000) * 10_000;
    const dynamicScaled = roundCleanEconomyAmount(
      effectiveHourly * 2.8 * activityMultiplier,
      baselineFloor
    );
    return Math.max(baselineFloor, dynamicScaled);
  };

  const trimmedOverride = (customWordOverride || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (trimmedOverride.length >= 2 && trimmedOverride !== 'AUTO') {
    const matchedInCatalog = CRYPTO_MORSE_CATALOG.find((item) => item.word === trimmedOverride);
    const { cleanWord, morseString, letters } = buildWordMorseBreakdown(trimmedOverride);
    const baseCheese = matchedInCatalog?.baseRewardCheese ?? 1_000_000;
    return {
      id: `morse_custom_${cleanWord}`,
      word: cleanWord,
      morse: morseString,
      letters,
      hint_fa:
        matchedInCatalog?.hint_fa ||
        `فرکانس رمزنگاری ویژه امروز (${cleanWord.length} حرف انگلیسی)`,
      hint_en:
        matchedInCatalog?.hint_en ||
        `Special Daily Cipher Transmission (${cleanWord.length} letters)`,
      category_fa: matchedInCatalog?.category_fa || 'رمز ویژه روزانه',
      insight_fa:
        matchedInCatalog?.insight_fa ||
        'رمزگشایی موفق کد مورس روزانه امتیاز فعالیت مستمر شما را در اسنپ‌شات نهایی ایردراپ تقویت می‌کند.',
      rewardCheese: computeDynamicMorseReward(baseCheese),
      rewardKeys: matchedInCatalog?.rewardKeys ?? 1,
      dayIndex: catalogIndex,
      dateLabelFa: calendarEntry.dateLabelFa,
      historicalTitleFa: calendarEntry.historicalTitleFa,
    };
  }

  const { cleanWord, morseString, letters } = buildWordMorseBreakdown(calendarEntry.morse.word);

  return {
    id: `morse_day_${calendarEntry.dayOfYear}_${cleanWord}`,
    word: cleanWord,
    morse: morseString,
    letters,
    hint_fa: calendarEntry.morse.hintFa,
    hint_en: `${calendarEntry.dateLabelEn} Daily Cipher`,
    category_fa: calendarEntry.morse.categoryFa,
    insight_fa: calendarEntry.morse.insightFa,
    rewardCheese: computeDynamicMorseReward(1_000_000),
    rewardKeys: 1,
    dayIndex: calendarEntry.dayOfYear - 1,
    dateLabelFa: calendarEntry.dateLabelFa,
    historicalTitleFa: calendarEntry.historicalTitleFa,
  };
}

/**
 * Total duration in seconds for the Morse Cipher challenge session before automatic exit (60 seconds = 1 minute).
 */
export const MORSE_SESSION_DURATION_SECONDS = 60;

/**
 * Maximum daily wrong attempts allowed per daily challenge (3 chances).
 */
export const MAX_DAILY_CHALLENGE_ATTEMPTS = 3;

/**
 * Threshold in milliseconds separating a short tap (Dot •) from a press-and-hold (Dash ▬).
 */
export const MORSE_DASH_THRESHOLD_MS = 200;

/**
 * Pause duration in ms after the last dot/dash to lock in a single Morse letter (Notcoin / Hamster standard).
 */
export const MORSE_LETTER_LOCK_PAUSE_MS = 780;

/**
 * Inactivity timeout in ms: if the user delays longer than this between letters without finishing the word,
 * all typed letters reset back to empty ("اگر تاخیر افتاد اون حرف هایی که نوشته هم از اول بشه").
 */
export const MORSE_WORD_INACTIVITY_RESET_MS = 3800;

export function buildMorseQuestionFa(cipher: { word: string; hint_fa: string }): string {
  return `چه اصطلاح ${cipher.word.length} حرفی در بازار کریپتو به معنای «${cipher.hint_fa}» است؟`;
}

export function classifyMorsePressDuration(durationMs: number): '.' | '-' {
  return durationMs >= MORSE_DASH_THRESHOLD_MS ? '-' : '.';
}

export function decodeMorseSequenceToChar(morseSequence: string): string | null {
  if (!morseSequence) return null;
  return MORSE_TO_CHAR[morseSequence] || null;
}

const NON_STANDARD_MORSE_FALLBACKS: Record<string, string> = {
  '..--': 'U',
  '.-.-': 'A',
  '---.': 'O',
  '----': 'H',
};

/**
 * Decodes any non-empty dot/dash sequence into a visible character (A-Z, 0-9).
 * Even if the user taps a non-standard Morse combination (e.g. 4 dashes `----` or 6 dots),
 * it resolves to the closest letter so the user ALWAYS sees a letter appear on screen.
 */
export function decodeMorseSequenceToCharWithFallback(morseSequence: string): string | null {
  const clean = (morseSequence || '').trim();
  if (!clean) return null;
  if (MORSE_TO_CHAR[clean]) return MORSE_TO_CHAR[clean];
  if (NON_STANDARD_MORSE_FALLBACKS[clean]) return NON_STANDARD_MORSE_FALLBACKS[clean];

  // Trim from the right until a valid Morse prefix is found ('.' -> 'E', '-' -> 'T' always match at length 1)
  for (let len = clean.length - 1; len >= 1; len--) {
    const sub = clean.slice(0, len);
    if (MORSE_TO_CHAR[sub]) return MORSE_TO_CHAR[sub];
    if (NON_STANDARD_MORSE_FALLBACKS[sub]) return NON_STANDARD_MORSE_FALLBACKS[sub];
  }
  return clean[0] === '-' ? 'T' : 'E';
}

/**
 * Appends a newly decoded Morse letter (`newChar`) to `prevWord` so that:
 * 1. Every letter the user enters (correct OR wrong!) immediately appears on screen.
 * 2. If `prevWord` had trailing wrong letters, and `newChar` continues the valid prefix
 *    of `targetWord` (or starts `targetWord` from index 0), it snaps cleanly onto the valid prefix
 *    so the user never gets stuck waiting for a reset.
 */
export function appendDecodedMorseChar(
  prevWord: string,
  newChar: string,
  targetWord: string
): string {
  const char = (newChar || '').toUpperCase().trim();
  if (!char) return prevWord;
  const target = (targetWord || 'BTC').toUpperCase().trim();
  const prev = (prevWord || '').toUpperCase().trim();

  // Direct append matches target prefix
  const directCandidate = (prev + char).slice(0, 10);
  if (target.startsWith(directCandidate)) {
    return directCandidate;
  }

  // Find longest valid prefix of target inside prev
  let validPrefixLen = 0;
  for (let i = 1; i <= prev.length; i++) {
    if (target.startsWith(prev.slice(0, i))) {
      validPrefixLen = i;
    } else {
      break;
    }
  }

  const validPrefix = prev.slice(0, validPrefixLen);
  if (validPrefix.length < prev.length) {
    // prev had wrong trailing letters; check if newChar continues validPrefix or starts target
    if (target.startsWith(validPrefix + char)) {
      return validPrefix + char;
    }
    if (target.startsWith(char)) {
      return char;
    }
  }

  return directCandidate;
}

/**
 * Checks whether the typed prefix matches the beginning of today's secret cipher word.
 */
export function isValidMorsePrefixWord(
  typedLetters: string,
  primaryTargetWord: string
): boolean {
  const cleanTyped = (typedLetters || '').toUpperCase().trim();
  if (!cleanTyped) return false;
  const target = (primaryTargetWord || 'FOMO').toUpperCase().trim();
  return target.startsWith(cleanTyped);
}

/**
 * Checks whether the currently decoded letters match today's secret word.
 */
export function matchCompletedMorseWord(
  decodedLetters: string,
  primaryTargetWord: string
): string | null {
  const clean = (decodedLetters || '').toUpperCase().trim();
  if (!clean) return null;
  const target = (primaryTargetWord || 'FOMO').toUpperCase().trim();
  if (clean === target || (clean.length > target.length && clean.endsWith(target))) {
    return target;
  }
  return null;
}

export interface MorseSignalStepEvaluation {
  status: 'in_progress' | 'letter_complete' | 'word_complete' | 'mismatch';
  nextMorseBuffer: string;
  nextDecodedLetters: string;
  matchedChar?: string;
}

export function evaluateMorseSignalStep(
  targetWord: string,
  currentDecodedLetters: string,
  currentMorseBuffer: string,
  newSymbol: '.' | '-'
): MorseSignalStepEvaluation {
  const { cleanWord, letters } = buildWordMorseBreakdown(targetWord);
  const currentLetterIndex = currentDecodedLetters.length;

  if (currentLetterIndex >= letters.length) {
    return {
      status: 'word_complete',
      nextMorseBuffer: '',
      nextDecodedLetters: cleanWord,
    };
  }

  const targetLetterSpec = letters[currentLetterIndex];
  const candidateBuffer = currentMorseBuffer + newSymbol;

  if (!targetLetterSpec.morse.startsWith(candidateBuffer)) {
    return {
      status: 'mismatch',
      nextMorseBuffer: candidateBuffer,
      nextDecodedLetters: currentDecodedLetters,
    };
  }

  if (candidateBuffer === targetLetterSpec.morse) {
    const updatedDecoded = currentDecodedLetters + targetLetterSpec.char;
    const isFullWord = updatedDecoded.length >= letters.length;
    return {
      status: isFullWord ? 'word_complete' : 'letter_complete',
      nextMorseBuffer: '',
      nextDecodedLetters: updatedDecoded,
      matchedChar: targetLetterSpec.char,
    };
  }

  return {
    status: 'in_progress',
    nextMorseBuffer: candidateBuffer,
    nextDecodedLetters: currentDecodedLetters,
  };
}

export function formatMorseVisualGlyphs(morseCode: string): string {
  return morseCode
    .split('')
    .map((ch) => (ch === '-' ? '▬' : ch === '.' ? '●' : ' '))
    .join(' ');
}
