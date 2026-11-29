import {
  VISUAL_CHART_SCENARIOS,
  VisualChartChallengeScenario,
} from './visualChartChallengeEngine';

export interface CalendarMonthSpec {
  monthNumber: number; // 1..12
  nameFa: string;
  nameEn: string;
  daysCount: number;
  monthlyThemeFa: string;
}

export const GREGORIAN_MONTHS_365: CalendarMonthSpec[] = [
  {
    monthNumber: 1,
    nameFa: 'ژانویه',
    nameEn: 'January',
    daysCount: 31,
    monthlyThemeFa: 'ماه پیدایش بیت‌کوین (Genesis) و تصویب صندوق‌های ETF وال‌استریت',
  },
  {
    monthNumber: 2,
    nameFa: 'فوریه',
    nameEn: 'February',
    daysCount: 28,
    monthlyThemeFa: 'ماه مقیاس‌پذیری اتریوم، شبکه‌های لایه دوم (L2) و زیرساخت وب۳',
  },
  {
    monthNumber: 3,
    nameFa: 'مارس',
    nameEn: 'March',
    daysCount: 31,
    monthlyThemeFa: 'ماه شکست سقف‌های تاریخی (ATH) و ورود نقدینگی بانک‌ها و نهادهای مالی',
  },
  {
    monthNumber: 4,
    nameFa: 'آوریل',
    nameEn: 'April',
    daysCount: 30,
    monthlyThemeFa: 'ماه هاوینگ تاریخی بیت‌کوین (Halving) و شوک کمیابی عرضه استخراج',
  },
  {
    monthNumber: 5,
    nameFa: 'مه',
    nameEn: 'May',
    daysCount: 31,
    monthlyThemeFa: 'ماه پیتزای بیت‌کوین (Pizza Day)، صرافی‌های غیرمتمرکز و انفجار دیفای',
  },
  {
    monthNumber: 6,
    nameFa: 'ژوئن',
    nameEn: 'June',
    daysCount: 30,
    monthlyThemeFa: 'ماه اوج اکوسیستم TON، تلگرام مینی‌اپ‌ها و شماره‌های کلکسیونی +888',
  },
  {
    monthNumber: 7,
    nameFa: 'ژوئیه',
    nameEn: 'July',
    daysCount: 31,
    monthlyThemeFa: 'ماه تولد شبکه اصلی اتریوم (Ethereum Genesis) و قراردادهای هوشمند',
  },
  {
    monthNumber: 8,
    nameFa: 'اوت',
    nameEn: 'August',
    daysCount: 31,
    monthlyThemeFa: 'ماه امنیت سایبری، کیف‌پول‌های سرد چندامضایی و شکار نقدینگی نهنگ‌ها',
  },
  {
    monthNumber: 9,
    nameFa: 'سپتامبر',
    nameEn: 'September',
    daysCount: 30,
    monthlyThemeFa: 'ماه ارتقای بزرگ Merge اتریوم، استیکینگ اثبات سهام و اقتصاد کلان فدرال رزرو',
  },
  {
    monthNumber: 10,
    nameFa: 'اکتبر',
    nameEn: 'October',
    daysCount: 31,
    monthlyThemeFa: 'ماه آپتوبر صعودی (Uptober) و سالروز انتشار وایت‌پیپر ساتوشی ناکاموتو',
  },
  {
    monthNumber: 11,
    nameFa: 'نوامبر',
    nameEn: 'November',
    daysCount: 30,
    monthlyThemeFa: 'ماه رالی‌های پارابولیک بازار گاوی، هوش مصنوعی غیرمتمرکز و توکن‌های RWA',
  },
  {
    monthNumber: 12,
    nameFa: 'دسامبر',
    nameEn: 'December',
    daysCount: 31,
    monthlyThemeFa: 'ماه تولد فرهنگ HODL، تسویه حساب سالانه نهنگ‌ها و اسنپ‌شات ایردراپ',
  },
];

export const GREGORIAN_MONTHS = GREGORIAN_MONTHS_365;

export interface DailyMorseScheduleItem {
  word: string;
  morse: string;
  questionFa: string;
  hintFa: string;
  categoryFa: string;
  insightFa: string;
}

export interface DailyRiddleScheduleItem {
  id: string;
  questionFa: string;
  options: [string, string, string, string];
  correctIndex: number;
  answerFa: string;
  explanationFa: string;
}

export interface DailyVisualChartSummary {
  dayNumber: number;
  titleFa: string;
  pair: string;
  timeframe: string;
  correctDirection: 'up' | 'down';
  directionLabelFa: string;
  scenario: VisualChartChallengeScenario;
}

export interface DailyStockExchangeSchedule {
  comboCardIds: [string, string, string];
  comboCardTitlesFa: [string, string, string];
  cardDailyRois: Record<string, number>;
}

export interface Daily365CalendarEntry {
  dayOfYear: number; // 1..365
  month: number; // 1..12
  monthNumber: number; // 1..12
  dayOfMonth: number; // 1..31
  monthNameFa: string;
  monthNameEn: string;
  dateLabelFa: string; // e.g. "۱ ژانویه"
  dateLabelEn: string; // e.g. "Jan 1"
  historicalTitleFa: string;
  historicalEventFa: string;
  morse: DailyMorseScheduleItem;
  riddle: DailyRiddleScheduleItem;
  visualChart: DailyVisualChartSummary;
  stockExchange: DailyStockExchangeSchedule;
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] || d);
}

const MORSE_MAP: Record<string, string> = {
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

function encodeWordToMorse(word: string): string {
  return word
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .split('')
    .map((ch) => MORSE_MAP[ch] || '.')
    .join(' ');
}

interface HistoricalAnchorSeed {
  month: number;
  day: number;
  historicalTitleFa: string;
  historicalEventFa: string;
  morseWord: string;
  morseHintFa: string;
  morseCategoryFa: string;
  riddleQuestionFa: string;
  riddleOptions: [string, string, string, string];
  riddleCorrectIndex: number;
  riddleExplanationFa: string;
}

/**
 * Curated Exact-Date Historical Crypto & Financial Milestones (1 Jan .. 31 Dec)
 */
const EXACT_DATE_HISTORICAL_ANCHORS: HistoricalAnchorSeed[] = [
  {
    month: 1,
    day: 1,
    historicalTitleFa: 'آغاز سال نو میلادی و بازتنظیم سبد سرمایه‌گذاری وال‌استریت',
    historicalEventFa: 'در ۱ ژانویه صندوق‌های پوشش ریسک و نهنگ‌های کریپتو پرتفوی سالانه خود را برای چرخه جدید بازار بازتنظیم (Rebalance) می‌کنند.',
    morseWord: 'BTC',
    morseHintFa: 'پادشاه اول بازار کریپتو و طلای دیجیتال با عرضه محدود ۲۱ میلیون واحد',
    morseCategoryFa: 'آغاز سال نو',
    riddleQuestionFa:
      'در ۱ ژانویه و شروع سال مالی جدید، کدام دارایی دیجیتال با سقف عرضه تغییرناپذیر ۲۱ میلیون واحد به عنوان «طلای دیجیتال» و ستون اصلی خزانه نهنگ‌ها شناخته می‌شود؟',
    riddleOptions: [
      'بیت‌کوین (Bitcoin / BTC)',
      'پول فیات بانکی بدون سقف چاپ',
      'توکن تستی شبکه آزمایشی',
      'امتیاز وفاداری صرافی',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'بیت‌کوین (BTC) با سقف عرضه قطعی ۲۱ میلیون واحد، اولین و معتبرترین ذخیره ارزش دیجیتال ضدتورمی در جهان است.',
  },
  {
    month: 1,
    day: 2,
    historicalTitleFa: 'آماده‌سازی کدهای اولیه شبکه بیت‌کوین توسط ساتوشی ناکاموتو',
    historicalEventFa: 'در ۲ ژانویه ۲۰۰۹ ساتوشی ناکاموتو آخرین تنظیمات رمزنگاری SHA-256 را پیش از استخراج اولین بلاک تاریخ بیت‌کوین نهایی کرد.',
    morseWord: 'HASH',
    morseHintFa: 'تابع رمزنگاری یک‌طرفه که امنیت بلاک‌های بیت‌کوین را تضمین می‌کند',
    morseCategoryFa: 'رمزنگاری بلاکچین',
    riddleQuestionFa:
      'در ۲ ژانویه ۲۰۰۹ پیش از استخراج اولین بلاک بیت‌کوین، ساتوشی ناکاموتو از کدام الگوریتم هش رمزنگاری برای ایمن‌سازی شبکه اثبات کار استفاده کرد؟',
    riddleOptions: [
      'الگوریتم رمزنگاری SHA-256',
      'پروتکل انتقال فایل FTP',
      'جدول اکسل آفلاین',
      'سیستم پیامک بانکی',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'شبکه بیت‌کوین از الگوریتم SHA-256 (طراحی شده توسط NSA) برای هش کردن بلاک‌ها و استخراج اثبات کار (PoW) بهره می‌برد.',
  },
  {
    month: 1,
    day: 3,
    historicalTitleFa: 'سالروز استخراج جنسیس بلاک بیت‌کوین (Bitcoin Genesis Block 2009)',
    historicalEventFa: 'در ۳ ژانویه ۲۰۰۹ ساتوشی ناکاموتو بلاک شماره صفر (Genesis Block) بیت‌کوین را با تیتر روزنامه تایمز لندن درباره نجات بانک‌ها استخراج کرد.',
    morseWord: 'GENESIS',
    morseHintFa: 'نام اولین بلاک تاریخ بیت‌کوین (بلاک صفر) که در ۳ ژانویه ۲۰۰۹ توسط ساتوشی استخراج شد',
    morseCategoryFa: 'تاریخچه بیت‌کوین',
    riddleQuestionFa:
      'در ۳ ژانویه ۲۰۰۹ ساتوشی ناکاموتو اولین بلاک تاریخ بیت‌کوین را با پاداش ۵۰ BTC استخراج کرد و پیامی درباره بحران بانک‌ها در آن نوشت. نام این بلاک تاریخی چیست؟',
    riddleOptions: [
      'جنسیس بلاک (Genesis Block / بلاک پیدایش)',
      'بلاک مرج (Merge Block)',
      'بلاک شاردینگ (Shard Block)',
      'بلاک فاینال (Final Block)',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'در ۳ ژانویه ۲۰۰۹ بلاک صفر یا Genesis Block بیت‌کوین متولد شد که آغازگر انقلاب مالی غیرمتمرکز در جهان بود.',
  },
  {
    month: 1,
    day: 10,
    historicalTitleFa: 'سالروز تصویب تاریخی صندوق‌های ETF اسپات بیت‌کوین در SEC آمریکا',
    historicalEventFa: 'در ۱۰ ژانویه ۲۰۲۴ کمیسیون بورس آمریکا (SEC) یازده صندوق ETF اسپات بیت‌کوین از جمله IBIT بلک‌راک را به صورت رسمی تایید کرد.',
    morseWord: 'ETF',
    morseHintFa: 'صندوق قابل معامله در بورس وال‌استریت که در ۱۰ ژانویه برای بیت‌کوین تصویب شد',
    morseCategoryFa: 'وال‌استریت و نهادها',
    riddleQuestionFa:
      'در ۱۰ ژانویه ۲۰۲۴ چه رویداد تاریخی در بورس وال‌استریت رخ داد که درب ورود صدها میلیارد دلار سرمایه شرکت‌های بزرگ مثل بلک‌راک و فیدلیتی را به بیت‌کوین باز کرد؟',
    riddleOptions: [
      'تصویب رسمی صندوق‌های ETF اسپات بیت‌کوین توسط SEC',
      'بسته شدن تمام صرافی‌های سنتی',
      'حذف کارمزد شبکه اتریوم',
      'تبدیل بیت‌کوین به سهام شرکت اپل',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'در ۱۰ ژانویه ۲۰۲۴ تصویب ETFهای اسپات بیت‌کوین به سرمایه‌گذاران وال‌استریت اجازه داد مستقیماً از طریق حساب‌های بورسی خود بیت‌کوین بخرند.',
  },
  {
    month: 1,
    day: 11,
    historicalTitleFa: 'اولین تراکنش تاریخ بیت‌کوین بین ساتوشی ناکاموتو و هال فینی (Hal Finney)',
    historicalEventFa: 'در ۱۱ ژانویه ۲۰۰۹ هال فینی با انتشار توییت معروف «Running bitcoin» اولین گیرنده تراکنش بیت‌کوین (۱۰ واحد BTC) از ساتوشی شد.',
    morseWord: 'HAL',
    morseHintFa: 'نام کوچک دانشمند رمزنگاری که در ۱۱ ژانویه ۲۰۰۹ اولین تراکنش بیت‌کوین را از ساتوشی دریافت کرد',
    morseCategoryFa: 'پیشگامان کریپتو',
    riddleQuestionFa:
      'در ۱۱ ژانویه ۲۰۰۹ چه کسی با انتشار پیام تاریخی «Running bitcoin» اولین تراکنش همتابه‌همتای تاریخ بیت‌کوین (۱۰ واحد BTC) را از ساتوشی ناکاموتو دریافت کرد؟',
    riddleOptions: [
      'هال فینی (Hal Finney)',
      'وارن بافت (Warren Buffett)',
      'جردن بلفورت (Jordan Belfort)',
      'مارک زاکربرگ (Mark Zuckerberg)',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'هال فینی (Hal Finney) دانشمند برجسته سایفرپانک بود که در بلاک ۱۷۰ اولین تراکنش تاریخ بیت‌کوین را از ساتوشی دریافت کرد.',
  },
  {
    month: 2,
    day: 14,
    historicalTitleFa: 'رکوردشکنی ارزش قفل‌شده (TVL) در استخرهای نقدینگی دیفای',
    historicalEventFa: 'در ۱۴ فوریه پروتکل‌های بازارساز خودکار (AMM) و وام‌دهی غیرمتمرکز رکورد جدیدی در جذب نقدینگی ثبت کردند.',
    morseWord: 'DEFI',
    morseHintFa: 'امور مالی غیرمتمرکز بدون نیاز به بانک یا واسطه‌های سنتی',
    morseCategoryFa: 'اکوسیستم وب۳',
    riddleQuestionFa:
      'در ۱۴ فوریه، معامله‌گران به جای سپرده‌گذاری در بانک‌های سنتی، دارایی‌های خود را در قراردادهای هوشمند استخرهای نقدینگی قفل می‌کنند. شاخص کل سرمایه قفل‌شده در این پروتکل‌ها چه نام دارد؟',
    riddleOptions: [
      'ارزش کل قفل‌شده (TVL - Total Value Locked)',
      'نرخ تورم ماهانه (CPI)',
      'شاخص ترس و طمع (Fear Index)',
      'کارمزد انتقال بانکی (SWIFT)',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'شاخص TVL (Total Value Locked) نشان‌دهنده مجموع دارایی‌های دیجیتال قفل‌شده در قراردادهای هوشمند پروتکل‌های دیفای است.',
  },
  {
    month: 3,
    day: 13,
    historicalTitleFa: 'ارتقای Dencun اتریوم و سقوط ۹۰ درصدی کارمزد شبکه‌های لایه دوم',
    historicalEventFa: 'در ۱۳ مارس ۲۰۲۴ ارتقای Dencun (EIP-4844 / Blobs) روی شبکه اتریوم فعال شد و کارمزد تراکنش در Arbitrum، Base و Optimism را به کمتر از یک سنت رساند.',
    morseWord: 'BLOB',
    morseHintFa: 'فناوری ذخیره‌سازی داده در ارتقای ۱۳ مارس اتریوم که کارمزد لایه دوم‌ها را نزدیک به صفر کرد',
    morseCategoryFa: 'مقیاس‌پذیری بلاکچین',
    riddleQuestionFa:
      'در ۱۳ مارس ۲۰۲۴ کدام ارتقای بزرگ اتریوم با معرفی «Blobها» (EIP-4844) کارمزد تراکنش در شبکه‌های لایه دوم مثل Arbitrum و Base را بیش از ۹۰ درصد کاهش داد؟',
    riddleOptions: [
      'ارتقای دنکان (Dencun Upgrade)',
      'هاردفورک بیت‌کوین کش',
      'پروتکل لایتنینگ (Lightning)',
      'الگوریتم اثبات ظرفیت',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'ارتقای Dencun در ۱۳ مارس ۲۰۲۴ با پیاده‌سازی Proto-Danksharding هزینه ثبت دسته‌ای تراکنش‌های لایه دوم روی اتریوم را به شدت کاهش داد.',
  },
  {
    month: 4,
    day: 20,
    historicalTitleFa: 'سالروز هاوینگ چهارم بیت‌کوین (Bitcoin Halving — بلاک ۸۴۰,۰۰۰)',
    historicalEventFa: 'در ۲۰ آوریل ۲۰۲۴ در بلاک ۸۴۰,۰۰۰ چهارمین هاوینگ تاریخ بیت‌کوین رخ داد و پاداش استخراج هر بلاک از ۶.۲۵ به ۳.۱۲۵ BTC نصف شد.',
    morseWord: 'HALVING',
    morseHintFa: 'رویداد چهارساله در ۲۰ آوریل که پاداش استخراج بلاک بیت‌کوین را نصف و عرضه را کمیاب‌تر می‌کند',
    morseCategoryFa: 'توکنومیکس بیت‌کوین',
    riddleQuestionFa:
      'در ۲۰ آوریل ۲۰۲۴ و در بلاک شماره ۸۴۰,۰۰۰، چهارمین «هاوینگ بیت‌کوین» رخ داد. در این رویداد تاریخی پاداش استخراج هر بلاک به چه عددی کاهش یافت؟',
    riddleOptions: [
      '۳.۱۲۵ واحد بیت‌کوین در هر بلاک',
      '۵۰ واحد بیت‌کوین در هر بلاک',
      '۱۰۰ واحد بیت‌کوین در هر بلاک',
      'صفر واحد بیت‌کوین',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'هر ۲۱۰,۰۰۰ بلاک (حدود ۴ سال) پاداش استخراج بیت‌کوین نصف می‌شود؛ در ۲۰ آوریل ۲۰۲۴ این پاداش از ۶.۲۵ به ۳.۱۲۵ BTC رسید.',
  },
  {
    month: 5,
    day: 22,
    historicalTitleFa: 'روز جهانی پیتزای بیت‌کوین (Bitcoin Pizza Day — 10,000 BTC)',
    historicalEventFa: 'در ۲۲ مه ۲۰۱۰ لازلو هانیچ با پرداخت ۱۰,۰۰۰ واحد بیت‌کوین دو عدد پیتزا خرید و اولین معامله کالای فیزیکی با بیت‌کوین را در تاریخ ثبت کرد.',
    morseWord: 'PIZZA',
    morseHintFa: 'غذای معروفی که در ۲۲ مه ۲۰۱۰ با پرداخت ۱۰,۰۰۰ واحد بیت‌کوین خریداری شد',
    morseCategoryFa: 'فرهنگ و تاریخ کریپتو',
    riddleQuestionFa:
      'در ۲۲ مه ۲۰۱۰ برنامه‌نویسی به نام لازلو هانیچ برای اولین خرید دنیای واقعی با رمزارز، چند واحد بیت‌کوین بابت دو عدد پیتزا پرداخت کرد؟',
    riddleOptions: [
      '۱۰,۰۰۰ واحد بیت‌کوین (10,000 BTC)',
      '۱ واحد بیت‌کوین',
      '۱۰۰ واحد تتر',
      '۵۰ واحد اتریوم',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      '۲۲ مه در سراسر جهان به عنوان Bitcoin Pizza Day جشن گرفته می‌شود؛ روزی که ۱۰,۰۰۰ بیت‌کوین (امروز به ارزش صدها میلیون دلار) صرف خرید ۲ پیتزا شد!',
  },
  {
    month: 6,
    day: 15,
    historicalTitleFa: 'انفجار جهانی مینی‌اپ‌های تلگرام و بلاکچین TON',
    historicalEventFa: 'در نیمه ژوئن شبکه TON از نظر تعداد آدرس‌های فعال روزانه از اتریوم پیشی گرفت و میلیون‌ها کاربر وارد وب۳ تلگرام شدند.',
    morseWord: 'TON',
    morseHintFa: 'بلاکچین فوق‌سریع یکپارچه با تلگرام و بستر اصلی مینی‌اپ‌های وب۳',
    morseCategoryFa: 'اکوسیستم تلگرام',
    riddleQuestionFa:
      'کدام بلاکچین با معماری شاردینگ پویا و کیف‌پول داخلی تلگرام توانست رکورد سریع‌ترین جذب میلیون‌ها کاربر وب۳ را در ماه ژوئن بشکند؟',
    riddleOptions: [
      'شبکه باز تلگرام (TON - The Open Network)',
      'شبکه خصوصی بانکی',
      'بلاکچین آزمایشی محلی',
      'سرور متمرکز کلود',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'بلاکچین TON با ترکیب پیام‌رسان تلگرام، استارز و کیف‌پول TON Space بزرگ‌ترین درگاه ورود کاربران جهان به کریپتو است.',
  },
  {
    month: 7,
    day: 30,
    historicalTitleFa: 'سالروز راه‌اندازی شبکه اصلی اتریوم (Ethereum Mainnet Frontier 2015)',
    historicalEventFa: 'در ۳۰ ژوئیه ۲۰۱۵ ویتالیک بوترین و هم‌بنیان‌گذارانش اولین بلاک شبکه اصلی اتریوم (Frontier) را راه‌اندازی کردند و عصر قراردادهای هوشمند آغاز شد.',
    morseWord: 'VITALIK',
    morseHintFa: 'نام خالق جوان شبکه اتریوم که در ۳۰ ژوئیه ۲۰۱۵ عصر قراردادهای هوشمند را آغاز کرد',
    morseCategoryFa: 'تاریخچه اتریوم',
    riddleQuestionFa:
      'در ۳۰ ژوئیه ۲۰۱۵ نسخه اول شبکه اصلی اتریوم (Frontier) راه‌اندازی شد. چه قابلیتی اتریوم را از نسل اول بلاکچین‌ها متمایز کرد؟',
    riddleOptions: [
      'اجرای قراردادهای هوشمند (Smart Contracts) و برنامه‌های غیرمتمرکز (dApps)',
      'حذف کامل رمزنگاری از شبکه',
      'ثبت تراکنش‌ها به صورت دستی توسط بانک',
      'محدود کردن شبکه به یک کامپیوتر شخصی',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'اتریوم در ۳۰ ژوئیه ۲۰۱۵ با ماشین مجازی خود (EVM) امکان نوشتن قراردادهای هوشمند، توکن‌ها، دیفای و NFTها را روی بلاکچین فراهم کرد.',
  },
  {
    month: 9,
    day: 15,
    historicalTitleFa: 'سالروز ارتقای تاریخی The Merge اتریوم (مهاجرت به اثبات سهام PoS)',
    historicalEventFa: 'در ۱۵ سپتامبر ۲۰۲۲ شبکه اتریوم با موفقیت از استخراج اثبات کار (PoW) به اثبات سهام (PoS) مهاجرت کرد و مصرف برق شبکه را ۹۹.۹۵٪ کاهش داد.',
    morseWord: 'MERGE',
    morseHintFa: 'رویداد تاریخی ۱۵ سپتامبر ۲۰۲۲ که اتریوم را از استخراج با کارت گرافیک به استیکینگ (PoS) منتقل کرد',
    morseCategoryFa: 'معماری بلاکچین',
    riddleQuestionFa:
      'در ۱۵ سپتامبر ۲۰۲۲ ارتقای تاریخی «The Merge» در شبکه اتریوم انجام شد. نتیجه اصلی این تحول بزرگ چه بود؟',
    riddleOptions: [
      'مهاجرت از اثبات کار (PoW) به اثبات سهام (PoS) و کاهش ۹۹.۹۵٪ مصرف انرژی',
      'تبدیل اتریوم به یک استیبل‌کوین ۱ دلاری',
      'توقف دائمی قراردادهای هوشمند',
      'حذف تمام کیف‌پول‌های متامسک',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'در ۱۵ سپتامبر ۲۰۲۲ با ادغام زنجیره بیکن (The Merge)، ماینرها جای خود را به اعتبارسنج‌های استیکینگ (Validators) دادند.',
  },
  {
    month: 10,
    day: 31,
    historicalTitleFa: 'سالروز انتشار وایت‌پیپر بیت‌کوین توسط ساتوشی ناکاموتو (۲۰۰۸)',
    historicalEventFa: 'در ۳۱ اکتبر ۲۰۰۸ ساتوشی ناکاموتو مقاله ۹ صفحه‌ای «Bitcoin: A Peer-to-Peer Electronic Cash System» را منتشر کرد.',
    morseWord: 'SATOSHI',
    morseHintFa: 'نام مستعار خالق افسانه‌ای بیت‌کوین که در ۳۱ اکتبر ۲۰۰۸ وایت‌پیپر را منتشر کرد',
    morseCategoryFa: 'وایت‌پیپر بیت‌کوین',
    riddleQuestionFa:
      'در ۳۱ اکتبر ۲۰۰۸ ساتوشی ناکاموتو وایت‌پیپر ۹ صفحه‌ای بیت‌کوین را منتشر کرد. این سند تاریخی چه مشکلی را برای اولین بار بدون نیاز به بانک مرکزی حل کرد؟',
    riddleOptions: [
      'مشکل دوبار خرج کردن (Double-Spending) در پول دیجیتال همتابه‌همتا',
      'مشکل سرعت اینترنت خانگی',
      'طراحی گرافیکی کارت‌های بانکی',
      'محاسبه مالیات شرکت‌های سهامی',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'وایت‌پیپر ۳۱ اکتبر ۲۰۰۸ ساتوشی با ترکیب زنجیره بلاک‌ها و اثبات کار، مشکل Double-Spending را بدون نیاز به هیچ نهاد ثالثی حل کرد.',
  },
  {
    month: 12,
    day: 18,
    historicalTitleFa: 'سالروز تولد واژه تاریخی HODL در انجمن BitcoinTalk (۲۰۱۳)',
    historicalEventFa: 'در ۱۸ دسامبر ۲۰۱۳ کاربری به نام GameKyuubi در جریان ریزش شدید قیمت بیت‌کوین به جای I AM HOLDING تایپ کرد «I AM HODLING» و فرهنگ نگهداری بلندمدت متولد شد.',
    morseWord: 'HODL',
    morseHintFa: 'واژه مشهوری که در ۱۸ دسامبر ۲۰۱۳ از اشتباه تایپی HOLD متولد شد و نماد صبر در بازار است',
    morseCategoryFa: 'روانشناسی بازار',
    riddleQuestionFa:
      'در ۱۸ دسامبر ۲۰۱۳ در میانه نوسان شدید قیمت بیت‌کوین، کدام اصطلاح معروف از یک تایپ اشتباه در انجمن BitcoinTalk متولد شد که امروز به معنای «نگهداری سرسختانه دارایی در بلندمدت» است؟',
    riddleOptions: [
      'واژه HODL (Hold On for Dear Life)',
      'واژه FUD',
      'واژه REKT',
      'واژه DUMP',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'در ۱۸ دسامبر ۲۰۱۳ پست معروف «I AM HODLING» به نماد جهانی سرمایه‌گذارانی تبدیل شد که در ریزش‌های بازار دچار فروش هیجانی نمی‌شوند.',
  },
  {
    month: 12,
    day: 31,
    historicalTitleFa: 'اختتامیه سال میلادی و اسنپ‌شات سالانه امپراتوری JustRats',
    historicalEventFa: 'در ۳۱ دسامبر ترازنامه سالانه صندوق‌های کریپتو بسته می‌شود و معامله‌گران برتر امپراتوری JustRats آماده فصل جدید می‌شوند.',
    morseWord: 'RATS',
    morseHintFa: 'نام امپراتوری معامله‌گران زیرک که از کف بازار تا قله وال‌استریت پیش می‌روند',
    morseCategoryFa: 'امپراتوری JustRats',
    riddleQuestionFa:
      'در ۳۱ دسامبر (آخرین روز سال میلادی)، کدام معیارها بیشترین وزن را در محاسبه سهم نهایی ایردراپ معامله‌گران امپراتوری JustRats دارند؟',
    riddleOptions: [
      'سود در ساعت (PPH)، سطح کاراکتر، کلیدهای طلایی و استمرار فعالیت روزانه',
      'فقط تغییر نام پروفایل',
      'نگهداری انرژی بدون استفاده',
      'عدم شرکت در چالش‌های روزانه',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'در اقتصاد ۳۶۵ روزه JustRats، سود ساعتی (PPH)، سطح کاراکتر، کلیدهای طلایی و فعالیت مستمر روزانه ستون‌های اصلی تخصیص ایردراپ هستند.',
  },
];

interface RotatingConceptSeed {
  morseWord: string;
  morseHintFa: string;
  morseCategoryFa: string;
  morseInsightFa: string;
  eventThemeFa: string;
  riddleQuestionTemplateFa: (dateLabelFa: string) => string;
  riddleOptions: [string, string, string, string];
  riddleCorrectIndex: number;
  riddleExplanationFa: string;
}

const ROTATING_CONCEPT_BANK: RotatingConceptSeed[] = [
  {
    morseWord: 'WHALE',
    morseHintFa: 'بازیگر غول‌پیکر صاحب نقدینگی که با سفارش‌های کلان جهت چارت را تغییر می‌دهد',
    morseCategoryFa: 'اسمارت مانی',
    morseInsightFa: 'ردگیری کیف‌پول نهنگ‌ها و جریان خروج ارز از صرافی‌ها (Exchange Outflow) نشانه انباشت سنگین است.',
    eventThemeFa: 'انباشت نهنگ‌های سازمانی و خروج بیت‌کوین از صرافی‌ها به خزانه‌های سرد',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در گزارش آن‌چین ${dateLabelFa}، وقتی نهنگ‌ها حجم زیادی بیت‌کوین و اتریوم را از صرافی‌های متمرکز خارج کرده و به کیف‌پول‌های شخصی سرد منتقل می‌کنند، این رفتار نشانه چیست؟`,
    riddleOptions: [
      'کاهش عرضه آماده فروش در صرافی و قصد نگهداری بلندمدت (سیگنال صعودی)',
      'آمادگی برای فروش فوری در بازار اسپات',
      'لیکویید شدن حساب‌های مارجین',
      'افزایش تورم سالانه شبکه',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'خروج ارز از صرافی‌ها (Exchange Outflow) یعنی نهنگ‌ها قصد فروش در کوتاه‌مدت ندارند و فشار فروش در دفتر سفارشات کاهش می‌یابد.',
  },
  {
    morseWord: 'STOP',
    morseHintFa: 'فرمان توقف ضرر (Stop-Loss) که سرمایه تریدر را از نابودی در نوسانات حفظ می‌کند',
    morseCategoryFa: 'مدیریت ریسک',
    morseInsightFa: 'معامله‌گران حرفه‌ای هرگز بیش از ۱ تا ۲ درصد کل سرمایه خود را در یک معامله واحد ریسک نمی‌کنند.',
    eventThemeFa: 'مدیریت ریسک حرفه‌ای و حفاظت از سرمایه در برابر نوسانات شدید',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در چالش معاملاتی ${dateLabelFa}، کدام ابزار معاملاتی به صورت خودکار معامله را در قیمت مشخص‌شده می‌بندد تا در صورت برگشت بازار، کل موجودی حساب شما لیکویید نشود؟`,
    riddleOptions: [
      'حد ضرر خودکار (Stop-Loss Order)',
      'اهرم صد برابر (100x Leverage)',
      'خرید پله‌ای بدون استراتژی',
      'قفل کردن دارایی در استخر نقدینگی',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'حد ضرر (Stop-Loss) سپر امنیتی هر معامله‌گر است که جلوی تبدیل شدن یک اصلاح کوچک به نابودی کل حساب را می‌گیرد.',
  },
  {
    morseWord: 'SEED',
    morseHintFa: 'عبارت ۱۲ یا ۲۴ کلمه‌ای محرمانه که کلید اصلی بازیابی کیف‌پول غیرحضانتی است',
    morseCategoryFa: 'امنیت کیف‌پول',
    morseInsightFa: 'عبارت بازیابی (Seed Phrase) را هرگز در فضای ابری یا اسکرین‌شات گوشی ذخیره نکنید.',
    eventThemeFa: 'امنیت سایبری کیف‌پول‌های وب۳ و حفاظت از کلیدهای خصوصی',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در هشدار امنیتی ${dateLabelFa}، کدام مورد تنها کلید مالکیت کامل کیف‌پول غیرمتمرکز شماست که اگر در اختیار فرد یا بات دیگری قرار گیرد، تمام دارایی‌هایتان بدون نیاز به تایید پیامکی سرقت می‌شود؟`,
    riddleOptions: [
      'عبارت بازیابی ۱۲ یا ۲۴ کلمه‌ای (Seed Phrase / Private Key)',
      'آدرس عمومی دریافت ارز (Public Wallet Address)',
      'هش تراکنش در اکسپلورر (TXID)',
      'نام کاربری عمومی تلگرام',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'عبارت بازیابی (Seed Phrase) معادل کلید خصوصی تمام دارایی‌های شما روی بلاکچین است و باید فقط روی کاغذ یا فلز در جای امن نگهداری شود.',
  },
  {
    morseWord: 'GRAM',
    morseHintFa: 'اولین توکن قابل استخراج با اثبات کار (PoW) روی شبکه سریع TON',
    morseCategoryFa: 'اکوسیستم TON',
    morseInsightFa: 'توکن GRAM از طریق قراردادهای هوشمند Giver روی بلاکچین TON به صورت کاملاً غیرمتمرکز توزیع می‌شود.',
    eventThemeFa: 'استخراج غیرمتمرکز اثبات کار (PoW) و تامین نقدینگی در شبکه TON',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در بررسی اکوسیستم TON در تاریخ ${dateLabelFa}، توزیع توکن GRAM بر خلاف ایردراپ‌های متمرکز از چه روشی روی بلاکچین انجام می‌گیرد؟`,
    riddleOptions: [
      'استخراج اثبات کار (PoW) از طریق قراردادهای هوشمند Giver',
      'فروش انحصاری به بانک‌های مرکزی',
      'چاپ نامحدود روزانه توسط مدیر صرافی',
      'قرعه‌کشی پیامکی آفلاین',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'توکن GRAM همانند بیت‌کوین از مکانیزم اثبات کار (Proof-of-Work) بهره می‌برد که در آن ماینرها با حل معادلات رمزنگاری از قراردادهای Giver پاداش می‌گیرند.',
  },
  {
    morseWord: 'FOMO',
    morseHintFa: 'ترس از جا ماندن از پامپ بازار که باعث خرید هیجانی در سقف قیمت می‌شود',
    morseCategoryFa: 'روانشناسی ترید',
    morseInsightFa: 'پول هوشمند در زمان ترس می‌خرد و در اوج طمع و FOMO به خریداران هیجانی می‌فروشد.',
    eventThemeFa: 'کنترل احساسات در کندل‌های سبز شارپ و پرهیز از خرید در سقف',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در تحلیل روانشناسی بازار ${dateLabelFa}، وقتی یک ارز دیجیتال طی چند ساعت ۸۰ درصد پامپ شده و معامله‌گران تازه‌کار از ترس جا ماندن بدون تحلیل در سقف قیمتی خرید می‌کنند، دچار چه تله‌ای شده‌اند؟`,
    riddleOptions: [
      'تله ترس از جا ماندن (FOMO - Fear Of Missing Out)',
      'استراتژی آربیتراژ بدون ریسک (Delta-Neutral)',
      'پوشش ریسک نهادی (Hedging)',
      'انباشت پله‌ای در کف (DCA)',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'خرید در اوج کندل‌های سبز ناشی از FOMO معمولاً باعث می‌شود تریدرهای خرد دقیقاً در نقطه خروج و سیو سود نهنگ‌ها وارد معامله شوند.',
  },
  {
    morseWord: 'SWEEP',
    morseHintFa: 'حرکت سریع قیمت به زیر حمایت یا بالای مقاومت برای جمع‌آوری استاپ‌لاس‌ها (Liquidity Sweep)',
    morseCategoryFa: 'پرایس اکشن و اسمارت مانی',
    morseInsightFa: 'تشخیص تفاوت بین شکست واقعی (Breakout) و شکار نقدینگی (Liquidity Sweep) با بررسی کلوز کندل انجام می‌شود.',
    eventThemeFa: 'شکار نقدینگی (Stop Hunt) توسط بازارسازها پیش از شروع روند اصلی',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در سناریوی پرایس اکشن ${dateLabelFa}، وقتی قیمت با یک شدوی بلند به زیر سطح حمایت نفوذ می‌کند تا سفارش‌های حد ضرر (Stop-Loss) تریدرها را فعال کند و بلافاصله بالای حمایت بسته می‌شود، چه رخ داده است؟`,
    riddleOptions: [
      'جمع‌آوری نقدینگی یا استاپ‌هانت (Liquidity Sweep / Stop Hunt)',
      'شکست معتبر نزولی و شروع بازار خرسی',
      'حذف کامل نقدینگی صرافی',
      'توقف کار نودهای بلاکچین',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'در سبک اسمارت مانی (ICT)، به نفوذ لحظه‌ای قیمت برای پر کردن سفارش‌های خرید سنگین نهنگ‌ها با استاپ فروشندگان، Liquidity Sweep می‌گویند.',
  },
  {
    morseWord: 'RWA',
    morseHintFa: 'توکنیزه‌سازی دارایی‌های دنیای واقعی مانند طلا، ملک و اوراق خزانه روی بلاکچین',
    morseCategoryFa: 'دارایی‌های دنیای واقعی',
    morseInsightFa: 'حوزه RWA (Real World Assets) پل ارتباطی بازار چندصد تریلیون دلاری سنتی با بلاکچین است.',
    eventThemeFa: 'ورود دارایی‌های دنیای واقعی (طلا، املاک و اوراق خزانه) به بلاکچین',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در بولتن سرمایه‌گذاری ${dateLabelFa}، به فرآیند تبدیل دارایی‌های فیزیکی و مالی سنتی (مانند شمش طلا، املاک دبی و اوراق قرضه آمریکا) به توکن‌های قابل معامله روی بلاکچین چه می‌گویند؟`,
    riddleOptions: [
      'توکنیزه‌سازی دارایی‌های دنیای واقعی (RWA - Real World Assets)',
      'استخراج ابری میم‌کوین',
      'حمله وام فلش (Flash Loan)',
      'سوزاندن کارمزد گس (Gas Burn)',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'توکن‌های RWA مانند PAXG (طلا) و BUIDL (اوراق خزانه) امکان مالکیت کسری و انتقال ۲۴ ساعته دارایی‌های واقعی را روی بلاکچین فراهم می‌کنند.',
  },
  {
    morseWord: 'SWAP',
    morseHintFa: 'تبدیل آنی و مستقیم دو رمزارز در استخر نقدینگی صرافی غیرمتمرکز',
    morseCategoryFa: 'صرافی غیرمتمرکز (DEX)',
    morseInsightFa: 'هنگام Swap در صرافی‌های غیرمتمرکز، تنظیم دقیق درصد لغزش قیمت (Slippage) مانع از حملات ربات‌های MEV می‌شود.',
    eventThemeFa: 'مبادلات همتابه‌همتا در صرافی‌های غیرمتمرکز (DEX) و فرمول بازارساز خودکار',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در آموزش دیفای ${dateLabelFa}، صرافی‌های غیرمتمرکز (مانند Uniswap، STON.fi و Jupiter) به جای دفتر سفارشات سنتی از چه فرمول ریاضی برای قیمت‌گذاری خودکار توکن‌ها در استخر نقدینگی استفاده می‌کنند؟`,
    riddleOptions: [
      'فرمول بازارساز خودکار حاصل‌ضرب ثابت (x * y = k در AMM)',
      'تعیین دستی قیمت توسط مدیرعامل صرافی',
      'قرعه‌کشی تصادفی در هر ساعت',
      'نرخ ثابت مصوب بانک مرکزی',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'در بازارسازهای خودکار (AMM)، فرمول x * y = k تضمین می‌کند که نسبت موجودی دو توکن در استخر نقدینگی به طور خودکار قیمت لحظه‌ای را تعیین کند.',
  },
  {
    morseWord: 'YIELD',
    morseHintFa: 'سود و بازدهی حاصل از استیکینگ یا تامین نقدینگی در پروتکل‌های وب۳',
    morseCategoryFa: 'درآمد غیرفعال',
    morseInsightFa: 'تفاوت APR (سود ساده سالانه) و APY (سود مرکب سالانه) در سرمایه‌گذاری‌های بلندمدت بسیار چشمگیر است.',
    eventThemeFa: 'محاسبه سود مرکب (APY) و بازدهی واقعی در استیکینگ و دیفای',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در درس اقتصاد ${dateLabelFa}، تفاوت اصلی بین دو شاخص «APR» و «APY» در محاسبه سود سالانه استیکینگ و صندوق‌های سرمایه‌گذاری چیست؟`,
    riddleOptions: [
      'شاخص APY اثر سود مرکب (سرمایه‌گذاری مجدد سودها) را محاسبه می‌کند اما APR سود ساده است',
      'شاخص APR همیشه دو برابر APY است',
      'هر دو شاخص دقیقاً یکسان هستند و فقط نامشان متفاوت است',
      'شاخص APY مخصوص بازارهای نزولی است',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'در APY (Annual Percentage Yield) سودهای دریافتی مجدداً به اصل سرمایه اضافه می‌شوند (سود مرکب)، در حالی که APR نرخ سود ساده بدون ترکیب است.',
  },
  {
    morseWord: 'ALPHA',
    morseHintFa: 'اطلاعات تحلیلی ناب و مزیت رقابتی که پیش از عموم بازار کشف می‌شود',
    morseCategoryFa: 'تحلیل پیشرفته',
    morseInsightFa: 'بررسی داده‌های آن‌چین، فعالیت گیت‌هاب توسعه‌دهندگان و جریان نقدینگی بهترین منبع کشف Alpha است.',
    eventThemeFa: 'شکار سیگنال‌های آلفا (Alpha) و بررسی فاندامنتال پروژه‌های وب۳',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در تحلیل فاندامنتال ${dateLabelFa}، پیش از خرید توکن یک پروژه جدید، بررسی جدول «آزادسازی توکن‌ها» (Token Vesting / Unlock Schedule) چه کمکی به سرمایه‌گذار می‌کند؟`,
    riddleOptions: [
      'پیش‌بینی زمان ورود حجم زیادی توکن جدید متعلق به تیم و سرمایه‌گذاران اولیه و جلوگیری از خرید قبل از فشار فروش',
      'تغییر دادن رنگ لوگو در کیف‌پول',
      'حذف کامل کارمزد انتقال شبکه',
      'افزایش سرعت اینترنت دستگاه',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'زمانی که قفل توکن‌های سرمایه‌گذاران اولیه باز می‌شود (Token Unlock)، عرضه ناگهان افزایش یافته و می‌تواند فشار فروش ایجاد کند.',
  },
  {
    morseWord: 'VAULT',
    morseHintFa: 'خزانه امن چندامضایی (Multi-Sig) برای نگهداری دارایی‌های کلان',
    morseCategoryFa: 'امنیت سازمانی',
    morseInsightFa: 'در کیف‌پول چندامضایی (مثلاً ۳ از ۵)، جابه‌جایی سرمایه نیازمند تایید هم‌زمان حداقل ۳ کلید مستقل است.',
    eventThemeFa: 'خزانه‌داری چندامضایی (Multi-Sig Vaults) و امنیت دارایی تیم‌ها و دائوها',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در استاندارد امنیتی ${dateLabelFa}، چرا صندوق‌های بزرگ کریپتو و خزانه‌های DAO دارایی‌های خود را در کیف‌پول «چندامضایی» (Multi-Sig) نگهداری می‌کنند؟`,
    riddleOptions: [
      'چون برای انتقال وجه نیاز به تایید هم‌زمان چند کلید مستقل است و هیچ فردی به تنهایی نمی‌تواند خزانه را خالی کند',
      'چون قیمت بیت‌کوین در کیف‌پول چندامضایی دو برابر محاسبه می‌شود',
      'چون نیازی به اتصال به بلاکچین ندارد',
      'چون تراکنش‌ها بدون رمزنگاری انجام می‌شوند',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'کیف‌پول‌های Multi-Sig خطر نقطه شکست واحد (Single Point of Failure) یا سرقت توسط یک عضو را به طور کامل از بین می‌برند.',
  },
  {
    morseWord: 'SMART',
    morseHintFa: 'کدهای خودکار بلاکچینی یا جریان پول هوشمند موسسات مالی (Smart Money)',
    morseCategoryFa: 'اسمارت مانی',
    morseInsightFa: 'نواحی Order Block و شکاف ارزش منصفانه (FVG) ردپای سفارش‌های جامانده پول هوشمند روی چارت هستند.',
    eventThemeFa: 'ردیابی اوردربلاک‌ها (Order Blocks) و شکاف ارزش منصفانه (FVG) در چارت',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در جلسه تحلیل تکنیکال ${dateLabelFa}، به آخرین کندل نزولی پیش از یک حرکت صعودی انفجاری که محل انباشت سفارش‌های سنگین موسسات مالی بوده و در برگشت قیمت نقش حمایت قوی را بازی می‌کند، چه می‌گویند؟`,
    riddleOptions: [
      'اوردربلاک صعودی (Bullish Order Block)',
      'میانگین متحرک ساده ۲۰۰ روزه',
      'واگرایی مخفی نزولی',
      'حباب قیمتی میم‌کوین',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'اوردربلاک (Order Block) ناحیه‌ای است که بانک‌ها و نهنگ‌ها بخش بزرگی از سفارش‌های خود را در آن ثبت کرده‌اند و در برخورد مجدد قیمت از آن دفاع می‌کنند.',
  },
  {
    morseWord: 'DEX',
    morseHintFa: 'صرافی غیرمتمرکز که کلید خصوصی دارایی‌ها همیشه در اختیار خود کاربر می‌ماند',
    morseCategoryFa: 'تسلط بر دارایی',
    morseInsightFa: 'شعار معروف کریپتو: Not your keys, not your coins (اگر کلید خصوصی دست تو نیست، سکه‌ها مال تو نیست).',
    eventThemeFa: 'قانون طلایی مالکیت کلید خصوصی (Self-Custody) در برابر ریسک صرافی‌ها',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در یادآوری امنیتی ${dateLabelFa}، مفهوم جمله معروف «Not your keys, not your coins» در دنیای ارزهای دیجیتال چیست؟`,
    riddleOptions: [
      'تا زمانی که کلید خصوصی کیف‌پول در اختیار خودتان نباشد، کنترل واقعی دارایی با صرافی متمرکز است',
      'فقط کلیدهای طلایی داخل بازی ارزش دارند',
      'رمزارزها نیازی به رمز عبور ندارند',
      'نگهداری تمام سرمایه در یک صرافی متمرکز امن‌ترین روش است',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'نگهداری بلندمدت سرمایه در کیف‌پول‌های شخصی غیرحضانتی (Self-Custody) ریسک ورشکستگی یا مسدودسازی حساب در صرافی‌های متمرکز را صفر می‌کند.',
  },
  {
    morseWord: 'MINT',
    morseHintFa: 'ضرب و ثبت اولیه یک دارایی یا کلکسیون دیجیتال جدید روی بلاکچین',
    morseCategoryFa: 'توکنومیکس و NFT',
    morseInsightFa: 'شماره‌های کلکسیونی +888 و یوزرنیم‌های تلگرام روی بلاکچین TON ضرب (Mint) شده و در Fragment معامله می‌شوند.',
    eventThemeFa: 'ضرب دارایی‌های کلکسیونی دیجیتال، شماره‌های +888 و هدایای تلگرام روی TON',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در بررسی بازار کلکسیونی ${dateLabelFa}، شماره‌های ناشناس +888 و یوزرنیم‌های کمیاب تلگرام در پلتفرم Fragment به چه شکلی مالکیتشان به کاربران منتقل و تضمین می‌شود؟`,
    riddleOptions: [
      'ضرب (Mint) به عنوان NFTهای غیرقابل مصادره روی بلاکچین TON',
      'اجاره ماهانه با قرارداد کاغذی',
      'ثبت در دیتابیس موقت بدون بلاکچین',
      'ارسال از طریق ایمیل معمولی',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'شماره‌های +888 و آیدی‌های تلگرام روی شبکه TON به عنوان NFT ثبت می‌شوند و مالکیت آن‌ها مستقیماً در کیف‌پول کاربر محفوظ است.',
  },
  {
    morseWord: 'BULL',
    morseHintFa: 'نماد بازار صعودی که در آن کف‌ها و سقف‌های قیمتی بالاتر (HH / HL) شکل می‌گیرند',
    morseCategoryFa: 'ساختار بازار',
    morseInsightFa: 'در روند صعودی (Bullish Trend)، خرید در اصلاح‌ها روی سطح حمایت (Pullback) کم‌ریسک‌ترین نقطه ورود است.',
    eventThemeFa: 'تشخیص ساختار بازار صعودی (Higher Highs & Higher Lows) و ورود در پولبک',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در تحلیل ساختار بازار ${dateLabelFa}، اصلی‌ترین نشانه یک روند صعودی سالم (Bullish Market Structure) روی نمودار کندل‌استیک چیست؟`,
    riddleOptions: [
      'تشکیل پیوسته سقف‌های بالاتر (Higher High) و کف‌های بالاتر از کف قبلی (Higher Low)',
      'تشکیل سقف‌های پایین‌تر و شکست متوالی حمایت‌ها',
      'ثابت ماندن قیمت روی یک خط صاف به مدت یک سال',
      'کاهش شدید حجم معاملات در تمام کندل‌های سبز',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'تا زمانی که چارت کف‌های بالاتر (HL) و سقف‌های بالاتر (HH) می‌سازد، کنترل بازار در دست خریداران (گاوها) است.',
  },
  {
    morseWord: 'BEAR',
    morseHintFa: 'نماد بازار نزولی که فرصتی طلایی برای انباشت پله‌ای (DCA) در قیمت‌های کف می‌سازد',
    morseCategoryFa: 'چرخه بازار',
    morseInsightFa: 'استراتژی DCA (خرید پله‌ای در بازه‌های زمانی منظم) میانگین قیمت خرید شما را در بازارهای نزولی بهینه می‌کند.',
    eventThemeFa: 'استراتژی خرید پله‌ای (DCA) و مدیریت سرمایه در اصلاح‌های بازار',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در استراتژی سرمایه‌گذاری ${dateLabelFa}، روش «DCA» (میانگین کم کردن دلاری) چگونه ریسک ورود در قیمت نامناسب را کاهش می‌دهد؟`,
    riddleOptions: [
      'تقسیم سرمایه به چند بخش و خرید منظم پله‌ای در بازه‌های زمانی مشخص به جای ورود تک‌مرحه با کل پول',
      'ورود با تمام سرمایه و اهرم ۵۰ در یک کندل واحد',
      'فروش تمام دارایی‌ها در اولین کندل قرمز',
      'نگهداری دائمی پول نقد بدون سرمایه‌گذاری',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'با استراتژی DCA (Dollar-Cost Averaging)، شما تحت تاثیر نوسانات لحظه‌ای قرار نمی‌گیرید و میانگین قیمت خرید بسیار متعادلی خواهید داشت.',
  },
  {
    morseWord: 'NODES',
    morseHintFa: 'گره‌ها و سرورهای غیرمتمرکز جهانی که تاریخچه بلاکچین را اعتبارسنجی می‌کنند',
    morseCategoryFa: 'زیرساخت غیرمتمرکز',
    morseInsightFa: 'هزاران نود مستقل در سراسر جهان مانع از سانسور یا دستکاری تراکنش‌های بلاکچین می‌شوند.',
    eventThemeFa: 'اجماع غیرمتمرکز نودهای شبکه و مقاومت بلاکچین در برابر سانسور',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در بررسی فنی ${dateLabelFa}، چه عاملی باعث می‌شود هیچ دولت یا شرکتی نتواند تراکنش‌های تاییدشده در بلاکچین بیت‌کوین را پاک یا دستکاری کند؟`,
    riddleOptions: [
      'توزیع نسخه کامل دفتر کل بین هزاران نود (Node) مستقل در سراسر جهان و پیوند رمزنگاری هش بلاک‌ها',
      'محافظت فیزیکی توسط یک سرور مرکزی در نیویورک',
      'مخفی بودن کدهای منبع بیت‌کوین',
      'تایید دستی تراکنش‌ها توسط کارمندان بانک',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'غیرمتمرکز بودن نودها و زنجیره هش‌های رمزنگاری‌شده باعث می‌شود تغییر یک بلاک قدیمی عملاً غیرممکن باشد.',
  },
  {
    morseWord: 'DELTA',
    morseHintFa: 'استراتژی دلتا-خنثی (Delta-Neutral) برای کسب سود فاندینگ‌ریت بدون ریسک جهت قیمت',
    morseCategoryFa: 'استراتژی کوانتومی',
    morseInsightFa: 'در استراتژی Delta-Neutral، خرید اسپات همزمان با پوزیشن شورت ۱ برابری باز می‌شود تا نوسان قیمت خنثی گردد.',
    eventThemeFa: 'استراتژی‌های دلتا-خنثی (Delta-Neutral) و آربیتراژ نرخ فاندینگ',
    riddleQuestionTemplateFa: (dateLabelFa) =>
      `در میز معاملات کوانتومی ${dateLabelFa}، چگونه یک صندوق «دلتا-خنثی» (Delta-Neutral) حتی در زمان ریزش یا صعود بازار، بدون ریسک جهت قیمت سود کسب می‌کند؟`,
    riddleOptions: [
      'با خرید دارایی در بازار اسپات و باز کردن همزمان پوزیشن شورت هم‌اندازه در فیوچرز برای دریافت کارمزد فاندینگ‌ریت',
      'با حدس زدن جهت کندل ۱ دقیقه‌ای بعدی',
      'با خرید میم‌کوین‌های بدون پشتوانه',
      'با غیرفعال کردن حد ضرر در معاملات اهرمی',
    ],
    riddleCorrectIndex: 0,
    riddleExplanationFa:
      'در استراتژی Delta-Neutral سود و ضرر نوسان قیمت در اسپات و شورت یکدیگر را خنثی می‌کنند و سرمایه‌گذار سود خالص Funding Rate را دریافت می‌کند.',
  },
];

const LOW_RISK_CARD_IDS = [
  'low_paxg_gold',
  'low_rwa_treasury',
  'low_btc_reserve',
  'low_usdt_liquidity',
  'low_spot_etf',
  'low_eth_staking',
  'low_ton_validators',
  'low_delta_neutral',
];

const MED_RISK_CARD_IDS = [
  'med_nft_numbers',
  'med_telegram_gifts',
  'med_gram_pow_mining',
  'med_ai_gpu_tokens',
  'med_solana_dex',
  'med_layer2_rollups',
  'med_real_estate_rwa',
  'med_grid_trading_bots',
];

const HIGH_RISK_CARD_IDS = [
  'high_btc_whale_breakout',
  'high_pump_memecoins',
  'high_leverage_100x',
  'high_dex_sniper',
  'high_launchpad_ido',
  'high_fomc_options',
  'high_degen_yield',
  'high_polymarket_prediction',
];

export const STOCK_EXCHANGE_CARD_TITLES_FA: Record<string, string> = {
  low_paxg_gold: 'شمش طلای توکنیزه (PAXG)',
  low_rwa_treasury: 'اوراق خزانه آمریکا (RWA)',
  low_btc_reserve: 'ذخیره سرد بیت‌کوین (BTC)',
  low_usdt_liquidity: 'استخر دلاری تتر و USDC',
  low_spot_etf: 'صندوق ETF وال‌استریت',
  low_eth_staking: 'استیکینگ شبکه اتریوم (Lido)',
  low_ton_validators: 'نود اعتبارسنجی شبکه TON',
  low_delta_neutral: 'آربیتراژ فاندینگ‌ریت (Delta)',
  med_nft_numbers: 'شماره کلکسیونی +888 تلگرام',
  med_telegram_gifts: 'هدایا و آیدی تلگرام',
  med_gram_pow_mining: 'خزانه استخراج گرام (GRAM)',
  med_ai_gpu_tokens: 'پردازش هوش مصنوعی (AI/GPU)',
  med_solana_dex: 'صرافی‌های غیرمتمرکز سولانا',
  med_layer2_rollups: 'شبکه‌های لایه دوم (L2)',
  med_real_estate_rwa: 'املاک توکنیزه دبی',
  med_grid_trading_bots: 'ربات معامله‌گر گرید',
  high_btc_whale_breakout: 'شورت‌اسکوییز نهنگ‌ها',
  high_pump_memecoins: 'میم‌کوین‌های وایرال',
  high_leverage_100x: 'فیوچرز اهرم ۱۰۰x',
  high_dex_sniper: 'ربات اسنایپر DEX',
  high_launchpad_ido: 'پیش‌فروش استارتاپ IDO',
  high_fomc_options: 'آپشن نرخ بهره FOMC',
  high_degen_yield: 'فارمینگ اهرمی دیفای',
  high_polymarket_prediction: 'بازار پیش‌بینی جهانی',
};

/**
 * Deterministically computes Stock Exchange daily ROIs and the 3 winning Daily Combo cards
 * for any dayOfYear (1..365).
 */
function buildStockExchangeForDay(dayOfYear: number): DailyStockExchangeSchedule {
  const lowComboIdx = (dayOfYear * 3 + 1) % LOW_RISK_CARD_IDS.length;
  const medComboIdx = (dayOfYear * 5 + 2) % MED_RISK_CARD_IDS.length;
  const highComboIdx = (dayOfYear * 7 + 3) % HIGH_RISK_CARD_IDS.length;

  const comboCardIds: [string, string, string] = [
    LOW_RISK_CARD_IDS[lowComboIdx],
    MED_RISK_CARD_IDS[medComboIdx],
    HIGH_RISK_CARD_IDS[highComboIdx],
  ];

  const comboCardTitlesFa: [string, string, string] = [
    STOCK_EXCHANGE_CARD_TITLES_FA[comboCardIds[0]] || comboCardIds[0],
    STOCK_EXCHANGE_CARD_TITLES_FA[comboCardIds[1]] || comboCardIds[1],
    STOCK_EXCHANGE_CARD_TITLES_FA[comboCardIds[2]] || comboCardIds[2],
  ];

  const cardDailyRois: Record<string, number> = {};

  // Low Risk (-20% to +50%): Mostly positive steady yields, 1-2 minor pullbacks
  LOW_RISK_CARD_IDS.forEach((cardId, idx) => {
    if (cardId === comboCardIds[0]) {
      cardDailyRois[cardId] = 44 + ((dayOfYear + idx) % 7); // +44% .. +50%
      return;
    }
    const seed = (dayOfYear * 11 + idx * 17) % 100;
    if (seed < 18) {
      // Minor dip (-4% to -18%)
      cardDailyRois[cardId] = -(4 + (seed % 15));
    } else {
      // Steady gain (+18% to +46%)
      cardDailyRois[cardId] = 18 + (seed % 29);
    }
  });

  // Medium Risk (-50% to +100%)
  MED_RISK_CARD_IDS.forEach((cardId, idx) => {
    if (cardId === comboCardIds[1]) {
      cardDailyRois[cardId] = 86 + ((dayOfYear + idx) % 15); // +86% .. +100%
      return;
    }
    const seed = (dayOfYear * 13 + idx * 23) % 100;
    if (seed < 28) {
      // Pullback (-12% to -45%)
      cardDailyRois[cardId] = -(12 + (seed % 34));
    } else {
      // Solid return (+35% to +88%)
      cardDailyRois[cardId] = 35 + (seed % 54);
    }
  });

  // High Risk (-100% to +250%)
  HIGH_RISK_CARD_IDS.forEach((cardId, idx) => {
    if (cardId === comboCardIds[2]) {
      cardDailyRois[cardId] = 215 + ((dayOfYear + idx * 3) % 36); // +215% .. +250%
      return;
    }
    const seed = (dayOfYear * 19 + idx * 29) % 100;
    if (seed < 38) {
      // High volatility drawdown (-25% to -95%)
      cardDailyRois[cardId] = -(25 + (seed % 71));
    } else {
      // High beta breakout (+85% to +210%)
      cardDailyRois[cardId] = 85 + (seed % 126);
    }
  });

  return {
    comboCardIds,
    comboCardTitlesFa,
    cardDailyRois,
  };
}

/**
 * Pre-generates all 365 calendar days from 1 January (Day 1) to 31 December (Day 365).
 */
function buildMaster365Calendar(): Daily365CalendarEntry[] {
  const entries: Daily365CalendarEntry[] = [];
  let dayCounter = 0;

  for (const monthSpec of GREGORIAN_MONTHS_365) {
    for (let dayOfMonth = 1; dayOfMonth <= monthSpec.daysCount; dayOfMonth++) {
      dayCounter += 1;
      const dayOfYear = dayCounter; // 1..365

      const dateLabelFa = `${toPersianDigits(dayOfMonth)} ${monthSpec.nameFa}`;
      const dateLabelEn = `${monthSpec.nameEn.slice(0, 3)} ${dayOfMonth}`;

      const exactAnchor = EXACT_DATE_HISTORICAL_ANCHORS.find(
        (a) => a.month === monthSpec.monthNumber && a.day === dayOfMonth
      );

      const concept =
        ROTATING_CONCEPT_BANK[(dayOfYear - 1) % ROTATING_CONCEPT_BANK.length];

      // 1) Visual Chart Scenario for this exact day (1..365)
      const chartScenario =
        VISUAL_CHART_SCENARIOS[(dayOfYear - 1) % VISUAL_CHART_SCENARIOS.length];

      const visualChart: DailyVisualChartSummary = {
        dayNumber: dayOfYear,
        titleFa: chartScenario.titleFa,
        pair: chartScenario.pair,
        timeframe: chartScenario.timeframe,
        correctDirection: chartScenario.correctDirection,
        directionLabelFa:
          chartScenario.correctDirection === 'up' ? 'رشد می‌کنه ▲' : 'می‌ریزه ▼',
        scenario: chartScenario,
      };

      // 2) Morse Cipher & Daily Riddle (Exact Anchor if milestone date, otherwise Date-Contextualized Concept)
      const morseWord = exactAnchor ? exactAnchor.morseWord : concept.morseWord;
      const rawMorseHintFa = exactAnchor ? exactAnchor.morseHintFa : concept.morseHintFa;
      const leakRegex = new RegExp(morseWord, 'gi');
      const morseHintFa = rawMorseHintFa
        .replace(leakRegex, '')
        .replace(/\(\s*[-–—/]*\s*\)/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
      const morseCategoryFa = exactAnchor
        ? exactAnchor.morseCategoryFa
        : concept.morseCategoryFa;
      const historicalTitleFa = exactAnchor
        ? exactAnchor.historicalTitleFa
        : `${dateLabelFa}: ${concept.eventThemeFa}`;
      const historicalEventFa = exactAnchor
        ? exactAnchor.historicalEventFa
        : `${monthSpec.monthlyThemeFa} — تمرکز روز ${dateLabelFa} بر «${concept.eventThemeFa}» و درس تکنیکال «${chartScenario.titleFa}» است.`;

      const morseQuestionFa = `در تقویم ${dateLabelFa}، چه اصطلاح ${morseWord.length} حرفی در بازار کریپتو به معنای «${morseHintFa}» است؟`;

      const morse: DailyMorseScheduleItem = {
        word: morseWord,
        morse: encodeWordToMorse(morseWord),
        questionFa: morseQuestionFa,
        hintFa: morseHintFa,
        categoryFa: morseCategoryFa,
        insightFa: exactAnchor ? exactAnchor.historicalEventFa : concept.morseInsightFa,
      };

      // Rotate option order deterministically on non-anchor days so correctIndex varies naturally across 0..3
      let options: [string, string, string, string];
      let correctIndex: number;

      if (exactAnchor) {
        options = [...exactAnchor.riddleOptions] as [string, string, string, string];
        correctIndex = exactAnchor.riddleCorrectIndex;
      } else {
        const baseOptions = [...concept.riddleOptions];
        const correctText = baseOptions[concept.riddleCorrectIndex];
        const shift = dayOfYear % 4;
        const rotated: string[] = [];
        for (let i = 0; i < 4; i++) {
          rotated.push(baseOptions[(i + shift) % 4]);
        }
        options = rotated as [string, string, string, string];
        correctIndex = options.indexOf(correctText);
      }

      const riddle: DailyRiddleScheduleItem = {
        id: `riddle_day_${dayOfYear}_${monthSpec.monthNumber}_${dayOfMonth}`,
        questionFa: exactAnchor
          ? exactAnchor.riddleQuestionFa
          : concept.riddleQuestionTemplateFa(dateLabelFa),
        options,
        correctIndex,
        answerFa: options[correctIndex],
        explanationFa: exactAnchor
          ? exactAnchor.riddleExplanationFa
          : concept.riddleExplanationFa,
      };

      const stockExchange = buildStockExchangeForDay(dayOfYear);

      entries.push({
        dayOfYear,
        month: monthSpec.monthNumber,
        monthNumber: monthSpec.monthNumber,
        dayOfMonth,
        monthNameFa: monthSpec.nameFa,
        monthNameEn: monthSpec.nameEn,
        dateLabelFa,
        dateLabelEn,
        historicalTitleFa,
        historicalEventFa,
        morse,
        riddle,
        visualChart,
        stockExchange,
      });
    }
  }

  return entries;
}

export const MASTER_365_CALENDAR: Daily365CalendarEntry[] = buildMaster365Calendar();

/**
 * Returns the UTC YYYY-MM-DD key used to trigger automatic 24-hour resets across the entire app.
 */
export function getUtcDateKey(nowMs: number = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

/**
 * Maps any UTC timestamp (or Date) to a 1..365 day-of-year index matching our 365-day Jan 1..Dec 31 calendar.
 * (Handles leap years gracefully by mapping Feb 29 to Feb 28 so every date maps cleanly to 1..365).
 */
export function getDayOfYear1To365FromUtc(nowMs: number = Date.now()): number {
  const d = new Date(nowMs);
  const month = d.getUTCMonth() + 1; // 1..12
  const day = d.getUTCDate(); // 1..31

  let acc = 0;
  for (const m of GREGORIAN_MONTHS_365) {
    if (m.monthNumber < month) {
      acc += m.daysCount;
    } else if (m.monthNumber === month) {
      acc += Math.min(day, m.daysCount);
      break;
    }
  }
  return Math.max(1, Math.min(365, acc));
}

/**
 * Returns the complete pre-scheduled Daily365CalendarEntry for a given 1..365 dayOfYear.
 */
export function getDaily365EntryByDayOfYear(dayOfYear: number): Daily365CalendarEntry {
  const clamped = Math.max(1, Math.min(365, Math.floor(dayOfYear || 1)));
  return MASTER_365_CALENDAR[clamped - 1];
}

/**
 * Returns the complete pre-scheduled Daily365CalendarEntry for a given month (1..12) and day (1..31).
 */
export function getDaily365EntryByMonthAndDay(
  monthNumber: number,
  dayOfMonth: number
): Daily365CalendarEntry {
  const found = MASTER_365_CALENDAR.find(
    (e) => e.monthNumber === monthNumber && e.dayOfMonth === dayOfMonth
  );
  return found || MASTER_365_CALENDAR[0];
}

/**
 * Returns today's complete pre-scheduled Daily365CalendarEntry based on UTC date.
 */
export function getToday365CalendarEntry(nowMs: number = Date.now()): Daily365CalendarEntry {
  const dayOfYear = getDayOfYear1To365FromUtc(nowMs);
  return getDaily365EntryByDayOfYear(dayOfYear);
}

/**
 * Returns exact remaining seconds until the next 00:00:00 UTC 24-hour reset.
 */
export function getSecondsUntilNextUtcMidnight(nowMs: number = Date.now()): number {
  const msInDay = 86_400_000;
  const elapsedTodayMs = ((nowMs % msInDay) + msInDay) % msInDay;
  const remainingMs = msInDay - elapsedTodayMs;
  return Math.max(1, Math.min(86_400, Math.ceil(remainingMs / 1000)));
}

/**
 * Formats seconds into HH:MM:SS string for 24h reset timers.
 */
export function formatCountdownHHMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
