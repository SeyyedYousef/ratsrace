# 🧭 نقشه راه جامع و دایره‌المعارف کامل پروژه RatsRace (Master MOC — نسخه نهایی v2.0)

خوش آمدید! این مخزن دانشی کامل و یکپارچه (نسخه ۲.۰)، بر اساس اصول یادداشت‌های اتمیک (Atomic Notes) برای **Obsidian** و ایجنت‌های هوش مصنوعی تنظیم شده است. تمام تناقض‌های نسخه اولیه برطرف شده و کلیه مکانیک‌های وایرال **X Empire (Musk Empire)** و **Hamster Kombat** در آن ادغام شده‌اند.

## 🌟 اسناد مرجع کلان (Master Bibles)
- [[Master_Architecture_Bible_v2]]: دایره‌المعارف جامع مهندسی، اسکیمای ۱۸ جدولی دیتابیس، ۲۵ مسیر API، اسکریپت اتمیک Lua و قراردادهای هوشمند TON
- [[Viral_Gamification_Playbook]]: کالبدشکافی گیتهاب و پلی‌بوک ۱۱ موتور گیمیفیکیشن X Empire و Hamster Kombat

## 📱 ۱. نقشه کامل صفحات و ناوبری (ساختار یکپارچه ۵ تب + هدر)
- [[00_Screens_Master_Map]]: ساختار درختی کل صفحات و جریان ناوبری یکپارچه
- [[SplashScreen]]: صفحه لودینگ اولیه با نکات تصادفی تریدینگ و پیش‌بارگذاری دارایی‌ها
- [[BottomBar]]: نوار ناوبری پایین صفحه با ۵ تب استاندارد (`Mining`, `Improve`, `City`, `Friends`, `Quests`)
- [[Screen_01_Mining_Home]]: صفحه اصلی استخراج، کاراکتر موش، سوییچ مخفی کد مورس (`Sewer Morse Cipher`) و ورودی پازل کلید طلایی
- [[Screen_02_Improve_Upgrades]]: ارتقای کارت‌ها در ۵ شاخه اصلی (`Personal`, `Office`, `Mining`, `Team`, `Security`) + تب کارت‌های زمان‌دار (`Specials`) با آزمون‌های پارامتریک
- [[Screen_03_City_Hub]]: هاب شهر زیرزمینی و ورودی‌های ۶ ماژول ویژه
- [[Screen_04_Friends_Referral]]: سیستم رفرال، صندوق کمیسیون بدون قفل دیتابیس و مدیریت کلن‌ها (`Syndicates`)
- [[Screen_05_Quests_Tasks]]: تسک‌های روزانه (`Daily Quests`)، جعبه شانس روزانه (`Daily Lucky Box`) و کدهای مخفی یوتیوب
- [[Screen_06_Airdrop_Wallet]]: هاب ایردراپ، اتصال کیف پول TON، سپر محافظ کپک پنیر (`Cheese Decay`) و ووچرهای پیش‌بازار `cNFT`
- [[Screen_07_Leaderboard_Leagues]]: رتبه‌بندی لیگ‌های ده‌گانه از برنز تا امپراتور (`The Godrat`)

### زیرصفحات اختصاصی هاب شهر (City Hub Sub-Screens):
- [[SubScreen_City_Investments]]: تالار بورس و ۳ صندوق سرمایه‌گذاری کمبو روزانه
- [[SubScreen_City_Negotiations]]: میدان نبردهای آنلاین PvP در ۵ لیگ با تساوی‌شکن کارت `ethics_negotiation` و محافظ ضد پولشویی
- [[SubScreen_City_HypeStudio]]: استودیو تولید محتوای مردمی (`Rat Hype Studio`) با پاداش تا ۱ میلیارد پنیر برای ویدیوهای YouTube/TikTok/Reels
- [[SubScreen_City_RiddleAndRebus]]: اتاق معمای فکری متنی (۰۸:۰۰ UTC) و ریبوس تصویری روزانه (۱۹:۰۰ UTC)
- [[SubScreen_City_LuckyWheel]]: کازینوی پنیری، گردونه شانس و جعبه‌های شانس روزانه
- [[SubScreen_City_Avatars]]: کمد لباس و پوسته‌های اختصاصی کاراکتر موش با پرک‌های گیم‌پلی

## 🪟 ۲. دیالوگ‌ها و پاپ‌آپ‌ها (Modals & Overlays)
- [[OfflineProfitModal]]: محاسبه سود غیبت آفلاین (سقف ۳ ساعت؛ ۱۲ ساعت با ربات) و دوبل کردن با تبلیغ تاییدشده AdsGram
- [[DailyStreakModal]]: تقویم ۳۰ روزه ورود متوالی با جوایز تصاعدی و نجات زنجیره با Telegram Stars
- [[BoostModal]]: بوسترهای انرژی کامل، توربو (`5x` به مدت ۲۰ ثانیه)، ارتقاهای دائمی تپ و ربات خودکار تپ
- [[CardQuizModal]]: پنجره آزمون تستی پارامتریک (`{X}`, `{Y}`)، فلش‌کارت آموزشی و کول‌داون ضد بات
- [[MorseAndCandlePuzzleModal]]: فرکانس رادیویی کد مورس زیرزمینی و مینی‌گیم ۳۰ ثانیه‌ای پازل کندل و کلید طلایی (`Golden Key`)
- [[LevelUpCelebrationModal]]: جشن ارتقای سطح، آتش‌بازی و اشتراک در استوری تلگرام (`shareToStory`)
- [[PvPBattleModal]]: مراحل ۵‌گانه نبردهای زنده آنلاین، تایمر ۵ ثانیه‌ای، توکن‌سوزی ۵ درصدی و Fallback AI Bot
- [[LuckyWheelModal]]: گردونه شانس پنیری، فیزیک چرخش و جدول دقیق احتمالات جوایز
- [[SettingsModal]]: تنظیمات صدا، موزیک، هپتیک، زبان‌ها (فارسی/انگلیسی/روسی/چینی/هندی)
- [[WalletConnectModal]]: راهنمای اتصال امن کیف پول با TON Connect 2.0

## 🧩 ۳. ابزارک‌ها و مدیریت وضعیت (Widgets & State)
- [[HeaderStatsWidget]]: نوار وضعیت بالای صفحه (رتبه موش، PPH، میانبر ایردراپ و تنظیمات)
- [[EnergyBarWidget]]: نوار انرژی و منطق بازسازی پایه ۲ واحد در ثانیه (قابل ارتقا تا ۱۰ واحد در ثانیه)
- [[FloatingTapNumbers]]: ذرات پنیری و اعداد معلق با سیستم بهینه‌سازی Object Pooling
- [[StateManagement_Zustand]]: معماری استور Zustand در لایه `entities` بدون باگ `balance + 1` و بدون ذخیره موجودی در `localStorage`

## 🏛️ ۴. معماری سیستم، بک‌اند و زیرساخت (Backend & Infrastructure)
- [[AI_AGENT_GUIDE]]: راهنمای رسمی گام‌به‌گام پیاده‌سازی با رعایت کامل لایه‌بندی یک‌طرفه FSD و Clean Architecture
- [[TechStack]]: استک FSD فرانت‌اند، Clean Architecture بک‌اند، اسکریپت‌های اتمیک Lua در Redis و صف BullMQ
- [[DatabaseSchema]]: اسکیما و کدهای DDL کامل ۱۸ جدول PostgreSQL 17 با محدودیت‌های اتمیک و ایندکس‌ها
- [[ApiEndpointsSpecification]]: مشخصات کامل ۲۵ مسیر REST API، اسکریپت `sync_taps.lua` و وب‌سوکت PvP
- [[PaymentAndStarsSpecs]]: مشخصات درگاه پرداخت درون‌برنامه‌ای Telegram Stars (`XTR`) و وبهوک Server-to-Server شبکه AdsGram
- [[AntiCheatEngine]]: موتور ضدتقلب چندلایه، آزمون‌های پارامتریک، محدودیت جفت‌شدن در PvP و شادوبن
- [[AdminPanelSpecs]]: پنل مدیریت اختصاصی ادمین (کمبوها، کد مورس، پازل کلید، بررسی ویدیوهای Hype Studio و مانیتورینگ تورم)
- [[TelegramBotSpecs]]: ربات تلگرامی همراه با نوتیفیکیشن هوشمند ضد اسپم (فقط برای کاربران در خطر سوختن استریک/کپک پنیر)
- [[DockerAndDeployment]]: داکر کامپوز پروداکشن مجهز به استخر اتصال `PgBouncer` و Rate-Limiting مبتنی بر JWT در Nginx

## ⛓️ ۵. بلاکچین، منطق بازی و سیستم طراحی (Web3, Logic & Design)
- [[SmartContractSpecs]]: قرارداد هوشمند خزانه ۱۰ ساله با زبان Tact، استاندارد `Mintless Jetton (TEP-177)` و کلیم با درخت مرکل
- [[AirdropAllocationFormula]]: فرمول ریاضی ۵ وزنی ایردراپ فصلی (شامل وزن ۱۵ درصدی کلیدهای طلایی و ۱۰ درصدی Hype Studio)
- [[10Year_Roadmap_and_Tokenomics]]: مدل توکنومیکس ۱ میلیارد توکن `$JRAT` و مکانیزم ضدتورمی کپک پنیر (`Inactivity Burn`) و اسپرینت `Cheese Frenzy`
- [[AllCardsCatalog]]: کاتالوگ کامل ۲۰ کارت در ۵ شاخه با قالب سوالات پارامتریک ضدربات
- [[Cards_SkillTree_Formulas]]: فرمول‌های ریاضی رشد نمایی هزینه (`1.55`) و سود (`1.38`) و گراف وابستگی ۲۰ کارت
- [[DailyCombosCatalog]]: کاتالوگ ۱۰ صندوق بورس روزانه در ۳ سطح ریسک
- [[TasksCatalog]]: کاتالوگ تسک‌های تلگرامی، کدهای یوتیوب، جعبه شانس روزانه و دستاوردهای رفرال
- [[LevelProgressionTable]]: جدول یکپارچه ۱۰ سطح موش، قدرت تپ، انرژی و پاداش ارتقا
- [[Endless_Progression_Engine]]: موتور پیشرفت بی‌پایان با سیستم تناسخ پنیری (`Cheese Rebirth`) و نبردهای سندیکا (`Syndicate Raids`)
- [[GameStory]] و [[CharacterVoiceAndDialogues]]: داستان بازی و دیالوگ‌های تعاملی موش
- [[ColorsAndTypography]]، [[SoundAndHapticSpecs]] و [[LocalizationDictionary]]: سیستم طراحی، صدا/هپتیک و دیکشنری ۵ زبانه برای هر ۵ تب اصلی
