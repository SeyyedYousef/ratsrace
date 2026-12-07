import { LanguageCode, normalizeLanguageCode } from '../i18n/dictionaries';

/**
 * ============================================================================
 * RATSRACE 8-STAGE PROGRESSIVE BOT PV RETENTION & STORYLINE ENGINE (15 LANGS)
 * ============================================================================
 * Sends lore-rich, personalized underground crypto-empire dispatches directly
 * to the player's Telegram Bot private chat (PV) as offline time progresses:
 *   Stage 1 (3.5h) -> Vault Full (3-hour cap reached)
 *   Stage 2 (Day 1 / 24h) -> Streak & Free Daily Crate Alert
 *   Stage 3 (Day 2 / 48h) -> Rivals Encircling Your Wall Street Desk + Daily Combo
 *   Stage 4 (Day 3 / 72h) -> Emergency Vault Lock & League Overtake Warning
 *   Stage 5 (Day 5 / 120h) -> Underground Exchange Summons (Dormant File Risk)
 *   Stage 6 (Day 7 / 168h) -> Secret Keeper Note on GRAM Snapshot Loyalty Weight
 *   Stage 7 (Day 14 / 336h) -> Did You Fall Back Into the 9-to-5 Rat Race?
 *   Stage 8 (Day 30 / 720h) -> Final Emergency Telegram Before the Great Purge
 */

export type RetentionStageId =
  | 'vault_3h'
  | 'day_1'
  | 'day_2'
  | 'day_3'
  | 'day_5'
  | 'day_7'
  | 'day_14'
  | 'day_30';

export interface RetentionStageSpec {
  stageNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  id: RetentionStageId;
  thresholdHours: number;
  adminBadgeFa: string;
  adminTitleFa: string;
}

export const RETENTION_STAGES: readonly RetentionStageSpec[] = [
  {
    stageNumber: 1,
    id: 'vault_3h',
    thresholdHours: 3.5,
    adminBadgeFa: '۳.۵ ساعت',
    adminTitleFa: 'پر شدن سقف ۳ ساعته گاوصندوق استخراج',
  },
  {
    stageNumber: 2,
    id: 'day_1',
    thresholdHours: 24,
    adminBadgeFa: 'روز ۱ (۲۴ ساعت)',
    adminTitleFa: 'هشدار خاموشی اتاق ترید، استریک و جعبه رایگان',
  },
  {
    stageNumber: 3,
    id: 'day_2',
    thresholdHours: 48,
    adminBadgeFa: 'روز ۲ (۴۸ ساعت)',
    adminTitleFa: 'طمع رقبا به میز معاملات + لو رفتن کد مورس و کمبو',
  },
  {
    stageNumber: 4,
    id: 'day_3',
    thresholdHours: 72,
    adminBadgeFa: 'روز ۳ (۷۲ ساعت)',
    adminTitleFa: 'قفل اضطراری خزانه و سقوط رتبه در لیگ نهنگ‌ها',
  },
  {
    stageNumber: 5,
    id: 'day_5',
    thresholdHours: 120,
    adminBadgeFa: 'روز ۵ (۱۲۰ ساعت)',
    adminTitleFa: 'احضاریه بورس زیرزمینی و خطر بایگانی راکدها',
  },
  {
    stageNumber: 6,
    id: 'day_7',
    thresholdHours: 168,
    adminBadgeFa: 'روز ۷ (۱ هفته)',
    adminTitleFa: 'پیام ویژه نگهبان خزانه بزرگ درباره حضور مستمر',
  },
  {
    stageNumber: 7,
    id: 'day_14',
    thresholdHours: 336,
    adminBadgeFa: 'روز ۱۴ (۲ هفته)',
    adminTitleFa: 'بازگشت امپراتور: تاج‌وتخت تو هنوز منتظرت است',
  },
  {
    stageNumber: 8,
    id: 'day_30',
    thresholdHours: 720,
    adminBadgeFa: 'روز ۳۰ (۱ ماه)',
    adminTitleFa: 'هشدار ۳۰ روز غیبت و حفظ فعالیت حساب',
  },
] as const;

export const MIN_COOLDOWN_BETWEEN_RETENTION_STAGES_MS = 18 * 3600 * 1000;

export interface RetentionPlayerSnapshot {
  telegramId: number;
  displayName: string;
  username?: string;
  lang?: string | null;
  level: number;
  profitPerHour: number;
  balanceCoins: number;
  streakDay: number;
}

interface LocalizedRetentionPack {
  menuSettingLabel: string;
  startPlayButton: string;
  inviteFriendsButton: string;
  playButton: string;
  channelButton: string;
  muteButton: string;
  unmuteButton: string;
  mutedToast: string;
  unmutedToast: string;
  welcomeStartHtml: (p: { name: string }) => string;
  stagesHtml: Record<
    RetentionStageId,
    (p: {
      name: string;
      level: number;
      pph: string;
      vaultCoins: string;
      streak: number;
    }) => string
  >;
}

export function escapeTelegramHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatCompactNotificationCoins(value: number): string {
  const n = Math.max(0, Math.floor(Number(value) || 0));
  if (n >= 1_000_000_000_000) return `${(n / 1_000_000_000_000).toFixed(2)}T`;
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

const LOCALIZED_PACKS: Record<LanguageCode, LocalizedRetentionPack> = {
  fa: {
    menuSettingLabel: 'اعلان‌های هوشمند ربات در پی‌وی',
    startPlayButton: '👑 ورود به بازی RatsRace',
    inviteFriendsButton: '👥 دعوت دوستان و پاداش',
    playButton: '🚀 تخلیه خزانه و ورود به RatsRace',
    channelButton: '📢 کانال رسمی RatsRace',
    muteButton: '🔕 بی‌صدا کردن یادآور',
    unmuteButton: '🔔 فعال‌سازی مجدد یادآورها',
    mutedToast: '🔕 یادآورهای خودکار پی‌وی غیرفعال شد. هر زمان بخواهید از منوی بازی یا دستور /notify دوباره فعالش کنید.',
    unmutedToast: '🔔 عالی! اعلان‌های هوشمند خزانه، چالش‌های روزانه و رفرال‌ها دوباره فعال شد.',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>سلام ${name} — به امپراتوری RatsRace خوش آمدی!</b>\n\nاز یک اتاق ساده در زیرزمین شروع کن، مهارت‌هایت را ارتقا بده و تا تاج <b>امپراتور سطح ۱۰</b> بالا برو.\n\n⚡ <b>استخراج و آکادمی</b> — درآمد ساعتی‌ات را بساز و حتی در خواب سکه بگیر\n⚔️ <b>نبردهای هم‌لیگ</b> — با حریف‌های هم‌سطح دوئل کن و برنده قرارداد شو\n🎯 <b>چالش‌های ۲۴ ساعته</b> — کد مورس، معمای روز، چارت و جعبه شانس رایگان\n🤝 <b>دوستان و کلونی</b> — تیم بساز و هر بار دوستت رشد کرد، پاداش بگیر\n\n🗝️ <i>درهای خزانه بزرگ هنوز قفل است... راز آن در زمان خودش فاش می‌شود.</i>\n\n👇 <b>همین الان وارد بازی شو و اولین قدمت را بردار:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>گاوصندوق ۳ ساعته‌ات لبریز شد، ${name}!</b>\n\nموتورهای استخراجت با قدرت <code>+${pph}/h</code> کار کردند و الان <b>+${vaultCoins} سکه</b> پشت درِ گاوصندوق منتظر برداشت است!\n\nتا تخلیه‌اش نکنی، استخراج خودکار متوقف می‌ماند. یک لمس بزن و خزانه‌ات را خالی کن! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>گزارش فوری از دالان شماره ۱، رئیس ${name}!</b>\n\n۲۴ ساعت است چراغ اتاق معاملاتت خاموش مانده!\n• 🪙 <b>+${vaultCoins} سکه</b> آماده برداشت روی میز است\n• 🔥 زنجیره استریک <b>روز ${streak}</b> تو در خطر سوختن است\n• 🎁 <b>جعبه شانس رایگان امروزت</b> هنوز باز نشده!\n\nقبل از ریست روزانه وارد شو و سهمت را بگیر: 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>رقبا به صندلی سطح ${level} تو چشم دوخته‌اند!</b>\n\n${name} عزیز، ۲ روز است نیستی! چالش‌های جدید روزانه (کد مورس، معما و کمبوی بورس) آماده‌اند و <code>+${vaultCoins}</code> سکه در خزانه‌ات منتظر توست.\n\nهمین الان برگرد و جایگاهت را در جدول پس بگیر! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>قفل اضطراری گاوصندوق زیرزمینی فعال شد!</b>\n\nسه شبانه‌روز از آخرین حضورت گذشت ${name}! نهنگ‌های کلونی در جدول لیگ ازت سبقت گرفته‌اند.\n\nخزانه پرشده‌ات (<code>+${vaultCoins} 🪙</code>) چشم‌انتظار کلید توست؛ با یک حرکت برگرد به صدر! 👇`,
      day_5: ({ name, level, pph }) =>
        `📜⚖️ <b>احضاریه رسمی بورس زیرزمینی RatsRace!</b>\n\n۵ روز غیبت برای یک معامله‌گر <b>سطح ${level}</b> با قدرت <code>+${pph}/h</code> خیلی زیاد است ${name}!\n\nهمین الان برگرد، کارت‌هایت را ارتقا بده و به کل کلونی ثابت کن هنوز در مسابقه‌ای! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>پیام ویژه از نگهبان خزانه بزرگ:</b>\n\n«یک هفته گذشت رفیق (${name})... یادت نرود وقتی درهای خزانه بزرگ باز شود، فقط کسانی که هر روز حضور داشته‌اند و امپراتوری‌شان را قوی‌تر کرده‌اند، آماده لحظه بزرگ خواهند بود!»\n\n<code>+${vaultCoins}</code> سکه ذخیره داری؛ همین الان چراغ لانه‌ات را روشن کن! 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>امپراتوری سطح ${level} تو هنوز منتظرت است، ${name}!</b>\n\n۱۴ روز است صدای قدم‌هایت در تالار طلایی نمی‌پچد! رقبا فکر می‌کنند میدان را خالی کرده‌ای.\n\nبرگرد، گردوخاک شنلت را بتکان و تاج‌وتختت را در <b>RatsRace</b> پس بگیر! 👇`,
      day_30: ({ name, level, vaultCoins }) =>
        `🚨🌪️ <b>هشدار ۳۰ روز غیبت — خزانه‌ات را زنده نگه دار!</b>\n\n${name} عزیز، یک ماه کامل از آخرین ورودت گذشته است! حساب <b>سطح ${level}</b> و ذخیره <code>+${vaultCoins}</code> سکه‌ای تو در آستانه راکد شدن است.\n\nفقط ۵ ثانیه وارد شو تا حسابت دوباره فعال شود و از روند رشد جا نمانی: 👇`,
    },
  },

  en: {
    menuSettingLabel: 'Smart Bot Alerts in DM',
    startPlayButton: '👑 Play RatsRace Now',
    inviteFriendsButton: '👥 Invite Friends & Earn',
    playButton: '🚀 Claim Vault & Enter RatsRace',
    channelButton: '📢 Official RatsRace Channel',
    muteButton: '🔕 Mute Reminders',
    unmuteButton: '🔔 Re-enable Reminders',
    mutedToast: '🔕 Automated alerts muted. Re-enable anytime in Settings or via /notify.',
    unmutedToast: '🔔 Smart alerts re-enabled! You will receive vault, daily reset, and referral updates.',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>Welcome, ${name} — you just entered RatsRace!</b>\n\nStart from a humble basement desk, upgrade your skills, and climb all the way to the <b>Level 10 Emperor Crown</b>.\n\n⚡ <b>Mining & Academy</b> — Grow your hourly passive income even while you sleep\n⚔️ <b>Fair League PvP</b> — Duel rivals in your league and win big contracts\n🎯 <b>24h Daily Challenges</b> — Morse Cipher, Riddle, Chart Puzzle & Free Lucky Crate\n🤝 <b>Friends & Communities</b> — Build your squad and earn every time friends level up\n\n🗝️ <i>The grand vault doors remain sealed... its true secret will unlock in due time.</i>\n\n👇 <b>Launch the app now and claim your first coins:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Your 3-Hour Underground Vault is FULL, ${name}!</b>\n\nYour rigs ran at <code>+${pph}/h</code> and <b>+${vaultCoins} coins</b> are overflowing behind the vault door!\n\nPassive mining pauses until you collect. Tap once to empty the safe! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>Urgent Dispatch from Tunnel #1, Boss ${name}!</b>\n\nYour trading terminals have been dark for 24 hours!\n• 🪙 <b>+${vaultCoins} coins</b> sitting unclaimed\n• 🔥 Your <b>Day ${streak} Streak</b> is about to expire\n• 🎁 Today's <b>Free Lucky Box</b> is waiting on your desk!\n\nJump back in before reset: 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rival Traders Are Eyeing Your Level ${level} Seat!</b>\n\n2 days offline, ${name}! Fresh daily challenges (Morse Cipher, Riddle & Exchange Combo) are live, and <code>+${vaultCoins}</code> coins are waiting in your safe.\n\nReturn now and defend your rank! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>Emergency Vault Lock Triggered — 3 Days Away!</b>\n\nHey ${name}, syndicate whales just passed you on the leaderboard while <code>+${vaultCoins} 🪙</code> sits frozen in your safe.\n\nUnlock your vault in one tap and surge back up! 👇`,
      day_5: ({ name, level, pph }) =>
        `📜⚖️ <b>Underground Stock Exchange Summons!</b>\n\n5 days of silence for a <b>Level ${level}</b> shark making <code>+${pph}/h</code>?! Step back in now, ${name}, and prove you still run these tunnels! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>A Note from the Grand Vault Keeper:</b>\n\n"One full week away, ${name}... Remember: when the sealed golden vault finally opens, only those who stayed consistent and grew stronger every day will be ready!"\n\n<code>+${vaultCoins}</code> coins are waiting. Relight your lantern now! 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Your Level ${level} Throne Is Waiting, ${name}!</b>\n\n14 days without your footsteps in the golden halls! Rivals think you surrendered.\n\nCome back and reclaim your crown in <b>RatsRace</b>! 👇`,
      day_30: ({ name, level, vaultCoins }) =>
        `🚨🌪️ <b>30 Days Inactive — Keep Your Empire Alive!</b>\n\n${name}, your <b>Level ${level}</b> account and <code>+${vaultCoins}</code> vault coins have been dormant for a full month!\n\nOpen the app for 5 seconds right now to reactivate your empire: 👇`,
    },
  },

  ru: {
    menuSettingLabel: 'Умные уведомления в боте',
    startPlayButton: '👑 Войти в игру RatsRace',
    inviteFriendsButton: '👥 Пригласить друзей',
    playButton: '🚀 Забрать сейф в RatsRace',
    channelButton: '📢 Официальный канал RatsRace',
    muteButton: '🔕 Отключить уведомления',
    unmuteButton: '🔔 Включить уведомления',
    mutedToast: '🔕 Авто-уведомления отключены. Включить можно в меню или командой /notify.',
    unmutedToast: '🔔 Умные уведомления снова активны!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>Добро пожаловать в RatsRace, ${name}!</b>\n\nНачни с нуля и поднимись до <b>Императора 10 уровня</b>:\n⚡ Пассивный доход и академия карт\n⚔️ Дуэли с равными соперниками в своей лиге\n🎯 Ежедневные задания, шифр Морзе и бесплатный лаки-бокс\n\n🗝️ <i>Тайна Большого Сейфа откроется в свой час...</i>\n👇 <b>Жми ниже и начинай свой путь:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Твой 3-часовой сейф переполнен, ${name}!</b>\n\nДоход <code>+${pph}/ч</code> принёс <b>+${vaultCoins} монет</b>! Майнинг на паузе, пока ты не заберёшь добычу. Заходи на 5 секунд! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>Тревога в Туннеле №1, босс ${name}!</b>\n\nУже 24 часа терминал без присмотра!\n• 🪙 В сейфе ждёт <b>+${vaultCoins} монет</b>\n• 🔥 Серия <b>${streak} дн.</b> под угрозой сгорания\n• 🎁 Бесплатный <b>Лаки-бокс</b> ещё не открыт! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Конкуренты метят на твоё кресло Ур.${level}!</b>\n\n${name}, тебя нет уже 2 дня! Ежедневные испытания и <code>+${vaultCoins}</code> монет уже ждут тебя! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>Аварийная блокировка сейфа — 3 дня тишины!</b>\n\nКиты синдиката обходят тебя в рейтинге, ${name}! Забери <code>+${vaultCoins} 🪙</code> одним нажатием! 👇`,
      day_5: ({ name, level, pph }) =>
        `📜⚖️ <b>Повестка Подземной Биржи RatsRace!</b>\n\n5 дней офлайн для трейдера <b>Ур.${level}</b> (<code>+${pph}/ч</code>) — опасный сигнал, ${name}. Докажи всем, что ты ещё в гонке! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Записка Хранителя Большого Сейфа:</b>\n\n«Прошла неделя, ${name}... Когда двери откроются, готовы будут только самые активные!» Забери <code>+${vaultCoins}</code> монет прямо сейчас! 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Твой трон Ур.${level} ждёт тебя, ${name}!</b>\n\n14 дней тишины! Верни свою корону в <b>RatsRace</b>! 👇`,
      day_30: ({ name, level, vaultCoins }) =>
        `🚨🌪️ <b>30 дней без входа — вернись в игру!</b>\n\n${name}, твой аккаунт <b>Ур.${level}</b> (<code>+${vaultCoins}</code> монет) давно неактивен! Зайди на 5 секунд прямо сейчас: 👇`,
    },
  },

  ar: {
    menuSettingLabel: 'التنبيهات الذكية في البوت',
    startPlayButton: '👑 ابدأ اللعب في RatsRace',
    inviteFriendsButton: '👥 دعوة الأصدقاء والمكافآت',
    playButton: '🚀 اجمع الخزنة وادخل RatsRace',
    channelButton: '📢 قناة RatsRace الرسمية',
    muteButton: '🔕 كتم التنبيهات',
    unmuteButton: '🔔 تفعيل التنبيهات',
    mutedToast: '🔕 تم إيقاف التنبيهات التلقائية. يمكنك تفعيلها بأي وقت عبر /notify.',
    unmutedToast: '🔔 تم تفعيل التنبيهات الذكية بنجاح!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>أهلاً بك يا ${name} في إمبراطورية RatsRace!</b>\n\nابدأ من الصفر، طوّر مهاراتك، وارتقِ حتى عرش <b>الإمبراطور مستوى ١٠</b>:\n⚡ تعدين ذكي وبطاقات أرباح ساعية\n⚔️ معارك عادلة مع منافسين في نفس دوريك\n🎯 تحديات ٢٤ ساعة وصندوق حظ مجاني يومياً\n\n🗝️ <i>أبواب الخزنة الكبرى لا تزال مغلقة... وسرّها سيُكشف في وقته.</i>\n👇 <b>اضغط أدناه وابدأ رحلتك الآن:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>خزنتك ذات الـ3 ساعات امتلأت بالكامل يا ${name}!</b>\n\nبمعدل <code>+${pph}/h</code> لديك الآن <b>+${vaultCoins} عملة</b> جاهزة للجمع! ادخل الآن لئلا يتوقف التعدين 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>نداء عاجل يا قائد ${name}!</b>\n\nغبت ٢٤ ساعة! <b>+${vaultCoins} عملة</b> بانتظارك، وسلسلة <b>${streak} يوم</b> وصندوق الحظ المجاني على وشك الضياع! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>المنافسون يطمعون بمقعدك (المستوى ${level})!</b>\n\nيومان من الغياب يا ${name}! تحديات اليوم و<code>+${vaultCoins}</code> عملة في خزنتك بانتظارك! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>قفل الطوارئ للخزنة بعد ٣ أيام غياب!</b>\n\nحيتان النقابات يتقدمون عليك في التصنيف يا ${name}! اجمع <code>+${vaultCoins} 🪙</code> بلمسة واحدة! 👇`,
      day_5: ({ name, level, pph }) =>
        `📜⚖️ <b>استدعاء رسمي من RatsRace!</b>\n\n٥ أيام غياب لمتداول مستوى <b>${level}</b> (<code>+${pph}/h</code>)؟ عد الآن وأثبت أنك لا تزال في الصدارة! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>رسالة من حارس الخزنة الكبرى:</b>\n\n«مضى أسبوع كامل يا ${name}... فقط الأكثر استمراراً سيكونون مستعدين للحظة الكبرى!» اجمع <code>+${vaultCoins}</code> عملة الآن 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>عرشك في المستوى ${level} ينتظرك يا ${name}!</b>\n\n١٤ يوماً من الصمت! استعد تاجك في <b>RatsRace</b> الآن! 👇`,
      day_30: ({ name, level, vaultCoins }) =>
        `🚨🌪️ <b>٣٠ يوماً من الغياب — أعد تنشيط إمبراطوريتك!</b>\n\nيا ${name}، ادخل لمدة ٥ ثوانٍ الآن لحماية حسابك (المستوى ${level} • <code>+${vaultCoins}</code> عملة): 👇`,
    },
  },

  tr: {
    menuSettingLabel: 'Botta Akıllı Bildirimler',
    startPlayButton: '👑 RatsRace’e Hemen Başla',
    inviteFriendsButton: '👥 Arkadaş Davet Et',
    playButton: '🚀 Kasayı Topla ve RatsRace’e Gir',
    channelButton: '📢 Resmi RatsRace Kanalı',
    muteButton: '🔕 Bildirimleri Sustur',
    unmuteButton: '🔔 Bildirimleri Aç',
    mutedToast: '🔕 Otomatik hatırlatıcılar kapatıldı. /notify ile tekrar açabilirsin.',
    unmutedToast: '🔔 Akıllı bildirimler yeniden aktif!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>RatsRace İmparatorluğuna Hoş Geldin ${name}!</b>\n\nSıfırdan başla, yetenek kartlarını geliştir ve <b>Seviye 10 İmparator Tacına</b> yüksel!\n⚡ Saatlik pasif gelir • ⚔️ Eşit lig PvP düelloları • 🎯 24 saatlik görevler\n🗝️ <i>Büyük kasanın sırrı zamanı gelince açılacak...</i>\n👇 <b>Hemen oyuna gir:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>3 Saatlik Kasan Taştı, ${name}!</b>\n\n<code>+${pph}/s</code> hızla <b>+${vaultCoins} coin</b> birikti! Madenciliğin devam etmesi için hemen topla 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>1 Günlük Sessizlik Uyarısı, Patron ${name}!</b>\n\nMasanda <b>+${vaultCoins} coin</b>, <b>${streak}. gün serin</b> ve <b>Ücretsiz Şans Kutun</b> seni bekliyor! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rakipler Seviye ${level} Koltuğuna Göz Dikti!</b>\n\n2 gündür yoksun ${name}! Günün görevleri ve <code>+${vaultCoins}</code> coin hazır! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Gün Oldu — Kasa Acil Kilitte!</b>\n\nBalinalar ligde seni geçiyor ${name}! <code>+${vaultCoins} 🪙</code> kazancını tek dokunuşla al 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>RatsRace Çağrısı (${name} • Lv.${level})!</b>\n\n5 günlük ayrılık dosyalarını pasife düşürmesin. Hemen dön ve gücünü göster! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Büyük Kasa Muhafızından Not:</b>\n\n"Tam 1 hafta geçti ${name}... Büyük an geldiğinde sadece istikrarlı olanlar hazır olacak!" <code>+${vaultCoins}</code> coin seni bekliyor 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Seviye ${level} Tahtın Seni Bekliyor ${name}!</b>\n\n14 gündür tünellerde sesin yok! Tahtını <b>RatsRace</b>’te geri al! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>30 Gündür Pasifsin — İmparatorluğunu Canlandır!</b>\n\n${name}, <b>Seviye ${level}</b> hesabını aktif tutmak için 5 saniyeliğine giriş yap: 👇`,
    },
  },

  es: {
    menuSettingLabel: 'Alertas Inteligentes del Bot',
    startPlayButton: '👑 Jugar RatsRace Ahora',
    inviteFriendsButton: '👥 Invitar Amigos',
    playButton: '🚀 Vaciar Bóveda en RatsRace',
    channelButton: '📢 Canal Oficial de RatsRace',
    muteButton: '🔕 Silenciar Alertas',
    unmuteButton: '🔔 Activar Alertas',
    mutedToast: '🔕 Recordatorios desactivados. Reactívalos con /notify.',
    unmutedToast: '🔔 ¡Alertas inteligentes activadas!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>¡Bienvenido a RatsRace, ${name}!</b>\n\nEmpieza desde cero, mejora tus cartas y sube hasta la <b>Corona del Nivel 10</b>.\n⚡ Ingresos pasivos por hora • ⚔️ Duelos PvP de tu liga • 🎯 Retos diarios\n🗝️ <i>La gran bóveda aún guarda su secreto...</i>\n👇 <b>Entra ahora y empieza tu ascenso:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>¡Tu bóveda de 3h está LLENA, ${name}!</b>\n\nCon <code>+${pph}/h</code> acumulaste <b>+${vaultCoins} monedas</b>. ¡Recógelas para reactivar la minería! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>¡24h sin actividad, Jefe ${name}!</b>\n\nTienes <b>+${vaultCoins} monedas</b>, tu racha de <b>${streak} días</b> en riesgo y tu <b>Caja Gratis</b> esperando 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>¡Rivales acechan tu puesto Nivel ${level}!</b>\n\n2 días fuera, ${name}. Los retos diarios y <code>+${vaultCoins}</code> monedas te esperan 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>¡3 Días Ausente — Bóveda en Bloqueo!</b>\n\n¡Reclama <code>+${vaultCoins} 🪙</code> ahora, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>¡Citación de RatsRace (Nv.${level})!</b>\n\n5 días desconectado, ${name}. ¡Vuelve y demuestra que sigues en la cima! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Nota del Guardián de la Gran Bóveda:</b>\n\n"Una semana fuera, ${name}... ¡Solo los constantes estarán listos!" Reclama tus <code>+${vaultCoins}</code> monedas 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>¡Tu trono Nivel ${level} te espera, ${name}!</b>\n\n14 días sin verte. ¡Recupera tu corona en <b>RatsRace</b>! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>¡30 días inactivo — Reactiva tu imperio!</b>\n\n${name}, entra 5 segundos para mantener activo tu imperio Nivel ${level}: 👇`,
    },
  },

  pt: {
    menuSettingLabel: 'Alertas Inteligentes no Bot',
    startPlayButton: '👑 Jogar RatsRace Agora',
    inviteFriendsButton: '👥 Convidar Amigos',
    playButton: '🚀 Coletar Cofre no RatsRace',
    channelButton: '📢 Canal Oficial RatsRace',
    muteButton: '🔕 Silenciar Alertas',
    unmuteButton: '🔔 Ativar Alertas',
    mutedToast: '🔕 Lembretes silenciados. Reative com /notify.',
    unmutedToast: '🔔 Alertas inteligentes reativados!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>Bem-vindo ao RatsRace, ${name}!</b>\n\nComece do zero, evolua suas cartas e conquiste a <b>Coroa do Nível 10</b>.\n⚡ Renda passiva por hora • ⚔️ Duelos PvP justos • 🎯 Desafios diários\n🗝️ <i>O grande cofre ainda guarda seu segredo...</i>\n👇 <b>Entre agora e comece sua jornada:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Seu cofre de 3h lotou, ${name}!</b>\n\nCom <code>+${pph}/h</code>, há <b>+${vaultCoins} moedas</b> esperando coleta! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24h longe, Chefe ${name}!</b>\n\n<b>+${vaultCoins} moedas</b>, ofensiva de <b>${streak} dias</b> em risco e <b>Caixa Grátis</b> na mesa! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rivais de olho na sua cadeira Nível ${level}!</b>\n\n2 dias offline, ${name}! Desafios diários e <code>+${vaultCoins}</code> moedas prontos 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Dias Fora — Cofre Travado!</b>\n\nResgate <code>+${vaultCoins} 🪙</code> em um toque, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Convocação RatsRace (Nv.${level})!</b>\n\n5 dias ausente, ${name}. Volte e mostre quem manda! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Recado do Guardião do Grande Cofre:</b>\n\n"1 semana longe, ${name}... A constância faz toda a diferença!" Colete <code>+${vaultCoins}</code> moedas 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Seu trono Nível ${level} espera por você, ${name}!</b>\n\n14 dias fora! Reassuma sua coroa no <b>RatsRace</b>! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>30 dias inativo — Reative seu império!</b>\n\n${name}, entre por 5 segundos para manter seu Nível ${level} ativo: 👇`,
    },
  },

  de: {
    menuSettingLabel: 'Smarte Bot-Benachrichtigungen',
    startPlayButton: '👑 RatsRace jetzt starten',
    inviteFriendsButton: '👥 Freunde einladen',
    playButton: '🚀 Tresor leeren & RatsRace starten',
    channelButton: '📢 Offizieller RatsRace-Kanal',
    muteButton: '🔕 Stummschalten',
    unmuteButton: '🔔 Erinnerungen aktivieren',
    mutedToast: '🔕 Erinnerungen deaktiviert. Mit /notify wieder aktivierbar.',
    unmutedToast: '🔔 Smarte Erinnerungen wieder aktiv!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>Willkommen bei RatsRace, ${name}!</b>\n\nStarte ganz unten, baue dein Imperium auf und steige bis zur <b>Level-10-Krone</b> auf.\n⚡ Passives Stundeneinkommen • ⚔️ Faire Liga-Duelle • 🎯 Tägliche Challenges\n🗝️ <i>Der Große Tresor bleibt noch verschlossen...</i>\n👇 <b>Jetzt starten:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Dein 3h-Tresor ist VOLL, ${name}!</b>\n\nMit <code>+${pph}/h</code> warten <b>+${vaultCoins} Coins</b> auf Abholung! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 Stunden Funkstille, Boss ${name}!</b>\n\n<b>+${vaultCoins} Coins</b>, dein <b>${streak}-Tage-Streak</b> & deine <b>Gratis-Box</b> warten! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rivalen lauern auf deinen Level-${level}-Platz!</b>\n\n2 Tage offline, ${name}! Tägliche Challenges & <code>+${vaultCoins}</code> Coins bereit 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Tage weg — Tresor voll!</b>\n\nHol dir jetzt <code>+${vaultCoins} 🪙</code> mit einem Klick, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>RatsRace Aufruf (Lv.${level})!</b>\n\n5 Tage inaktiv, ${name}. Zeig allen, dass du noch im Rennen bist! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Nachricht vom Tresorwächter:</b>\n\n„Eine Woche weg, ${name}… Beständigkeit zahlt sich aus!“ Hol dir <code>+${vaultCoins}</code> Coins 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Dein Level-${level}-Thron wartet, ${name}!</b>\n\n14 Tage Stille! Hol dir deine Krone in <b>RatsRace</b> zurück! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>30 Tage offline — Reaktiviere dein Imperium!</b>\n\n${name}, öffne kurz die App, um dein Level-${level}-Konto aktiv zu halten: 👇`,
    },
  },

  fr: {
    menuSettingLabel: 'Alertes Intelligentes du Bot',
    startPlayButton: '👑 Jouer à RatsRace',
    inviteFriendsButton: '👥 Inviter des amis',
    playButton: '🚀 Vider le Coffre sur RatsRace',
    channelButton: '📢 Chaîne Officielle RatsRace',
    muteButton: '🔕 Désactiver rappels',
    unmuteButton: '🔔 Réactiver rappels',
    mutedToast: '🔕 Rappels désactivés. Réactivez-les avec /notify.',
    unmutedToast: '🔔 Alertes intelligentes réactivées !',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>Bienvenue dans RatsRace, ${name} !</b>\n\nPars de zéro, améliore tes cartes et grimpe jusqu’à la <b>Couronne Niveau 10</b>.\n⚡ Revenu horaire passif • ⚔️ Duels PvP de ta ligue • 🎯 Défis 24h\n🗝️ <i>Le Grand Coffre garde encore son mystère...</i>\n👇 <b>Entre maintenant et lance ton ascension :</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Ton coffre de 3h déborde, ${name} !</b>\n\nÀ <code>+${pph}/h</code>, <b>+${vaultCoins} pièces</b> t’attendent ! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24h d’absence, Boss ${name} !</b>\n\n<b>+${vaultCoins} pièces</b>, ta série de <b>${streak}j</b> et ta <b>Boîte Gratuite</b> t’attendent ! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Des rivaux visent ton siège Niveau ${level} !</b>\n\n2 jours absent, ${name} ! Défis du jour et <code>+${vaultCoins}</code> pièces prêts 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Jours Absent — Coffre Plein !</b>\n\nRécupère <code>+${vaultCoins} 🪙</code> en un clic, ${name} ! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Appel de RatsRace (Niv.${level}) !</b>\n\n5 jours hors-ligne, ${name}. Reviens prouver qui dirige ! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Message du Gardien du Grand Coffre :</b>\n\n« Une semaine déjà, ${name}… La régularité fait la différence ! » Réclame <code>+${vaultCoins}</code> pièces 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Ton trône Niv.${level} t’attend, ${name} !</b>\n\n14 jours d’absence ! Reprends ta couronne sur <b>RatsRace</b> ! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>30 jours inactif — Réactive ton empire !</b>\n\n${name}, ouvre l’app 5 secondes pour garder ton empire Niv.${level} actif : 👇`,
    },
  },

  hi: {
    menuSettingLabel: 'बॉट स्मार्ट अलर्ट (DM)',
    startPlayButton: '👑 RatsRace अभी खेलें',
    inviteFriendsButton: '👥 दोस्तों को बुलाएं',
    playButton: '🚀 तिजोरी खाली करें • RatsRace खोलें',
    channelButton: '📢 आधिकारिक RatsRace चैनल',
    muteButton: '🔕 रिमाइंडर बंद करें',
    unmuteButton: '🔔 रिमाइंडर चालू करें',
    mutedToast: '🔕 ऑटो अलर्ट बंद हैं। /notify से फिर चालू करें।',
    unmutedToast: '🔔 स्मार्ट अलर्ट फिर से चालू हैं!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>RatsRace साम्राज्य में स्वागत है, ${name}!</b>\n\nशून्य से शुरुआत करें, स्किल कार्ड बढ़ाएं और <b>लेवल 10 सम्राट</b> बनें।\n⚡ प्रति घंटा पैसिव कमाई • ⚔️ लीग PvP बैटल • 🎯 डेली चैलेंज\n🗝️ <i>बड़ी तिजोरी का राज़ सही समय पर खुलेगा...</i>\n👇 <b>अभी गेम शुरू करें:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>आपकी 3-घंटे की तिजोरी भर गई है, ${name}!</b>\n\n<code>+${pph}/h</code> की रफ़्तार से <b>+${vaultCoins} कॉइन्स</b> तैयार हैं! अभी क्लेम करें 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 घंटे से लॉगिन नहीं हुआ, बॉस ${name}!</b>\n\n<b>+${vaultCoins} कॉइन्स</b>, <b>${streak}-दिन स्ट्रीक</b> और <b>फ़्री लकी बॉक्स</b> इंतज़ार कर रहे हैं! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>प्रतिद्वंद्वी आपकी Level ${level} कुर्सी पर नज़र रखे हैं!</b>\n\n2 दिन ऑफ़लाइन, ${name}! आज के चैलेंज और <code>+${vaultCoins}</code> कॉइन्स तैयार हैं 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 दिन की अनुपस्थिति — तिजोरी भरी है!</b>\n\nएक टैप में <code>+${vaultCoins} 🪙</code> क्लेम करें, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>RatsRace कॉल (Lv.${level})!</b>\n\n5 दिन से ऑफ़लाइन, ${name}। अभी लौटें और अपनी ताकत दिखाएं! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>तिजोरी रक्षक का संदेश:</b>\n\n"1 हफ़्ता बीत गया ${name}... नियमित खिलाड़ी ही बड़े पल के लिए तैयार होंगे!" <code>+${vaultCoins}</code> कॉइन्स लें 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>आपका Level ${level} सिंहासन इंतज़ार कर रहा है, ${name}!</b>\n\n14 दिन बीत गए! <b>RatsRace</b> में लौट आएं! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>30 दिन से इनएक्टिव — अपना साम्राज्य सक्रिय करें!</b>\n\n${name}, अपना Level ${level} अकाउंट सक्रिय रखने के लिए अभी 5 सेकंड के लिए खोलें: 👇`,
    },
  },

  uz: {
    menuSettingLabel: 'Botda aqlli bildirishnomalar',
    startPlayButton: '👑 RatsRace o‘yinini boshlash',
    inviteFriendsButton: '👥 Do‘stlarni taklif qilish',
    playButton: '🚀 Xazinani olish • RatsRace',
    channelButton: '📢 Rasmiy RatsRace kanali',
    muteButton: '🔕 Eslatmani o‘chirish',
    unmuteButton: '🔔 Eslatmani yoqish',
    mutedToast: '🔕 Avtomatik eslatmalar o‘chirildi. /notify orqali yoqishingiz mumkin.',
    unmutedToast: '🔔 Aqlli bildirishnomalar yana faol!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>RatsRace imperiyasiga xush kelibsiz, ${name}!</b>\n\nNoldan boshlang, mahorat kartalarini oshiring va <b>10-daraja Imperator</b> tojiga ko‘tariling.\n⚡ Soatlik daromad • ⚔️ Teng liga janglari • 🎯 Kunlik vazifalar\n🗝️ <i>Katta xazina siri o‘z vaqtida ochiladi...</i>\n👇 <b>Hoziroq o‘yinni oching:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>3 soatlik xazinangiz to‘ldi, ${name}!</b>\n\n<code>+${pph}/soat</code> tezlikda <b>+${vaultCoins} tanga</b> yig‘ildi! Hoziroq oling 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 soatdan beri kirmadingiz, Boss ${name}!</b>\n\n<b>+${vaultCoins} tanga</b>, <b>${streak}-kunlik strik</b> va <b>Bepul Omad Qutisi</b> kutmoqda! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Raqiblar ${level}-darajali o‘rningizni ko‘zlamoqda!</b>\n\n2 kun kirmadingiz, ${name}! Kunlik vazifalar va <code>+${vaultCoins}</code> tanga tayyor 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 kunlik tanaffus — Xazina to‘ldi!</b>\n\nBir bosishda <code>+${vaultCoins} 🪙</code> tangani yig‘ib oling, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>RatsRace chaqiruvi (Lv.${level})!</b>\n\n5 kunlik sukunat, ${name}. Hoziroq qaytib yetakchiligingizni ko‘rsating! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Katta Xazina qo‘riqchisidan xat:</b>\n\n"1 hafta o‘tdi, ${name}... Har kuni rivojlanadiganlar g‘olib bo‘ladi!" <code>+${vaultCoins}</code> tangani oling 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>${level}-darajali taxtingiz sizni kutmoqda, ${name}!</b>\n\n14 kun o‘tdi! <b>RatsRace</b>ga qayting! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>30 kun nofaolsiz — imperiyangizni faollashtiring!</b>\n\n${name}, ${level}-darajali hisobingizni faol saqlash uchun 5 soniyaga kiring: 👇`,
    },
  },

  uk: {
    menuSettingLabel: 'Розумні сповіщення в боті',
    startPlayButton: '👑 Грати в RatsRace',
    inviteFriendsButton: '👥 Запросити друзів',
    playButton: '🚀 Забрати сейф у RatsRace',
    channelButton: '📢 Офіційний канал RatsRace',
    muteButton: '🔕 Вимкнути сповіщення',
    unmuteButton: '🔔 Увімкнути сповіщення',
    mutedToast: '🔕 Автоматичні сповіщення вимкнено. Увімкнути можна через /notify.',
    unmutedToast: '🔔 Розумні сповіщення знову активні!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>Ласкаво просимо до RatsRace, ${name}!</b>\n\nПочни з нуля, прокачуй картки й піднімися до <b>Корони 10 рівня</b>.\n⚡ Пасивний дохід • ⚔️ Дуелі у своїй лізі • 🎯 Щоденні випробування\n🗝️ <i>Таємниця Великого Сейфа відкриється свого часу...</i>\n👇 <b>Запускай гру просто зараз:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Твій 3-годинний сейф переповнений, ${name}!</b>\n\nЗ доходом <code>+${pph}/год</code> накопичено <b>+${vaultCoins} монет</b>! Забери зараз 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 години без входу, босе ${name}!</b>\n\nНа тебе чекають <b>+${vaultCoins} монет</b>, серія <b>${streak} дн.</b> та <b>Безкоштовний Бокс</b>! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Конкуренти зазіхають на твоє крісло Рів.${level}!</b>\n\n2 дні офлайн, ${name}! Щоденні завдання та <code>+${vaultCoins}</code> монет вже чекають 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 дні тиші — Сейф переповнений!</b>\n\nЗабери <code>+${vaultCoins} 🪙</code> одним дотиком, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Виклик RatsRace (Рів.${level})!</b>\n\n5 днів без угод, ${name}. Повернись і покажи клас! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Лист Охоронця Великого Сейфа:</b>\n\n«Минув тиждень, ${name}... Постійність приносить найбільшу силу!» Забери <code>+${vaultCoins}</code> монет 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Твій трон Рів.${level} чекає на тебе, ${name}!</b>\n\n14 днів тиші! Поверни свою корону у <b>RatsRace</b>! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>30 днів без входу — повернись до імперії!</b>\n\n${name}, зайди на 5 секунд, щоб зберегти активність Рів.${level}: 👇`,
    },
  },

  id: {
    menuSettingLabel: 'Notifikasi Pintar di Bot',
    startPlayButton: '👑 Main RatsRace Sekarang',
    inviteFriendsButton: '👥 Undang Teman',
    playButton: '🚀 Klaim Brankas & Buka RatsRace',
    channelButton: '📢 Channel Resmi RatsRace',
    muteButton: '🔕 Bisukan Pengingat',
    unmuteButton: '🔔 Aktifkan Pengingat',
    mutedToast: '🔕 Pengingat otomatis dimatikan. Aktifkan lagi via /notify.',
    unmutedToast: '🔔 Notifikasi pintar aktif kembali!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>Selamat datang di RatsRace, ${name}!</b>\n\nMulai dari nol, tingkatkan kartu keahlian, dan raih <b>Mahkota Kaisar Level 10</b>.\n⚡ Pendapatan pasif per jam • ⚔️ Duel PvP se-liga • 🎯 Tantangan 24 jam\n🗝️ <i>Rahasia Brankas Besar akan terungkap pada waktunya...</i>\n👇 <b>Masuk sekarang dan mulai perjalananmu:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Brankas 3 Jam Kamu PENUH, ${name}!</b>\n\nDengan <code>+${pph}/jam</code>, ada <b>+${vaultCoins} koin</b> siap diklaim! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 Jam Offline, Bos ${name}!</b>\n\n<b>+${vaultCoins} koin</b>, streak <b>Hari ke-${streak}</b> & <b>Kotak Hoki Gratis</b> menunggumu! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rival Mengincar Kursi Level ${level} Milikmu!</b>\n\n2 hari offline, ${name}! Tantangan harian & <code>+${vaultCoins}</code> koin siap diambil 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Hari Absen — Brankas Penuh!</b>\n\nKlaim <code>+${vaultCoins} 🪙</code> dalam satu ketukan, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Panggilan RatsRace (Lv.${level})!</b>\n\n5 hari menghilang, ${name}. Kembali sekarang & buktikan nyalimu! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Pesan Penjaga Brankas Besar:</b>\n\n"Sudah 1 minggu, ${name}... Hanya yang konsisten yang siap saat momen besar tiba!" Ambil <code>+${vaultCoins}</code> koin 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Takhta Level ${level} Menunggumu, ${name}!</b>\n\n14 hari sepi! Rebut kembali mahkotamu di <b>RatsRace</b>! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>30 Hari Tidak Aktif — Aktifkan Kembali!</b>\n\n${name}, masuk 5 detik sekarang agar akun Level ${level} tetap aktif: 👇`,
    },
  },

  zh: {
    menuSettingLabel: '机器人智能提醒 (私聊)',
    startPlayButton: '👑 立即进入 RatsRace',
    inviteFriendsButton: '👥 邀请好友赢奖励',
    playButton: '🚀 领取金库并进入 RatsRace',
    channelButton: '📢 RatsRace 官方频道',
    muteButton: '🔕 关闭提醒',
    unmuteButton: '🔔 开启提醒',
    mutedToast: '🔕 自动提醒已关闭，可随时发送 /notify 重新开启。',
    unmutedToast: '🔔 智能提醒已重新开启！',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>欢迎来到 RatsRace 帝国，${name}！</b>\n\n从地下室起步，升级技能卡牌，一路登顶 <b>10 级皇冠之巅</b>。\n⚡ 每小时被动收益 • ⚔️ 同联赛公平对决 • 🎯 每日挑战与免费盲盒\n🗝️ <i>大金库的秘密终将在合适时刻揭晓……</i>\n👇 <b>点击下方立即开启你的崛起之路：</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>你的 3 小时金库已满载，${name}！</b>\n\n当前算力 <code>+${pph}/h</code>，已有 <b>+${vaultCoins} 金币</b>等待领取！一键收割继续挖矿 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>紧急通报，老板 ${name}！</b>\n\n你已离线 24 小时！<b>+${vaultCoins} 金币</b>待领、<b>第 ${streak} 天连签</b>即将中断，今日<b>免费盲盒</b>还在等你！👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>对手正觊觎你的 Lv.${level} 席位！</b>\n\n离线 2 天了 ${name}！每日挑战与 <code>+${vaultCoins}</code> 金币等你拿 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>离线 3 天 — 金库已满！</b>\n\n大户正在排行榜反超你，${name}！立即领取 <code>+${vaultCoins} 🪙</code> 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>RatsRace 召唤 (Lv.${level})！</b>\n\n5 天未现身，${name}，快回来守住你的席位！👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>大金库守卫来信：</b>\n\n“整整一周了，${name}……唯有持续成长的人，才能迎接盛大时刻！” 速领 <code>+${vaultCoins}</code> 金币 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>你的 Lv.${level} 王座还在等你，${name}！</b>\n\n14 天未见身影！快回 <b>RatsRace</b> 重登巅峰！👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>已离线 30 天 — 唤醒你的帝国！</b>\n\n${name}，只需进入游戏 5 秒，即可重新激活你的 Lv.${level} 账号：👇`,
    },
  },

  ko: {
    menuSettingLabel: '봇 스마트 알림 (DM)',
    startPlayButton: '👑 RatsRace 지금 시작하기',
    inviteFriendsButton: '👥 친구 초대하고 보너스 받기',
    playButton: '🚀 금고 수령 & RatsRace 입장',
    channelButton: '📢 RatsRace 공식 채널',
    muteButton: '🔕 알림 끄기',
    unmuteButton: '🔔 알림 켜기',
    mutedToast: '🔕 자동 알림이 꺼졌습니다. /notify로 언제든 다시 켤 수 있습니다.',
    unmutedToast: '🔔 스마트 알림이 다시 활성화되었습니다!',
    welcomeStartHtml: ({ name }) =>
      `👑 <b>RatsRace 제국에 오신 것을 환영합니다, ${name}!</b>\n\n지하실에서 시작해 스킬 카드를 성장시키고 <b>레벨 10 황제의 왕관</b>에 오르세요.\n⚡ 시간당 자동 수익 • ⚔️ 같은 리그 공정 PvP • 🎯 24시간 데일리 챌린지\n🗝️ <i>거대한 금고의 비밀은 때가 되면 열립니다...</i>\n👇 <b>지금 입장해 첫 발을 내디디세요:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>3시간 금고가 가득 찼습니다, ${name}!</b>\n\n<code>+${pph}/h</code> 속도로 <b>+${vaultCoins} 코인</b>이 쌓였습니다! 지금 수령해 채굴을 이어가세요 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>긴급 보고, 보스 ${name}!</b>\n\n24시간 부재 중입니다! <b>+${vaultCoins} 코인</b>, <b>${streak}일 연속 출석</b>, 그리고 오늘의 <b>무료 럭키박스</b>가 기다립니다! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>라이벌들이 당신의 Lv.${level} 자리를 노립니다!</b>\n\n이틀째 오프라인입니다, ${name}! 오늘의 챌린지와 <code>+${vaultCoins}</code> 코인을 챙기세요 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3일 부재 — 금고가 가득 찼습니다!</b>\n\n원터치로 <code>+${vaultCoins} 🪙</code> 수령하기, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>RatsRace 호출 (Lv.${level})!</b>\n\n5일간의 침묵을 깨고 지금 돌아와 건재함을 증명하세요, ${name}! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>대금고 지기의 편지:</b>\n\n"일주일이 지났군요, ${name}... 매일 강해지는 플레이어만이 결정적 순간을 맞이합니다!" <code>+${vaultCoins}</code> 코인 수령 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>당신의 Lv.${level} 왕좌가 기다립니다, ${name}!</b>\n\n14일간의 공백! <b>RatsRace</b>에서 왕좌를 되찾으세요! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>30일 미접속 — 제국을 다시 깨우세요!</b>\n\n${name}님, 단 5초만 접속해 Lv.${level} 계정을 활성화하세요: 👇`,
    },
  },
};

export function getRetentionMenuSettingLabel(lang: string | null | undefined): string {
  const code = normalizeLanguageCode(lang, 'fa');
  return LOCALIZED_PACKS[code].menuSettingLabel;
}

export function getRetentionCallbackFeedback(
  lang: string | null | undefined,
  action: 'mute' | 'unmute'
): {
  text: string;
  playButtonLabel: string;
  toggleButtonLabel: string;
  toggleCallbackData: string;
} {
  const code = normalizeLanguageCode(lang, 'fa');
  const pack = LOCALIZED_PACKS[code];
  if (action === 'mute') {
    return {
      text: pack.mutedToast,
      playButtonLabel: pack.startPlayButton,
      toggleButtonLabel: pack.unmuteButton,
      toggleCallbackData: 'retention_unmute',
    };
  }
  return {
    text: pack.unmutedToast,
    playButtonLabel: pack.startPlayButton,
    toggleButtonLabel: pack.muteButton,
    toggleCallbackData: 'retention_mute',
  };
}

export function buildLocalizedWelcomeStartPayload(params: {
  displayName: string;
  lang?: string | null;
  appUrl: string;
  officialChannelHandle?: string;
}): {
  text: string;
  parse_mode: 'HTML';
  reply_markup?: Record<string, unknown>;
} {
  const code = normalizeLanguageCode(params.lang, 'fa');
  const pack = LOCALIZED_PACKS[code];
  const safeName = escapeTelegramHtml(params.displayName || 'Racer');
  const cleanAppUrl = (params.appUrl || '').trim().replace(/\/+$/, '');

  // Clean high-converting inline buttons ONLY (zero "secret code channel" button!)
  const inlineKeyboard: Array<Array<Record<string, unknown>>> = [];
  if (cleanAppUrl && /^https:\/\//i.test(cleanAppUrl)) {
    const sep = cleanAppUrl.includes('?') ? '&' : '?';
    inlineKeyboard.push([
      {
        text: pack.startPlayButton,
        web_app: { url: cleanAppUrl },
      },
    ]);
    inlineKeyboard.push([
      {
        text: pack.inviteFriendsButton,
        web_app: { url: `${cleanAppUrl}${sep}open_tab=friends` },
      },
    ]);
  }

  return {
    text: pack.welcomeStartHtml({ name: safeName }),
    parse_mode: 'HTML',
    ...(inlineKeyboard.length > 0 ? { reply_markup: { inline_keyboard: inlineKeyboard } } : {}),
  };
}

export function buildRetentionTelegramMessagePayload(params: {
  player: RetentionPlayerSnapshot;
  stageId: RetentionStageId;
  appUrl: string;
  officialChannelHandle?: string;
  botUsername?: string;
}): {
  text: string;
  parse_mode: 'HTML';
  reply_markup: { inline_keyboard: Array<Array<Record<string, unknown>>> };
} {
  const code = normalizeLanguageCode(params.player.lang, 'fa');
  const pack = LOCALIZED_PACKS[code];
  const rawName =
    params.player.displayName?.trim() ||
    params.player.username?.replace(/^@/, '').trim() ||
    'Racer';
  const safeName = escapeTelegramHtml(rawName);
  const level = Math.max(1, Math.min(10, Math.floor(params.player.level || 1)));
  const safePphNum = Math.max(1_200, Math.floor(params.player.profitPerHour || level * 5_000));
  const vaultCoinsNum = Math.max(5_000, safePphNum * 3);
  const pph = formatCompactNotificationCoins(safePphNum);
  const vaultCoins = formatCompactNotificationCoins(vaultCoinsNum);
  const streak = Math.max(1, Math.floor(params.player.streakDay || 1));

  const templateFn = pack.stagesHtml[params.stageId] || pack.stagesHtml.day_1;
  const text = templateFn({
    name: safeName,
    level,
    pph,
    vaultCoins,
    streak,
  });

  const inlineKeyboard: Array<Array<Record<string, unknown>>> = [];
  const cleanAppUrl = (params.appUrl || '').trim().replace(/\/+$/, '');
  const cleanBot = (params.botUsername || '@RatsRaceBot').replace(/^@/, '').trim();

  if (cleanAppUrl && /^https:\/\//i.test(cleanAppUrl)) {
    const sep = cleanAppUrl.includes('?') ? '&' : '?';
    inlineKeyboard.push([
      {
        text: pack.playButton,
        web_app: { url: `${cleanAppUrl}${sep}from_retention=${params.stageId}` },
      },
    ]);
  } else if (cleanBot) {
    inlineKeyboard.push([
      {
        text: pack.playButton,
        url: `https://t.me/${cleanBot}`,
      },
    ]);
  }

  // Row 2: Clean 1-tap mute button (never pushes any secret-code channel)
  inlineKeyboard.push([
    {
      text: pack.muteButton,
      callback_data: 'retention_mute',
    },
  ]);

  return {
    text,
    parse_mode: 'HTML',
    reply_markup: { inline_keyboard: inlineKeyboard },
  };
}

export function evaluateDueRetentionStage(params: {
  nowMs: number;
  lastActiveMs: number;
  lastNotifiedStage: number;
  lastNotifiedAtMs: number;
  notificationsEnabled: boolean;
  botDmReachable: boolean;
  status: string;
  include3HourStage?: boolean;
}): RetentionStageSpec | null {
  if (!params.notificationsEnabled || !params.botDmReachable) return null;
  if (params.status === 'banned') return null;
  if (!Number.isFinite(params.lastActiveMs) || params.lastActiveMs <= 0) return null;

  const offlineMs = params.nowMs - params.lastActiveMs;
  if (offlineMs < 3.5 * 3600 * 1000) return null;

  if (
    params.lastNotifiedAtMs > 0 &&
    params.nowMs - params.lastNotifiedAtMs < MIN_COOLDOWN_BETWEEN_RETENTION_STAGES_MS
  ) {
    return null;
  }

  const offlineHours = offlineMs / 3_600_000;
  const include3h = params.include3HourStage !== false;

  // Pick the highest stage reached so far so returning-after-downtime never sends stale earlier stages
  let matchedStage: RetentionStageSpec | null = null;
  for (const stage of RETENTION_STAGES) {
    if (stage.stageNumber === 1 && !include3h) continue;
    if (offlineHours >= stage.thresholdHours) {
      matchedStage = stage;
    }
  }

  if (!matchedStage) return null;
  if (matchedStage.stageNumber <= (params.lastNotifiedStage || 0)) {
    return null;
  }

  return matchedStage;
}

// ============================================================================
// LOCALIZED REFERRAL JOIN & LEVEL-UP TELEGRAM BOT DM NOTIFICATIONS (15 LANGS)
// ============================================================================

interface ReferralNotificationLocalePack {
  openFriendsBtn: string;
  joinedHtml: (p: {
    inviterName: string;
    friendLabel: string;
    bonusCoins: string;
    totalReferrals: number;
    isPremium: boolean;
  }) => string;
  levelUpHtml: (p: {
    friendLabel: string;
    newLevel: number;
    bonusCoins: string;
  }) => string;
}

const REFERRAL_NOTIFICATION_PACKS: Record<LanguageCode, ReferralNotificationLocalePack> = {
  fa: {
    openFriendsBtn: '👥 مشاهده دوستان و دریافت پاداش',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>خبر عالی ${inviterName}! یک دوست جدید وارد کلونی تو شد!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (تلگرام پرمیوم)' : ''} با لینک دعوت اختصاصی تو وارد <b>RatsRace</b> شد.\n🪙 پاداش دعوت آماده دریافت: <b>+${bonusCoins} سکه</b>\n👥 مجموع اعضای سندیکای تو: <b>${totalReferrals} نفر</b>\n\n💡 هر بار که دوستت سطحش را ارتقا دهد، دوباره جایزه جدید برای تو واریز می‌شود!\n👇 همین الان وارد بخش <b>دوستان</b> شو و جایزه‌ات را دریافت کن:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>رفیق کلونی‌ات ارتقا سطح داد!</b>\n\n👤 <b>${friendLabel}</b> به <b>سطح ${newLevel}</b> رسید!\n🪙 پاداش جدید سندیکا برای تو: <b>+${bonusCoins} سکه</b>\n\n👇 وارد بخش <b>دوستان</b> شو و پاداش ارتقا را برداشت کن:`,
  },
  en: {
    openFriendsBtn: '👥 Open Friends & Claim Bonus',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>Great news ${inviterName}! A new friend joined your colony!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Telegram Premium)' : ''} joined <b>RatsRace</b> using your invite link.\n🪙 Referral bonus ready: <b>+${bonusCoins} coins</b>\n👥 Total colony members: <b>${totalReferrals}</b>\n\n💡 You will earn extra bonuses every time your friend levels up!\n👇 Open the <b>Friends</b> tab now to claim your reward:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>Your friend just leveled up!</b>\n\n👤 <b>${friendLabel}</b> reached <b>Level ${newLevel}</b>!\n🪙 New syndicate bonus ready: <b>+${bonusCoins} coins</b>\n\n👇 Open <b>Friends</b> to collect your reward:`,
  },
  ru: {
    openFriendsBtn: '👥 Открыть друзей и забрать бонус',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>Отличные новости, ${inviterName}! Новый друг присоединился к твоей колонии!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} вошёл в <b>RatsRace</b> по твоей ссылке.\n🪙 Бонус готов к получению: <b>+${bonusCoins} монет</b>\n👥 Всего друзей в синдикате: <b>${totalReferrals}</b>\n\n👇 Открой вкладку <b>Друзья</b> и забери награду:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>Твой друг повысил уровень!</b>\n\n👤 <b>${friendLabel}</b> достиг <b>Уровня ${newLevel}</b>!\n🪙 Твой бонус: <b>+${bonusCoins} монет</b>\n\n👇 Забери награду во вкладке <b>Друзья</b>:`,
  },
  ar: {
    openFriendsBtn: '👥 افتح الأصدقاء واستلم المكافأة',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>خبر رائع يا ${inviterName}! انضم صديق جديد إلى مستعمرتك!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (تيليجرام بريميوم)' : ''} انضم إلى <b>RatsRace</b> عبر رابط دعوتك.\n🪙 مكافأة الدعوة الجاهزة: <b>+${bonusCoins} عملة</b>\n👥 إجمالي أصدقائك: <b>${totalReferrals}</b>\n\n👇 افتح قسم <b>الأصدقاء</b> الآن لاستلام مكافأتك:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>ارتقى صديقك إلى مستوى جديد!</b>\n\n👤 <b>${friendLabel}</b> وصل إلى <b>المستوى ${newLevel}</b>!\n🪙 مكافأتك الجديدة: <b>+${bonusCoins} عملة</b>\n\n👇 افتح <b>الأصدقاء</b> لاستلام المكافأة:`,
  },
  tr: {
    openFriendsBtn: '👥 Arkadaşları Aç ve Ödülü Al',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>Harika haber ${inviterName}! Kolonine yeni bir arkadaş katıldı!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} davet linkinle <b>RatsRace</b>’e katıldı.\n🪙 Hazır davet bonusu: <b>+${bonusCoins} coin</b>\n👥 Toplam davetlin: <b>${totalReferrals}</b>\n\n👇 Ödülünü almak için <b>Arkadaşlar</b> sekmesini aç:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>Arkadaşın seviye atladı!</b>\n\n👤 <b>${friendLabel}</b> <b>Seviye ${newLevel}</b> oldu!\n🪙 Yeni bonusun: <b>+${bonusCoins} coin</b>\n\n👇 Ödülü toplamak için <b>Arkadaşlar</b> sekmesine gir:`,
  },
  es: {
    openFriendsBtn: '👥 Ver Amigos y Reclamar Bono',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>¡Buenas noticias ${inviterName}! ¡Un nuevo amigo se unió a tu colonia!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} entró en <b>RatsRace</b> con tu enlace.\n🪙 Bono listo: <b>+${bonusCoins} monedas</b>\n👥 Total de amigos: <b>${totalReferrals}</b>\n\n👇 Abre <b>Amigos</b> para reclamar tu premio:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>¡Tu amigo subió de nivel!</b>\n\n👤 <b>${friendLabel}</b> llegó al <b>Nivel ${newLevel}</b>.\n🪙 Nuevo bono: <b>+${bonusCoins} monedas</b>\n\n👇 Abre <b>Amigos</b> para cobrarlo:`,
  },
  fr: {
    openFriendsBtn: '👥 Ouvrir Amis et Réclamer',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>Bonne nouvelle ${inviterName} ! Un nouvel ami a rejoint ta colonie !</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} a rejoint <b>RatsRace</b> via ton lien.\n🪙 Bonus prêt : <b>+${bonusCoins} pièces</b>\n👥 Total d'amis : <b>${totalReferrals}</b>\n\n👇 Ouvre <b>Amis</b> pour récupérer ta récompense :`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>Ton ami a monté de niveau !</b>\n\n👤 <b>${friendLabel}</b> a atteint le <b>Niveau ${newLevel}</b> !\n🪙 Nouveau bonus : <b>+${bonusCoins} pièces</b>\n\n👇 Ouvre <b>Amis</b> pour le réclamer :`,
  },
  de: {
    openFriendsBtn: '👥 Freunde öffnen & Bonus holen',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>Tolle Neuigkeiten ${inviterName}! Ein neuer Freund ist deiner Kolonie beigetreten!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} ist über deinen Link bei <b>RatsRace</b> gestartet.\n🪙 Bereiter Bonus: <b>+${bonusCoins} Münzen</b>\n👥 Freunde gesamt: <b>${totalReferrals}</b>\n\n👇 Öffne <b>Freunde</b> und hol dir deine Belohnung:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>Dein Freund ist im Level aufgestiegen!</b>\n\n👤 <b>${friendLabel}</b> hat <b>Level ${newLevel}</b> erreicht!\n🪙 Neuer Bonus: <b>+${bonusCoins} Münzen</b>\n\n👇 Öffne <b>Freunde</b> zum Abholen:`,
  },
  pt: {
    openFriendsBtn: '👥 Abrir Amigos e Resgatar Bônus',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>Ótima notícia ${inviterName}! Um novo amigo entrou na sua colônia!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} entrou no <b>RatsRace</b> pelo seu convite.\n🪙 Bônus disponível: <b>+${bonusCoins} moedas</b>\n👥 Total de amigos: <b>${totalReferrals}</b>\n\n👇 Abra <b>Amigos</b> agora para resgatar:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>Seu amigo subiu de nível!</b>\n\n👤 <b>${friendLabel}</b> chegou ao <b>Nível ${newLevel}</b>!\n🪙 Novo bônus: <b>+${bonusCoins} moedas</b>\n\n👇 Abra <b>Amigos</b> para coletar:`,
  },
  uk: {
    openFriendsBtn: '👥 Відкрити друзів і забрати бонус',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>Чудова новина, ${inviterName}! Новий друг приєднався до твоєї колонії!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} зайшов у <b>RatsRace</b> за твоїм посиланням.\n🪙 Бонус готовий: <b>+${bonusCoins} монет</b>\n👥 Усього друзів: <b>${totalReferrals}</b>\n\n👇 Відкрий <b>Друзі</b> та забери нагороду:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>Твій друг підвищив рівень!</b>\n\n👤 <b>${friendLabel}</b> досяг <b>Рівня ${newLevel}</b>!\n🪙 Новий бонус: <b>+${bonusCoins} монет</b>\n\n👇 Відкрий <b>Друзі</b> щоб забрати:`,
  },
  uz: {
    openFriendsBtn: "👥 Do'stlarni ochish va bonus olish",
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>Ajoyib xabar, ${inviterName}! Koloniyangizga yangi do'st qo'shildi!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} sizning havolangiz orqali <b>RatsRace</b> o'yiniga kirdi.\n🪙 Tayyor bonus: <b>+${bonusCoins} tanga</b>\n👥 Jami do'stlar: <b>${totalReferrals}</b>\n\n👇 Mukofotni olish uchun <b>Do'stlar</b> bo'limini oching:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>Do'stingiz yangi darajaga ko'tarildi!</b>\n\n👤 <b>${friendLabel}</b> <b>${newLevel}-darajaga</b> yetdi!\n🪙 Yangi bonus: <b>+${bonusCoins} tanga</b>\n\n👇 Olish uchun <b>Do'stlar</b> bo'limini oching:`,
  },
  hi: {
    openFriendsBtn: '👥 दोस्त देखें और बोनस लें',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>बधाई हो ${inviterName}! एक नया दोस्त आपकी कॉलोनी में शामिल हुआ!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} आपके लिंक से <b>RatsRace</b> में जुड़ा।\n🪙 रेफरल बोनस तैयार: <b>+${bonusCoins} कॉइन्स</b>\n👥 कुल दोस्त: <b>${totalReferrals}</b>\n\n👇 अभी <b>दोस्त</b> टैब खोलें और इनाम पाएं:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>आपके दोस्त ने नया लेवल हासिल किया!</b>\n\n👤 <b>${friendLabel}</b> <b>लेवल ${newLevel}</b> पर पहुंच गया!\n🪙 नया बोनस: <b>+${bonusCoins} कॉइन्स</b>\n\n👇 इनाम लेने के लिए <b>दोस्त</b> खोलें:`,
  },
  id: {
    openFriendsBtn: '👥 Buka Teman & Klaim Bonus',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>Kabar baik ${inviterName}! Teman baru bergabung ke koloni kamu!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} masuk <b>RatsRace</b> lewat link undanganmu.\n🪙 Bonus siap diklaim: <b>+${bonusCoins} koin</b>\n👥 Total teman: <b>${totalReferrals}</b>\n\n👇 Buka tab <b>Teman</b> sekarang untuk klaim hadiah:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>Temanmu naik level!</b>\n\n👤 <b>${friendLabel}</b> mencapai <b>Level ${newLevel}</b>!\n🪙 Bonus baru: <b>+${bonusCoins} koin</b>\n\n👇 Buka <b>Teman</b> untuk klaim:`,
  },
  zh: {
    openFriendsBtn: '👥 查看好友并领取奖励',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>好消息 ${inviterName}！有新好友加入了你的帝国！</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} 通过你的邀请链接加入了 <b>RatsRace</b>。\n🪙 待领取奖励：<b>+${bonusCoins} 金币</b>\n👥 好友总数：<b>${totalReferrals}</b>\n\n👇 立即打开<b>好友</b>页面领取奖励：`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>你的好友升级了！</b>\n\n👤 <b>${friendLabel}</b> 达到了 <b>等级 ${newLevel}</b>！\n🪙 新的联盟奖励：<b>+${bonusCoins} 金币</b>\n\n👇 打开<b>好友</b>页面领取：`,
  },
  ko: {
    openFriendsBtn: '👥 친구 탭 열고 보너스 받기',
    joinedHtml: ({ inviterName, friendLabel, bonusCoins, totalReferrals, isPremium }) =>
      `🎉🐭 <b>기쁜 소식입니다 ${inviterName}! 새 친구가 콜로니에 합류했습니다!</b>\n\n👤 <b>${friendLabel}</b>${isPremium ? ' 💎 (Premium)' : ''} 님이 초대 링크로 <b>RatsRace</b>에 참여했습니다.\n🪙 수령 가능 보너스: <b>+${bonusCoins} 코인</b>\n👥 총 친구 수: <b>${totalReferrals}명</b>\n\n👇 지금 <b>친구</b> 탭에서 보상을 받으세요:`,
    levelUpHtml: ({ friendLabel, newLevel, bonusCoins }) =>
      `🚀👑 <b>친구가 레벨업했습니다!</b>\n\n👤 <b>${friendLabel}</b> 님이 <b>레벨 ${newLevel}</b> 달성!\n🪙 새 보너스: <b>+${bonusCoins} 코인</b>\n\n👇 <b>친구</b> 탭에서 수령하세요:`,
  },
};

export function buildLocalizedReferralJoinedPayload(params: {
  inviterLang?: string | null;
  inviterName: string;
  friendName: string;
  friendUsername?: string;
  isFriendPremium?: boolean;
  immediateBonusCoins: number;
  totalReferralsCount: number;
  appUrl: string;
  botUsername?: string;
}): {
  text: string;
  parse_mode: 'HTML';
  reply_markup?: { inline_keyboard: Array<Array<Record<string, unknown>>> };
} {
  const code = normalizeLanguageCode(params.inviterLang, 'fa');
  const pack = REFERRAL_NOTIFICATION_PACKS[code] || REFERRAL_NOTIFICATION_PACKS.en;
  const safeInviter = escapeTelegramHtml(params.inviterName || 'Boss');
  const cleanHandle = (params.friendUsername || '').replace(/^@/, '').trim();
  const safeFriend = escapeTelegramHtml(
    params.friendName?.trim() || (cleanHandle ? `@${cleanHandle}` : 'New Racer')
  );
  const friendLabel =
    cleanHandle && !safeFriend.includes(cleanHandle)
      ? `${safeFriend} (@${escapeTelegramHtml(cleanHandle)})`
      : safeFriend;
  const bonusCoins = formatCompactNotificationCoins(Math.max(0, params.immediateBonusCoins || 0));

  const inlineKeyboard: Array<Array<Record<string, unknown>>> = [];
  const cleanAppUrl = (params.appUrl || '').trim().replace(/\/+$/, '');
  const cleanBot = (params.botUsername || '@RatsRaceBot').replace(/^@/, '').trim();
  if (cleanAppUrl && /^https:\/\//i.test(cleanAppUrl)) {
    const sep = cleanAppUrl.includes('?') ? '&' : '?';
    inlineKeyboard.push([
      {
        text: pack.openFriendsBtn,
        web_app: { url: `${cleanAppUrl}${sep}open_tab=friends` },
      },
    ]);
  } else if (cleanBot) {
    inlineKeyboard.push([
      {
        text: pack.openFriendsBtn,
        url: `https://t.me/${cleanBot}`,
      },
    ]);
  }

  return {
    text: pack.joinedHtml({
      inviterName: safeInviter,
      friendLabel,
      bonusCoins,
      totalReferrals: Math.max(1, Math.floor(params.totalReferralsCount || 1)),
      isPremium: Boolean(params.isFriendPremium),
    }),
    parse_mode: 'HTML',
    ...(inlineKeyboard.length > 0 ? { reply_markup: { inline_keyboard: inlineKeyboard } } : {}),
  };
}

export function buildLocalizedReferralLevelUpPayload(params: {
  inviterLang?: string | null;
  friendName: string;
  newLevel: number;
  bonusCoins: number;
  appUrl: string;
  botUsername?: string;
}): {
  text: string;
  parse_mode: 'HTML';
  reply_markup?: { inline_keyboard: Array<Array<Record<string, unknown>>> };
} {
  const code = normalizeLanguageCode(params.inviterLang, 'fa');
  const pack = REFERRAL_NOTIFICATION_PACKS[code] || REFERRAL_NOTIFICATION_PACKS.en;
  const safeFriend = escapeTelegramHtml(params.friendName || 'Friend');
  const bonusCoins = formatCompactNotificationCoins(Math.max(0, params.bonusCoins || 0));

  const inlineKeyboard: Array<Array<Record<string, unknown>>> = [];
  const cleanAppUrl = (params.appUrl || '').trim().replace(/\/+$/, '');
  const cleanBot = (params.botUsername || '@RatsRaceBot').replace(/^@/, '').trim();
  if (cleanAppUrl && /^https:\/\//i.test(cleanAppUrl)) {
    const sep = cleanAppUrl.includes('?') ? '&' : '?';
    inlineKeyboard.push([
      {
        text: pack.openFriendsBtn,
        web_app: { url: `${cleanAppUrl}${sep}open_tab=friends` },
      },
    ]);
  } else if (cleanBot) {
    inlineKeyboard.push([
      {
        text: pack.openFriendsBtn,
        url: `https://t.me/${cleanBot}`,
      },
    ]);
  }

  return {
    text: pack.levelUpHtml({
      friendLabel: safeFriend,
      newLevel: Math.max(2, Math.floor(params.newLevel || 2)),
      bonusCoins,
    }),
    parse_mode: 'HTML',
    ...(inlineKeyboard.length > 0 ? { reply_markup: { inline_keyboard: inlineKeyboard } } : {}),
  };
}

// ============================================================================
// SMART EVENT NOTIFICATIONS: LEVEL-UP, DAILY RESET, /notify & OWNER BROADCAST
// ============================================================================

interface SmartAlertLocalePack {
  openQuestsBtn: string;
  levelUpHtml: (p: { name: string; newLevel: number; isMaxLevel: boolean }) => string;
  dailyResetHtml: (p: { name: string; streakDay: number }) => string;
  settingsHtml: (p: { name: string; enabled: boolean }) => string;
  broadcastHeader: string;
  broadcastBonusLine: (bonusCoins: string) => string;
}

const SMART_ALERT_PACKS: Record<LanguageCode, SmartAlertLocalePack> = {
  fa: {
    openQuestsBtn: '🎯 شروع چالش‌های امروز',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>تبریک بی‌نظیر، امپراتور ${name}!</b>\n\nتو به بالاترین جایگاه <b>RatsRace — سطح ۱۰ (امپراتور مطلق)</b> رسیدی!\n✨ تمام کاراکترهای سطح بالا، پاداش‌های لیگ نهنگ‌ها و نبردهای افسانه‌ای اکنون برای تو باز است.\n\n👇 وارد بازی شو و تاج‌وتختت را جشن بگیر:`
        : `🎉⬆️ <b>ارتقا سطح مبارک، ${name}!</b>\n\nامپراتوری تو به <b>سطح ${newLevel}</b> صعود کرد!\n• 🚀 ضریب پاداش ماموریت‌ها و چالش‌های روزانه‌ات بیشتر شد\n• ⚔️ حریفان قوی‌تر و قراردادهای بزرگ‌تر در لیگ <b>سطح ${newLevel}</b> منتظرت هستند\n\n👇 همین الان وارد بازی شو و کارت‌ها و اسکین‌های جدیدت را ببین:`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>چالش‌های امروز RatsRace تازه شدند، ${name}!</b>\n\n• 🎁 پاداش روزانه و جعبه شانس رایگان آماده دریافت است\n• 🟡 کد مورس جدید، معمای روز و معمای تصویری باز شدند\n• 🔥 استریک فعلی تو: <b>روز ${streakDay}</b> — با انجام چالش‌های امروز پاداش بزرگ کل روز را باز کن!\n\n👇 همین الان وارد بخش ماموریت‌ها شو:`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>تنظیمات اعلان‌های هوشمند RatsRace</b>\n\nسلام <b>${name}</b>!\nوضعیت فعلی اعلان‌های پی‌وی تو: ${enabled ? '<b>🟢 فعال</b>' : '<b>🔕 غیرفعال (بی‌صدا)</b>'}\n\nاعلان‌های هوشمند شامل موارد زیر است:\n• 🧀 یادآوری پر شدن گاوصندوق ۳ ساعته\n• 🌅 ریست روزانه چالش‌ها و حفظ استریک\n• 👥 ورود دوستان جدید و ارتقای سطح رفرال‌ها\n• 📢 اطلاعیه‌های مهم و رویدادهای ویژه\n\n👇 با یک لمس وضعیت اعلان‌ها را تغییر بده:`,
    broadcastHeader: '📢👑 <b>اطلاعیه رسمی امپراتوری RatsRace</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>هدیه ویژه این اطلاعیه:</b> <code>+${bonusCoins} سکه</code> (داخل بازی دریافت کن)`,
  },
  en: {
    openQuestsBtn: '🎯 Open Today’s Challenges',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>Legendary achievement, Emperor ${name}!</b>\n\nYou have reached the pinnacle of <b>RatsRace — Level 10 (Supreme Emperor)</b>!\n✨ Elite perks, top-league duels, and max daily rewards are now yours.\n\n👇 Enter the game and claim your throne:`
        : `🎉⬆️ <b>Level Up, ${name}!</b>\n\nYour empire just climbed to <b>Level ${newLevel}</b>!\n• 🚀 Higher daily quest & challenge rewards unlocked\n• ⚔️ Bigger contracts and new rivals await in <b>Level ${newLevel} League</b>\n\n👇 Jump back in to inspect your new unlocks:`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>Fresh Daily Challenges Are Live, ${name}!</b>\n\n• 🎁 Daily Reward & Free Lucky Box are ready\n• 🟡 New Morse Cipher, Daily Riddle & Chart Puzzle unlocked\n• 🔥 Current Streak: <b>Day ${streakDay}</b> — complete all daily tasks to claim the grand bonus!\n\n👇 Open Quests now:`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>RatsRace Smart Alert Settings</b>\n\nHello <b>${name}</b>!\nCurrent DM alert status: ${enabled ? '<b>🟢 Enabled</b>' : '<b>🔕 Muted</b>'}\n\nSmart alerts notify you about:\n• 🧀 3-hour passive vault full\n• 🌅 Daily challenge reset & streak protection\n• 👥 New referrals & friend level-ups\n• 📢 Official announcements & special events\n\n👇 Toggle alerts in one tap:`,
    broadcastHeader: '📢👑 <b>Official RatsRace Announcement</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Event Bonus:</b> <code>+${bonusCoins} coins</code> (claim inside the app)`,
  },
  ru: {
    openQuestsBtn: '🎯 Открыть задания дня',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>Легендарное достижение, Император ${name}!</b>\n\nТы достиг вершины <b>RatsRace — Уровень 10</b>! 👇`
        : `🎉⬆️ <b>Новый уровень, ${name}!</b>\n\nТвоя империя поднялась на <b>Уровень ${newLevel}</b>! Новые награды и дуэли уже открыты. 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>Задания дня обновились, ${name}!</b>\n\n• 🎁 Бесплатный лаки-бокс и дневная награда ждут\n• 🟡 Новый шифр Морзе и загадка дня активны\n• 🔥 Твоя серия: <b>День ${streakDay}</b>\n\n👇 Забирай бонусы прямо сейчас:`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>Настройки уведомлений RatsRace</b>\n\nПривет, <b>${name}</b>!\nСтатус уведомлений: ${enabled ? '<b>🟢 Включены</b>' : '<b>🔕 Отключены</b>'}\n\n👇 Измени статус в одно нажатие:`,
    broadcastHeader: '📢👑 <b>Официальное объявление RatsRace</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Бонус события:</b> <code>+${bonusCoins} монет</code>`,
  },
  ar: {
    openQuestsBtn: '🎯 افتح تحديات اليوم',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>إنجاز أسطوري يا إمبراطور ${name}!</b>\n\nوصلت إلى قمة <b>RatsRace — المستوى 10</b>! 👇`
        : `🎉⬆️ <b>ترقية مستوى مباركة يا ${name}!</b>\n\nإمبراطوريتك وصلت إلى <b>المستوى ${newLevel}</b> بمكافآت وتحديات أكبر! 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>تحديات اليوم الجديدة جاهزة يا ${name}!</b>\n\n• 🎁 المكافأة اليومية وصندوق الحظ المجاني متاحان الآن\n• 🟡 شفرة مورس ولغز اليوم جاهزان\n• 🔥 سلسلتك الحالية: <b>اليوم ${streakDay}</b>\n\n👇 ابدأ الآن:`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>إعدادات التنبيهات الذكية — RatsRace</b>\n\nمرحباً <b>${name}</b>!\nحالة التنبيهات الآن: ${enabled ? '<b>🟢 مفعّلة</b>' : '<b>🔕 مكتومة</b>'}\n\n👇 يمكنك التغيير بلمسة واحدة:`,
    broadcastHeader: '📢👑 <b>إعلان رسمي من RatsRace</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>هدية الإعلان:</b> <code>+${bonusCoins} عملة</code>`,
  },
  tr: {
    openQuestsBtn: '🎯 Bugünün Görevlerini Aç',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>Efsane başarı, İmparator ${name}!</b>\n\n<b>RatsRace Seviye 10</b> zirvesine ulaştın! 👇`
        : `🎉⬆️ <b>Seviye Atladın, ${name}!</b>\n\nİmparatorluğun <b>Seviye ${newLevel}</b> oldu! Daha yüksek ödüller seni bekliyor. 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>Günlük Görevler Yenilendi, ${name}!</b>\n\n• 🎁 Günlük ödül ve ücretsiz şans kutusu hazır\n• 🟡 Yeni Mors kodu ve günün bilmecesi açıldı\n• 🔥 Serin: <b>Gün ${streakDay}</b>\n\n👇 Hemen katıl:`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>RatsRace Bildirim Ayarları</b>\n\nMerhaba <b>${name}</b>!\nDurum: ${enabled ? '<b>🟢 Açık</b>' : '<b>🔕 Sessiz</b>'}\n\n👇 Tek dokunuşla değiştir:`,
    broadcastHeader: '📢👑 <b>Resmi RatsRace Duyurusu</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Etkinlik Bonusu:</b> <code>+${bonusCoins} coin</code>`,
  },
  es: {
    openQuestsBtn: '🎯 Abrir Desafíos de Hoy',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>¡Logro legendario, Emperador ${name}!</b>\n\n¡Llegaste al <b>Nivel 10</b> en RatsRace! 👇`
        : `🎉⬆️ <b>¡Subiste de nivel, ${name}!</b>\n\nTu imperio alcanzó el <b>Nivel ${newLevel}</b> con recompensas más grandes. 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>¡Nuevos desafíos diarios listos, ${name}!</b>\n\n🎁 Recompensa diaria, código Morse y caja gratis activos • 🔥 Racha: <b>Día ${streakDay}</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>Ajustes de Alertas RatsRace</b>\n\nHola <b>${name}</b> • Estado: ${enabled ? '<b>🟢 Activas</b>' : '<b>🔕 Silenciadas</b>'} 👇`,
    broadcastHeader: '📢👑 <b>Anuncio Oficial de RatsRace</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Bono especial:</b> <code>+${bonusCoins} monedas</code>`,
  },
  fr: {
    openQuestsBtn: '🎯 Ouvrir les Défis du Jour',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>Exploit légendaire, Empereur ${name} !</b>\n\nTu as atteint le <b>Niveau 10</b> dans RatsRace ! 👇`
        : `🎉⬆️ <b>Niveau supérieur, ${name} !</b>\n\nTon empire passe au <b>Niveau ${newLevel}</b> avec de meilleures récompenses ! 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>Nouveaux défis quotidiens disponibles, ${name} !</b>\n\n🎁 Récompense du jour, Morse et coffre gratuit prêts • 🔥 Série : <b>Jour ${streakDay}</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>Paramètres d'Alertes RatsRace</b>\n\nBonjour <b>${name}</b> • Statut : ${enabled ? '<b>🟢 Activées</b>' : '<b>🔕 En sourdine</b>'} 👇`,
    broadcastHeader: '📢👑 <b>Annonce Officielle RatsRace</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Bonus :</b> <code>+${bonusCoins} pièces</code>`,
  },
  de: {
    openQuestsBtn: '🎯 Heutige Aufgaben öffnen',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>Legendär, Imperator ${name}!</b>\n\nDu hast <b>Level 10</b> in RatsRace erreicht! 👇`
        : `🎉⬆️ <b>Level Up, ${name}!</b>\n\nDein Imperium ist auf <b>Level ${newLevel}</b> aufgestiegen! 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>Neue tägliche Herausforderungen, ${name}!</b>\n\n🎁 Tagesbonus, Morsecode & Gratis-Box bereit • 🔥 Serie: <b>Tag ${streakDay}</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>RatsRace Benachrichtigungen</b>\n\nHallo <b>${name}</b> • Status: ${enabled ? '<b>🟢 Aktiv</b>' : '<b>🔕 Stumm</b>'} 👇`,
    broadcastHeader: '📢👑 <b>Offizielle RatsRace-Mitteilung</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Bonus:</b> <code>+${bonusCoins} Münzen</code>`,
  },
  pt: {
    openQuestsBtn: '🎯 Abrir Desafios de Hoje',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>Conquista lendária, Imperador ${name}!</b>\n\nVocê chegou ao <b>Nível 10</b> no RatsRace! 👇`
        : `🎉⬆️ <b>Você subiu de nível, ${name}!</b>\n\nSeu império chegou ao <b>Nível ${newLevel}</b> com recompensas maiores! 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>Novos desafios diários liberados, ${name}!</b>\n\n🎁 Bônus diário, código Morse e caixa grátis prontos • 🔥 Sequência: <b>Dia ${streakDay}</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>Alertas Inteligentes RatsRace</b>\n\nOlá <b>${name}</b> • Status: ${enabled ? '<b>🟢 Ativados</b>' : '<b>🔕 Silenciados</b>'} 👇`,
    broadcastHeader: '📢👑 <b>Comunicado Oficial RatsRace</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Bônus:</b> <code>+${bonusCoins} moedas</code>`,
  },
  uk: {
    openQuestsBtn: '🎯 Відкрити завдання дня',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>Легендарне досягнення, Імператоре ${name}!</b>\n\nТи досяг <b>Рівня 10</b> у RatsRace! 👇`
        : `🎉⬆️ <b>Новий рівень, ${name}!</b>\n\nТвоя імперія піднялася на <b>Рівень ${newLevel}</b>! 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>Щоденні завдання оновлено, ${name}!</b>\n\n🎁 Щоденна нагорода, Морзе та безкоштовний бокс готові • 🔥 Серія: <b>День ${streakDay}</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>Налаштування сповіщень RatsRace</b>\n\nПривіт, <b>${name}</b> • Статус: ${enabled ? '<b>🟢 Увімкнено</b>' : '<b>🔕 Вимкнено</b>'} 👇`,
    broadcastHeader: '📢👑 <b>Офіційне оголошення RatsRace</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Бонус:</b> <code>+${bonusCoins} монет</code>`,
  },
  uz: {
    openQuestsBtn: '🎯 Bugungi topshiriqlarni ochish',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>Afsonaviy yutuq, Imperator ${name}!</b>\n\nSiz <b>RatsRace 10-darajasiga</b> yetdingiz! 👇`
        : `🎉⬆️ <b>Yangi daraja, ${name}!</b>\n\nImperiyangiz <b>${newLevel}-darajaga</b> ko'tarildi! 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>Bugungi yangi topshiriqlar tayyor, ${name}!</b>\n\n🎁 Kunlik mukofot, Morze kodi va bepul quti ochildi • 🔥 Seriya: <b>${streakDay}-kun</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>RatsRace Bildirishnoma Sozlamalari</b>\n\nSalom <b>${name}</b> • Holat: ${enabled ? '<b>🟢 Yoqilgan</b>' : "<b>🔕 O'chirilgan</b>"} 👇`,
    broadcastHeader: "📢👑 <b>RatsRace Rasmiy E'loni</b>",
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Bonus:</b> <code>+${bonusCoins} tanga</code>`,
  },
  hi: {
    openQuestsBtn: '🎯 आज की चुनौतियाँ खोलें',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>शानदार उपलब्धि, सम्राट ${name}!</b>\n\nआप <b>RatsRace लेवल 10</b> तक पहुँच गए हैं! 👇`
        : `🎉⬆️ <b>लेवल अप, ${name}!</b>\n\nआपका साम्राज्य <b>लेवल ${newLevel}</b> पर पहुँच गया है! 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>आज की नई चुनौतियाँ लाइव हैं, ${name}!</b>\n\n🎁 डेली रिवॉर्ड, मोर्स कोड और फ्री लकी बॉक्स तैयार हैं • 🔥 स्ट्रीक: <b>दिन ${streakDay}</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>RatsRace अलर्ट सेटिंग्स</b>\n\nनमस्ते <b>${name}</b> • स्थिति: ${enabled ? '<b>🟢 चालू</b>' : '<b>🔕 बंद</b>'} 👇`,
    broadcastHeader: '📢👑 <b>आधिकारिक RatsRace घोषणा</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>बोनस:</b> <code>+${bonusCoins} कॉइन्स</code>`,
  },
  id: {
    openQuestsBtn: '🎯 Buka Tantangan Hari Ini',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>Pencapaian legendaris, Kaisar ${name}!</b>\n\nKamu mencapai <b>Level 10</b> di RatsRace! 👇`
        : `🎉⬆️ <b>Naik Level, ${name}!</b>\n\nKerajaanmu kini di <b>Level ${newLevel}</b> dengan hadiah lebih besar! 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>Tantangan Harian Baru Aktif, ${name}!</b>\n\n🎁 Hadiah harian, Kode Morse & Kotak Gratis siap • 🔥 Streak: <b>Hari ${streakDay}</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>Pengaturan Notifikasi RatsRace</b>\n\nHalo <b>${name}</b> • Status: ${enabled ? '<b>🟢 Aktif</b>' : '<b>🔕 Nonaktif</b>'} 👇`,
    broadcastHeader: '📢👑 <b>Pengumuman Resmi RatsRace</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>Bonus:</b> <code>+${bonusCoins} koin</code>`,
  },
  zh: {
    openQuestsBtn: '🎯 打开今日挑战',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>传奇成就，帝国君主 ${name}！</b>\n\n你已登上 <b>RatsRace 10级巅峰</b>！👇`
        : `🎉⬆️ <b>升级成功，${name}！</b>\n\n你的帝国升至 <b>等级 ${newLevel}</b>，更高奖励已解锁！👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>今日全新挑战已刷新，${name}！</b>\n\n🎁 每日奖励、摩斯密码与免费盲盒已就绪 • 🔥 连续签到：<b>第 ${streakDay} 天</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>RatsRace 智能通知设置</b>\n\n你好 <b>${name}</b> • 当前状态：${enabled ? '<b>🟢 已开启</b>' : '<b>🔕 已静音</b>'} 👇`,
    broadcastHeader: '📢👑 <b>RatsRace 官方公告</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>活动福利：</b> <code>+${bonusCoins} 金币</code>`,
  },
  ko: {
    openQuestsBtn: '🎯 오늘의 챌린지 열기',
    levelUpHtml: ({ name, newLevel, isMaxLevel }) =>
      isMaxLevel
        ? `👑🏆 <b>전설적인 달성, 황제 ${name}!</b>\n\n<b>RatsRace 레벨 10</b> 정상에 올랐습니다! 👇`
        : `🎉⬆️ <b>레벨 업, ${name}!</b>\n\n제국이 <b>레벨 ${newLevel}</b>에 도달했습니다! 더 큰 보상이 열렸습니다. 👇`,
    dailyResetHtml: ({ name, streakDay }) =>
      `🌅🎯 <b>오늘의 새 챌린지가 열렸습니다, ${name}!</b>\n\n🎁 일일 보상, 모스 부호, 무료 럭키박스 준비 완료 • 🔥 연속 출석: <b>${streakDay}일차</b> 👇`,
    settingsHtml: ({ name, enabled }) =>
      `⚙️🔔 <b>RatsRace 스마트 알림 설정</b>\n\n안녕하세요 <b>${name}</b>님 • 현재 상태: ${enabled ? '<b>🟢 켜짐</b>' : '<b>🔕 꺼짐</b>'} 👇`,
    broadcastHeader: '📢👑 <b>RatsRace 공식 공지</b>',
    broadcastBonusLine: (bonusCoins) => `🎁 <b>이벤트 보너스:</b> <code>+${bonusCoins} 코인</code>`,
  },
};

function buildStandardPlayAndToggleKeyboard(params: {
  playLabel: string;
  toggleLabel: string;
  toggleCallbackData: 'retention_mute' | 'retention_unmute';
  appUrl: string;
  tabParam?: string;
  botUsername?: string;
}): { inline_keyboard: Array<Array<Record<string, unknown>>> } {
  const cleanAppUrl = (params.appUrl || '').trim().replace(/\/+$/, '');
  const cleanBot = (params.botUsername || '@RatsRaceBot').replace(/^@/, '').trim();
  const rows: Array<Array<Record<string, unknown>>> = [];

  if (cleanAppUrl && /^https:\/\//i.test(cleanAppUrl)) {
    const targetUrl = params.tabParam
      ? `${cleanAppUrl}${cleanAppUrl.includes('?') ? '&' : '?'}open_tab=${params.tabParam}`
      : cleanAppUrl;
    rows.push([{ text: params.playLabel, web_app: { url: targetUrl } }]);
  } else if (cleanBot) {
    rows.push([{ text: params.playLabel, url: `https://t.me/${cleanBot}` }]);
  }

  rows.push([{ text: params.toggleLabel, callback_data: params.toggleCallbackData }]);
  return { inline_keyboard: rows };
}

export function buildLocalizedLevelUpCongratsPayload(params: {
  lang?: string | null;
  displayName: string;
  newLevel: number;
  appUrl: string;
  botUsername?: string;
}): {
  text: string;
  parse_mode: 'HTML';
  reply_markup: { inline_keyboard: Array<Array<Record<string, unknown>>> };
} {
  const code = normalizeLanguageCode(params.lang, 'fa');
  const basePack = LOCALIZED_PACKS[code] || LOCALIZED_PACKS.en;
  const smartPack = SMART_ALERT_PACKS[code] || SMART_ALERT_PACKS.en;
  const safeName = escapeTelegramHtml(params.displayName || 'Racer');
  const lvl = Math.max(2, Math.min(10, Math.floor(Number(params.newLevel) || 2)));

  return {
    text: smartPack.levelUpHtml({ name: safeName, newLevel: lvl, isMaxLevel: lvl >= 10 }),
    parse_mode: 'HTML',
    reply_markup: buildStandardPlayAndToggleKeyboard({
      playLabel: basePack.startPlayButton,
      toggleLabel: basePack.muteButton,
      toggleCallbackData: 'retention_mute',
      appUrl: params.appUrl,
      botUsername: params.botUsername,
    }),
  };
}

export function buildLocalizedDailyResetPayload(params: {
  lang?: string | null;
  displayName: string;
  streakDay: number;
  appUrl: string;
  botUsername?: string;
}): {
  text: string;
  parse_mode: 'HTML';
  reply_markup: { inline_keyboard: Array<Array<Record<string, unknown>>> };
} {
  const code = normalizeLanguageCode(params.lang, 'fa');
  const basePack = LOCALIZED_PACKS[code] || LOCALIZED_PACKS.en;
  const smartPack = SMART_ALERT_PACKS[code] || SMART_ALERT_PACKS.en;
  const safeName = escapeTelegramHtml(params.displayName || 'Racer');
  const streakDay = Math.max(1, Math.floor(Number(params.streakDay) || 1));

  return {
    text: smartPack.dailyResetHtml({ name: safeName, streakDay }),
    parse_mode: 'HTML',
    reply_markup: buildStandardPlayAndToggleKeyboard({
      playLabel: smartPack.openQuestsBtn,
      toggleLabel: basePack.muteButton,
      toggleCallbackData: 'retention_mute',
      appUrl: params.appUrl,
      tabParam: 'quests',
      botUsername: params.botUsername,
    }),
  };
}

export function buildLocalizedNotificationSettingsPayload(params: {
  lang?: string | null;
  displayName: string;
  enabled: boolean;
  appUrl: string;
  botUsername?: string;
}): {
  text: string;
  parse_mode: 'HTML';
  reply_markup: { inline_keyboard: Array<Array<Record<string, unknown>>> };
} {
  const code = normalizeLanguageCode(params.lang, 'fa');
  const basePack = LOCALIZED_PACKS[code] || LOCALIZED_PACKS.en;
  const smartPack = SMART_ALERT_PACKS[code] || SMART_ALERT_PACKS.en;
  const safeName = escapeTelegramHtml(params.displayName || 'Racer');

  return {
    text: smartPack.settingsHtml({ name: safeName, enabled: Boolean(params.enabled) }),
    parse_mode: 'HTML',
    reply_markup: buildStandardPlayAndToggleKeyboard({
      playLabel: basePack.startPlayButton,
      toggleLabel: params.enabled ? basePack.muteButton : basePack.unmuteButton,
      toggleCallbackData: params.enabled ? 'retention_mute' : 'retention_unmute',
      appUrl: params.appUrl,
      botUsername: params.botUsername,
    }),
  };
}

export function buildLocalizedOwnerBroadcastPayload(params: {
  lang?: string | null;
  message: string;
  bonusCoins?: number;
  appUrl: string;
  botUsername?: string;
}): {
  text: string;
  parse_mode: 'HTML';
  reply_markup: { inline_keyboard: Array<Array<Record<string, unknown>>> };
} {
  const code = normalizeLanguageCode(params.lang, 'fa');
  const basePack = LOCALIZED_PACKS[code] || LOCALIZED_PACKS.en;
  const smartPack = SMART_ALERT_PACKS[code] || SMART_ALERT_PACKS.en;
  const safeMessage = escapeTelegramHtml((params.message || '').trim());
  const bonus = Math.max(0, Math.floor(Number(params.bonusCoins) || 0));

  const lines = [smartPack.broadcastHeader, '', safeMessage];
  if (bonus > 0) {
    lines.push('', smartPack.broadcastBonusLine(formatCompactNotificationCoins(bonus)));
  }

  return {
    text: lines.join('\n'),
    parse_mode: 'HTML',
    reply_markup: buildStandardPlayAndToggleKeyboard({
      playLabel: basePack.startPlayButton,
      toggleLabel: basePack.muteButton,
      toggleCallbackData: 'retention_mute',
      appUrl: params.appUrl,
      botUsername: params.botUsername,
    }),
  };
}
