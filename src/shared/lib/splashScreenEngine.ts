import { LanguageCode } from '../i18n/dictionaries';

export type SplashHintCategory =
  | 'snapshot_hidden_scale'
  | 'purge_storm_sybil'
  | 'sky_earth_stars_ton'
  | 'colony_streak_multipliers'
  | 'promised_day_whispers';

export interface SplashMysteryHint {
  id: string;
  category: SplashHintCategory;
  textFa: string;
  textEn: string;
  textAr?: string;
  textRu?: string;
}

export interface MiningCountdownInfo {
  dayOfYear: number;
  totalSeasonDays: 365;
  daysLeft: number;
  progressPercent: number;
  hoursLeftToday: number;
  minutesLeftToday: number;
  secondsLeftToday: number;
  headlineFa: string;
  headlineEn: string;
  headlineAr: string;
  headlineRu: string;
}

/**
 * Calculates the 365-day seasonal mining countdown starting January 1st:
 * - Jan 1 (Day 1 of year)  -> 365 days left for mining
 * - Jan 2 (Day 2 of year)  -> 364 days left for mining
 * - Dec 31 (Day 365)       -> 1 day left for mining
 */
export function calculateMiningDaysRemaining(referenceDate: Date = new Date()): MiningCountdownInfo {
  const year = referenceDate.getUTCFullYear();
  const startOfYearUtc = Date.UTC(year, 0, 1);
  const currentUtc = Date.UTC(
    year,
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );

  const rawDayOfYear = Math.floor((currentUtc - startOfYearUtc) / 86_400_000) + 1;
  const dayOfYear = Math.max(1, Math.min(365, rawDayOfYear));
  const daysLeft = Math.max(1, 365 - dayOfYear + 1);
  const progressPercent = Number((((365 - daysLeft) / 365) * 100).toFixed(1));

  const hoursLeftToday = 23 - referenceDate.getUTCHours();
  const minutesLeftToday = 59 - referenceDate.getUTCMinutes();
  const secondsLeftToday = 59 - referenceDate.getUTCSeconds();

  const faDigits = (n: number) => n.toLocaleString('fa-IR');

  return {
    dayOfYear,
    totalSeasonDays: 365,
    daysLeft,
    progressPercent,
    hoursLeftToday,
    minutesLeftToday,
    secondsLeftToday,
    headlineFa: `${faDigits(daysLeft)} روز باقی‌مانده برای استخراج`,
    headlineEn: `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left for mining`,
    headlineAr: `متبقي ${daysLeft} يوم للتعدين`,
    headlineRu: `Осталось ${daysLeft} дн. для майнинга`,
  };
}

/**
 * 50 Metaphorical "Laws of Dividing the Underground Spoils" (قوانینِ تقسیمِ غنائم در زیرزمین)
 * Double-entendre RATS & STAR lore hints covering Snapshot, Anti-Sybil Purge,
 * Sky Stars & TON Bridges, Colony & Unbroken Digging Streaks, and Whispers of the Reckoning Day.
 */
export const SPLASH_MYSTERY_HINTS_CATALOG: SplashMysteryHint[] = [
  // --- بخش اول: رازِ لحظه شمارش و ترازویِ پنهان (۱ تا ۱۰) ---
  {
    id: 'hint_01',
    category: 'snapshot_hidden_scale',
    textFa: 'وقتی ناگهان چراغِ انبارِ بزرگ روشن شود، به آنچه در دهان داری نگاه نمی‌کنند؛ عمقِ نقبی که تا آن ثانیه کنده‌ای سهمت را مشخص می‌کند...',
    textEn: 'When the Great Granary lamp suddenly ignites, they do not look at what is in your mouth; the depth of the tunnel you dug up to that second defines your share...',
  },
  {
    id: 'hint_02',
    category: 'snapshot_hidden_scale',
    textFa: 'در شبِ تقسیمِ غله، ترازو را با کیسه‌هایِ پر وزن نمی‌کنند؛ جایِ دندان‌هایت بر دیوارِ سنگی، سندِ مالکیتِ توست...',
    textEn: 'On the night of dividing the grain, the scale is not weighed by stuffed sacks; the marks of your teeth upon the stone wall are your deed of ownership...',
  },
  {
    id: 'hint_03',
    category: 'snapshot_hidden_scale',
    textFa: 'هیچ‌کس نمی‌داند درِ آهنی در کدام ثانیه قفل می‌شود؛ برنده‌ها کسانی هستند که پیش از شنیدنِ صدایِ چرخشِ کلید، بارِ خود را بسته بودند...',
    textEn: 'No one knows in which second the iron gate locks; the victors are those who packed their load before hearing the turn of the key...',
  },
  {
    id: 'hint_04',
    category: 'snapshot_hidden_scale',
    textFa: 'عددی که هر روز جلویِ چشمانت بزرگ می‌شود، شاید فقط سایه‌ای برایِ سرگرم کردنِ تماشاگران باشد؛ گنجِ واقعی را با معیارهایی وزن می‌کنند که در هیچ صفحه‌ای نوشته نشده است...',
    textEn: 'The number growing before your eyes each day may only be a shadow to amuse spectators; the true treasure is weighed by criteria written on no page...',
  },
  {
    id: 'hint_05',
    category: 'snapshot_hidden_scale',
    textFa: 'در روزِ آخر، انباردار به تپه سکه‌هایِ راکد می‌خندد؛ او به دنبالِ کسانی است که فلزِ بازکننده قفل‌ها را زیرِ زبانشان پنهان کرده‌اند...',
    textEn: 'On the final day, the Vault Keeper laughs at mountains of idle coins; he seeks those who hid the lock-opening metal beneath their tongue...',
  },
  {
    id: 'hint_06',
    category: 'snapshot_hidden_scale',
    textFa: 'وقتی زنگِ تقسیم به صدا درآید، دست‌ها باید بالا بروند؛ آنچه بعد از صدایِ زنگ جمع کنی، متعلق به خاک است نه متعلق به تو...',
    textEn: 'When the bell of division rings, paws must rise; whatever you gather after the bell belongs to the dust, not to you...',
  },
  {
    id: 'hint_07',
    category: 'snapshot_hidden_scale',
    textFa: 'دو موش در یک دالان دویدند؛ اولی فقط کیسه پر کرد و دومی نقشه‌هایِ دالان را خرید. در روزِ باز شدنِ خزانه، کیسه‌ها سوراخ شدند و نقشه‌ها طلا زاییدند...',
    textEn: 'Two rats ran through one tunnel; the first only stuffed its sack, the second bought the tunnel blueprints. When the vault opened, sacks tore and blueprints bore gold...',
  },
  {
    id: 'hint_08',
    category: 'snapshot_hidden_scale',
    textFa: 'درِ خروجیِ هزارتو بسیار باریک است؛ موشی که از حرصِ جمع کردنِ خرده‌نان شکمش باد کرده باشد، در روزِ فرارِ بزرگ پشتِ شکاف گیر می‌کند...',
    textEn: 'The exit of the labyrinth is razor-narrow; a rat swollen with greed from hoarding crumbs gets wedged behind the crack on the day of the Great Escape...',
  },
  {
    id: 'hint_09',
    category: 'snapshot_hidden_scale',
    textFa: 'پنج وزنه نامرئی زیرِ کفه ترازو کار گذاشته شده است؛ کسی که تمامِ زورش را فقط رویِ یک وزنه بگذارد، در روزِ داوری ترازویش واژگون می‌شود...',
    textEn: 'Five invisible weights are set beneath the scale; whoever puts all their strength on a single weight will see their balance overturn on Judgment Day...',
  },
  {
    id: 'hint_10',
    category: 'snapshot_hidden_scale',
    textFa: 'سهمِ هر کس در تاریکی نوشته می‌شود و در روشنایی خوانده می‌شود؛ وقتی نور به زیرزمین بتابد، دیگر فرصتِ تغییرِ سرنوشت نیست...',
    textEn: 'Every share is written in darkness and read in the light; once light pierces the underground, the time to alter fate has passed...',
  },

  // --- بخش دوم: طوفانِ پاکسازی و غربالگری (۱۱ تا ۲۰) ---
  {
    id: 'hint_11',
    category: 'purge_storm_sybil',
    textFa: 'پیش از آنکه درِ سیلو باز شود، دودِ غلیظی در تونل‌ها رها می‌کنند؛ موش‌هایِ کوکی و آهنی خفه می‌شوند و تنها آن‌هایی که خونِ گرم در رگ دارند به گندم می‌رسند...',
    textEn: 'Before the silo gates open, thick smoke is released into the tunnels; clockwork and iron rats suffocate, and only those with warm blood reach the wheat...',
  },
  {
    id: 'hint_12',
    category: 'purge_storm_sybil',
    textFa: 'صد سایه مصنوعی که با یک نخ حرکت می‌کنند، با یک ضربه قیچی بریده می‌شوند؛ و تمامِ سهمِ آن‌ها به جیبِ یک موجودِ زنده می‌ریزد...',
    textEn: 'A hundred artificial shadows pulled by a single string are severed with one snip of the shears; and all their share pours into the pocket of the living...',
  },
  {
    id: 'hint_13',
    category: 'purge_storm_sybil',
    textFa: 'طعمه اول همیشه مسموم است تا حریص‌هایِ ماشینی را غربال کند؛ سفره اصلی زمانی پهن می‌شود که صدایِ چرخ‌دنده‌هایِ تقلبی خاموش شده باشد...',
    textEn: 'The first bait is always poisoned to sift out mechanical greed; the grand feast is spread only after the clatter of counterfeit gears falls silent...',
  },
  {
    id: 'hint_14',
    category: 'purge_storm_sybil',
    textFa: 'ردپایِ موشی که سال‌ها در این کوچه‌ها زیسته، با کسی که دیشب از دیوار پریده یکی نیست؛ خاکِ زیرزمین بویِ شناسنامه‌هایِ قدیمی را می‌شناسد...',
    textEn: 'The footprint of a rat who lived years in these alleys is never mistaken for one who jumped the wall last night; the underground soil knows ancient pedigrees...',
  },
  {
    id: 'hint_15',
    category: 'purge_storm_sybil',
    textFa: 'نگهبانِ دروازه چشم ندارد، اما نبض را می‌شمارد؛ کسانی که با ریتمِ یکنواختِ ماشین به دیوار کوبیده‌اند، پشتِ درِ بسته جا می‌مانند...',
    textEn: 'The gatekeeper has no eyes, yet he counts the pulse; those who hammered the wall with the monotone rhythm of a machine are left behind locked doors...',
  },
  {
    id: 'hint_16',
    category: 'purge_storm_sybil',
    textFa: 'وقتی آب را به دالان‌ها باز کنند، هر آنچه از سیم و شیشه ساخته شده ته‌نشین می‌شود؛ فقط زنده‌ها شنا می‌کنند و به ساحلِ طلا می‌رسند...',
    textEn: 'When floodwaters are released into the corridors, everything made of wire and glass sinks; only the living swim to the golden shore...',
  },
  {
    id: 'hint_17',
    category: 'purge_storm_sybil',
    textFa: 'تله‌گذار هزار دانه تقلبی رویِ زمین ریخته تا ببیند چه کسی بدونِ بو کشیدن می‌بلعد؛ سهمِ نهایی مالِ کسی است که فرقِ گندمِ واقعی و سنگ‌ریزه را می‌داند...',
    textEn: 'The trap-maker scattered a thousand fake grains to see who swallows without sniffing; the final share belongs to him who knows true wheat from pebbles...',
  },
  {
    id: 'hint_18',
    category: 'purge_storm_sybil',
    textFa: 'کسی که با ده نقابِ یکسان در صفِ غله بایستد، در لحظه شمارش حتی یک دانه هم به خانه نمی‌برد؛ آینه زیرزمین چهره واقعی را نشان می‌دهد...',
    textEn: 'Whoever stands in the grain line wearing ten identical masks takes home not a single seed at the reckoning; the underground mirror reveals the true face...',
  },
  {
    id: 'hint_19',
    category: 'purge_storm_sybil',
    textFa: 'در شبِ غربالِ بزرگ، لانه‌هایی که هیچ بویی از زندگی و معامله در آن‌ها نیست، با یک جارویِ سنگین از نقشه پاک می‌شوند...',
    textEn: 'On the night of the Great Sifting, burrows devoid of the scent of life and trade are swept off the map with a single heavy broom...',
  },
  {
    id: 'hint_20',
    category: 'purge_storm_sybil',
    textFa: 'هر چقدر طوفانِ پاکسازی شدیدتر باشد، سهمِ بازماندگانِ اصیل سنگین‌تر می‌شود؛ از صدایِ رعد در تونل‌ها نترس اگر ریشه‌ات واقعی است...',
    textEn: 'The fiercer the storm of purification, the heavier the share of authentic survivors; fear not the thunder in the tunnels if your roots are real...',
  },

  // --- بخش سوم: رازِ آینه آسمان و زمین (۲۱ تا ۳۰) ---
  {
    id: 'hint_21',
    category: 'sky_earth_stars_ton',
    textFa: 'موش‌هایِ دانا فقط به خاکِ زیرِ پایشان نگاه نمی‌کنند؛ کسی که تکه‌ای از نورِ ستاره (STAR) را به زیرزمین بیاورد، راهِ خزانه را روشن کرده است...',
    textEn: 'Wise rats do not merely stare at the dirt beneath their paws; whoever brings a shard of STAR light underground illuminates the path to the vault...',
  },
  {
    id: 'hint_22',
    category: 'sky_earth_stars_ton',
    textFa: 'زیرزمین تاریک است و انباردار نابینا؛ او تنها کسانی را از دور تشخیص می‌دهد که نشانِ درخشانِ ستاره‌ها بر سینه‌شان می‌سوزد...',
    textEn: 'The underground is dark and the Vault Keeper is blind; from afar he recognizes only those whose chests burn with the radiant emblem of Stars...',
  },
  {
    id: 'hint_23',
    category: 'sky_earth_stars_ton',
    textFa: 'هر ستاره‌ای که از آسمان به چاهِ زیرزمین می‌افتد، فقط یک نورِ گذرا نیست؛ مهری از جنسِ آتش است که رویِ پرونده‌ات حک می‌شود...',
    textEn: 'Every Star that falls from the sky into the underground well is no fleeting spark; it is a seal of fire branded onto your permanent ledger...',
  },
  {
    id: 'hint_24',
    category: 'sky_earth_stars_ton',
    textFa: 'کسی که کیسه چرمی‌اش را به پلِ بزرگِ آبی متصل نکرده باشد، در روزِ بارشِ طلا دست‌هایش پر می‌شود اما جیبش خالی می‌ماند...',
    textEn: 'Whoever fails to tether their leather pouch to the Great Blue Bridge will have full paws on the day gold rains, yet walk away with empty pockets...',
  },
  {
    id: 'hint_25',
    category: 'sky_earth_stars_ton',
    textFa: 'در تالارِ نهایی، بینِ کسی که فقط از سفره برداشته با کسی که یک بار چرخِ آسیاب را با ستاره چرخانده، دیواری از طلا کشیده می‌شود...',
    textEn: 'In the final hall, a wall of gold separates one who only took from the table from one who turned the millstone with a Star...',
  },
  {
    id: 'hint_26',
    category: 'sky_earth_stars_ton',
    textFa: 'پلِ خروجیِ زیرزمین ظرفیتِ محدودی دارد؛ اولویتِ عبور همیشه با کاروان‌هایی است که فانوسِ ستاره‌ای در دست دارند...',
    textEn: 'The exit bridge of the underground has finite capacity; priority of passage always belongs to caravans carrying a Star-lit lantern...',
  },
  {
    id: 'hint_27',
    category: 'sky_earth_stars_ton',
    textFa: 'یک جرقه از جنسِ ستاره در تاریکیِ مطلق، وزنِ هزار ساعت دویدن در دالان‌هایِ سرد را چند برابر می‌کند...',
    textEn: 'A single spark forged of Starlight in pitch darkness multiplies the weight of a thousand hours spent running through cold corridors...',
  },
  {
    id: 'hint_28',
    category: 'sky_earth_stars_ton',
    textFa: 'خزانه‌دار نامِ کسانی را که پیش از باز شدنِ دروازه، نشانیِ انبارِ شخصیِ خود را ثبت کرده‌اند، در بالایِ طومار می‌نویسد...',
    textEn: 'The Treasurer inscribes at the very top of the scroll the names of those who registered their personal vault address before the gates opened...',
  },
  {
    id: 'hint_29',
    category: 'sky_earth_stars_ton',
    textFa: 'وقتی زمین و آسمان در روزِ آخر به هم برسند، تنها زبانِ مشترک بینِ موش‌ها و ستاره‌ها، امضایی است که بر زنجیرِ آبی ثبت شده...',
    textEn: 'When earth and sky converge on the final day, the only common language between Rats and Stars is the signature etched upon the Blue Chain...',
  },
  {
    id: 'hint_30',
    category: 'sky_earth_stars_ton',
    textFa: 'طلا به سمتِ طلا جذب می‌شود؛ لانه‌ای که بویِ ستاره بدهد، در روزِ تقسیمِ غنائم سهمِ شیر را می‌بلعد...',
    textEn: 'Gold is drawn to gold; a burrow that carries the scent of Stars devours the lion’s share when the spoils are divided...',
  },

  // --- بخش چهارم: تداومِ حفاری، کلونی و ضریب‌هایِ نامرئی (۳۱ تا ۴۰) ---
  {
    id: 'hint_31',
    category: 'colony_streak_multipliers',
    textFa: 'سنگِ خارا با یک ضربه تبر نمی‌شکند؛ جایزه بزرگ برایِ کسی است که ۳۶۵ شب بی‌وقفه، صدایِ کلنگش در تونل پیچیده باشد...',
    textEn: 'Granite does not shatter with one swing of the pickaxe; the grand prize belongs to the one whose pick echoed through the tunnel for 365 unbroken nights...',
  },
  {
    id: 'hint_32',
    category: 'colony_streak_multipliers',
    textFa: 'موشی که تنها حفاری می‌کند فقط به اندازه دهانِ خودش پنیر می‌برد؛ اما کسی که یک کلونیِ بیدار به زیرزمین بیاورد، صاحبِ کلِ انبار می‌شود...',
    textEn: 'A rat who digs alone carries home only enough cheese for its own mouth; whoever brings an awakened colony underground claims the entire granary...',
  },
  {
    id: 'hint_33',
    category: 'colony_streak_multipliers',
    textFa: 'لشکرِ خاموش به کارِ هیچ پادشاهی نمی‌آید؛ یک متحد که هر روز دندان به سنگ می‌ساید، از صد همسفرِ خواب‌آلود ارزشمندتر است...',
    textEn: 'A silent army serves no king; one ally who grinds teeth against stone every day outweighs a hundred sleeping companions...',
  },
  {
    id: 'hint_34',
    category: 'colony_streak_multipliers',
    textFa: 'قابِ دورِ تصویرت و ردایی که بر تن داری، در چشمِ تماشاگران زیبایی است؛ اما در چشمِ الگوریتمِ خزانه، کدِ دسترسی به طبقاتِ ممنوعه است...',
    textEn: 'The frame around your portrait and the robe you wear look like ornament to spectators; to the vault algorithm, they are access codes to forbidden tiers...',
  },
  {
    id: 'hint_35',
    category: 'colony_streak_multipliers',
    textFa: 'جعبه‌هایِ دربسته در گوشه بازار، قمارِ ساده‌لوحان نیست؛ همان‌جاست که کلیدهایِ نامرئیِ ترازو بینِ جسورها تقسیم می‌شود...',
    textEn: 'Locked crates in the corner of the bazaar are no fool’s gamble; that is where invisible keys of the scale are dealt among the bold...',
  },
  {
    id: 'hint_36',
    category: 'colony_streak_multipliers',
    textFa: 'هر روزی که زنجیرِ حضورت در زیرزمین پاره شود، گویی بخشی از نقبِ کنده‌شده‌ات ریزش کرده است؛ پیوستگی، پادشاهِ معیارهاست...',
    textEn: 'Every day your chain of presence underground snaps, part of your excavated tunnel caves in; consistency is the king of all metrics...',
  },
  {
    id: 'hint_37',
    category: 'colony_streak_multipliers',
    textFa: 'موش‌هایی که در نبردهایِ تن‌به‌تن و رمزگشاییِ مورس دستِ بالا را دارند، در لیستِ فرماندهانِ زیرزمین با جوهرِ سرخ ثبت می‌شوند...',
    textEn: 'Rats who prevail in head-to-head negotiations and Morse ciphers are inscribed in crimson ink on the roster of underground commanders...',
  },
  {
    id: 'hint_38',
    category: 'colony_streak_multipliers',
    textFa: 'سرعتِ چرخیدنِ چرخ‌دنده‌هایِ ساعتیِ تو، زبانِ واقعیِ قدرتت است؛ انبارِ ساکت هیچ‌وقت برنده ماراتنِ ۳۶۵ روزه نبوده...',
    textEn: 'The velocity of your hourly gears speaks the true language of your power; a silent warehouse has never won a 365-day marathon...',
  },
  {
    id: 'hint_39',
    category: 'colony_streak_multipliers',
    textFa: 'قبیله‌ای که پرچمش در تالارِ شهر بالا برود، در شبِ تقسیمِ غنائم یک خزانه جداگانه را میانِ اعضایِ خود تقسیم می‌کند...',
    textEn: 'A clan whose banner rises high in the City Hall divides a dedicated treasury among its members on the night of spoils...',
  },
  {
    id: 'hint_40',
    category: 'colony_streak_multipliers',
    textFa: 'کسی که چهره منحصر‌به‌فردِ خودش را در استودیویِ زیرزمین حک کرده، دیگر یک شماره در میانِ میلیون‌ها نیست؛ یک صاحب‌سهمِ شناخته‌شده است...',
    textEn: 'Whoever forged their unique likeness in the underground studio is no longer a number among millions, but a recognized shareholder...',
  },

  // --- بخش پنجم: زمزمه‌هایِ کوتاهِ روزِ موعود (۴۱ تا ۵۰) ---
  {
    id: 'hint_41',
    category: 'promised_day_whispers',
    textFa: 'ساعتِ شنیِ زیرزمین رو به پایان است؛ صدایِ ریزشِ آخرین دانه‌ها را می‌شنوی؟',
    textEn: 'The underground hourglass is running out; can you hear the final grains falling?',
  },
  {
    id: 'hint_42',
    category: 'promised_day_whispers',
    textFa: 'همه برایِ پنیر آمده‌اند، اما فقط معدودی نقشه کلِ کارخانه را در جیب دارند...',
    textEn: 'Everyone came for the cheese, yet only a few carry the blueprint of the entire factory in their pocket...',
  },
  {
    id: 'hint_43',
    category: 'promised_day_whispers',
    textFa: 'در روزِ موعود، پرسروصداترین‌ها ساکت می‌شوند و ساکت‌ترین حفارها پادشاهی می‌کنند...',
    textEn: 'On the Promised Day, the loudest fall silent and the quietest diggers take the crown...',
  },
  {
    id: 'hint_44',
    category: 'promised_day_whispers',
    textFa: 'ترازو دروغ نمی‌گوید؛ هر ثانیه، هر کلید، و هر ستاره وزنِ مخصوصِ خود را دارد...',
    textEn: 'The scale never lies; every second, every key, and every Star carries its own specific gravity...',
  },
  {
    id: 'hint_45',
    category: 'promised_day_whispers',
    textFa: 'وقتی دروازه باز شود، دیگر کسی فرصتِ خریدنِ کلنگ یا روشن کردنِ فانوس را نخواهد داشت...',
    textEn: 'Once the gate swings open, no one will have a second left to buy a pickaxe or light a lantern...',
  },
  {
    id: 'hint_46',
    category: 'promised_day_whispers',
    textFa: 'بعضی‌ها عدد جمع می‌کنند و بعضی‌ها ضریب؛ تفاوتِ این دو در شبِ آخر، تفاوتِ خاک و طلاست...',
    textEn: 'Some collect numbers while others collect multipliers; on the final night, the difference is dust versus gold...',
  },
  {
    id: 'hint_47',
    category: 'promised_day_whispers',
    textFa: 'اسنپ‌شات خبر نمی‌کند؛ مثلِ صاعقه‌ای در تاریکی می‌آید و تصویرِ ابدیِ تو را ثبت می‌کند...',
    textEn: 'The snapshot sends no warning; it strikes like lightning in the dark and captures your eternal portrait...',
  },
  {
    id: 'hint_48',
    category: 'promised_day_whispers',
    textFa: 'آیا اگر همین امشب چراغ‌هایِ خزانه روشن شود، از جایگاهِ خود در صفِ تقسیم راضی هستی؟',
    textEn: 'If the vault floodlights blazed on tonight, would you be satisfied with your place in the division line?',
  },
  {
    id: 'hint_49',
    category: 'promised_day_whispers',
    textFa: 'موش‌هایِ زیرک، قبل از بیدار شدنِ شهر، سهمِ خود را در عمیق‌ترین گاوصندوق قفل کرده‌اند...',
    textEn: 'Clever rats locked their allocation inside the deepest safe long before the city woke...',
  },
  {
    id: 'hint_50',
    category: 'promised_day_whispers',
    textFa: 'قانونِ اولِ زیرزمین: هیچ رازی را مستقیم نمی‌گویند؛ کسی که بینِ خطوط را بخواند، برنده تمامِ غنائم است...',
    textEn: 'The first law of the underground: no secret is spoken plainly; whoever reads between the lines wins all the spoils...',
  },
];

export function getLocalizedCountdownHeadline(
  countdown: MiningCountdownInfo,
  lang: LanguageCode
): string {
  const d = countdown.daysLeft;
  switch (lang) {
    case 'fa':
      return countdown.headlineFa;
    case 'ar':
      return countdown.headlineAr;
    case 'ru':
      return countdown.headlineRu;
    case 'tr':
      return `Madencilik için ${d} gün kaldı`;
    case 'es':
      return `Quedan ${d} días de minería`;
    case 'pt':
      return `Restam ${d} dias de mineração`;
    case 'de':
      return `Noch ${d} Tage für das Mining`;
    case 'fr':
      return `Plus que ${d} jours de minage`;
    case 'hi':
      return `माइनिंग के लिए ${d} दिन शेष`;
    case 'uz':
      return `Mayning uchun ${d} kun qoldi`;
    case 'uk':
      return `Залишилося ${d} дн. для майнінгу`;
    case 'id':
      return `${d} hari tersisa untuk mining`;
    case 'zh':
      return `距离挖矿结束还剩 ${d} 天`;
    case 'ko':
      return `채굴 종료까지 ${d}일 남음`;
    default:
      return countdown.headlineEn;
  }
}

export function getLocalizedMysteryHint(hint: SplashMysteryHint, lang: LanguageCode): string {
  if (lang === 'fa') return hint.textFa;
  if (lang === 'ar') return hint.textAr || hint.textEn;
  if (lang === 'ru') return hint.textRu || hint.textEn;
  return hint.textEn;
}

export function getSplashLoadingStageLabel(progressPct: number, lang: LanguageCode): string {
  if (lang === 'fa') {
    if (progressPct < 28) {
      return 'در حال اتصال به تونل‌های رمزنگاری و همگام‌سازی تقویم ۳۶۵ روزه...';
    }
    if (progressPct < 58) {
      return 'دانلود و آماده‌سازی کاراکترهای ۳ بعدی، پس‌زمینه‌ها و فریم‌های اشرافی...';
    }
    if (progressPct < 88) {
      return 'بارگذاری شهر امپراتوری، جعبه شانس و محاسبه استخراج آفلاین...';
    }
    return 'همه‌چیز آماده است! در حال باز کردن دروازه امپراتوری...';
  }

  if (progressPct < 28) {
    return 'Connecting to encrypted tunnels & syncing 365-day calendar...';
  }
  if (progressPct < 58) {
    return 'Downloading 3D characters, backgrounds & luxury frames...';
  }
  if (progressPct < 88) {
    return 'Preloading Empire City, Lucky Boxes & offline mining engine...';
  }
  return 'All assets ready! Opening the Empire gates...';
}

/**
 * Builds the focused list of critical Tier-1 visual assets (Splash Hero, user's active
 * 3D character & vault room, City Hub districts, and core Store covers) to preload & decode
 * during the Splash Screen without congesting mobile connections.
 */
export function buildSplashPreloadAssetsList(params: {
  equippedRatSrc?: string;
  equippedBgSrc?: string;
}): string[] {
  const cleanRat = params.equippedRatSrc
    ? params.equippedRatSrc.startsWith('/assets/mice/')
      ? `${params.equippedRatSrc.split('?')[0]}?v=75`
      : params.equippedRatSrc
    : '/assets/mice/mouse_lvl1.png?v=75';

  const cleanBg = params.equippedBgSrc
    ? params.equippedBgSrc.startsWith('/assets/backgrounds/')
      ? `${params.equippedBgSrc.split('?')[0]}?v=55`
      : params.equippedBgSrc
    : '/assets/backgrounds/bg_lvl1_bedroom.jpg?v=55';

  const coreAssets = [
    // Tier 1A: Immediate First-Screen Must-Haves (Splash + Active Mining Stage)
    '/assets/splash/splash_authentic_ingame_trio.jpg?v=60',
    cleanRat,
    cleanBg,
    '/assets/mice/mouse_lvl1.png?v=75',
    '/assets/mice/mouse_lvl2.png?v=75',
    // Tier 1B: City Hub 3D Isometric Map & 6 District Medallions
    '/assets/city/city_bg_clean.png',
    '/assets/city/icon_investments_bull.jpg',
    '/assets/city/icon_store_vip.jpg',
    '/assets/city/icon_hype_studio.jpg',
    '/assets/city/battles_circle_1x1.jpg',
    '/assets/city/icon_luckybox_gift.jpg',
    '/assets/city/icon_communities_syndicate.jpg',
    // Tier 1C: Store Hub & Splash Showcase Characters (exact ?v=75 canonical URLs)
    '/assets/store_cards/store_cards_hub_cover.jpg',
    '/assets/mice/hero_iron_stark.png?v=75',
    '/assets/mice/prem_marta_wallstreet.png?v=75',
    '/assets/mice/tycoon_pavel_durov.png?v=75',
    '/assets/mice/xemp_bodybuilder_flex.png?v=75',
    '/assets/mice/prem_dubai_sheikh.png?v=75',
    '/assets/mice/epic_24k_gold_titan.png?v=75',
    '/assets/mice/mouse_lvl10.png?v=75',
  ];

  return Array.from(new Set(coreAssets.filter((src) => src && !src.startsWith('data:'))));
}

// ============================================================================
// 4. "STAR RACE" -> "RATS RACE" 3D ORBITAL ANAGRAM REVERSAL ENGINE
// ============================================================================

export type SplashWordmarkPhase = 'star_hold' | 'orbital_flip' | 'rats_locked';

export interface SplashAnagramLetterSpec {
  id: 'S' | 'T' | 'A' | 'R';
  char: 'S' | 'T' | 'A' | 'R';
  /** Initial index in "STAR" (0..3) */
  starIndex: number;
  /** Reversed target index in "RATS" (3..0) */
  ratsIndex: number;
  /** Vertical orbital arc peak in px during reversal (negative = top arc, positive = bottom arc) */
  arcPeakY: number;
  /** 3D Z-depth lift in px at midpoint of reversal */
  arcPeakZ: number;
  /** Peak scale multiplier at midpoint of orbital flight */
  peakScale: number;
  /** Peak Z-tilt in degrees at midpoint of orbital flight */
  tiltDeg: number;
}

export const SPLASH_ANAGRAM_LETTERS: readonly SplashAnagramLetterSpec[] = [
  {
    id: 'S',
    char: 'S',
    starIndex: 0,
    ratsIndex: 3,
    arcPeakY: -30,
    arcPeakZ: 46,
    peakScale: 1.28,
    tiltDeg: -16,
  },
  {
    id: 'T',
    char: 'T',
    starIndex: 1,
    ratsIndex: 2,
    arcPeakY: -12,
    arcPeakZ: 28,
    peakScale: 1.15,
    tiltDeg: -8,
  },
  {
    id: 'A',
    char: 'A',
    starIndex: 2,
    ratsIndex: 1,
    arcPeakY: 11,
    arcPeakZ: 28,
    peakScale: 1.15,
    tiltDeg: 8,
  },
  {
    id: 'R',
    char: 'R',
    starIndex: 3,
    ratsIndex: 0,
    arcPeakY: 22,
    arcPeakZ: 46,
    peakScale: 1.28,
    tiltDeg: 16,
  },
] as const;

export interface ComputedAnagramLetterTransform {
  id: 'S' | 'T' | 'A' | 'R';
  char: 'S' | 'T' | 'A' | 'R';
  starIndex: number;
  ratsIndex: number;
  /** Interpolated horizontal slot offset relative to the letter's initial starIndex (in px) */
  slotOffset: number;
  /** Vertical orbital arc offset in px */
  translateY: number;
  /** 3D depth offset in px */
  translateZ: number;
  /** 3D Y-axis banking angle in degrees (subtle 3D perspective tilt, never mirrored edge-on) */
  rotateYDeg: number;
  /** 2D tangential bank angle in degrees */
  rotateZDeg: number;
  /** Scale multiplier */
  scale: number;
  /** Glow intensity (0..1) */
  glowIntensity: number;
}

export interface SplashAnagramComputedState {
  phase: SplashWordmarkPhase;
  /** Normalized progress of the STAR -> RATS orbital flip (0 = STAR, 1 = RATS) */
  flipProgress: number;
  /** Semantic text representation for screen readers & snapshots ("STAR RACE" or "RATS RACE") */
  accessibleTitle: 'STAR RACE' | 'RATS RACE';
  /** Current 4-letter prefix word ordered by visual horizontal position ("STAR" -> "RATS") */
  currentOrderedSuffix: string;
  /** Shockwave burst progress (0..1) right when RATS locks in */
  impactShockwave: number;
  /** Per-letter 3D transform states (indexed in canonical S, T, A, R order) */
  letters: ComputedAnagramLetterTransform[];
}

export const SPLASH_STAR_HOLD_MS = 1850;
export const SPLASH_ORBITAL_FLIP_DURATION_MS = 1150;
export const SPLASH_IMPACT_RING_DURATION_MS = 850;

/**
 * Smooth quintic ease-in-out curve for the 3D orbital letter reversal.
 */
export function easeInOutBackCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/**
 * Computes the exact frame-by-frame 3D choreography for the "STAR RACE" -> "RATS RACE"
 * anagram reversal animation at any given `elapsedMs`.
 */
export function computeSplashAnagramState(
  elapsedMs: number,
  slotWidthPx = 27
): SplashAnagramComputedState {
  const safeElapsed = Math.max(0, elapsedMs);

  let phase: SplashWordmarkPhase = 'star_hold';
  let rawFlip = 0;

  if (safeElapsed < SPLASH_STAR_HOLD_MS) {
    phase = 'star_hold';
    rawFlip = 0;
  } else if (safeElapsed < SPLASH_STAR_HOLD_MS + SPLASH_ORBITAL_FLIP_DURATION_MS) {
    phase = 'orbital_flip';
    rawFlip =
      (safeElapsed - SPLASH_STAR_HOLD_MS) / SPLASH_ORBITAL_FLIP_DURATION_MS;
  } else {
    phase = 'rats_locked';
    rawFlip = 1;
  }

  const easedFlip = easeInOutBackCubic(rawFlip);

  // Impact shockwave triggers right at lock (1420ms..1940ms)
  const lockStartMs = SPLASH_STAR_HOLD_MS + SPLASH_ORBITAL_FLIP_DURATION_MS;
  let impactShockwave = 0;
  if (
    safeElapsed >= lockStartMs &&
    safeElapsed <= lockStartMs + SPLASH_IMPACT_RING_DURATION_MS
  ) {
    impactShockwave =
      (safeElapsed - lockStartMs) / SPLASH_IMPACT_RING_DURATION_MS;
  }

  // Impact slam bounce right after locking in RATS
  const slamBounce =
    impactShockwave > 0
      ? Math.sin(impactShockwave * Math.PI) * (1 - impactShockwave) * 0.14
      : 0;

  // Stagger windows per letter so S, T, A, R never stack at the same X coordinate during flight
  const staggerWindows: Record<'S' | 'T' | 'A' | 'R', [number, number]> = {
    S: [0.0, 0.86],
    R: [0.14, 1.0],
    T: [0.04, 0.90],
    A: [0.10, 0.96],
  };

  const letters: ComputedAnagramLetterTransform[] = SPLASH_ANAGRAM_LETTERS.map(
    (spec) => {
      const [winStart, winEnd] = staggerWindows[spec.id];
      const localRaw =
        phase === 'star_hold'
          ? 0
          : phase === 'rats_locked'
          ? 1
          : Math.max(0, Math.min(1, (rawFlip - winStart) / (winEnd - winStart)));

      const localEased = easeInOutBackCubic(localRaw);
      const localSin = Math.sin(localRaw * Math.PI);

      const deltaSlots = spec.ratsIndex - spec.starIndex; // +3, +1, -1, -3
      const slotOffset = deltaSlots * localEased;
      const translateY = spec.arcPeakY * localSin;
      const translateZ = spec.arcPeakZ * localSin;
      // Subtle 3D perspective banking (-28deg..+28deg) keeps letters face-forward & crisp throughout the orbit
      const rotateYDeg = Math.sin(localRaw * Math.PI * 2) * (deltaSlots > 0 ? 28 : -28);
      const rotateZDeg = spec.tiltDeg * localSin;
      const scale =
        1 + (spec.peakScale - 1) * localSin + (phase === 'rats_locked' ? slamBounce : 0);

      return {
        id: spec.id,
        char: spec.char,
        starIndex: spec.starIndex,
        ratsIndex: spec.ratsIndex,
        slotOffset: slotOffset * slotWidthPx,
        translateY,
        translateZ,
        rotateYDeg,
        rotateZDeg,
        scale,
        glowIntensity: Math.max(localSin, impactShockwave > 0 ? 1 - impactShockwave : 0),
      };
    }
  );

  // Determine current visual left-to-right ordering of the 4 letters
  const orderedChars = [...letters]
    .sort(
      (a, b) =>
        a.starIndex * slotWidthPx +
        a.slotOffset -
        (b.starIndex * slotWidthPx + b.slotOffset)
    )
    .map((l) => l.char)
    .join('');

  return {
    phase,
    flipProgress: easedFlip,
    accessibleTitle: easedFlip >= 0.5 ? 'RATS RACE' : 'STAR RACE',
    currentOrderedSuffix: orderedChars,
    impactShockwave,
    letters,
  };
}

