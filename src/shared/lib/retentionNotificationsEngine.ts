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
    adminTitleFa: 'پیام محرمانه نگهبان خزانه GRAM درباره ضریب وفاداری',
  },
  {
    stageNumber: 7,
    id: 'day_14',
    thresholdHours: 336,
    adminBadgeFa: 'روز ۱۴ (۲ هفته)',
    adminTitleFa: 'بازگشت امپراتور: آیا دوباره اسیر تله کارمندی شدی؟',
  },
  {
    stageNumber: 8,
    id: 'day_30',
    thresholdHours: 720,
    adminBadgeFa: 'روز ۳۰ (۱ ماه)',
    adminTitleFa: 'آخرین تلگراف اضطراری پیش از غربال بزرگ اسنپ‌شات',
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
    menuSettingLabel: 'یادآور هوشمند خزانه در ربات (PV)',
    playButton: '🚀 تخلیه خزانه و ورود به RatsRace',
    channelButton: '📢 کانال کد مخفی روز',
    muteButton: '🔕 بی‌صدا کردن یادآور',
    unmuteButton: '🔔 فعال‌سازی مجدد یادآورها',
    mutedToast: '🔕 یادآورهای خودکار پی‌وی غیرفعال شد. هر زمان بخواهید از منوی بازی یا دکمه زیر فعالش کنید.',
    unmutedToast: '🔔 عالی! نگهبان خزانه دوباره گزارش‌های مهم تونل را برایت ارسال می‌کند.',
    welcomeStartHtml: ({ name }) =>
      `👑🐭 <b>سلام ${name}، به امپراتوری زیرزمینی RatsRace خوش آمدی!</b>\n\nاینجا جایی است که از <b>تله تکراری روزمرگی</b> جدا می‌شوی و از صفر، امپراتوری شخصی خودت را می‌سازی:\n\n⚡ <b>استخراج هوشمند و ارتقا:</b> کارت‌های مهارت را بساز و درآمد ساعتی‌ات را چندبرابر کن\n🧠 <b>چالش‌های روزانه:</b> کد مورس، معمای روز و تحلیل چارت برای جوایز سنگین\n⚔️ <b>نبردهای مذاکره و سندیکا:</b> با رقیبان هم‌سطح دوئل کن و دوستانت را به کلونی خودت بیار\n🎁 <b>جعبه شانس و کلکسیون نایاب:</b> کاراکترهای سه‌بعدی، فریم‌های سلطنتی و پس‌زمینه‌های خاص\n\n🗝️ <i>درهای خزانه بزرگ هنوز قفل است... اما جای پای هر روزت در این تونل، سرنوشت فردا را می‌سازد!</i>\n\n👇 <b>همین الان دروازه را باز کن و اولین قدمت را بردار:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>گاوصندوق ۳ ساعته‌ات لبریز شد، ${name}!</b>\n\nموتورهای استخراجت با قدرت <code>+${pph}/h</code> کار کردند و الان <b>+${vaultCoins} سکه</b> پشت درِ گاوصندوق قفل شده است!\n\nاگر تخلیه‌اش نکنی، استخراج خودکار متوقف می‌ماند. یک لمس بزن و جیبت را پر کن! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>گزارش فوری از دالان شماره ۱، رئیس ${name}!</b>\n\n۲۴ ساعت است چراغ اتاق معاملاتت خاموش مانده!\n• 🪙 <b>+${vaultCoins} سکه</b> آماده برداشت روی میز است\n• 🔥 زنجیره استریک <b>روز ${streak}</b> تو در خطر سوختن است\n• 🎁 <b>جعبه شانس رایگان امروزت</b> هنوز باز نشده!\n\nقبل از اینکه سهم امروزت بپرد، وارد شو: 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>نفوذ رقبا در تالار مذاکرات وال‌استریت!</b>\n\n${name} عزیز، ۲ روز است نیستی و موش‌های رقیب چشم طمع به صندلی <b>سطح ${level}</b> تو دوخته‌اند!\n\n📡 <b>کد مورس مخفی</b> و <b>کمبوی ۳ صندوق طلایی بورس امروز</b> لو رفته است، و <code>+${vaultCoins}</code> سکه در خزانه‌ات منتظر توست. همین الان برگرد و میزت را پس بگیر! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>قفل اضطراری گاوصندوق زیرزمینی فعال شد!</b>\n\nسه شبانه‌روز از آخرین حضورت گذشت ${name}! گرد و غبار روی مانیتورهای تریدت نشسته و نهنگ‌های سندیکا در جدول لیگ ازت سبقت گرفته‌اند.\n\nخزانه پرشده‌ات (<code>+${vaultCoins} 🪙</code>) چشم‌انتظار کلید توست؛ با یک حرکت برگرد به صدر! 👇`,
      day_5: ({ name, level, pph }) =>
        `📜⚖️ <b>احضاریه رسمی بورس زیرزمینی RatsRace!</b>\n\n۵ روز غیبت برای یک معامله‌گر <b>سطح ${level}</b> با قدرت <code>+${pph}/h</code> خیلی خطرناک است ${name}!\n\nشایعه شده پرونده‌ات را دارند به «بایگانی راکدها» می‌برند... همین الان وارد شو و به کل وال‌استریت ثابت کن هنوز زنده‌ای! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>نامه محرمانه از نگهبان خزانه GRAM:</b>\n\n«یک هفته گذشت رفیق (${name})... یادت نرود وقتی چراغ انبار بزرگ در شب <b>اسنپ‌شات</b> روشن شود، ترازوی زیرزمین به استمرار و جای دندان‌هایت روی سنگ وزن می‌دهد، نه حساب‌های خاموش!»\n\n<code>+${vaultCoins}</code> سکه ذخیره داری؛ همین الان چراغ لانه‌ات را روشن کن! 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>آیا دوباره اسیر تله کارمندی شدی، ${name}؟!</b>\n\n۱۴ روز است صدای قدم‌هایت در دالان‌های طلایی نمی‌پچد! رقبا جشن گرفته‌اند و فکر می‌کنند امپراتورِ <b>سطح ${level}</b> میدان را خالی کرده است.\n\nبرگرد، گردوخاک شنلت را بتکان و تاج‌وتختت را در <b>RatsRace</b> پس بگیر! 👇`,
      day_30: ({ name, level, vaultCoins }) =>
        `🚨🌪️ <b>آخرین تلگراف اضطراری پیش از طوفان غربال بزرگ!</b>\n\n${name} عزیز، یک ماه کامل از آخرین ورودت گذشته است! در پاکسازی نهایی ایردراپ <b>GRAM</b>، لانه‌های بدون نبض و غیرفعال از لیست حذف می‌شوند.\n\nحیف است حساب <b>سطح ${level}</b> و خزانه <code>+${vaultCoins}</code> سکه‌ای تو بسوزد! فقط ۵ ثانیه وارد شو تا حسابت دوباره در لیست سبز قفل شود: 👇`,
    },
  },

  en: {
    menuSettingLabel: 'Smart Vault Reminders in Bot (DM)',
    playButton: '🚀 Claim Vault & Enter RatsRace',
    channelButton: '📢 Daily Secret Channel',
    muteButton: '🔕 Mute Reminders',
    unmuteButton: '🔔 Re-enable Reminders',
    mutedToast: '🔕 Automated vault reminders muted. You can re-enable them anytime in Settings or below.',
    unmutedToast: '🔔 Vault Keeper connected! You will receive critical underground alerts again.',
    welcomeStartHtml: ({ name }) =>
      `👑🐭 <b>Welcome to the RatsRace Underground Empire, ${name}!</b>\n\nLeave the endless 9-to-5 grind behind and build your own financial empire from the ground up:\n\n⚡ <b>Smart Mining & Upgrades:</b> Level up skill cards to multiply your hourly income\n🧠 <b>Daily Challenges:</b> Crack Morse Ciphers, Daily Riddles & Live Charts for huge bonuses\n⚔️ <b>Negotiations & Syndicates:</b> Duel rivals in your league and recruit your colony\n🎁 <b>Lucky Crates & Rare Collection:</b> Collect 3D avatars, royal frames & iconic stages\n\n🗝️ <i>The grand vault doors remain sealed for now... but every footprint you leave today counts.</i>\n\n👇 <b>Tap below to enter the vault and start your rise:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Your 3-Hour Underground Vault is FULL, ${name}!</b>\n\nYour rigs ran at <code>+${pph}/h</code> and <b>+${vaultCoins} coins</b> are overflowing behind the vault door!\n\nPassive mining pauses until you collect. Tap once to empty the safe! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>Urgent Dispatch from Tunnel #1, Boss ${name}!</b>\n\nYour trading terminals have been dark for 24 hours!\n• 🪙 <b>+${vaultCoins} coins</b> sitting unclaimed\n• 🔥 Your <b>Day ${streak} Streak</b> is about to expire\n• 🎁 Today's <b>Free Lucky Box</b> is waiting on your desk!\n\nJump back in before reset: 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rival Rats Are Eyeing Your Level ${level} Desk!</b>\n\n2 days offline, ${name}! While you were away, today's <b>Morse Cipher</b> and <b>3-Fund Exchange Combo</b> leaked to the underground.\n\nCollect your <code>+${vaultCoins}</code> coins and defend your rank now! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>Emergency Vault Lock Triggered — 3 Days Away!</b>\n\nHey ${name}, syndicate whales just passed you on the leaderboard while <code>+${vaultCoins} 🪙</code> sits frozen in your safe.\n\nUnlock your vault in one tap and surge back up! 👇`,
      day_5: ({ name, level, pph }) =>
        `📜⚖️ <b>Underground Stock Exchange Summons!</b>\n\n5 days of silence for a <b>Level ${level}</b> shark making <code>+${pph}/h</code>?! Rumor says the clerks are moving your dossier to the Dormant Archive, ${name}.\n\nStep in now and prove you still run these tunnels! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Classified Note from the GRAM Vault Keeper:</b>\n\n"One full week away, ${name}... Remember: on Snapshot Night, the underground scale weighs consistency and claw-marks, not silent burrows!"\n\n<code>+${vaultCoins}</code> coins are waiting. Relight your lantern now! 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Did the 9-to-5 Rat Race Trap You Again, ${name}?!</b>\n\n14 days without your footsteps in Wall Street's golden tunnels! Rivals think the <b>Level ${level}</b> tycoon surrendered.\n\nCome back and reclaim your throne in <b>RatsRace</b>! 👇`,
      day_30: ({ name, level, vaultCoins }) =>
        `🚨🌪️ <b>FINAL TELEGRAM BEFORE THE GREAT SNAPSHOT PURGE!</b>\n\n${name}, 30 days offline puts your <b>Level ${level}</b> empire (<code>+${vaultCoins}</code> coins) at risk of inactive-account filtering before the <b>GRAM</b> distribution!\n\nOpen the app for 5 seconds right now to lock your active status: 👇`,
    },
  },

  ru: {
    menuSettingLabel: 'Умные уведомления сейфа в боте',
    playButton: '🚀 Забрать сейф в RatsRace',
    channelButton: '📢 Канал секретных кодов',
    muteButton: '🔕 Отключить уведомления',
    unmuteButton: '🔔 Включить уведомления',
    mutedToast: '🔕 Авто-уведомления сейфа отключены. Включить можно в меню игры или кнопкой ниже.',
    unmutedToast: '🔔 Хранитель сейфа на связи! Важные отчёты снова активны.',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>Добро пожаловать в подземную империю RatsRace, ${name}!</b>\n\nВырвись из <b>крысиных бегов</b>, освой криптотрейдинг Уолл-стрит и забери свою долю аирдропа <b>GRAM</b> в сети <b>TON</b>!\n\n👇 <b>Жми кнопку ниже и открывай свой терминал:</b>`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Твой 3-часовой сейф переполнен, ${name}!</b>\n\nДоход <code>+${pph}/ч</code> принёс <b>+${vaultCoins} монет</b>! Майнинг на паузе, пока ты не заберёшь добычу. Заходи на 5 секунд! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>Тревога в Туннеле №1, босс ${name}!</b>\n\nУже 24 часа терминал без присмотра!\n• 🪙 В сейфе ждёт <b>+${vaultCoins} монет</b>\n• 🔥 Серия <b>${streak} дн.</b> под угрозой сгорания\n• 🎁 Бесплатный <b>Лаки-бокс</b> ещё не открыт! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Конкуренты метят на твоё кресло Ур.${level}!</b>\n\n${name}, тебя нет уже 2 дня! Секретный <b>код Морзе</b> и <b>комбо биржи</b> уже в игре, а в сейфе лежит <code>+${vaultCoins}</code> монет. Забирай своё! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>Аварийная блокировка сейфа — 3 дня тишины!</b>\n\nКиты синдиката обходят тебя в рейтинге, ${name}! Забери <code>+${vaultCoins} 🪙</code> одним нажатием! 👇`,
      day_5: ({ name, level, pph }) =>
        `📜⚖️ <b>Повестка Подземной Биржи RatsRace!</b>\n\n5 дней офлайн для трейдера <b>Ур.${level}</b> (<code>+${pph}/ч</code>) — опасный сигнал, ${name}. Докажи всем, что ты ещё в гонке! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Секретная записка Хранителя GRAM:</b>\n\n«Прошла неделя, ${name}... В ночь Снапшота весы подземелья ценят активность и постоянство!» Забери <code>+${vaultCoins}</code> монет прямо сейчас! 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Неужели крысиные бега снова затянули тебя, ${name}?!</b>\n\n14 дней тишины! Соперники думают, что магнат <b>Ур.${level}</b> сдался. Верни свой трон в <b>RatsRace</b>! 👇`,
      day_30: ({ name, level, vaultCoins }) =>
        `🚨🌪️ <b>ПОСЛЕДНЯЯ ТЕЛЕГРАММА ПЕРЕД ЧИСТКОЙ СНАПШОТА!</b>\n\n${name}, 30 дней без входа ставят под удар твой аккаунт <b>Ур.${level}</b> перед раздачей <b>GRAM</b>! Зайди на 5 секунд, чтобы вернуть зелёный статус: 👇`,
    },
  },

  ar: {
    menuSettingLabel: 'تنبيهات الخزنة الذكية في البوت',
    playButton: '🚀 اجمع الخزنة وادخل RatsRace',
    channelButton: '📢 قناة الشفرة السرية',
    muteButton: '🔕 كتم التنبيهات',
    unmuteButton: '🔔 تفعيل التنبيهات',
    mutedToast: '🔕 تم إيقاف تنبيهات الخزنة التلقائية.',
    unmutedToast: '🔔 تم تفعيل تنبيهات الخزنة الذكية بنجاح!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>مرحباً بك في إمبراطورية RatsRace السرية يا ${name}!</b>\n\nاهرب من سباق الفئران الوظيفي، احترف التداول واكسب حصتك الحقيقية من إيردروب <b>GRAM</b> على شبكة <b>TON</b>! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>خزنتك ذات الـ3 ساعات امتلأت بالكامل يا ${name}!</b>\n\nبمعدل <code>+${pph}/h</code> لديك الآن <b>+${vaultCoins} عملة</b> جاهزة للجمع! ادخل الآن لئلا يتوقف التعدين 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>نداء عاجل من النفق الأول يا قائد ${name}!</b>\n\nغبت ٢٤ ساعة! <b>+${vaultCoins} عملة</b> بانتظارك، وسلسلة <b>${streak} يوم</b> وصندوق الحظ المجاني على وشك الضياع! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>المنافسون يطمعون بمقعدك (المستوى ${level})!</b>\n\nيومان من الغياب يا ${name}! شفرة مورس وكومبو البورصة اليوم متاحان الآن مع <code>+${vaultCoins}</code> عملة في خزنتك! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>قفل الطوارئ للخزنة بعد ٣ أيام غياب!</b>\n\nحيتان النقابات يتقدمون عليك في التصنيف يا ${name}! اجمع <code>+${vaultCoins} 🪙</code> بلمسة واحدة! 👇`,
      day_5: ({ name, level, pph }) =>
        `📜⚖️ <b>استدعاء رسمي من بورصة RatsRace السرية!</b>\n\n٥ أيام غياب لمتداول مستوى <b>${level}</b> (<code>+${pph}/h</code>)؟ عد الآن وأثبت أنك لا تزال في الصدارة! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>رسالة سرية من حارس خزنة GRAM:</b>\n\n«مضى أسبوع كامل يا ${name}... ميزان السنابشوت يكافئ الاستمرارية لا الحسابات الخامدة!» اجمع <code>+${vaultCoins}</code> عملة الآن 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>هل عدت إلى فخ الوظيفة من جديد يا ${name}؟!</b>\n\n١٤ يوماً من الصمت! استعد عرشك للمستوى <b>${level}</b> في <b>RatsRace</b> الآن! 👇`,
      day_30: ({ name, level, vaultCoins }) =>
        `🚨🌪️ <b>البرقية الأخيرة قبل تصفية السنابشوت الكبرى!</b>\n\n٣٠ يوماً بدون دخول يا ${name}! ادخل لمدة ٥ ثوانٍ الآن لحماية حسابك (المستوى ${level}) في قائمة الفائزين بـ <b>GRAM</b>: 👇`,
    },
  },

  tr: {
    menuSettingLabel: 'Botta Akıllı Kasa Bildirimleri',
    playButton: '🚀 Kasayı Topla ve RatsRace’e Gir',
    channelButton: '📢 Günlük Şifre Kanalı',
    muteButton: '🔕 Bildirimleri Sustur',
    unmuteButton: '🔔 Bildirimleri Aç',
    mutedToast: '🔕 Otomatik kasa hatırlatıcıları kapatıldı.',
    unmutedToast: '🔔 Kasa hatırlatıcıları yeniden aktif!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>RatsRace Yeraltı İmparatorluğuna Hoş Geldin ${name}!</b>\n\nMaaşlı <b>fare yarışından</b> kurtul, Wall Street’i fethet ve <b>TON</b> üzerindeki <b>GRAM</b> airdrop payını kap! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>3 Saatlik Kasan Taştı, ${name}!</b>\n\n<code>+${pph}/s</code> hızla <b>+${vaultCoins} coin</b> birikti! Madenciliğin devam etmesi için hemen topla 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>1 Günlük Sessizlik Uyarısı, Patron ${name}!</b>\n\nMasanda <b>+${vaultCoins} coin</b>, <b>${streak}. gün serin</b> ve <b>Ücretsiz Şans Kutun</b> seni bekliyor! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rakipler Seviye ${level} Koltuğuna Göz Dikti!</b>\n\n2 gündür yoksun ${name}! Günün Mors şifresi, Borsa Kombosu ve <code>+${vaultCoins}</code> coin hazır! 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Gün Oldu — Kasa Acil Kilitte!</b>\n\nBalinalar ligde seni geçiyor ${name}! <code>+${vaultCoins} 🪙</code> kazancını tek dokunuşla al 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Yeraltı Borsası Çağrısı (${name} • Lv.${level})!</b>\n\n5 günlük ayrılık dosyalarını pasife düşürmesin. Hemen dön ve gücünü göster! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>GRAM Kasa Muhafızından Gizli Not:</b>\n\n"Tam 1 hafta geçti ${name}... Snapshot gecesi sadakat ve süreklilik ödüllendirilir!" <code>+${vaultCoins}</code> coin seni bekliyor 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Fare Yarışına Geri mi Döndün ${name}?!</b>\n\n14 gündür tünellerde sesin yok! <b>Seviye ${level}</b> tahtını <b>RatsRace</b>’te geri al! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>BÜYÜK SNAPSHOT ELEMESİNDEN ÖNCE SON ÇAĞRI!</b>\n\n${name}, 30 gündür pasifsin! <b>Seviye ${level}</b> hesabını <b>GRAM</b> airdrop listesinde korumak için 5 saniyeliğine giriş yap: 👇`,
    },
  },

  es: {
    menuSettingLabel: 'Alertas Inteligentes de Bóveda (Bot)',
    playButton: '🚀 Vaciar Bóveda en RatsRace',
    channelButton: '📢 Canal Código Secreto',
    muteButton: '🔕 Silenciar Alertas',
    unmuteButton: '🔔 Activar Alertas',
    mutedToast: '🔕 Recordatorios automáticos desactivados.',
    unmutedToast: '🔔 ¡Recordatorios de bóveda activados!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>¡Bienvenido al Imperio Subterráneo RatsRace, ${name}!</b>\n\nEscapa de la <b>carrera de la rata</b>, domina Wall Street y reclama tu airdrop real de <b>GRAM</b> en <b>TON</b>! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>¡Tu bóveda de 3h está LLENA, ${name}!</b>\n\nCon <code>+${pph}/h</code> acumulaste <b>+${vaultCoins} monedas</b>. ¡Recógelas para reactivar la minería! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>¡24h sin actividad en tu escritorio, Jefe ${name}!</b>\n\nTienes <b>+${vaultCoins} monedas</b>, tu racha de <b>${streak} días</b> en riesgo y tu <b>Caja Gratis</b> esperando 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>¡Rivales acechan tu puesto Nivel ${level}!</b>\n\n2 días fuera, ${name}. El Código Morse, el Combo Bursátil y <code>+${vaultCoins}</code> monedas te esperan 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>¡3 Días Ausente — Bóveda en Bloqueo!</b>\n\nLas ballenas te superan en la liga, ${name}. ¡Reclama <code>+${vaultCoins} 🪙</code> ahora! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>¡Citación de la Bolsa Subterránea (Nv.${level})!</b>\n\n5 días desconectado, ${name}. ¡Vuelve y demuestra que sigues en la cima! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Nota Secreta del Guardián GRAM:</b>\n\n"Una semana fuera, ${name}... ¡En el Snapshot cuenta la constancia!" Reclama tus <code>+${vaultCoins}</code> monedas 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>¿Volviste a la trampa de 9 a 5, ${name}?!</b>\n\n14 días sin verte. ¡Recupera tu trono Nivel ${level} en <b>RatsRace</b>! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>¡ÚLTIMO AVISO ANTES DEL FILTRO DEL SNAPSHOT GRAM!</b>\n\n${name}, llevas 30 días inactivo. Entra 5 segundos para proteger tu cuenta Nivel ${level}: 👇`,
    },
  },

  pt: {
    menuSettingLabel: 'Alertas Inteligentes do Cofre no Bot',
    playButton: '🚀 Coletar Cofre no RatsRace',
    channelButton: '📢 Canal Código Secreto',
    muteButton: '🔕 Silenciar Alertas',
    unmuteButton: '🔔 Ativar Alertas',
    mutedToast: '🔕 Lembretes automáticos silenciados.',
    unmutedToast: '🔔 Lembretes do cofre reativados!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>Bem-vindo ao Império RatsRace, ${name}!</b>\n\nFuja da <b>corrida dos ratos</b>, domine Wall Street e garanta seu airdrop de <b>GRAM</b> na rede <b>TON</b>! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Seu cofre de 3h lotou, ${name}!</b>\n\nCom <code>+${pph}/h</code>, há <b>+${vaultCoins} moedas</b> esperando coleta! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24h longe da mesa de trade, Chefe ${name}!</b>\n\n<b>+${vaultCoins} moedas</b>, ofensiva de <b>${streak} dias</b> em risco e <b>Caixa Grátis</b> na mesa! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rivais de olho na sua cadeira Nível ${level}!</b>\n\n2 dias offline, ${name}! Código Morse, Combo da Bolsa e <code>+${vaultCoins}</code> moedas prontos 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Dias Fora — Cofre Travado!</b>\n\nResgate <code>+${vaultCoins} 🪙</code> em um toque, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Convocação da Bolsa RatsRace (Nv.${level})!</b>\n\n5 dias ausente, ${name}. Volte e mostre quem manda no túnel! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Aviso Secreto do Guardião GRAM:</b>\n\n"1 semana longe, ${name}... No Snapshot, a consistência vale ouro!" Colete <code>+${vaultCoins}</code> moedas 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Voltou para a corrida dos ratos, ${name}?!</b>\n\n14 dias fora! Reassuma seu trono Nível ${level} no <b>RatsRace</b>! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>ÚLTIMO ALERTA ANTES DA PURGA DO SNAPSHOT GRAM!</b>\n\n30 dias inativo, ${name}! Entre por 5 segundos para manter seu Nível ${level} elegível: 👇`,
    },
  },

  de: {
    menuSettingLabel: 'Smarte Tresor-Erinnerungen im Bot',
    playButton: '🚀 Tresor leeren & RatsRace starten',
    channelButton: '📢 Geheimcode-Kanal',
    muteButton: '🔕 Stummschalten',
    unmuteButton: '🔔 Erinnerungen aktivieren',
    mutedToast: '🔕 Tresor-Erinnerungen deaktiviert.',
    unmutedToast: '🔔 Tresor-Erinnerungen wieder aktiv!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>Willkommen im RatsRace Imperium, ${name}!</b>\n\nEntkomme dem <b>Hamsterrad</b>, erobere die Wall Street und sichere dir deinen <b>GRAM</b> Airdrop auf <b>TON</b>! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Dein 3h-Tresor ist VOLL, ${name}!</b>\n\nMit <code>+${pph}/h</code> warten <b>+${vaultCoins} Coins</b> auf Abholung! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 Stunden Funkstille im Trading-Raum, Boss ${name}!</b>\n\n<b>+${vaultCoins} Coins</b>, dein <b>${streak}-Tage-Streak</b> & deine <b>Gratis-Box</b> warten! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rivalen lauern auf deinen Level-${level}-Platz!</b>\n\n2 Tage offline, ${name}! Morse-Code, Börsen-Combo & <code>+${vaultCoins}</code> Coins bereit 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Tage weg — Notverriegelung aktiv!</b>\n\nHol dir jetzt <code>+${vaultCoins} 🪙</code> mit einem Klick, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Vorladung der Untergrund-Börse (Lv.${level})!</b>\n\n5 Tage inaktiv, ${name}. Zeig allen, dass du noch im Rennen bist! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Geheimnotiz des GRAM-Wächters:</b>\n\n„Eine Woche weg, ${name}… Beim Snapshot zählt Beständigkeit!“ Hol dir <code>+${vaultCoins}</code> Coins 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Hat dich der 9-to-5-Alltag zurück, ${name}?!</b>\n\n14 Tage Stille! Hol dir deinen Level-${level}-Thron in <b>RatsRace</b> zurück! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>LETZTES TELEGRAMM VOR DEM GRAM-SNAPSHOT-FILTER!</b>\n\n30 Tage offline, ${name}! Öffne kurz die App, um dein Level-${level}-Konto aktiv zu halten: 👇`,
    },
  },

  fr: {
    menuSettingLabel: 'Rappels Intelligents du Coffre (Bot)',
    playButton: '🚀 Vider le Coffre sur RatsRace',
    channelButton: '📢 Canal Code Secret',
    muteButton: '🔕 Désactiver rappels',
    unmuteButton: '🔔 Réactiver rappels',
    mutedToast: '🔕 Rappels automatiques désactivés.',
    unmutedToast: '🔔 Rappels du coffre réactivés !',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>Bienvenue dans l’Empire RatsRace, ${name} !</b>\n\nÉchappe à la <b>Rat Race</b>, domine Wall Street et gagne ton airdrop <b>GRAM</b> sur <b>TON</b> ! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Ton coffre de 3h déborde, ${name} !</b>\n\nÀ <code>+${pph}/h</code>, <b>+${vaultCoins} pièces</b> t’attendent ! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24h d’absence au bureau de trading, Boss ${name} !</b>\n\n<b>+${vaultCoins} pièces</b>, ta série de <b>${streak}j</b> et ta <b>Boîte Gratuite</b> t’attendent ! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Des rivaux visent ton siège Niveau ${level} !</b>\n\n2 jours absent, ${name} ! Code Morse, Combo Bourse et <code>+${vaultCoins}</code> pièces prêts 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Jours Absent — Coffre Verrouillé !</b>\n\nRécupère <code>+${vaultCoins} 🪙</code> en un clic, ${name} ! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Convocation de la Bourse RatsRace (Niv.${level}) !</b>\n\n5 jours hors-ligne, ${name}. Reviens prouver qui dirige le tunnel ! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Message Secret du Gardien GRAM :</b>\n\n« Une semaine déjà, ${name}… Au Snapshot, la fidélité pèse lourd ! » Réclame <code>+${vaultCoins}</code> pièces 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Retombé dans le piège métro-boulot-dodo, ${name} ?!</b>\n\n14 jours d’absence ! Reprends ton trône Niv.${level} sur <b>RatsRace</b> ! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>DERNIER TÉLÉGRAMME AVANT LE TRI DU SNAPSHOT GRAM !</b>\n\n30 jours inactif, ${name} ! Ouvre l’app 5 secondes pour sécuriser ton statut Niv.${level} : 👇`,
    },
  },

  hi: {
    menuSettingLabel: 'बॉट में स्मार्ट तिजोरी रिमाइंडर',
    playButton: '🚀 तिजोरी खाली करें • RatsRace खोलें',
    channelButton: '📢 सीक्रेट कोड चैनल',
    muteButton: '🔕 रिमाइंडर बंद करें',
    unmuteButton: '🔔 रिमाइंडर चालू करें',
    mutedToast: '🔕 ऑटो रिमाइंडर बंद कर दिए गए हैं।',
    unmutedToast: '🔔 स्मार्ट तिजोरी रिमाइंडर फिर से चालू हैं!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>RatsRace अंडरग्राउंड साम्राज्य में स्वागत है, ${name}!</b>\n\n<b>Rat Race</b> से बाहर निकलें, ट्रेडिंग सीखें और <b>TON</b> पर <b>GRAM</b> एयरड्रॉप जीतें! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>आपकी 3-घंटे की तिजोरी भर गई है, ${name}!</b>\n\n<code>+${pph}/h</code> की रफ़्तार से <b>+${vaultCoins} कॉइन्स</b> तैयार हैं! अभी क्लेम करें 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 घंटे से ट्रेडिंग रूम बंद है, बॉस ${name}!</b>\n\n<b>+${vaultCoins} कॉइन्स</b>, आपका <b>${streak}-दिन का स्ट्रीक</b> और <b>फ़्री लकी बॉक्स</b> इंतज़ार कर रहे हैं! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>प्रतिद्वंद्वी आपकी Level ${level} कुर्सी पर नज़र गड़ाए हैं!</b>\n\n2 दिन ऑफ़लाइन, ${name}! आज का मोर्स कोड, कॉम्बो और <code>+${vaultCoins}</code> कॉइन्स तैयार हैं 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 दिन की अनुपस्थिति — तिजोरी लॉक!</b>\n\nएक टैप में <code>+${vaultCoins} 🪙</code> क्लेम करें, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>RatsRace एक्सचेंज समन (Lv.${level})!</b>\n\n5 दिन से ऑफ़लाइन, ${name}। अभी लौटें और अपनी ताकत दिखाएं! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>GRAM तिजोरी रक्षक का गुप्त संदेश:</b>\n\n"पूरा 1 हफ़्ता बीत गया ${name}... स्नैपशॉट में निरंतरता ही असली सोना है!" <code>+${vaultCoins}</code> कॉइन्स लें 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>क्या आप फिर 9-से-5 के जाल में फंस गए, ${name}?!</b>\n\n14 दिन बीत गए! <b>RatsRace</b> में अपना Level ${level} सिंहासन वापस लें! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>GRAM स्नैपशॉट छंटनी से पहले अंतिम अलर्ट!</b>\n\n${name}, 30 दिन से इनएक्टिव! अपना Level ${level} अकाउंट सुरक्षित करने के लिए अभी 5 सेकंड के लिए ऐप खोलें: 👇`,
    },
  },

  uz: {
    menuSettingLabel: 'Botda aqlli xazina eslatmalari',
    playButton: '🚀 Xazinani olish • RatsRace',
    channelButton: '📢 Maxfiy kod kanali',
    muteButton: '🔕 Eslatmani o‘chirish',
    unmuteButton: '🔔 Eslatmani yoqish',
    mutedToast: '🔕 Avtomatik xazina eslatmalari o‘chirildi.',
    unmutedToast: '🔔 Xazina eslatmalari yana faol!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>RatsRace yerosti imperiyasiga xush kelibsiz, ${name}!</b>\n\n<b>Kalamushlar poygasidan</b> chiqing, Uoll-stritni zabt eting va <b>TON</b> tarmog‘ida <b>GRAM</b> airdrop ulushingizni oling! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>3 soatlik xazinangiz to‘ldi, ${name}!</b>\n\n<code>+${pph}/soat</code> tezlikda <b>+${vaultCoins} tanga</b> yig‘ildi! Mayning to‘xtab qolmasligi uchun hoziroq oling 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 soatdan beri treyding xonangiz jim, Boss ${name}!</b>\n\n<b>+${vaultCoins} tanga</b>, <b>${streak}-kunlik strik</b> va <b>Bepul Omad Qutisi</b> sizni kutmoqda! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Raqiblar ${level}-darajali o‘rningizni ko‘zlamoqda!</b>\n\n2 kun kirmadingiz, ${name}! Bugungi Morze kodi, Birja kombo va <code>+${vaultCoins}</code> tanga tayyor 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 kunlik tanaffus — Xazina bloklandi!</b>\n\nBir bosishda <code>+${vaultCoins} 🪙</code> tangani yig‘ib oling, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Yerosti Birjasi Chaqiruv Qog‘ozi (Lv.${level})!</b>\n\n5 kunlik sukunat, ${name}. Hoziroq qaytib, yetakchiligingizni isbotlang! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>GRAM Xazina Qo‘riqchisidan maxfiy xat:</b>\n\n"1 hafta o‘tdi, ${name}... Snapshot kechasida faollik hal qiluvchi kuchga ega!" <code>+${vaultCoins}</code> tangani oling 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Yana oddiy ish tuzog‘iga qaytingizmi, ${name}?!</b>\n\n14 kun o‘tdi! <b>RatsRace</b>da ${level}-darajali taxtingizni qaytarib oling! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>GRAM SNAPSHOT SARALASHIDAN OLDINGI SO‘NGGI XABAR!</b>\n\n${name}, 30 kun nofaolsiz! ${level}-darajali hisobingizni yashil ro‘yxatda saqlash uchun 5 soniyaga kiring: 👇`,
    },
  },

  uk: {
    menuSettingLabel: 'Розумні сповіщення сейфа в боті',
    playButton: '🚀 Забрати сейф у RatsRace',
    channelButton: '📢 Канал секретних кодів',
    muteButton: '🔕 Вимкнути сповіщення',
    unmuteButton: '🔔 Увімкнути сповіщення',
    mutedToast: '🔕 Автоматичні сповіщення сейфа вимкнено.',
    unmutedToast: '🔔 Сповіщення сейфа знову активні!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>Ласкаво просимо до імперії RatsRace, ${name}!</b>\n\nВирвись із <b>щурячих перегонів</b>, опануй трейдинг та забери свій аірдроп <b>GRAM</b> у мережі <b>TON</b>! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Твій 3-годинний сейф переповнений, ${name}!</b>\n\nЗ доходом <code>+${pph}/год</code> накопичено <b>+${vaultCoins} монет</b>! Забери зараз 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 години без входу в термінал, босе ${name}!</b>\n\nНа тебе чекають <b>+${vaultCoins} монет</b>, серія <b>${streak} дн.</b> та <b>Безкоштовний Бокс</b>! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Конкуренти зазіхають на твоє крісло Рів.${level}!</b>\n\n2 дні офлайн, ${name}! Код Морзе, комбо біржі та <code>+${vaultCoins}</code> монет вже чекають 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 дні тиші — Аварійний замок сейфа!</b>\n\nЗабери <code>+${vaultCoins} 🪙</code> одним дотиком, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Виклик Підземної Біржі RatsRace (Рів.${level})!</b>\n\n5 днів без угод, ${name}. Повернись і покажи клас! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Таємний лист Охоронця GRAM:</b>\n\n«Минув тиждень, ${name}... Під час Снапшоту цінується стабільність!» Забери <code>+${vaultCoins}</code> монет 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Невже щурячі перегони знову затягнули тебе, ${name}?!</b>\n\n14 днів тиші! Поверни свій трон Рів.${level} у <b>RatsRace</b>! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>ОСТАННЯ ТЕЛЕГРАМА ПЕРЕД ФІЛЬТРОМ СНАПШОТУ GRAM!</b>\n\n${name}, 30 днів без входу! Зайди на 5 секунд, щоб зберегти акаунт Рів.${level} серед переможців: 👇`,
    },
  },

  id: {
    menuSettingLabel: 'Pengingat Brankas Pintar di Bot',
    playButton: '🚀 Klaim Brankas & Buka RatsRace',
    channelButton: '📢 Channel Kode Rahasia',
    muteButton: '🔕 Bisukan Pengingat',
    unmuteButton: '🔔 Aktifkan Pengingat',
    mutedToast: '🔕 Pengingat otomatis brankas dinonaktifkan.',
    unmutedToast: '🔔 Pengingat brankas pintar aktif kembali!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>Selamat datang di Kekaisaran Bawah Tanah RatsRace, ${name}!</b>\n\nKeluar dari <b>Rat Race</b>, kuasai Wall Street & raih airdrop <b>GRAM</b> di jaringan <b>TON</b>! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>Brankas 3 Jam Kamu PENUH, ${name}!</b>\n\nDengan <code>+${pph}/jam</code>, ada <b>+${vaultCoins} koin</b> siap diklaim! 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>24 Jam Ruang Trading Gelap, Bos ${name}!</b>\n\n<b>+${vaultCoins} koin</b>, streak <b>Hari ke-${streak}</b> & <b>Kotak Hoki Gratis</b> menunggumu! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>Rival Mengincar Kursi Level ${level} Milikmu!</b>\n\n2 hari offline, ${name}! Sandi Morse, Kombo Bursa & <code>+${vaultCoins}</code> koin siap diambil 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3 Hari Absen — Brankas Terkunci Darurat!</b>\n\nKlaim <code>+${vaultCoins} 🪙</code> dalam satu ketukan, ${name}! 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>Panggilan Bursa Bawah Tanah (Lv.${level})!</b>\n\n5 hari menghilang, ${name}. Kembali sekarang & buktikan nyalimu! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>Pesan Rahasia Penjaga Brankas GRAM:</b>\n\n"Sudah 1 minggu, ${name}... Malam Snapshot menilai konsistensi!" Ambil <code>+${vaultCoins}</code> koin sekarang 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>Terjebak Rat Race 9-to-5 Lagi, ${name}?!</b>\n\n14 hari sepi! Rebut kembali takhta Level ${level} di <b>RatsRace</b>! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>TELEGRAM TERAKHIR SEBELUM SELEKSI SNAPSHOT GRAM!</b>\n\n30 hari tidak aktif, ${name}! Masuk 5 detik sekarang agar akun Level ${level} tetap aman: 👇`,
    },
  },

  zh: {
    menuSettingLabel: '机器人智能金库提醒 (私聊)',
    playButton: '🚀 领取金库并进入 RatsRace',
    channelButton: '📢 每日密码频道',
    muteButton: '🔕 关闭提醒',
    unmuteButton: '🔔 开启提醒',
    mutedToast: '🔕 自动金库提醒已关闭。',
    unmutedToast: '🔔 智能金库提醒已重新开启！',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>欢迎来到 RatsRace 地下金融帝国，${name}！</b>\n\n逃离朝九晚五的<b>老鼠赛跑 (Rat Race)</b>，征服华尔街，赢取 <b>TON</b> 链上 <b>GRAM</b> 空投！👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>你的 3 小时金库已满载，${name}！</b>\n\n当前算力 <code>+${pph}/h</code>，已有 <b>+${vaultCoins} 金币</b>等待领取！一键收割继续挖矿 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>1号隧道紧急通报，老板 ${name}！</b>\n\n你已离线 24 小时！<b>+${vaultCoins} 金币</b>待领、<b>第 ${streak} 天连签</b>即将中断，今日<b>免费盲盒</b>还在桌上！👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>对手正觊觎你的 Lv.${level} 交易席位！</b>\n\n离线 2 天了 ${name}！今日摩斯密码、证券黄金组合与 <code>+${vaultCoins}</code> 金币等你拿 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>离线 3 天 — 地下金库已触发紧急锁定！</b>\n\n大户正在排行榜反超你，${name}！立即领取 <code>+${vaultCoins} 🪙</code> 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>RatsRace 地下交易所传票 (Lv.${level})！</b>\n\n5 天未现身，${name}，快回来证明你仍是华尔街之狼！👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>GRAM 金库守卫的密信：</b>\n\n“整整一周了，${name}……空投快照之夜看重的是持续活跃而非沉睡账户！” 速领 <code>+${vaultCoins}</code> 金币 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>难道你又回到了打工人的老鼠赛跑，${name}？！</b>\n\n14 天未见身影！快回 <b>RatsRace</b> 夺回你的 Lv.${level} 王座！👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>GRAM 快照大清洗前的最后急电！</b>\n\n${name}，你已 30 天未登录！只需进入游戏 5 秒，即可锁定 Lv.${level} 账号的空投白名单资格：👇`,
    },
  },

  ko: {
    menuSettingLabel: '봇 스마트 금고 알림 (DM)',
    playButton: '🚀 금고 수령 & RatsRace 입장',
    channelButton: '📢 일일 시크릿 코드 채널',
    muteButton: '🔕 알림 끄기',
    unmuteButton: '🔔 알림 켜기',
    mutedToast: '🔕 자동 금고 알림이 해제되었습니다.',
    unmutedToast: '🔔 스마트 금고 알림이 다시 활성화되었습니다!',
    welcomeStartHtml: ({ name }) =>
      `🐭🏁 <b>RatsRace 지하 크립토 제국에 오신 것을 환영합니다, ${name}!</b>\n\n다람쥐 쳇바퀴 같은 <b>랫 레이스(Rat Race)</b>를 탈출하고 월스트리트를 정복해 <b>TON</b> 체인 <b>GRAM</b> 에어드랍을 차지하세요! 👇`,
    stagesHtml: {
      vault_3h: ({ name, vaultCoins, pph }) =>
        `🧀💰 <b>3시간 금고가 가득 찼습니다, ${name}!</b>\n\n<code>+${pph}/h</code> 속도로 <b>+${vaultCoins} 코인</b>이 쌓였습니다! 지금 수령해 채굴을 이어가세요 👇`,
      day_1: ({ name, vaultCoins, streak }) =>
        `🚨🐭 <b>터널 1호 긴급 보고, 보스 ${name}!</b>\n\n24시간 부재 중입니다! <b>+${vaultCoins} 코인</b>, <b>${streak}일 연속 출석</b>, 그리고 오늘의 <b>무료 럭키박스</b>가 기다립니다! 👇`,
      day_2: ({ name, level, vaultCoins }) =>
        `🕵️‍♂️⚡ <b>라이벌들이 당신의 Lv.${level} 자리를 노립니다!</b>\n\n이틀째 오프라인입니다, ${name}! 오늘의 모스 부호, 증권 콤보와 <code>+${vaultCoins}</code> 코인을 챙기세요 👇`,
      day_3: ({ name, vaultCoins }) =>
        `🔒🏦 <b>3일 부재 — 지하 금고 비상 잠금!</b>\n\n고래들이 랭킹을 추월하고 있습니다, ${name}! 원터치로 <code>+${vaultCoins} 🪙</code> 수령하기 👇`,
      day_5: ({ name, level }) =>
        `📜⚖️ <b>RatsRace 지하 거래소 소환장 (Lv.${level})!</b>\n\n5일간의 침묵을 깨고 지금 돌아와 건재함을 증명하세요, ${name}! 👇`,
      day_7: ({ name, vaultCoins }) =>
        `🔑💎 <b>GRAM 금고지기의 극비 서신:</b>\n\n"일주일이 지났군요, ${name}... 스냅샷의 밤에는 꾸준한 활동이 가장 큰 가중치를 받습니다!" <code>+${vaultCoins}</code> 코인 수령 👇`,
      day_14: ({ name, level }) =>
        `👑🔥 <b>다시 쳇바퀴 일상으로 돌아가셨나요, ${name}?!</b>\n\n14일간의 공백! <b>RatsRace</b>에서 Lv.${level} 왕좌를 되찾으세요! 👇`,
      day_30: ({ name, level }) =>
        `🚨🌪️ <b>GRAM 스냅샷 대정화 직전 최후의 전문!</b>\n\n${name}님, 30일 미접속 상태입니다! 단 5초만 접속해 Lv.${level} 계정의 에어드랍 자격을 보호하세요: 👇`,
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
): { text: string; toggleButtonLabel: string; toggleCallbackData: string } {
  const code = normalizeLanguageCode(lang, 'fa');
  const pack = LOCALIZED_PACKS[code];
  if (action === 'mute') {
    return {
      text: pack.mutedToast,
      toggleButtonLabel: pack.unmuteButton,
      toggleCallbackData: 'retention_unmute',
    };
  }
  return {
    text: pack.unmutedToast,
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
  const cleanChannel = (params.officialChannelHandle || '@RatsRace_Channel')
    .replace(/^@/, '')
    .trim();

  const inlineKeyboard: Array<Array<Record<string, unknown>>> = [];
  if (params.appUrl && /^https:\/\//i.test(params.appUrl)) {
    inlineKeyboard.push([
      {
        text: pack.playButton,
        web_app: { url: params.appUrl },
      },
    ]);
  }
  if (cleanChannel) {
    inlineKeyboard.push([
      {
        text: pack.channelButton,
        url: `https://t.me/${cleanChannel}`,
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
  const cleanChannel = (params.officialChannelHandle || '@RatsRace_Channel')
    .replace(/^@/, '')
    .trim();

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

  const secondRow: Array<Record<string, unknown>> = [];
  if (cleanChannel) {
    secondRow.push({
      text: pack.channelButton,
      url: `https://t.me/${cleanChannel}`,
    });
  }
  secondRow.push({
    text: pack.muteButton,
    callback_data: 'retention_mute',
  });
  inlineKeyboard.push(secondRow);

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
