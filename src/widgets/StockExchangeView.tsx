import React, { useState, useMemo, useEffect } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import { getFullAppPack } from '../shared/i18n/fullAppI18n';
import { GoldCoinIcon } from './HeaderStatsWidget';
import {
  calculateUserActivityMultiplier,
  LEVEL_HOURLY_BENCHMARKS,
} from '../shared/lib/economyEngine';
import {
  getSecondsUntilNextUtcMidnight,
  getToday365CalendarEntry,
  getUtcDateKey,
} from '../shared/lib/daily365CalendarEngine';

export type RiskTier = 'low' | 'medium' | 'high';

export interface CryptoStockCard {
  id: string;
  tier: RiskTier;
  ticker: string;
  assetCategory_fa: string;
  title_fa: string;
  title_en: string;
  subtitle_fa: string;
  minRoi: number;
  maxRoi: number;
  defaultDailyRoi: number;
  isDailyCombo: boolean;
  analysisHint_fa: string;
}

interface InvestedSlotRecord {
  cardId: string;
  amount: number;
  roiPercent: number;
  netProfit: number;
  timestamp: number;
}

// ============================================================================
// 24 CURATED CRYPTO, WEB3 & INSTITUTIONAL STOCK EXCHANGE FUNDS
// Carefully audited for realistic financial risk classification:
// - Low Risk (-20% to +50%): Hard reserves, sovereign treasury bonds, cold vaults,
//   institutional spot ETFs, PoS core staking, and delta-neutral arbitrage.
// - Medium Risk (-50% to +100%): Collectible +888 NFT Numbers, Telegram Gifts &
//   Usernames, GRAM PoW Mining, AI GPU Compute, L2 Rollups, Solana DEXs,
//   Tokenized Real Estate, and Algorithmic Grid Bots.
// - High Risk (-100% to +250%): Whale Short-Squeeze Breakouts, Viral Memecoins,
//   100x Perpetual Futures, MEV Liquidity Snipers, Seed IDO Launchpads,
//   0DTE FOMC Volatility Options, 3x Leveraged DeFi, and Binary Prediction Markets.
// ============================================================================
export const CRYPTO_STOCK_EXCHANGE_CARDS: CryptoStockCard[] = [
  // --------------------------------------------------------------------------
  // LOW RISK TIER (ریسک پایین: بازده احتمالی 50%+ تا 20%-) — 8 CARDS
  // --------------------------------------------------------------------------
  {
    id: 'low_paxg_gold',
    tier: 'low',
    ticker: 'PAXG / XAUT',
    assetCategory_fa: 'طلای دیجیتال با پشتوانه شمش',
    title_fa: 'شمش طلای توکنیزه',
    title_en: 'Tokenized Gold Bullion',
    subtitle_fa: 'پشتوانه ۱:۱ شمش طلای خزانه لندن (PAXG)؛ پناهگاه امن سرمایه در برابر تورم و نوسانات شدید بازار',
    minRoi: -20,
    maxRoi: 50,
    defaultDailyRoi: 36,
    isDailyCombo: false,
    analysisHint_fa: 'تقاضای بانک‌های مرکزی و صندوق‌های پوشش ریسک برای طلای توکنیزه، بازدهی باثبات و مثبت این صندوق را تثبیت کرد.',
  },
  {
    id: 'low_rwa_treasury',
    tier: 'low',
    ticker: 'ONDO / BUIDL',
    assetCategory_fa: 'اوراق خزانه دولتی توکنیزه',
    title_fa: 'اوراق خزانه آمریکا',
    title_en: 'US Treasury RWA Bonds',
    subtitle_fa: 'اوراق قرضه کوتاه‌مدت خزانه‌داری آمریکا روی بلاکچین توسط بلک‌راک (BUIDL) و اوندو فایننس با سود دلاری تضمینی',
    minRoi: -20,
    maxRoi: 50,
    defaultDailyRoi: 44,
    isDailyCombo: false,
    analysisHint_fa: 'ورود نقدینگی نهادی به صندوق BUIDL بلک‌راک و اوراق دولتی توکنیزه، سود روزانه مطمئن و بدون نوسان ایجاد کرد.',
  },
  {
    id: 'low_btc_reserve',
    tier: 'low',
    ticker: 'BTC COLD',
    assetCategory_fa: 'خزانه سرد چندامضایی',
    title_fa: 'ذخیره سرد بیت‌کوین',
    title_en: 'BTC Multi-Sig Cold Vault',
    subtitle_fa: 'نگهداری بیت‌کوین در خزانه سرد چندامضایی (Multi-Sig) شرکت‌های بزرگ به عنوان طلای دیجیتال ضدتورمی',
    minRoi: -20,
    maxRoi: 50,
    defaultDailyRoi: 48,
    isDailyCombo: false,
    analysisHint_fa: 'کاهش موجودی بیت‌کوین در صرافی‌ها و انتقال به کیف‌پول‌های سرد سازمانی باعث رشد پیوسته ارزش خزانه شد.',
  },
  {
    id: 'low_usdt_liquidity',
    tier: 'low',
    ticker: 'USDT / USDC',
    assetCategory_fa: 'وام‌دهی استیبل‌کوین دلاری',
    title_fa: 'استخر دلاری تتر و USDC',
    title_en: 'Stablecoin Lending Pool',
    subtitle_fa: 'تأمین نقدینگی استیبل‌کوین‌های تتر و USDC در پروتکل‌های معتبر Aave و Curve با کارمزد تراکنش مستمر',
    minRoi: -20,
    maxRoi: 50,
    defaultDailyRoi: 28,
    isDailyCombo: false,
    analysisHint_fa: 'افزایش حجم معاملات دلاری در دیفای، نرخ بهره وام‌دهی استیبل‌کوین‌ها را به سطح مطلوبی رساند.',
  },
  {
    id: 'low_spot_etf',
    tier: 'low',
    ticker: 'IBIT / FBTC',
    assetCategory_fa: 'صندوق‌های قابل معامله بورس نیویورک',
    title_fa: 'صندوق ETF وال‌استریت',
    title_en: 'Wall Street Spot ETFs',
    subtitle_fa: 'سبد ترکیبی صندوق‌های ETF اسپات بیت‌کوین و اتریوم در وال‌استریت با نظارت مستقیم SEC و نقدشوندگی بالا',
    minRoi: -20,
    maxRoi: 50,
    defaultDailyRoi: -11,
    isDailyCombo: false,
    analysisHint_fa: 'خروج موقت سرمایه و شناسایی سود پایان هفته در بورس نیویورک باعث اصلاح خفیف این صندوق شد.',
  },
  {
    id: 'low_eth_staking',
    tier: 'low',
    ticker: 'stETH / LIDO',
    assetCategory_fa: 'پاداش اثبات سهام اتریوم',
    title_fa: 'استیکینگ شبکه اتریوم',
    title_en: 'Ethereum PoS Staking',
    subtitle_fa: 'قفل‌کردن اتریوم در نودهای اعتبارسنجی Lido و دریافت پاداش مستقیم تولید بلاک و کارمزدهای شبکه',
    minRoi: -20,
    maxRoi: 50,
    defaultDailyRoi: 39,
    isDailyCombo: false,
    analysisHint_fa: 'افزایش ترافیک شبکه اتریوم و نرخ سوزاندن کارمزدها (EIP-1559)، بازدهی نودهای استیکینگ را تقویت کرد.',
  },
  {
    id: 'low_ton_validators',
    tier: 'low',
    ticker: 'TON PoS',
    assetCategory_fa: 'اعتبارسنجی هسته بلاکچین TON',
    title_fa: 'نود اعتبارسنجی شبکه TON',
    title_en: 'TON Core Validator Node',
    subtitle_fa: 'مشارکت در تأمین امنیت شاردهای اصلی شبکه TON و دریافت سهم مستقیم از کارمزد تراکنش‌های اکوسیستم تلگرام',
    minRoi: -20,
    maxRoi: 50,
    defaultDailyRoi: 42,
    isDailyCombo: false,
    analysisHint_fa: 'میلیون‌ها تراکنش روزانه کاربران مینی‌اپ‌های تلگرام، پاداش نودهای اعتبارسنجی TON را به اوج رساند.',
  },
  {
    id: 'low_delta_neutral',
    tier: 'low',
    ticker: 'DELTA / ARB',
    assetCategory_fa: 'آربیتراژ بدون ریسک جهت بازار',
    title_fa: 'آربیتراژ فاندینگ‌ریت',
    title_en: 'Delta-Neutral Arbitrage',
    subtitle_fa: 'استراتژی خرید اسپات همزمان با پوشش ریسک شورت (Delta-Neutral) برای دریافت سود خالص فاندینگ‌ریت صرافی‌ها',
    minRoi: -20,
    maxRoi: 50,
    defaultDailyRoi: 33,
    isDailyCombo: false,
    analysisHint_fa: 'مثبت‌بودن نرخ فاندینگ در بازار فیوچرز، سود بدون ریسک نوسان قیمت را برای این استراتژی رقم زد.',
  },

  // --------------------------------------------------------------------------
  // MEDIUM RISK TIER (ریسک متوسط: بازده احتمالی 100%+ تا 50%-) — 8 CARDS
  // Includes Collectible +888 NFT Numbers & Telegram Gifts as Medium Risk!
  // --------------------------------------------------------------------------
  {
    id: 'med_nft_numbers',
    tier: 'medium',
    ticker: '+888 NFT',
    assetCategory_fa: 'دارایی کلکسیونی کمیاب تلگرام',
    title_fa: 'شماره کلکسیونی +888',
    title_en: '+888 NFT Numbers',
    subtitle_fa: 'خرید و فروش شماره‌های ناشناس و کلکسیونی +888 تلگرام در پلتفرم Fragment با سقف عرضه محدود و تقاضای VIP',
    minRoi: -50,
    maxRoi: 100,
    defaultDailyRoi: 84,
    isDailyCombo: false,
    analysisHint_fa: 'کمیابی دائمی شماره‌های +888 و خریدهای سنگین نهنگ‌های اکوسیستم تلگرام، کف قیمت این NFTهای کاربردی را به شدت بالا برد!',
  },
  {
    id: 'med_telegram_gifts',
    tier: 'medium',
    ticker: 'TG GIFTS',
    assetCategory_fa: 'آیدی و هدایای محدود تلگرام',
    title_fa: 'هدایا و آیدی تلگرام',
    title_en: 'Telegram Gifts & IDs',
    subtitle_fa: 'سرمایه‌گذاری روی هدایای کلکسیونی نسخه محدود (Limited Gifts) و یوزرنیم‌های ۴ حرفی تلگرام روی شبکه TON',
    minRoi: -50,
    maxRoi: 100,
    defaultDailyRoi: 72,
    isDailyCombo: false,
    analysisHint_fa: 'قابلیت تبدیل هدایای تلگرام به NFT روی شبکه TON موج جدیدی از معاملات پرسود کلکسیونرها را ایجاد کرد.',
  },
  {
    id: 'med_gram_pow_mining',
    tier: 'medium',
    ticker: 'GRAM / TON',
    assetCategory_fa: 'اثبات کار غیرمتمرکز روی TON',
    title_fa: 'خزانه استخراج گرام',
    title_en: 'GRAM PoW Vault',
    subtitle_fa: 'تأمین نقدینگی و استخراج توکن GRAM (اولین رمزارز PoW شبکه TON) در صرافی‌های STON.fi و DeDust',
    minRoi: -50,
    maxRoi: 100,
    defaultDailyRoi: 96,
    isDailyCombo: true,
    analysisHint_fa: '🔥 سیگنال طلایی کمبو: هاوینگ سرعت توزیع Giverهای گرام و قفل‌شدن نقدینگی در STON.fi باعث جهش ۹۶ درصدی این صندوق شد!',
  },
  {
    id: 'med_ai_gpu_tokens',
    tier: 'medium',
    ticker: 'RENDER / TAO',
    assetCategory_fa: 'زیرساخت هوش مصنوعی غیرمتمرکز',
    title_fa: 'پردازش هوش مصنوعی',
    title_en: 'AI & GPU Compute',
    subtitle_fa: 'سبد پروژه‌های زیرساخت گرافیکی و یادگیری ماشین غیرمتمرکز (Render، Bittensor و Akash Network)',
    minRoi: -50,
    maxRoi: 100,
    defaultDailyRoi: 88,
    isDailyCombo: true,
    analysisHint_fa: '🔥 سیگنال طلایی کمبو: قراردادهای جدید اجاره GPU برای آموزش مدل‌های هوش مصنوعی، تقاضای توکن‌های پردازشی را منفجر کرد!',
  },
  {
    id: 'med_solana_dex',
    tier: 'medium',
    ticker: 'JUP / RAY',
    assetCategory_fa: 'صرافی‌های غیرمتمرکز سولانا',
    title_fa: 'صرافی‌های سولانا',
    title_en: 'Solana DEX Pool',
    subtitle_fa: 'سهم از کارمزد تجمیع‌کننده‌های معاملاتی Jupiter و Raydium با حجم معاملات روزانه چند میلیارد دلاری',
    minRoi: -50,
    maxRoi: 100,
    defaultDailyRoi: 64,
    isDailyCombo: false,
    analysisHint_fa: 'عبور حجم معاملات روزانه DEXهای سولانا از اتریوم، درآمد کارمزد استخرهای Jupiter را به رکورد جدیدی رساند.',
  },
  {
    id: 'med_layer2_rollups',
    tier: 'medium',
    ticker: 'ARB / BASE',
    assetCategory_fa: 'مقیاس‌پذیری لایه دوم اتریوم',
    title_fa: 'شبکه‌های لایه دوم',
    title_en: 'Layer-2 Rollups',
    subtitle_fa: 'سرمایه‌گذاری در درآمد Sequencer شبکه‌های Arbitrum، Optimism و Base پس از ارتقای کاهش کارمزد Dencun',
    minRoi: -50,
    maxRoi: 100,
    defaultDailyRoi: -28,
    isDailyCombo: false,
    analysisHint_fa: 'آزادسازی ماهانه توکن‌های تیم و سرمایه‌گذاران اولیه (Token Unlock) فشار فروش موقتی روی توکن‌های لایه دوم ایجاد کرد.',
  },
  {
    id: 'med_real_estate_rwa',
    tier: 'medium',
    ticker: 'PROP / RWA',
    assetCategory_fa: 'املاک تجاری توکنیزه شده',
    title_fa: 'املاک توکنیزه دبی',
    title_en: 'Dubai Real Estate RWA',
    subtitle_fa: 'مالکیت کسری برج‌های تجاری و مسکونی دبی و منهتن روی بلاکچین با تقسیم روزانه اجاره‌بها و رشد قیمت ملک',
    minRoi: -50,
    maxRoi: 100,
    defaultDailyRoi: 58,
    isDailyCombo: false,
    analysisHint_fa: 'رونق بازار املاک دبی و واریز اجاره‌بهای دلاری به قرارداد هوشمند، بازدهی جذابی برای دارندگان توکن‌ها ثبت کرد.',
  },
  {
    id: 'med_grid_trading_bots',
    tier: 'medium',
    ticker: 'GRID ALGO',
    assetCategory_fa: 'بازارسازی الگوریتمی نوسان‌گیر',
    title_fa: 'ربات معامله‌گر گرید',
    title_en: 'Quant Grid Bots',
    subtitle_fa: 'ثبت خودکار صدها سفارش خرید در کف و فروش در سقف در بازارهای رنج توسط موتورهای کوانتومی بازارساز',
    minRoi: -50,
    maxRoi: 100,
    defaultDailyRoi: -19,
    isDailyCombo: false,
    analysisHint_fa: 'خروج ناگهانی قیمت از کانال رنج باعث بسته شدن پوزیشن‌های گرید با کمی اصلاح شد.',
  },

  // --------------------------------------------------------------------------
  // HIGH RISK TIER (ریسک بالا: بازده احتمالی 250%+ تا 100%-) — 8 CARDS
  // --------------------------------------------------------------------------
  {
    id: 'high_btc_whale_breakout',
    tier: 'high',
    ticker: 'SQUEEZE',
    assetCategory_fa: 'شکار لیکوییدیتی و شورت‌اسکوییز',
    title_fa: 'شورت‌اسکوییز نهنگ‌ها',
    title_en: 'Whale Short-Squeeze',
    subtitle_fa: 'ورود هماهنگ با سفارش‌های سنگین نهنگ‌ها در لحظه شکست مقاومت تاریخی و لیکویید شدن فروشندگان استقراضی',
    minRoi: -100,
    maxRoi: 250,
    defaultDailyRoi: 245,
    isDailyCombo: true,
    analysisHint_fa: '🚀 سیگنال طلایی کمبو: شکست پرقدرت مقاومت و لیکویید شدن بیش از ۴۰۰ میلیون دلار پوزیشن شورت، سود انفجاری ۲۴۵٪ به همراه داشت!',
  },
  {
    id: 'high_pump_memecoins',
    tier: 'high',
    ticker: 'MEME / PUMP',
    assetCategory_fa: 'توکن‌های وایرال جامعه محور',
    title_fa: 'میم‌کوین‌های وایرال',
    title_en: 'Viral Memecoins',
    subtitle_fa: 'ورود زودهنگام به میم‌کوین‌های تازه متولد شده در منحنی باندینگ TON و Solana پیش از لیست شدن در صرافی‌های بزرگ',
    minRoi: -100,
    maxRoi: 250,
    defaultDailyRoi: 185,
    isDailyCombo: false,
    analysisHint_fa: 'ترند شدن ناگهانی میم‌کوین در شبکه‌های اجتماعی و لیست شدن در صرافی، جهش چندبرابری ایجاد کرد!',
  },
  {
    id: 'high_leverage_100x',
    tier: 'high',
    ticker: '100x PERP',
    assetCategory_fa: 'معاملات تعهدی اهرم حداکثری',
    title_fa: 'فیوچرز اهرم ۱۰۰x',
    title_en: '100x Margin Perps',
    subtitle_fa: 'معاملات پرپچوال با اهرم ۱۰۰ برابر روی نوسانات لحظه‌ای بیت‌کوین و سولانا؛ پتانسیل سود نجومی یا لیکویید شدن کامل',
    minRoi: -100,
    maxRoi: 250,
    defaultDailyRoi: -88,
    isDailyCombo: false,
    analysisHint_fa: 'شدو (Wick) تند ۱.۵ درصدی در تایم‌فریم یک‌دقیقه‌ای باعث فعال شدن استاپ و لیکویید شدن مارجین اهرم ۱۰۰ شد!',
  },
  {
    id: 'high_dex_sniper',
    tier: 'high',
    ticker: 'MEV SNIPER',
    assetCategory_fa: 'ربات شکارچی بلاک صفر',
    title_fa: 'ربات اسنایپر DEX',
    title_en: 'MEV Liquidity Sniper',
    subtitle_fa: 'ارسال تراکنش با گس اولویت‌دار در میلی‌ثانیه اول ایجاد استخر نقدینگی جدید در DEXها برای خرید در قیمت کف',
    minRoi: -100,
    maxRoi: 250,
    defaultDailyRoi: 168,
    isDailyCombo: false,
    analysisHint_fa: 'ورود موفق در بلاک صفر توکن ترند روز و خروج پله‌ای در موج اول خرید، سود عالی ۱۶۸ درصدی ثبت کرد.',
  },
  {
    id: 'high_launchpad_ido',
    tier: 'high',
    ticker: 'SEED / IDO',
    assetCategory_fa: 'پیش‌فروش اولیه استارتاپ‌های وب۳',
    title_fa: 'پیش‌فروش استارتاپ IDO',
    title_en: 'Seed IDO Launchpad',
    subtitle_fa: 'خرید تخصیص اولیه (Allocation) پروژه‌های گیم‌فای و دیفای پیش از عرضه اولیه عمومی و کشف قیمت در بازار',
    minRoi: -100,
    maxRoi: 250,
    defaultDailyRoi: 142,
    isDailyCombo: false,
    analysisHint_fa: 'لیست شدن توکن با قیمت ۳ برابر پیش‌فروش در روز TGE، سود فوق‌العاده‌ای نصیب مشارکت‌کنندگان اولیه کرد.',
  },
  {
    id: 'high_fomc_options',
    tier: 'high',
    ticker: '0DTE OPT',
    assetCategory_fa: 'قراردادهای اختیار معامله نوسان',
    title_fa: 'آپشن نرخ بهره FOMC',
    title_en: 'FOMC 0DTE Options',
    subtitle_fa: 'خرید قراردادهای اختیار معامله یک‌روزه (0DTE Straddle) در لحظه اعلام نرخ بهره فدرال رزرو و شاخص تورم CPI',
    minRoi: -100,
    maxRoi: 250,
    defaultDailyRoi: -62,
    isDailyCombo: false,
    analysisHint_fa: 'ثابت ماندن نرخ بهره مطابق پیش‌بینی‌ها باعث افت شدید نوسان ضمنی (IV Crush) و کاهش ارزش آپشن‌ها شد.',
  },
  {
    id: 'high_degen_yield',
    tier: 'high',
    ticker: '3x LOOP',
    assetCategory_fa: 'کشت سود اهرمی چرخشی',
    title_fa: 'فارمینگ اهرمی دیفای',
    title_en: '3x DeFi Yield Loop',
    subtitle_fa: 'وام‌گیری و سپرده‌گذاری چرخشی (Looping) در استخرهای نوظهور با APR چهاررقمی و ریسک بالای ضرر ناپایدار',
    minRoi: -100,
    maxRoi: 250,
    defaultDailyRoi: -74,
    isDailyCombo: false,
    analysisHint_fa: 'واگرایی قیمت جفت‌ارز استخر و افت قیمت توکن پاداش، منجر به ضرر ناپایدار (Impermanent Loss) در پوزیشن اهرمی شد.',
  },
  {
    id: 'high_polymarket_prediction',
    tier: 'high',
    ticker: 'POLY / EVENT',
    assetCategory_fa: 'قراردادهای باینری رویدادهای کلان',
    title_fa: 'بازار پیش‌بینی جهانی',
    title_en: 'Prediction Markets',
    subtitle_fa: 'معامله روی نتیجه رویدادهای ژئوپلیتیک، تصویب قوانین کریپتو و تصمیمات رگولاتوری در بازارهای پیش‌بینی آن‌چین',
    minRoi: -100,
    maxRoi: 250,
    defaultDailyRoi: 194,
    isDailyCombo: false,
    analysisHint_fa: 'تصویب غیرمنتظره لایحه حمایت از دارایی‌های دیجیتال، قیمت سهام «بله» را از ۳۰ سنت به ۱ دلار کامل رساند!',
  },
];

// ============================================================================
// BESPOKE 3D STUDIO OBJECT ILLUSTRATIONS FOR ALL 24 FUNDS
// ============================================================================
export const CryptoStock3DIllustration: React.FC<{
  cardId: string;
  className?: string;
}> = ({ cardId, className = 'w-full h-full' }) => {
  const uid = cardId.replace(/[^a-zA-Z0-9]/g, '');

  switch (cardId) {
    // =========================================================================
    // LOW RISK 1: Tokenized Gold Bullion (PAXG 3D Gold Ingot)
    // =========================================================================
    case 'low_paxg_gold':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`gold_top_${uid}`} x1="16" y1="22" x2="80" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="28%" stopColor="#FDE047" />
              <stop offset="68%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id={`gold_side_${uid}`} x1="14" y1="48" x2="82" y2="78" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="50%" stopColor="#92400E" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="79" rx="34" ry="8" fill={`url(#sh_${uid})`} />
          <path d="M14 55 L32 35 L78 44 L84 62 L62 76 L14 66 Z" fill={`url(#gold_side_${uid})`} />
          <path d="M20 49 L35 31 L76 39 L61 58 Z" fill={`url(#gold_top_${uid})`} stroke="#FEF08A" strokeWidth="1.5" />
          <ellipse cx="48" cy="44" rx="11" ry="5.5" transform="rotate(10 48 44)" fill="#B45309" opacity="0.45" />
          <text x="48" y="47" textAnchor="middle" fill="#FFFBEB" fontSize="8.5" fontWeight="900" transform="rotate(10 48 44)">999.9</text>
          <path d="M26 20 L28 26 L34 28 L28 30 L26 36 L24 30 L18 28 L24 26 Z" fill="#FEF9C3" />
          <path d="M74 20 L75.5 24 L79.5 25.5 L75.5 27 L74 31 L72.5 27 L68.5 25.5 L72.5 24 Z" fill="#FDE047" />
        </svg>
      );

    // =========================================================================
    // LOW RISK 2: US Treasury RWA Bonds (3D Institutional Columns & Bond Seal)
    // =========================================================================
    case 'low_rwa_treasury':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`rwa_${uid}`} x1="20" y1="16" x2="76" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ECFDF5" />
              <stop offset="45%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#065F46" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <rect x="20" y="18" width="56" height="56" rx="12" fill={`url(#rwa_${uid})`} stroke="#A7F3D0" strokeWidth="2" />
          <polygon points="48,25 68,36 28,36" fill="#064E3B" stroke="#6EE7B7" strokeWidth="1.2" />
          <rect x="31" y="38" width="6" height="20" rx="2" fill="#ECFDF5" />
          <rect x="45" y="38" width="6" height="20" rx="2" fill="#ECFDF5" />
          <rect x="59" y="38" width="6" height="20" rx="2" fill="#ECFDF5" />
          <rect x="27" y="59" width="42" height="6" rx="2" fill="#064E3B" />
          <circle cx="68" cy="26" r="9" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
          <text x="68" y="29.5" textAnchor="middle" fill="#FFFBEB" fontSize="9.5" fontWeight="900">$</text>
        </svg>
      );

    // =========================================================================
    // LOW RISK 3: BTC Cold Vault (3D Armored Safe + Bitcoin Medallion)
    // =========================================================================
    case 'low_btc_reserve':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`vault_${uid}`} x1="18" y1="16" x2="78" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#64748B" />
              <stop offset="50%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={`btc_${uid}`} x1="30" y1="26" x2="66" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <rect x="18" y="18" width="60" height="56" rx="14" fill={`url(#vault_${uid})`} stroke="#94A3B8" strokeWidth="2.2" />
          <circle cx="48" cy="46" r="20" fill={`url(#btc_${uid})`} stroke="#FEF08A" strokeWidth="2" />
          <text x="48" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="900">₿</text>
          <circle cx="25" cy="26" r="2.5" fill="#38BDF8" />
          <circle cx="71" cy="26" r="2.5" fill="#38BDF8" />
          <circle cx="25" cy="66" r="2.5" fill="#38BDF8" />
          <circle cx="71" cy="66" r="2.5" fill="#38BDF8" />
        </svg>
      );

    // =========================================================================
    // LOW RISK 4: Stablecoin Lending Pool (USDT + USDC Twin 3D Coins)
    // =========================================================================
    case 'low_usdt_liquidity':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`usdc_${uid}`} x1="16" y1="22" x2="54" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id={`usdt_${uid}`} x1="36" y1="24" x2="80" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="55%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <circle cx="34" cy="43" r="20" fill={`url(#usdc_${uid})`} stroke="#BFDBFE" strokeWidth="2" />
          <text x="34" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">$</text>
          <circle cx="58" cy="49" r="22" fill={`url(#usdt_${uid})`} stroke="#A7F3D0" strokeWidth="2.2" />
          <path d="M47 41 H69 M58 41 V60 M49 48 C49 45.5 67 45.5 67 48" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    // =========================================================================
    // LOW RISK 5: Wall Street Spot ETFs (3D Bullish Chart & Institutional Briefcase)
    // =========================================================================
    case 'low_spot_etf':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`etf_${uid}`} x1="16" y1="22" x2="80" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <rect x="16" y="24" width="64" height="48" rx="12" fill={`url(#etf_${uid})`} stroke="#BAE6FD" strokeWidth="2" />
          <rect x="25" y="49" width="8" height="14" rx="2" fill="#34D399" />
          <rect x="38" y="41" width="8" height="22" rx="2" fill="#34D399" />
          <rect x="51" y="33" width="8" height="30" rx="2" fill="#FDE047" />
          <path d="M24 44 L40 34 L54 37 L70 20" stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="72,18 63,19 70,27" fill="#FEF08A" />
          <rect x="54" y="51" width="20" height="13" rx="4" fill="#0F172A" stroke="#FDE047" strokeWidth="1.2" />
          <text x="64" y="60" textAnchor="middle" fill="#FEF08A" fontSize="8" fontWeight="900">ETF</text>
        </svg>
      );

    // =========================================================================
    // LOW RISK 6: Ethereum PoS Staking (3D Faceted Ethereum Octahedron Crystal)
    // =========================================================================
    case 'low_eth_staking':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`eth_l_${uid}`} x1="24" y1="14" x2="48" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0E7FF" />
              <stop offset="100%" stopColor="#818CF8" />
            </linearGradient>
            <linearGradient id={`eth_r_${uid}`} x1="48" y1="14" x2="72" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#3730A3" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="30" ry="7.5" fill={`url(#sh_${uid})`} />
          <polygon points="48,13 24,47 48,38" fill={`url(#eth_l_${uid})`} />
          <polygon points="48,13 72,47 48,38" fill={`url(#eth_r_${uid})`} />
          <polygon points="48,38 24,47 48,57" fill="#6366F1" />
          <polygon points="48,38 72,47 48,57" fill="#4338CA" />
          <polygon points="48,61 24,51 48,77" fill="#A5B4FC" />
          <polygon points="48,61 72,51 48,77" fill="#4F46E5" />
        </svg>
      );

    // =========================================================================
    // LOW RISK 7: TON Core Validator Node (3D Glowing TON Diamond & Shield)
    // =========================================================================
    case 'low_ton_validators':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`ton_${uid}`} x1="18" y1="16" x2="78" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="45%" stopColor="#0098EA" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="32" ry="7.5" fill={`url(#sh_${uid})`} />
          <polygon points="48,17 80,35 48,75 16,35" fill={`url(#ton_${uid})`} stroke="#E0F2FE" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M33 34 H63 L48 61 Z" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="48" y1="34" x2="48" y2="61" stroke="#FFFFFF" strokeWidth="3.5" />
        </svg>
      );

    // =========================================================================
    // LOW RISK 8: Delta-Neutral Arbitrage (3D Balanced Equilibrium Scales)
    // =========================================================================
    case 'low_delta_neutral':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`dn_${uid}`} x1="20" y1="18" x2="76" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#0F766E" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <rect x="18" y="20" width="60" height="54" rx="14" fill={`url(#dn_${uid})`} stroke="#99F6E4" strokeWidth="2" />
          <line x1="48" y1="28" x2="48" y2="64" stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="28" y1="38" x2="68" y2="38" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <circle cx="31" cy="51" r="8" fill="#22C55E" stroke="#DCFCE7" strokeWidth="1.5" />
          <text x="31" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">L</text>
          <circle cx="65" cy="51" r="8" fill="#EF4444" stroke="#FEE2E2" strokeWidth="1.5" />
          <text x="65" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">S</text>
          <rect x="38" y="62" width="20" height="5" rx="2.5" fill="#FEF08A" />
        </svg>
      );

    // =========================================================================
    // MEDIUM RISK 1: +888 Collectible NFT Numbers (Fragment VIP Gold/Cyan Plate)
    // =========================================================================
    case 'med_nft_numbers':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`frag_${uid}`} x1="14" y1="20" x2="82" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="50%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={`gold_rim_${uid}`} x1="14" y1="20" x2="82" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="35" ry="7.5" fill={`url(#sh_${uid})`} />
          <rect x="13" y="22" width="70" height="48" rx="13" fill={`url(#frag_${uid})`} stroke={`url(#gold_rim_${uid})`} strokeWidth="2.5" />
          <rect x="19" y="28" width="58" height="36" rx="9" fill="#090D16" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1.2" />
          <text x="48" y="52" textAnchor="middle" fill="#FEF08A" fontSize="19" fontWeight="900" letterSpacing="0.5" direction="ltr" unicodeBidi="bidi-override">+888</text>
          <rect x="56" y="16" width="22" height="12" rx="4" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.2" />
          <text x="67" y="24.5" textAnchor="middle" fill="#0F172A" fontSize="7.5" fontWeight="900">NFT</text>
        </svg>
      );

    // =========================================================================
    // MEDIUM RISK 2: Telegram Gifts & Usernames (3D Luxury Star Gift Box)
    // =========================================================================
    case 'med_telegram_gifts':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`gift_${uid}`} x1="20" y1="24" x2="76" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="33" ry="7.5" fill={`url(#sh_${uid})`} />
          <rect x="22" y="36" width="52" height="38" rx="9" fill={`url(#gift_${uid})`} stroke="#E9D5FF" strokeWidth="2" />
          <rect x="19" y="27" width="58" height="12" rx="5" fill="#9333EA" stroke="#F3E8FF" strokeWidth="1.8" />
          <rect x="43" y="27" width="10" height="47" fill="#FACC15" />
          <rect x="22" y="50" width="52" height="9" fill="#FACC15" />
          <path d="M48 27 C38 14 28 20 36 27 C40 27 48 27 48 27 Z" fill="#FDE047" stroke="#FEF08A" strokeWidth="1.5" />
          <path d="M48 27 C58 14 68 20 60 27 C56 27 48 27 48 27 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
        </svg>
      );

    // =========================================================================
    // MEDIUM RISK 3: GRAM PoW Mining Vault (3D Golden Hexagonal GRAM Crystal)
    // =========================================================================
    case 'med_gram_pow_mining':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`gram_${uid}`} x1="18" y1="16" x2="78" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="33" ry="7.5" fill={`url(#sh_${uid})`} />
          <polygon points="48,15 76,31 76,61 48,77 20,61 20,31" fill={`url(#gram_${uid})`} stroke="#FEF9C3" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="48,25 66,36 66,56 48,67 30,56 30,36" fill="#78350F" opacity="0.6" />
          <text x="48" y="51" textAnchor="middle" fill="#FEF08A" fontSize="13.5" fontWeight="900">GRAM</text>
        </svg>
      );

    // =========================================================================
    // MEDIUM RISK 4: AI & GPU Compute Clusters (3D Neural Tensor Core)
    // =========================================================================
    case 'med_ai_gpu_tokens':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`ai_${uid}`} x1="20" y1="18" x2="76" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="50%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          {[28, 40, 52, 64].map((pos) => (
            <React.Fragment key={pos}>
              <rect x={pos} y="13" width="4" height="8" rx="1.5" fill="#FACC15" />
              <rect x={pos} y="71" width="4" height="8" rx="1.5" fill="#FACC15" />
              <rect x="13" y={pos - 2} width="8" height="4" rx="1.5" fill="#38BDF8" />
              <rect x="75" y={pos - 2} width="8" height="4" rx="1.5" fill="#38BDF8" />
            </React.Fragment>
          ))}
          <rect x="20" y="20" width="56" height="52" rx="12" fill={`url(#ai_${uid})`} stroke="#C4B5FD" strokeWidth="2.2" />
          <rect x="31" y="31" width="34" height="30" rx="7" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
          <text x="48" y="51" textAnchor="middle" fill="#38BDF8" fontSize="15" fontWeight="900">AI</text>
        </svg>
      );

    // =========================================================================
    // MEDIUM RISK 5: Solana DEX Aggregators (3D Neon Solana Speed Bars)
    // =========================================================================
    case 'med_solana_dex':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`sol_${uid}`} x1="18" y1="20" x2="78" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#14F195" />
              <stop offset="50%" stopColor="#00C2FF" />
              <stop offset="100%" stopColor="#9945FF" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <circle cx="48" cy="46" r="28" fill="#0F172A" stroke={`url(#sol_${uid})`} strokeWidth="2.5" />
          <polygon points="31,31 69,31 63,38 25,38" fill={`url(#sol_${uid})`} />
          <polygon points="25,43 63,43 69,50 31,50" fill={`url(#sol_${uid})`} />
          <polygon points="31,55 69,55 63,62 25,62" fill={`url(#sol_${uid})`} />
        </svg>
      );

    // =========================================================================
    // MEDIUM RISK 6: Ethereum Layer-2 Rollups (3D Stacked Isometric Planes)
    // =========================================================================
    case 'med_layer2_rollups':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <polygon points="48,44 80,58 48,72 16,58" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="1.8" />
          <polygon points="48,31 80,45 48,59 16,45" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.8" />
          <polygon points="48,18 80,32 48,46 16,32" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
          <text x="48" y="36" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="900">L2</text>
        </svg>
      );

    // =========================================================================
    // MEDIUM RISK 7: Tokenized Luxury Real Estate (3D Skyscraper & Gold Token)
    // =========================================================================
    case 'med_real_estate_rwa':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`twr_${uid}`} x1="24" y1="14" x2="70" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <rect x="28" y="18" width="28" height="54" rx="4" fill={`url(#twr_${uid})`} stroke="#BAE6FD" strokeWidth="1.8" />
          <polygon points="42,10 52,18 32,18" fill="#FDE047" />
          {[26, 35, 44, 53].map((y) => (
            <React.Fragment key={y}>
              <rect x="33" y={y} width="7" height="5" rx="1" fill="#E0F2FE" />
              <rect x="44" y={y} width="7" height="5" rx="1" fill="#E0F2FE" />
            </React.Fragment>
          ))}
          <circle cx="64" cy="56" r="14" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
          <text x="64" y="60" textAnchor="middle" fill="#FFFBEB" fontSize="9.5" fontWeight="900">RWA</text>
        </svg>
      );

    // =========================================================================
    // MEDIUM RISK 8: Algorithmic Grid Bots (3D Cybernetic Quant Bot)
    // =========================================================================
    case 'med_grid_trading_bots':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`bot_${uid}`} x1="20" y1="22" x2="76" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="32" ry="7.5" fill={`url(#sh_${uid})`} />
          <line x1="48" y1="13" x2="48" y2="25" stroke="#60A5FA" strokeWidth="4" strokeLinecap="round" />
          <circle cx="48" cy="12" r="5" fill="#FACC15" />
          <rect x="20" y="25" width="56" height="46" rx="14" fill={`url(#bot_${uid})`} stroke="#BAE6FD" strokeWidth="2" />
          <rect x="27" y="34" width="42" height="18" rx="6" fill="#090D16" />
          <circle cx="38" cy="43" r="4.5" fill="#22C55E" />
          <circle cx="58" cy="43" r="4.5" fill="#22C55E" />
          <path d="M34 61 H62" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    // =========================================================================
    // HIGH RISK 1: Whale Short-Squeeze Breakout (3D Lightning Breakout Rocket)
    // =========================================================================
    case 'high_btc_whale_breakout':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`brk_${uid}`} x1="20" y1="14" x2="76" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <circle cx="48" cy="47" r="27" fill={`url(#brk_${uid})`} stroke="#FEF08A" strokeWidth="2.2" />
          <polygon points="53,16 31,48 47,48 41,76 67,42 50,42" fill="#FFFFFF" stroke="#FEF08A" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );

    // =========================================================================
    // HIGH RISK 2: Viral Memecoins (3D Neon Meme Launchpad Token)
    // =========================================================================
    case 'high_pump_memecoins':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`meme_${uid}`} x1="20" y1="18" x2="76" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="50%" stopColor="#DB2777" />
              <stop offset="100%" stopColor="#831843" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="32" ry="7.5" fill={`url(#sh_${uid})`} />
          <circle cx="48" cy="46" r="27" fill={`url(#meme_${uid})`} stroke="#FBCFE8" strokeWidth="2.2" />
          <polygon points="48,20 62,50 48,44 34,50" fill="#FFFFFF" />
          <polygon points="41,50 55,50 48,68" fill="#FACC15" />
        </svg>
      );

    // =========================================================================
    // HIGH RISK 3: 100x Perpetual Futures (3D High-Voltage Leverage Terminal)
    // =========================================================================
    case 'high_leverage_100x':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`lev_${uid}`} x1="16" y1="22" x2="80" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <rect x="15" y="24" width="66" height="46" rx="13" fill={`url(#lev_${uid})`} stroke="#FECACA" strokeWidth="2.2" />
          <text x="48" y="54" textAnchor="middle" fill="#FEF08A" fontSize="20" fontWeight="900">100x</text>
        </svg>
      );

    // =========================================================================
    // HIGH RISK 4: Block-0 MEV Liquidity Sniper (3D Precision Crosshair Scope)
    // =========================================================================
    case 'high_dex_sniper':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="30" ry="7.5" fill={`url(#sh_${uid})`} />
          <circle cx="48" cy="46" r="25" fill="#0F172A" stroke="#EF4444" strokeWidth="3.5" />
          <circle cx="48" cy="46" r="13" stroke="#F87171" strokeWidth="2.2" />
          <circle cx="48" cy="46" r="4.5" fill="#22C55E" />
          <line x1="48" y1="15" x2="48" y2="77" stroke="#EF4444" strokeWidth="2.2" />
          <line x1="17" y1="46" x2="79" y2="46" stroke="#EF4444" strokeWidth="2.2" />
        </svg>
      );

    // =========================================================================
    // HIGH RISK 5: Pre-Listing Seed IDO Launchpad (3D Booster Rocket)
    // =========================================================================
    case 'high_launchpad_ido':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="30" ry="7.5" fill={`url(#sh_${uid})`} />
          <polygon points="48,14 65,52 48,45 31,52" fill="#F97316" stroke="#FFEDD5" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="48" cy="34" r="5" fill="#E0F2FE" />
          <polygon points="40,50 56,50 48,73" fill="#FACC15" />
        </svg>
      );

    // =========================================================================
    // HIGH RISK 6: FOMC 0DTE Volatility Options (3D Bull & Bear Candlesticks)
    // =========================================================================
    case 'high_fomc_options':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="32" ry="7.5" fill={`url(#sh_${uid})`} />
          <line x1="34" y1="16" x2="34" y2="72" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="24" y="24" width="20" height="38" rx="4" fill="#22C55E" stroke="#BBF7D0" strokeWidth="1.5" />
          <line x1="62" y1="20" x2="62" y2="74" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="52" y="30" width="20" height="34" rx="4" fill="#EF4444" stroke="#FECACA" strokeWidth="1.5" />
        </svg>
      );

    // =========================================================================
    // HIGH RISK 7: 3x Leveraged DeFi Yield Looping (3D Glowing APR Prism)
    // =========================================================================
    case 'high_degen_yield':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="32" ry="7.5" fill={`url(#sh_${uid})`} />
          <polygon points="48,15 77,63 19,63" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.2" strokeLinejoin="round" />
          <text x="48" y="55" textAnchor="middle" fill="#FEF08A" fontSize="14.5" fontWeight="900">3xAPR</text>
        </svg>
      );

    // =========================================================================
    // HIGH RISK 8: On-Chain Prediction Markets (3D Binary YES/NO Oracle Globe)
    // =========================================================================
    default:
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <defs>
            <radialGradient id={`sh_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`poly_${uid}`} x1="18" y1="18" x2="78" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="80" rx="34" ry="7.5" fill={`url(#sh_${uid})`} />
          <circle cx="48" cy="46" r="26" fill={`url(#poly_${uid})`} stroke="#93C5FD" strokeWidth="2.2" />
          <rect x="23" y="37" width="23" height="18" rx="5" fill="#22C55E" stroke="#DCFCE7" strokeWidth="1.4" />
          <text x="34.5" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">YES</text>
          <rect x="50" y="37" width="23" height="18" rx="5" fill="#EF4444" stroke="#FEE2E2" strokeWidth="1.4" />
          <text x="61.5" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">NO</text>
        </svg>
      );
  }
};

interface Props {
  onBackToCity?: () => void;
}

const STORAGE_KEY_SLOTS = 'ratsrace_stock_slots_v3';
const STORAGE_KEY_TUTORIAL_SEEN = 'ratsrace_stock_tutorial_seen_v3';

export const StockExchangeView: React.FC<Props> = () => {
  const {
    balanceCheese,
    profitPerHour,
    characterLevel,
    cardLevels,
    streakDay,
    claimedTaskIds,
    negotiationBattlesTotal,
    referralsCount,
    tapsToday,
    luckyBoxesOpenedTotal,
    investedFundsToday,
    botOwnerConfig,
    lang,
    soundEnabled,
    hapticsEnabled,
    addToast,
  } = useGameStore();

  const isFa = lang === 'fa';
  const isRtl = isRtlLanguage(lang);
  const fT = getFullAppPack(lang);

  const todayCalendar = useMemo(() => getToday365CalendarEntry(), []);

  const { activityMultiplier } = useMemo(
    () =>
      calculateUserActivityMultiplier({
        cardLevels,
        streakDay,
        completedQuestsCount: claimedTaskIds.length,
        negotiationBattlesTotal,
        referralsCount,
        totalTapsLifetime: tapsToday,
        luckyBoxesOpenedTotal,
      }),
    [
      cardLevels,
      streakDay,
      claimedTaskIds.length,
      negotiationBattlesTotal,
      referralsCount,
      tapsToday,
      luckyBoxesOpenedTotal,
    ]
  );

  // First-Time Single-Page Tutorial State (account-scoped)
  const scopedTutorialKey = `${STORAGE_KEY_TUTORIAL_SEEN}::tg_${useGameStore.getState().telegramId || 'guest'}`;
  const scopedSlotsKey = `${STORAGE_KEY_SLOTS}::tg_${useGameStore.getState().telegramId || 'guest'}`;

  const [showTutorialModal, setShowTutorialModal] = useState<boolean>(() => {
    try {
      return localStorage.getItem(scopedTutorialKey) !== 'true';
    } catch {
      return true;
    }
  });

  // 3/3 Daily Invested Slots (Auto-resets every 24h UTC day & account-scoped)
  const [investedSlots, setInvestedSlots] = useState<InvestedSlotRecord[]>(() => {
    try {
      const todayKey = getUtcDateKey();
      const saved = localStorage.getItem(scopedSlotsKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (slot) => slot?.timestamp && getUtcDateKey(slot.timestamp) === todayKey
          );
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Keep local slots in sync if daily reset or admin reset cleared investedFundsToday
  useEffect(() => {
    if (investedFundsToday.length === 0 && investedSlots.length > 0) {
      setInvestedSlots([]);
    }
  }, [investedFundsToday.length, investedSlots.length]);

  useEffect(() => {
    try {
      localStorage.setItem(scopedSlotsKey, JSON.stringify(investedSlots));
    } catch {
      // ignore
    }
  }, [investedSlots, scopedSlotsKey]);

  // Countdown timer synced to real 24h UTC midnight reset
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getSecondsUntilNextUtcMidnight()
  );
  useEffect(() => {
    const timer = window.setInterval(() => {
      const remaining = getSecondsUntilNextUtcMidnight();
      setSecondsLeft(remaining);
      if (remaining >= 86399) {
        useGameStore.getState().syncDaily24HourReset();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formattedCountdown = useMemo(() => {
    const h = Math.floor(secondsLeft / 3600);
    const m = Math.floor((secondsLeft % 3600) / 60);
    const s = secondsLeft % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [secondsLeft]);

  // Selected card for the X Empire Investment Slider Bottom Sheet
  const [selectedCard, setSelectedCard] = useState<CryptoStockCard | null>(null);
  const [sliderPct, setSliderPct] = useState<number>(50);

  // Result celebration / loss modal after investing
  const [lastResultModal, setLastResultModal] = useState<{
    card: CryptoStockCard;
    amount: number;
    roiPercent: number;
    netProfit: number;
  } | null>(null);

  // Dynamic Max Investment Cap per slot (scales with Level Benchmark, PPH, and Activity Multiplier)
  const maxInvestCap = useMemo(() => {
    const clampedIdx = Math.min(
      LEVEL_HOURLY_BENCHMARKS.length - 1,
      Math.max(0, Math.floor(characterLevel || 1) - 1)
    );
    const levelHourlyBenchmark = LEVEL_HOURLY_BENCHMARKS[clampedIdx] || 15_000;
    const rawCap = Math.round(
      (levelHourlyBenchmark * 4 + profitPerHour * 4) * activityMultiplier
    );
    return Math.max(1000, Math.min(Math.floor(balanceCheese), rawCap));
  }, [balanceCheese, profitPerHour, characterLevel, activityMultiplier]);

  const currentWagerAmount = useMemo(() => {
    return Math.max(100, Math.floor((maxInvestCap * sliderPct) / 100));
  }, [maxInvestCap, sliderPct]);

  const handleCloseTutorial = () => {
    try {
      localStorage.setItem(scopedTutorialKey, 'true');
    } catch {
      // ignore
    }
    setShowTutorialModal(false);
  };

  const handleSelectCard = (card: CryptoStockCard) => {
    const alreadyInvested = investedSlots.some((s) => s.cardId === card.id);
    if (alreadyInvested) {
      addToast(
        isFa ? 'قبلاً در این نماد سرمایه‌گذاری کرده‌اید' : 'Already invested in this fund today',
        isFa ? 'هر نماد را روزی یک‌بار می‌توانید انتخاب کنید.' : 'Each fund can be picked once per day.',
        'warning'
      );
      return;
    }
    if (investedSlots.length >= 3) {
      addToast(
        isFa ? 'ظرفیت ۳/۳ سرمایه‌گذاری امروز تکمیل شده است!' : 'All 3/3 daily investments used!',
        isFa
          ? 'فرصت‌های سرمایه‌گذاری جدید پس از پایان شمارش معکوس فعال می‌شوند.'
          : 'New investment slots unlock when the daily countdown finishes.',
        'warning'
      );
      return;
    }
    setSliderPct(50);
    setSelectedCard(card);
  };

  const handleConfirmInvestment = () => {
    if (!selectedCard) return;
    if (balanceCheese < currentWagerAmount) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      addToast(
        isFa ? 'موجودی سکه کافی نیست!' : 'Insufficient Coin Balance!',
        `${currentWagerAmount.toLocaleString('en-US')} Coins needed`,
        'error'
      );
      return;
    }

    const ownerComboIds = (botOwnerConfig?.dailyStockComboOverrideIds || []).filter(Boolean);
    const isOwnerComboOverride =
      ownerComboIds.length > 0 && ownerComboIds.includes(selectedCard.id);
    const scheduledRoi = todayCalendar.stockExchange.cardDailyRois[selectedCard.id];
    const actualRoi = isOwnerComboOverride
      ? Math.max(selectedCard.maxRoi, botOwnerConfig?.dailyComboRoiPercent || selectedCard.maxRoi)
      : typeof scheduledRoi === 'number'
        ? scheduledRoi
        : selectedCard.defaultDailyRoi;
    const netProfit = Math.round(currentWagerAmount * (actualRoi / 100));

    // Update main game store balance
    useGameStore.setState((s) => ({
      balanceCheese: Math.max(0, s.balanceCheese + netProfit),
      lifetimeMinedCheese: netProfit > 0 ? s.lifetimeMinedCheese + netProfit : s.lifetimeMinedCheese,
      investedFundsToday: s.investedFundsToday.includes(selectedCard.id)
        ? s.investedFundsToday
        : [...s.investedFundsToday, selectedCard.id],
      goldenKeys: investedSlots.length === 2 ? s.goldenKeys + 1 : s.goldenKeys,
    }));

    playSoundAndHaptic(actualRoi >= 0 ? 'levelup' : 'error', soundEnabled, hapticsEnabled);

    const newSlot: InvestedSlotRecord = {
      cardId: selectedCard.id,
      amount: currentWagerAmount,
      roiPercent: actualRoi,
      netProfit,
      timestamp: Date.now(),
    };

    setInvestedSlots((prev) => [...prev, newSlot]);
    setLastResultModal({
      card: selectedCard,
      amount: currentWagerAmount,
      roiPercent: actualRoi,
      netProfit,
    });
    setSelectedCard(null);
  };

  const tiersConfig: Array<{
    tier: RiskTier;
    titleFa: string;
    titleEn: string;
    minRoiText: string;
    maxRoiText: string;
  }> = [
    {
      tier: 'low',
      titleFa: fT.riskLow,
      titleEn: fT.riskLow,
      minRoiText: '20%-',
      maxRoiText: '50%',
    },
    {
      tier: 'medium',
      titleFa: fT.riskMedium,
      titleEn: fT.riskMedium,
      minRoiText: '50%-',
      maxRoiText: '100%',
    },
    {
      tier: 'high',
      titleFa: fT.riskHigh,
      titleEn: fT.riskHigh,
      minRoiText: '100%-',
      maxRoiText: '250%',
    },
  ];

  // ===========================================================================
  // SINGLE-PAGE TUTORIAL VIEW (CLEAN & MINIMAL)
  // ===========================================================================
  if (showTutorialModal) {
    return (
      <div
        dir={isFa ? 'rtl' : 'ltr'}
        data-testid="stock-exchange-tutorial-page"
        className="min-h-[calc(100dvh-68px)] bg-[#19253D] text-white px-5 pt-24 pb-28 select-none flex flex-col items-center justify-start"
      >
        <div className="w-full max-w-sm mx-auto mt-2 text-center">
          <h1 className="text-[28px] sm:text-[31px] font-black text-white tracking-tight">
            {isFa ? 'بورس اوراق بهادار' : 'Crypto Stock Exchange'}
          </h1>

          <div className="mt-4 space-y-1 text-[14.5px] sm:text-[15.5px] font-bold text-[#8FA3C4] leading-[1.75]">
            <p>
              {isFa
                ? 'شما روزی یک بار می‌توانید در 3 صندوق رمزارز سرمایه‌گذاری کنید.'
                : 'Once a day, you can invest in 3 crypto funds.'}
            </p>
            <p>
              {isFa
                ? 'هر صندوق بازدهی متفاوتی از سود یا ضرر دارد.'
                : 'Each fund yields a different return of profit or loss.'}
            </p>
            <p>
              {isFa
                ? 'هر روز بازدهی صندوق‌های کریپتو تغییر می‌کند.'
                : 'Every day, the returns of crypto funds change.'}
            </p>
          </div>

          <div className="mt-7 mb-7">
            <div className="h-[1px] w-full max-w-[310px] mx-auto bg-gradient-to-r from-transparent via-[#B79B5C]/70 to-transparent" />
            <p className="py-3.5 text-[15px] sm:text-[16px] font-extrabold text-white tracking-tight">
              {isFa
                ? 'امتحان کن. می‌تونی بیشتر از 250% سود کسب کنی'
                : 'Give it a try. You can earn over 250% profit'}
            </p>
            <div className="h-[1px] w-full max-w-[310px] mx-auto bg-gradient-to-r from-transparent via-[#B79B5C]/70 to-transparent" />
          </div>

          <button
            type="button"
            data-testid="stock-tutorial-got-it-btn"
            onClick={handleCloseTutorial}
            className="px-9 py-2.5 rounded-full bg-[#2584F4] hover:bg-[#1E75DF] text-white font-extrabold text-[15px] shadow-[0_6px_18px_rgba(37,132,244,0.4)] active:scale-95 transition"
          >
            {isFa ? 'واضحه' : 'Got it'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="stock-exchange-view"
      className="min-h-[calc(100dvh-68px)] bg-[#19253D] text-white pb-28 px-3.5 pt-[74px] select-none relative overflow-x-hidden"
    >
      {/* =====================================================================
          MAIN HEADER: بورس اوراق بهادار + (?) Tutorial Button
         ===================================================================== */}
      <div className="flex items-center justify-center gap-2.5 mt-2 mb-3.5">
        <h1 className="text-[28px] sm:text-[31px] font-black text-white tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
          {fT.stockExchangeTitle}
        </h1>
        <button
          onClick={() => setShowTutorialModal(true)}
          aria-label="آموزش بورس"
          data-testid="stock-tutorial-btn"
          className="w-[30px] h-[30px] rounded-full border-2 border-[#8FA3C4] text-[#8FA3C4] hover:text-white hover:border-white flex items-center justify-center text-[15px] font-black transition active:scale-90"
        >
          ?
        </button>
      </div>

      {/* =====================================================================
          GOLDEN INVESTED BANNER (سرمایه‌گذاری شده 3/3 + 3 Square Card Slots)
         ===================================================================== */}
      <div
        dir="ltr"
        className="rounded-[18px] p-3 bg-gradient-to-b from-[#CA9124] via-[#DFAA3B] to-[#EEBE56] border border-[#FDE68A]/75 shadow-[0_10px_28px_rgba(0,0,0,0.35),inset_0_1.5px_1px_rgba(255,252,235,0.65)] flex items-center justify-between gap-2.5"
      >
        {/* Left Label & Counter */}
        <div className="flex flex-col items-center justify-center px-1.5 text-center shrink-0">
          <div className="text-[13px] sm:text-[14px] font-extrabold text-white/95 drop-shadow-[0_1px_2px_rgba(92,50,0,0.45)] leading-tight">
            {isFa ? 'سرمایه‌گذاری شده' : 'Invested'}
          </div>
          <div className="font-mono-num leading-none mt-1.5 drop-shadow-[0_2px_3px_rgba(92,50,0,0.45)] flex items-baseline justify-center">
            <span className="text-[26px] sm:text-[28px] font-black text-white">
              {investedSlots.length}
            </span>
            <span className="text-[19px] sm:text-[21px] font-extrabold text-white/90">
              /3
            </span>
          </div>
        </div>

        {/* Right 3 Square Slots */}
        <div className="grid grid-cols-3 gap-2.5 flex-1 max-w-[266px]">
          {[0, 1, 2].map((slotIdx) => {
            const record = investedSlots[slotIdx];
            const card = record
              ? CRYPTO_STOCK_EXCHANGE_CARDS.find((c) => c.id === record.cardId)
              : null;
            const isPositive = record ? record.roiPercent >= 0 : true;
            const absRoi = record ? Math.abs(record.roiPercent) : 0;

            return (
              <div
                key={slotIdx}
                data-testid={`invested-slot-${slotIdx}`}
                className={`relative aspect-square rounded-[13px] overflow-hidden border-[1.5px] transition-all ${
                  card
                    ? 'bg-[#1E293B] border-[#FEF08A] shadow-[0_4px_12px_rgba(92,50,0,0.45),0_0_10px_rgba(254,240,138,0.35)]'
                    : 'bg-gradient-to-b from-[#9E6D14]/60 to-[#78500B]/70 border-[#FDE68A]/55 shadow-[inset_0_2px_5px_rgba(0,0,0,0.3)] flex flex-col items-center justify-center'
                }`}
              >
                {card && record ? (
                  <>
                    <div className="w-full h-full bg-[radial-gradient(circle_at_50%_35%,#1E293B_0%,#0F172A_60%,#050914_100%)] p-1">
                      <CryptoStock3DIllustration cardId={card.id} />
                    </div>
                    <div
                      className={`absolute top-1 right-1 w-[21px] h-[21px] rounded-[6px] flex items-center justify-center text-[11px] shadow-[0_2px_5px_rgba(0,0,0,0.45)] ${
                        isPositive
                          ? 'bg-gradient-to-b from-[#FBBF24] to-[#D97706] text-white'
                          : 'bg-gradient-to-b from-[#F87171] to-[#DC2626] text-white'
                      }`}
                    >
                      {isPositive ? '👍' : '👎'}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent pt-3.5 pb-1 px-1 text-center">
                      <span
                        dir="ltr"
                        className={`text-[13.5px] font-black font-mono-num leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] ${
                          isPositive ? 'text-white' : 'text-red-300'
                        }`}
                      >
                        {isPositive ? `${absRoi}%+` : `${absRoi}%-`}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-center opacity-80">
                    <div className="text-xl font-black text-[#FEF08A]/90 leading-none">+</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          MINIMAL COUNTDOWN TIMER SECTION
         ===================================================================== */}
      <div className="text-center mt-4 mb-5">
        <div className="text-[13.5px] font-bold text-[#8FA3C4]">
          {isFa
            ? 'فرصت‌های سرمایه‌گذاری جدید از طریق خواهد آمد:'
            : 'New investment opportunities will arrive in:'}
        </div>
        <div
          dir="ltr"
          className="text-[23px] sm:text-[24px] font-extrabold text-white font-mono-num tracking-wide mt-0.5"
        >
          {formattedCountdown}
        </div>
      </div>

      {/* =====================================================================
          3 RISK TIERS (Low, Medium, High Risk — Minimal 4-Column Grid)
         ===================================================================== */}
      <div className="space-y-6">
        {tiersConfig.map((tierSpec) => {
          const cardsInTier = CRYPTO_STOCK_EXCHANGE_CARDS.filter(
            (c) => c.tier === tierSpec.tier
          );
          const tierPedestalBg =
            tierSpec.tier === 'low'
              ? 'bg-[radial-gradient(circle_at_50%_32%,rgba(16,185,129,0.28)_0%,#0F1A2C_62%,#070C18_100%)]'
              : tierSpec.tier === 'medium'
              ? 'bg-[radial-gradient(circle_at_50%_32%,rgba(56,189,248,0.28)_0%,#111C34_62%,#070C18_100%)]'
              : 'bg-[radial-gradient(circle_at_50%_32%,rgba(244,63,94,0.28)_0%,#1F1224_62%,#070C18_100%)]';

          return (
            <section
              key={tierSpec.tier}
              data-testid={`stock-tier-${tierSpec.tier}`}
              className="space-y-2.5"
            >
              {/* Minimal Tier Header Row: Right = Title (ریسک پایین), Left = بازده احتمالی 50% — 20%- */}
              <div className="flex items-end justify-between px-0.5">
                <h2 className="text-[20px] sm:text-[21px] font-black text-white tracking-tight">
                  {isFa ? tierSpec.titleFa : tierSpec.titleEn}
                </h2>
                <div className="text-left">
                  <div className="text-[11.5px] font-bold text-[#8FA3C4]">
                    {isFa ? 'بازده احتمالی' : 'Potential Return'}
                  </div>
                  <div
                    dir="ltr"
                    className="text-[13.5px] font-black font-mono-num flex items-center gap-1"
                  >
                    <span className="text-[#22C55E]">{tierSpec.maxRoiText}</span>
                    <span className="text-[#8FA3C4]">—</span>
                    <span className="text-[#EF4444]">{tierSpec.minRoiText}</span>
                  </div>
                </div>
              </div>

              {/* Clean 4-Column Card Grid (No noisy ticker badges) */}
              <div className="grid grid-cols-4 gap-2.5">
                {cardsInTier.map((card) => {
                  const investedRecord = investedSlots.find((s) => s.cardId === card.id);

                  return (
                    <button
                      key={card.id}
                      type="button"
                      data-testid={`stock-card-${card.id}`}
                      onClick={() => handleSelectCard(card)}
                      className={`group rounded-2xl overflow-hidden bg-[#131D33] border transition-all flex flex-col text-center active:scale-95 shadow-[0_8px_20px_rgba(0,0,0,0.45)] ${
                        investedRecord
                          ? investedRecord.roiPercent >= 0
                            ? 'border-amber-400 ring-1 ring-amber-400/50'
                            : 'border-red-500/80 opacity-85'
                          : 'border-white/12 hover:border-amber-400/60'
                      }`}
                    >
                      {/* Top Pedestal Square Studio Container */}
                      <div
                        className={`relative aspect-square w-full ${tierPedestalBg} p-1.5 flex items-center justify-center overflow-hidden`}
                      >
                        <CryptoStock3DIllustration
                          cardId={card.id}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-150"
                        />

                        {/* If already invested today, show revealed ROI + 👍/👎 */}
                        {investedRecord && (
                          <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px] flex flex-col items-center justify-center p-1">
                            <span className="text-base">
                              {investedRecord.roiPercent >= 0 ? '👍' : '👎'}
                            </span>
                            <span
                              dir="ltr"
                              className={`text-xs font-black font-mono-num mt-0.5 ${
                                investedRecord.roiPercent >= 0
                                  ? 'text-emerald-300'
                                  : 'text-red-300'
                              }`}
                            >
                              {investedRecord.roiPercent >= 0
                                ? `${Math.abs(investedRecord.roiPercent)}%+`
                                : `${Math.abs(investedRecord.roiPercent)}%-`}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Bottom Dark Slate-Navy Title Bar */}
                      <div className="bg-gradient-to-b from-[#1A2742] to-[#111A2E] px-1.5 py-2 min-h-[42px] w-full flex items-center justify-center border-t border-white/10">
                        <span className="text-[10.5px] sm:text-[11px] font-extrabold text-[#F8FAFC] leading-[1.25] line-clamp-2">
                          {isFa ? card.title_fa : card.title_en}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* =====================================================================
          MODAL 1: MINIMAL X EMPIRE INVESTMENT SLIDER BOTTOM SHEET
         ===================================================================== */}
      {selectedCard && (
        <div
          onClick={() => setSelectedCard(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center pt-16"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-gradient-to-b from-[#1E3158] via-[#172542] to-[#111B30] border-t-2 border-[#3B82F6]/65 rounded-t-[32px] px-5 pt-16 pb-6 shadow-[0_-16px_60px_rgba(0,0,0,0.95)] text-center space-y-3.5"
          >
            {/* Protruding Top 3D Card Box */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 rounded-2xl overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.85)] border-2 border-amber-400/60 bg-[radial-gradient(circle_at_50%_32%,#1E293B_0%,#0F172A_62%,#050914_100%)] p-2">
              <CryptoStock3DIllustration cardId={selectedCard.id} />
            </div>

            <button
              onClick={() => setSelectedCard(null)}
              className="absolute top-3.5 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300"
            >
              ✕
            </button>

            <h3 className="text-xl font-black text-white">
              {isFa ? selectedCard.title_fa : selectedCard.title_en}
            </h3>

            <p className="text-xs text-[#C2D1EA] leading-relaxed max-w-sm mx-auto">
              {selectedCard.subtitle_fa}
            </p>

            {/* Potential Return Range */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0F182C] border border-white/10 text-xs">
              <span className="text-[#94A3B8] font-bold">
                {isFa ? 'بازده احتمالی این صندوق:' : 'Potential Return:'}
              </span>
              <span dir="ltr" className="font-mono-num font-black">
                <span className="text-[#22C55E]">{selectedCard.maxRoi}%</span>
                <span className="text-slate-500 mx-1">—</span>
                <span className="text-[#EF4444]">{Math.abs(selectedCard.minRoi)}%-</span>
              </span>
            </div>

            {/* Investment Amount Slider */}
            <div className="bg-[#10192D] border border-white/15 rounded-2xl p-3.5 space-y-2.5 text-right">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-[#94A3B8]">
                  {isFa ? 'مبلغ سرمایه‌گذاری شما:' : 'Your Investment Amount:'}
                </span>
                <span className="text-[11px] font-bold text-cyan-300 font-mono-num">
                  {sliderPct}% از سقف مجاز
                </span>
              </div>

              <div dir="ltr" className="flex items-center justify-center gap-2 py-1">
                <GoldCoinIcon className="w-6 h-6" />
                <span className="text-2xl font-black text-white font-mono-num">
                  {currentWagerAmount.toLocaleString('en-US')}
                </span>
              </div>

              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={sliderPct}
                onChange={(e) => setSliderPct(Number(e.target.value))}
                className="w-full accent-[#2A85FF] cursor-pointer h-2 rounded-lg"
              />

              <div dir="ltr" className="flex items-center justify-between text-[10.5px] text-slate-400 font-mono-num">
                <span>Min: {Math.floor(maxInvestCap * 0.1).toLocaleString('en-US')}</span>
                <span>Max: {maxInvestCap.toLocaleString('en-US')}</span>
              </div>
            </div>

            <button
              type="button"
              data-testid="confirm-invest-btn"
              onClick={handleConfirmInvestment}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#2A85FF] to-[#1D6AE5] hover:brightness-110 text-white font-black text-base shadow-[0_8px_24px_rgba(42,133,255,0.45)] active:scale-98 transition"
            >
              {isFa ? 'سرمایه‌گذاری' : 'Invest Now'}
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: INVESTMENT OUTCOME REVEAL MODAL (PROFIT 👍 OR LOSS 👎)
         ===================================================================== */}
      {lastResultModal && (
        <div
          onClick={() => setLastResultModal(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-sm w-full rounded-3xl p-5 text-center space-y-3.5 border-2 shadow-2xl ${
              lastResultModal.roiPercent >= 0
                ? 'bg-gradient-to-b from-[#1E3A2F] to-[#111C2D] border-emerald-400/70'
                : 'bg-gradient-to-b from-[#3B1A22] to-[#111C2D] border-red-500/70'
            }`}
          >
            <div className="w-20 h-20 rounded-2xl mx-auto bg-[radial-gradient(circle_at_50%_32%,#1E293B_0%,#0F172A_62%,#050914_100%)] border border-white/15 p-2 relative shadow-lg">
              <CryptoStock3DIllustration cardId={lastResultModal.card.id} />
              <span
                className={`absolute -top-2 -right-2 w-7 h-7 rounded-lg flex items-center justify-center text-sm shadow ${
                  lastResultModal.roiPercent >= 0 ? 'bg-amber-500' : 'bg-red-600'
                }`}
              >
                {lastResultModal.roiPercent >= 0 ? '👍' : '👎'}
              </span>
            </div>

            <h3 className="text-xl font-black text-white">
              {lastResultModal.roiPercent >= 0
                ? isFa
                  ? '🎉 سرمایه‌گذاری پرسود!'
                  : '🎉 Profitable Investment!'
                : isFa
                ? '📉 این صندوق امروز در اصلاح بود!'
                : '📉 Fund Closed in Loss!'}
            </h3>

            <div
              dir="ltr"
              className={`text-3xl font-black font-mono-num ${
                lastResultModal.roiPercent >= 0 ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {lastResultModal.roiPercent >= 0
                ? `+${Math.abs(lastResultModal.roiPercent)}%`
                : `-${Math.abs(lastResultModal.roiPercent)}%`}
            </div>

            <div
              dir="ltr"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl bg-black/40 border border-white/10"
            >
              <GoldCoinIcon className="w-6 h-6" />
              <span
                className={`text-xl font-black font-mono-num ${
                  lastResultModal.netProfit >= 0 ? 'text-amber-300' : 'text-red-300'
                }`}
              >
                {lastResultModal.netProfit >= 0
                  ? `+${lastResultModal.netProfit.toLocaleString('en-US')}`
                  : lastResultModal.netProfit.toLocaleString('en-US')}
              </span>
            </div>

            <p className="text-xs text-slate-200 leading-relaxed bg-black/30 rounded-xl p-2.5 border border-white/10">
              {isFa
                ? lastResultModal.card.analysisHint_fa
                : `${lastResultModal.card.title_en} — ${lastResultModal.roiPercent >= 0 ? '+' : ''}${lastResultModal.roiPercent}% ROI`}
            </p>

            <button
              onClick={() => setLastResultModal(null)}
              className={`w-full py-3 rounded-2xl font-black text-sm text-white shadow-lg transition active:scale-95 ${
                lastResultModal.roiPercent >= 0
                  ? 'bg-emerald-500 hover:bg-emerald-600'
                  : 'bg-slate-700 hover:bg-slate-600'
              }`}
            >
              {isFa ? 'واضحه' : 'Continue'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
