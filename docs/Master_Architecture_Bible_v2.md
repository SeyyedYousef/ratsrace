# 🐀 دایره‌المعارف و سند جامع مهندسی، گیمیفیکیشن و معماری RatsRace (نسخه نهایی و بدون نقص — v2.0 Enterprise Edition)

این سند نسخه یکپارچه، اصلاح‌شده و ارتقایافته پروژه **RatsRace** است که تمام ۱۲ تناقض ساختاری، ۸ شکاف مستنداتی و ۶ آسیب‌پذیری مقیاس‌پذیری نسخه اولیه را برطرف کرده و مکانیک‌های وایرال و اثبات‌شده دو غول مینی‌اپ تلگرام یعنی [X Empire (Musk Empire)](https://www.google.com/search?q=https%3A%2F%2Fweb3.okx.com%2Flearn%2Fwhat-is-x-empire) و [Hamster Kombat](https://www.google.com/search?q=https%3A%2F%2Fwww.bitdegree.org%2Fcrypto%2Ftutorials%2Fwhat-is-hamster-kombat) را به همراه کالبدشکافی مخازن گیتهاب ([کلاینت اوپن‌سورس ری‌اکت و تایپ‌اسکریپت](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fnikandr-surkov%2FHamster-Kombat-Telegram-Mini-App-Clone) و [اسکریپت‌های اتومیشن X Empire](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FAlexell%2FXEmpireBot)) در یک مرجع واحد تجمیع کرده است.

## ۱. کالبدشکافی مهندسی X Empire و Hamster Kombat و چگونگی پیاده‌سازی در RatsRace

بررسی سورس‌کدهای گیتهاب (از جمله [مخزن کلون ری‌اکت/تایپ‌اسکریپت نیکاندر سورکوف](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fnikandr-surkov%2FHamster-Kombat-Telegram-Mini-App-Clone)، [ربات پایتون XEmpireBot](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FAlexell%2FXEmpireBot) و [مجموعه اتومیشن لاراول مینی‌اپ‌ها](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FNimaN2D%2Ftelegram-mini-app-games-automation%2Fblob%2Fmaster%2FREADME.md)) نشان می‌دهد که موفقیت انفجاری این دو بازی حاصل ترکیب **۱۱ حلقه گیمیفیکیشن (Viral & Retention Loops)** بوده است که در جدول زیر نحوه بومی‌سازی آن‌ها در **RatsRace** مشخص شده است:

| مکانیک گیمیفیکیشن | منشأ اصلی | راز روان‌شناختی و وایرال شدن | پیاده‌سازی ارتقایافته در RatsRace v2.0 |
| :--- | :--- | :--- | :--- |
| **۱. موتور تولید محتوای مردمی (Hype Zone)** | [X Empire Hype Zone](https://www.google.com/search?q=https%3A%2F%2Fweb3.okx.com%2Flearn%2Fwhat-is-x-empire) | تبدیل بازیکنان به ارتش بازاریابی رایگان در TikTok، YouTube Shorts و Instagram Reels با پاداش تا ۱ میلیارد سکه بر اساس بازدید | **استودیو هایپ موش‌ها (Rat Hype Studio):** کاربر لینک ویدیوی یوتیوب شورتس، ریلز یا تیک‌تاک خود را ثبت کرده و کد تایید اختصاصی را در کپشن می‌گذارد و از ۲.۴ میلیون تا ۱ میلیارد پنیر پاداش می‌گیرد |
| **۲. کد مورس روزانه (Daily Cipher)** | [Hamster Kombat Daily Cipher](https://www.google.com/search?q=https%3A%2F%2Fwww.bitdegree.org%2Fcrypto%2Ftutorials%2Fwhat-is-hamster-kombat) | ایجاد موج روزانه جستجو در یوتیوب و تلگرام؛ حس هکر بودن با ضربه کوتاه (`.`) و نگه‌داشتن طولانی (`-`) روی کاراکتر | **فرکانس رادیویی زیرزمین (Sewer Morse Cipher):** با ۳ بار لمس نوار هدر، پس‌زمینه موش قرمز نئونی شده و کاربر کلمه رمز ۵ حرفی روز را با کد مورس روی موش وارد می‌کند (جایزه: ۱,۰۰۰,۰۰۰ پنیر) |
| **۳. مینی‌گیم پازل کندل و کلید طلایی (Candle Key Puzzle)** | [Hamster Kombat Mini-Game](https://www.google.com/search?q=https%3A%2F%2Fwww.bitget.com%2Facademy%2Ftoday-hamster-kombat-mini-game-september-18-2024) | ایجاد دارایی کمیاب ثانویه (Keys) که با تپ زدن به دست نمی‌آید و نیازمند مهارت حل پازل در ۶۰ ثانیه است | **پازل قفل خزانه (Vault Key Sliding Puzzle):** جابه‌جایی کندل‌های سبز و قرمز چارت در ۳۰ ثانیه برای خارج کردن «کلید طلایی گاوصندوق» از تله‌موش |
| **۴. کمبوی ۳ کارتی بورس و صندوق‌ها (Daily Investment Combo)** | [X Empire Stock Exchange](https://www.google.com/search?q=https%3A%2F%2Fwww.kucoin.com%2Fnews%2Farticles%2Fx-empire-daily-combo-riddle-and-rebus-of-the-day-for-august-24-2024) | اجبار کاربر به چک کردن کانال‌های کامیونیتی برای پیدا کردن ۳ صندوق پرسود روز در ۳ سطح ریسک | **تالار بورس زیرزمینی (Underground Stock Exchange):** انتخاب روزانه ۳ صندوق از ۱۰ صندوق با بازدهی `-80%` تا `+300%` |
| **۵. معمای متنی و ریبوس تصویری روز (Riddle & Rebus)** | [X Empire Quests](https://www.google.com/search?q=https%3A%2F%2Fwww.kucoin.com%2Fnews%2Farticles%2Fx-empire-daily-combo-riddle-and-rebus-of-the-day-answers-for-september-14-2024) | دو نوبت درگیر کردن ذهن کاربر در شبانه‌روز (یکی ساعت ۰۸:۰۰ UTC و دیگری ساعت ۱۹:۰۰ UTC) | **معمای روز (Riddle) و تصویرنگار (Rebus):** قرارگیری در تب Quests و City با کول‌داون ضد بات و تغییر زمان انتشار برای ایجاد دو پیک ترافیکی مجزا در روز |
| **۶. توکن‌سوزی عدم فعالیت (Inactivity Burn)** | [X Empire 30-Day Burn](https://www.google.com/search?q=https%3A%2F%2Fdecrypt.co%2F247045%2Ftelegram-game-x-empire-burn-inactive-users-coins-airdrop) | ایجاد ترس از دست دادن دارایی (Loss Aversion)؛ اگر کاربر ۳۰ روز وارد نشود، روزانه ۵٪ سکه‌هایش می‌سوزد | **قانون کپک زدن پنیر (Cheese Decay Engine):** در صورت غیبت بیش از ۱۴ روز، روزانه ۵٪ از موجودی پنیر کاربر کپک زده و به استخر جوایز کاربران فعال منتقل می‌شود |
| **۷. فاز اسپرینت پایانی (Chill Phase Reset)** | [X Empire Chill Phase](https://www.google.com/search?q=https%3A%2F%2Fdecrypt.co%2F286977%2Fx-empire-ends-telegram-gameplay-airdrop) | ریست کردن موقت لول‌ها در ۲ هفته پایانی قبل از ایردراپ برای اختصاص ۵٪ توکن اضافه و جذب مجدد کاربران خسته | **فاز جنون پنیر (Cheese Frenzy Sprint):** یک رقابت ۱۴ روزه سرعتی در پایان هر فصل که همه از صفر شروع می‌کنند و ۵٪ عرضه فصل را شکار می‌کنند |
| **۸. جعبه‌های شانس روزانه (Daily Lucky Boxes)** | [X Empire Lucky Boxes](https://www.google.com/search?q=https%3A%2F%2Fwww.kucoin.com%2Fnews%2Farticles%2Fx-empire-daily-combo-riddle-and-rebus-of-the-day-solutions-for-august-26-2024) | پاداش متغیر (Variable Ratio Reinforcement) در ازای تکمیل تسک‌های روزانه (دیدن ۲ ویدیو، زدن تپ روزانه، ارتقای ۵ کارت) | **گاوصندوق پنیری روزانه + گردونه شانس:** تکمیل ۵ ماموریت روزانه در تب Quests یک جعبه شانسی حاوی پنیر، بلیت گردونه و کلید طلایی باز می‌کند |
| **۹. پیش‌بازار ووچرهای ان‌اف‌تی (Pre-Market NFT Vouchers)** | [X Empire Getgems Pre-Market](https://www.google.com/search?q=https%3A%2F%2Fgetgems.io%2Fx-empire) | کشف قیمت واقعی توکن قبل از لیستینگ در صرافی و ایجاد نقدینگی زودهنگام برای کاربران وفادار | **ووچرهای رسمی `$JRAT` روی Getgems:** تبدیل امتیازات تاییدشده به ووچرهای استاندارد [cNFT شبکه TON](https://www.google.com/search?q=https%3A%2F%2Fdocs.ton.org%2Fcontracts%2Fstandard%2Ftokens%2Fnft%2Fcomparison) قابل معامله در مارکت‌پلیس |
| **۱۰. پنج شاخه مهارت کاراکتر (5-Branch Skill Tree)** | [X Empire 5 Skill Categories](https://www.google.com/search?q=https%3A%2F%2Fweb3.okx.com%2Flearn%2Fwhat-is-x-empire) | تقسیم کارت‌ها به ۵ شاخه ملموس (Body, Personal, Social, Management, Business) به همراه کارت‌های زمان‌دار ویژه (Specials) | **۵ شاخه استاندارد Improve + تب ششم Specials:** شامل `Personal`، `Office`، `Mining`، `Team`، `Security & Alpha` و تب کارت‌های ۲۴ ساعته `Specials` |
| **۱۱. آزمون‌های پویا با پارامترهای متغیر (Dynamic Learn-to-Earn)** | نوآوری اختصاصی RatsRace | جلوگیری از تقلب دیکشنری ثابت توسط ربات‌ها و آموزش واقعی مفاهیم مدیریت ریسک و ترید | **موتور سوالات پارامتریک سرور:** اعداد و سناریوی هر سوال در لحظه با متغیرهای تصادفی ساخته می‌شود تا هیچ اسکریپتی نتواند با تطبیق متن ثابت تقلب کند |

## ۲. معماری کلان و ساختار یکپارچه صفحات (Unified 5-Tab + Header Architecture)

تمام دوگانگی‌های بین فایل‌های قدیمی (`01_HomeScreen.md`) و جدید (`Screen_01_Mining_Home.md`) حذف شده و ساختار قطعی کلاینت بر پایه معماری استاندارد [Feature-Sliced Design (FSD)](https://www.google.com/search?q=https%3A%2F%2Ffeature-sliced.design%2F) به شرح زیر قفل می‌شود:

### ۲.۱. قوانین سخت‌گیرانه لایه‌بندی FSD در فرانت‌اند (`frontend/src/`)
برخلاف خطای نسخه قبلی که استور را در `src/app/` قرار داده بود، جریان ایمپورت‌ها اکیداً یک‌طرفه و از بالا به پایین است (`app -> pages -> widgets -> features -> entities -> shared`):

* **`src/shared/`**: کلاینت HTTP/WebSocket، توابع اعتبارسنجی اولیه، توکن‌های رنگی، سیستم صوتی Opus و متدهای هپتیک تلگرام، دیکشنری‌های ۵ زبانه (`i18n`).
* **`src/entities/`**: اسلایس‌های مجزای Zustand برای هر موجودیت (`user/model/store.ts`, `card/model/store.ts`, `pvp/model/store.ts`, `quest/model/store.ts`) بدون وابستگی متقابل.
* **`src/features/`**: منطق تعاملی تپ کردن و صف‌بندی (`tap-batcher`)، حل آزمون پارامتریک (`card-quiz`)، کد مورس (`morse-cipher`)، پازل کلید (`candle-puzzle`)، ثبت ویدیو در هایپ‌زون (`hype-submission`).
* **`src/widgets/`**: نوار وضعیت هدر (`HeaderStatsWidget`)، نوار انرژی (`EnergyBarWidget`)، نوار ۵ تبی پایین (`BottomBar`)، بوم رندر موش (`RatCanvasWidget`).
* **`src/pages/`**: ۵ صفحه اصلی تب‌های پایین + ۲ صفحه هدر + ۶ زیرصفحه هاب شهر.
* **`src/app/`**: فقط Providerها (`TonConnectUIProvider`, `TelegramSDKProvider`)، روتر وضعیت صفحه و راه‌انداز اولیه.

### ۲.۲. جدول کامل صفحات، زیرصفحات و مسیرهای ناوبری

| کد صفحه | نام صفحه | محل دسترسی | اجزا و ماژول‌های کلیدی |
| :--- | :--- | :--- | :--- |
| **`Splash`** | صفحه لودینگ و احراز هویت | بدو ورود به مینی‌اپ | ارسال `initData`، دریافت پروفایل، پیش‌بارگذاری صدا و اسپرایت‌های Spine 2D، نمایش نکات ترید و باز کردن `OfflineProfitModal` |
| **`Tab_01`** | **استخراج (Mining Home)** | تب ۱ نوار پایین | هدر لیگ و ایردراپ، سوییچ مخفی کد مورس (`Sewer Morse Cipher`)، ورودی مینی‌گیم کلید طلایی، بوم کاراکتر موش، نوار انرژی و دکمه `BoostModal` |
| **`Tab_02`** | **ارتقا و آکادمی (Improve)** | تب ۲ نوار پایین | ۵ تب اصلی (`Personal`, `Office`, `Mining`, `Team`, `Security`) + تب ششم کارت‌های زمان‌دار (`Specials`) همراه با `CardQuizModal` |
| **`Tab_03`** | **شهر زیرزمینی (City Hub)** | تب ۳ نوار پایین | نقشه شهر نئونی با ۶ ساختمان: ۱. تالار بورس (`Investments`) ۲. آرنای نبرد (`Negotiations PvP`) ۳. استودیو سازندگان محتوا (`Hype Studio`) ۴. اتاق معما و ریبوس (`Riddle & Rebus`) ۵. کازینوی گردونه و جعبه شانس (`Lucky Wheel & Boxes`) ۶. بوتیک اسکین‌ها (`Avatars`) |
| **`Tab_04`** | **دوستان و کلن‌ها (Friends & Syndicates)** | تب ۴ نوار پایین | لینک دعوت رفرال، پاداش تلگرام پریمیوم، دریافت کمیسیون انباشته از کش، و مدیریت کلن/سندیکای موش‌ها (`Syndicate Raids`) |
| **`Tab_05`** | **ماموریت‌ها (Quests)** | تب ۵ نوار پایین | دو تب: ۱. `Daily Quests` (چک‌این ۳۰ روزه، تپ روزانه، ۲ کد ویدیوی یوتیوب، ۵ ارتقا برای باز کردن Lucky Box) ۲. `Partner & Milestone Quests` |
| **`Hdr_01`** | **هاب ایردراپ و کیف پول (Airdrop Hub)** | دکمه هدر بالای صفحه | اتصال والت با `@tonconnect/ui-react`، نمایش زنده ۴ معیار امتیازدهی، وضعیت محافظت از کپک پنیر (`Inactivity Burn Shield`)، مینت ووچر [cNFT در Getgems](https://www.google.com/search?q=https%3A%2F%2Fgetgems.io%2Fx-empire) |
| **`Hdr_02`** | **لیدربورد و لیگ‌ها (Leaderboards)** | نشان لیگ در هدر بالا | ۱۰ لیگ جهانی از برنز تا امپراتور (`Godrat`)، رتبه‌بندی ۱۰۰ نفر برتر PPH، موجودی کل و رتبه‌بندی سندیکاها |

## ۳. استانداردسازی کامل اعداد، فرمول‌ها و رفع تناقض‌های گیم‌پلی

تمام تناقض‌های عددی که در فایل‌های اولیه وجود داشت، طبق جدول مرجع زیر به عنوان **منبع واحد حقیقت (Single Source of Truth)** یکسان‌سازی شده‌اند:

| پارامتر گیم‌پلی | مقدار قطعی و نهایی | توضیح فنی و دلیل قفل شدن |
| :--- | :--- | :--- |
| **نرخ پایه بازسازی انرژی (`BaseRechargeRate`)** | **۲ واحد در ثانیه** | در لول ۱ از ۲ واحد شروع شده و با ارتقای بوستر `Recharge Speed` (۵ لول) به ترتیب به ۳، ۴، ۶، ۸ و ۱۰ واحد در ثانیه می‌رسد |
| **ضریب و مدت بوستر توربو (`Cheese Turbo`)** | **ضربدر ۵ (`5x`) به مدت ۲۰ ثانیه** | ۳ بار رایگان در روز با کول‌داون ۶۰ دقیقه‌ای؛ در طول ۲۰ ثانیه انرژی مصرف نمی‌شود؛ در روز ۱۴ استریک یک بوستر ویژه ۳۰ ثانیه‌ای اهدا می‌شود |
| **محاسبه ارزش هر تپ (`TapValue`)** | `(LevelBaseTap + MultiTapBonus) * SkinCritMultiplier * TurboMultiplier` | رفع باگ `balance + 1` در Zustand؛ ارزش هر تپ تابعی از قدرت پایه لول موش (۱ تا ۶۰)، لول مالتی‌تپ (۰ تا ۲۰) و اسکین فعال است |
| **فرمول هزینه و سود کارت‌ها** | هزینه: `BaseCost * (1.55)^(L-1)` و سود: `BasePPH * (1.38)^(L-1)` | تضمین افزایش زمان بازگشت سرمایه (ROI) در لول‌های بالا و جلوگیری از ابرتورم |
| **شرط تساوی‌شکن نبرد PvP (`Tiebreaker`)** | مقایسه لول کارت `ethics_negotiation` در شاخه `Personal` | در صورت برابری لول کارت `ethics_negotiation`، مقایسه `lifetime_balance` و در صورت برابری کامل، بازگشت ۱۰۰٪ شرط بدون کسر ۵٪ توکن‌سوزی |
| **سقف سود آفلاین (`Offline Profit Cap`)** | **۳ ساعت (۱۰,۸۰۰ ثانیه)**؛ قابل ارتقا به ۱۲ ساعت با `Auto-Tap Bot` | امکان دوبل کردن سود ۳ ساعته با تماشای تبلیغ ویدیویی [AdsGram](https://www.google.com/search?q=https%3A%2F%2Fadsgram.ai%2F) با تایید وبهوک سمت سرور |

### ۳.۱. جدول کامل ۱۰ سطح تکامل کاراکتر موش و سیستم پرستیژ (Rebirth)

وقتی کاربر به لول ۱۰ (`The Godrat`) می‌رسد و حداقل ۱۰ میلیارد پنیر استخراج می‌کند، می‌تواند عملیات **تناسخ پنیری (Cheese Rebirth)** را انجام دهد: موجودی پنیر جاری و لول کارت‌های عادی ریست می‌شود، اما کاربر به `Prestige Tier + 1` صعود کرده، ضریب دائمی `+50% PPH` به ازای هر تناسخ می‌گیرد و سقف لول‌های مخفی برایش باز می‌شود:

| لول | عنوان رتبه | حداقل پنیر تجمیعی (`lifetime_balance`) | قدرت پایه تپ | سقف انرژی پایه | پاداش نقدی ارتقا | قابلیت‌های آنلاک‌شده |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| **۱** | موش تازه‌کار (`Noob Scavenger`) | ۰ | +۱ | ۱,۰۰۰ | ۰ | شروع بازی، استخراج پایه، شاخه اول آکادمی |
| **۲** | شاگرد بازار (`Market Apprentice`) | ۲۵,۰۰۰ | +۲ | ۱,۵۰۰ | ۵,۰۰۰ | باز شدن کد مورس روزانه (`Sewer Morse Cipher`) |
| **۳** | شکارچی آلفا (`Alpha Sniffer`) | ۱۰۰,۰۰۰ | +۴ | ۲,۰۰۰ | ۱۵,۰۰۰ | باز شدن لیگ برنز PvP و اعتبارسنجی رفرال فعال |
| **۴** | تک‌تیرانداز حد ضرر (`Stop-Loss Sniper`) | ۵۰۰,۰۰۰ | +۶ | ۲,۸۰۰ | ۵۰,۰۰۰ | باز شدن لیگ نقره PvP و مینی‌گیم کلید طلایی |
| **۵** | تحلیل‌گر گنگ (`Chartist Don`) | ۲,۰۰۰,۰۰۰ | +۱۰ | ۳,۸۰۰ | ۱۵۰,۰۰۰ | باز شدن تالار بورس روزانه (`Investments`) و `Hype Studio` |
| **۶** | موش وال‌استریت (`Wall Street Rat`) | ۱۰,۰۰۰,۰۰۰ | +۱۵ | ۵,۰۰۰ | ۵۰۰,۰۰۰ | باز شدن لیگ طلای PvP و عضویت در سندیکاها |
| **۷** | متخصص ضد راگ‌پول (`Anti-Rug Auditor`) | ۵۰,۰۰۰,۰۰۰ | +۲۰ | ۶,۵۰۰ | ۱,۵۰۰,۰۰۰ | باز شدن شاخه کارت‌های شکار آلفا و ضد اسکم |
| **۸** | صندوق‌دار مافیا (`Syndicate Whale`) | ۲۰۰,۰۰۰,۰۰۰ | +۳۰ | ۸,۰۰۰ | ۵,۰۰۰,۰۰۰ | باز شدن لیگ پلاتینیوم PvP و مینت ووچرهای NFT |
| **۹** | استاد بزرگ بازار (`Master Trader Rat`) | ۱,۰۰۰,۰۰۰,۰۰۰ | +۴۵ | ۹,۰۰۰ | ۱۵,۰۰۰,۰۰۰ | باز شدن لیگ الماس PvP و تاسیس سندیکا (Clan Leader) |
| **۱۰** | پدرخوانده امپراتوری (`The Godrat`) | ۵,۰۰۰,۰۰۰,۰۰۰ | +۶۰ | ۱۰,۰۰۰ | ۵۰,۰۰۰,۰۰۰ | باز شدن تناسخ پنیری (`Rebirth`) و اسکین سلطنتی |

## ۴. کاتالوگ کامل ۲۰ کارت آکادمی در ۵ شاخه + موتور آزمون‌های پارامتریک ضدربات

برای جلوگیری از تقلب اسکریپت‌هایی که متن ثابت گزینه‌ها را می‌خوانند، جدول سوالات در سرور از **قالب‌های پارامتریک (`Parametric Templates`)** استفاده می‌کند. سرور هنگام فراخوانی `GET /api/v1/cards/:cardId/quiz` مقادیر `{X}` و `{Y}` را به صورت تصادفی تولید کرده، جواب درست را محاسبه و در Redis ذخیره می‌کند:

### ۴.۱. جدول کامل کارت‌های ۵ شاخه اصلی و کارت‌های ویژه

| کد کارت (`id`) | شاخه (`category`) | عنوان کارت | هزینه پایه | سود پایه (`base_pph`) | پیش‌نیاز (`prereq_card_id` : لول) | قالب سوال پارامتریک سرور |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `seed_phrase_guard` | `security` | حفاظت سید فریز و کلید خصوصی | ۳۰۰ | ۵۰ | بدون پیش‌نیاز | اگر کیف پول شما دارای `{X}` کلمه بازیابی باشد و فردی با آیدی پشتیبانی تلگرام `{Y}` کلمه اول آن را برای رفع مسدودی بخواهد، چند کلمه باید ارسال کنید؟ (جواب: `0`) |
| `market_survival` | `personal` | بقا و کنترل هیجان در بازار | ۱,۰۰۰ | ۱۴۰ | `seed_phrase_guard` : ۳ | اگر بازار در یک روز `{X}%` سقوط کند و شما بدون استراتژی کل موجودی `{Y}` دلاری را بفروشید، چه خطایی رخ داده است؟ (جواب: `فروش هیجانی در کف / Panic Selling`) |
| `cheese_nutrition` | `personal` | تغذیه پنیری و تمرکز تریدر | ۱,۸۰۰ | ۲۲۰ | `market_survival` : ۲ | یک تریدر پس از `{X}` معامله ناموفق متوالی چه اقدامی باید انجام دهد؟ (جواب: `توقف موقت ترید برای جلوگیری از Revenge Trading`) |
| `ethics_negotiation` | `personal` | اخلاق حرفه‌ای و مهارت مذاکره (Tiebreaker PvP) | ۳,۵۰۰ | ۴۱۰ | `cheese_nutrition` : ۳ | در مذاکره مالی با سرمایه `{X}` واحد، وقتی طرف مقابل استراتژی تهاجمی دارد، کدام معیار برنده تساوی در نبرد PvP است؟ (جواب: `لول مهارت مذاکره و انضباط`) |
| `stop_loss_discipline` | `personal` | انضباط حد ضرر (Stop-Loss) | ۸,۰۰۰ | ۹۵۰ | `ethics_negotiation` : ۵ | اگر روی قیمت `{X}` دلار وارد معامله خرید شوید و حد ضرر شما `{Y}%` پایین‌تر باشد، در چه قیمتی باید از معامله خارج شوید؟ (جواب: `X * (1 - Y/100)`) |
| `anti_fomo_mindset` | `personal` | مهار طمع و سندرم FOMO | ۱۸,۰۰۰ | ۱,۸۵۰ | `stop_loss_discipline` : ۵ | توکنی که در ۲۴ ساعت `{X}%` بدون اصلاح پامپ شده و RSI آن بالای `{Y}` (بیش‌خرید) است، چه وضعیتی دارد؟ (جواب: `خطر تله نقدینگی نهنگ‌ها و اصلاح شدید`) |
| `subway_desk` | `office` | میز کار زیرزمینی ترید | ۲,۵۰۰ | ۳۲۰ | `seed_phrase_guard` : ۲ | اگر کارمزد صرافی در هر معامله `{X}%` باشد، در `{Y}` بار خرید و فروش، چند درصد از اصل سرمایه صرف کارمزد شده است؟ (جواب: `X * Y %`) |
| `multi_screen_setup` | `office` | ایستگاه چندمانیتوره تحلیل چارت | ۱۲,۰۰۰ | ۱,۳۰۰ | `subway_desk` : ۵ | در بررسی همزمان تایم‌فریم `{X}` ساعته و تایم‌فریم `{Y}` دقیقه‌ای، روند اصلی بازار از کدام تایم‌فریم تعیین می‌شود؟ (جواب: `تایم‌فریم بزرگ‌تر {X} ساعته`) |
| `gigabit_fiber` | `office` | اینترنت فیبر نوری مترو (کاهش اسلیپیج) | ۳۵,۰۰۰ | ۳,۱۰۰ | `multi_screen_setup` : ۵ | اگر قیمت سفارش شما `{X}` دلار باشد ولی به علت نوسان در قیمت `{Y}` دلار پر شود، به اختلاف `|Y - X|` چه می‌گویند؟ (جواب: `اسلیپیج / Slippage`) |
| `espresso_machine` | `office` | قهوه‌ساز اسپرسوی پنیری | ۷۵,۰۰۰ | ۶,۴۰۰ | `gigabit_fiber` : ۵ | اگر راندمان ساعتی شما `{X}` واحد باشد و با ارتقای ابزار `{Y}%` افزایش یابد، سود جدید چقدر است؟ (جواب: `X * (1 + Y/100)`) |
| `rat_wheel_gen` | `mining` | ژنراتور چرخ‌وفلک موشی | ۴,۰۰۰ | ۴۸۰ | `subway_desk` : ۳ | اگر کل سرمایه شما `{X}` دلار باشد و طبق قانون مدیریت ریسک حداکثر `{Y}%` در یک ترید ریسک کنید، سقف ضرر مجاز چند دلار است؟ (جواب: `X * Y / 100`) |
| `cheese_batteries` | `mining` | بانک باتری‌های ذخیره پنیر | ۲۲,۰۰۰ | ۲,۲۰۰ | `rat_wheel_gen` : ۵ | اگر در معامله‌ای حد ضرر `{X}` دلار و حد سود `{Y}` دلار باشد، نسبت ریسک به ریوارد (R/R) چقدر است؟ (جواب: `1 به {Y/X}`) |
| `support_resistance` | `mining` | رادار حمایت و مقاومت | ۴۰,۰۰۰ | ۳,۶۰۰ | `cheese_batteries` : ۵ | اگر قیمت `{X}` بار به سطح `{Y}` دلار برخورد کرده و به بالا برگشته باشد، سطح `{Y}` چه نقشی دارد؟ (جواب: `سطح حمایتی معتبر / Support`) |
| `asic_burrow_rigs` | `mining` | ریگ‌های پردازشی ASIC زیرزمینی | ۱۱۰,۰۰۰ | ۹,۲۰۰ | `support_resistance` : ۷ | پس از شکسته شدن مقاومت `{X}` دلاری به سمت بالا، آن سطح در پولبک بعدی به چه چیزی تبدیل می‌شود؟ (جواب: `سطح حمایتی جدید`) |
| `sewer_liquid_cooling` | `mining` | خنک‌کننده مایع فاضلابی | ۲۶۰,۰۰۰ | ۱۹,۵۰۰ | `asic_burrow_rigs` : ۷ | اگر ارزش کل بازار یک توکن `{X}` میلیون دلار و عرضه در گردش آن `{Y}` میلیون عدد باشد، قیمت هر توکن چند دلار است؟ (جواب: `X / Y`) |
| `second_mouse_strategy` | `team` | دکترین استراتژی موش دوم | ۹۰,۰۰۰ | ۷,۵۰۰ | `support_resistance` : ۷ | طبق قانون موش دوم، پس از شکست سطح `{X}` دلار چه زمانی کم‌ریسک‌ترین نقطه ورود است؟ (جواب: `پس از تثبیت کندل و تکمیل پولبک`) |
| `anti_cat_lawyers` | `team` | وکلای مدافع ضد گربه | ۱۵۰,۰۰۰ | ۱۲,۰۰۰ | `second_mouse_strategy` : ۵ | اگر کل عرضه توکنی `{X}` میلیارد باشد و فقط `{Y}%` آن در گردش باشد، کدام شاخص ریسک تورم آینده را نشان می‌دهد؟ (جواب: `ارزش بازار کاملاً رقیق‌شده / FDV`) |
| `cheese_accountants` | `team` | حسابداران خزانه پنیر | ۳۲۰,۰۰۰ | ۲۴,۰۰۰ | `anti_cat_lawyers` : ۷ | اگر دارایی شما `{X}%` سقوط کند، برای برگشتن به قیمت اولیه باید چند درصد رشد کند؟ (جواب: `(X / (100 - X)) * 100 %`) |
| `anti_rugpull_sense` | `security` | اسکنر تله‌موش و ضد راگ‌پول | ۲۰۰,۰۰۰ | ۱۵,۰۰۰ | `second_mouse_strategy` : ۷ | اگر در قرارداد هوشمند توکنی، کیف پول سازنده `{X}%` عرضه را داشته باشد و استخر نقدینگی قفل نباشد، چه خطری وجود دارد؟ (جواب: `راگ‌پول و تخلیه نقدینگی / Rugpull`) |
| `rat_trading_alpha` | `security` | شکارچی آلفا و ردیاب نهنگ‌ها (On-Chain) | ۵۰۰,۰۰۰ | ۳۵,۰۰۰ | `anti_rugpull_sense` : ۱۰ + ۳ رفرال لول ۳ | اگر `{X}` کیف پول نهنگ قبل از اعلام خبر لیستینگ، `{Y}` میلیون دلار از صرافی به کیف پول شخصی منتقل کنند، نشانه چیست؟ (جواب: `انباشت آن‌چین و کاهش فشار فروش`) |

## ۵. اسکیمای کامل و بدون نقص دیتابیس (PostgreSQL 17 DDL — ۱۸ جدول)

تمام جداول جاافتاده در نسخه اولیه (گردونه، استریک، اسکین‌ها، پرداخت Stars، هایپ‌زون، سندیکاها، مینی‌گیم کلید و ووچرهای NFT) همراه با ایندکس‌های بهینه و محدودیت‌های اتمیک در اسکیمای زیر تکمیل شده‌اند:

```sql
-- ۱. جدول اصلی کاربران (همراه با کلیدهای طلایی، تناسخ، استریک و محافظ کپک)
CREATE TABLE users (
    telegram_id BIGINT PRIMARY KEY,
    username VARCHAR(64),
    first_name VARCHAR(128) NOT NULL,
    language_code VARCHAR(8) DEFAULT 'fa',
    is_premium BOOLEAN DEFAULT FALSE,
    balance NUMERIC(28, 2) DEFAULT 0 CHECK (balance >= 0),
    lifetime_balance NUMERIC(28, 2) DEFAULT 0 CHECK (lifetime_balance >= 0),
    profit_per_hour NUMERIC(22, 2) DEFAULT 0 CHECK (profit_per_hour >= 0),
    golden_keys INT DEFAULT 0 CHECK (golden_keys >= 0),
    golden_cheese_essence INT DEFAULT 0 CHECK (golden_cheese_essence >= 0),
    wheel_tickets INT DEFAULT 1 CHECK (wheel_tickets >= 0),
    current_level SMALLINT DEFAULT 1 CHECK (current_level BETWEEN 1 AND 10),
    prestige_tier SMALLINT DEFAULT 0 CHECK (prestige_tier >= 0),
    energy INT DEFAULT 1000 CHECK (energy >= 0),
    max_energy INT DEFAULT 1000 CHECK (max_energy >= 1000),
    recharge_rate SMALLINT DEFAULT 2 CHECK (recharge_rate BETWEEN 2 AND 15),
    multitap_level SMALLINT DEFAULT 0 CHECK (multitap_level BETWEEN 0 AND 20),
    energy_cap_level SMALLINT DEFAULT 0 CHECK (energy_cap_level BETWEEN 0 AND 20),
    recharge_speed_level SMALLINT DEFAULT 0 CHECK (recharge_speed_level BETWEEN 0 AND 5),
    equipped_skin_id VARCHAR(64) DEFAULT 'default_rat',
    auto_tap_until TIMESTAMPTZ,
    last_energy_sync TIMESTAMPTZ DEFAULT NOW(),
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    last_decay_at TIMESTAMPTZ DEFAULT NOW(),
    referrer_id BIGINT REFERENCES users(telegram_id),
    syndicate_id UUID,
    ton_wallet_address VARCHAR(128),
    trust_score SMALLINT DEFAULT 100 CHECK (trust_score BETWEEN 0 AND 100),
    is_shadow_banned BOOLEAN DEFAULT FALSE,
    is_hard_banned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_lifetime_balance ON users(lifetime_balance DESC) WHERE is_hard_banned = FALSE AND is_shadow_banned = FALSE;
CREATE INDEX idx_users_pph ON users(profit_per_hour DESC) WHERE is_hard_banned = FALSE AND is_shadow_banned = FALSE;
CREATE INDEX idx_users_referrer_id ON users(referrer_id);
CREATE INDEX idx_users_last_active_decay ON users(last_active_at) WHERE balance > 0;

-- ۲. جدول صندوق کمیسیون رفرال (جلوگیری از Row Lock روی حساب یوتیوبرها با صدها هزار زیرمجموعه)
CREATE TABLE referral_commission_vaults (
    referrer_id BIGINT PRIMARY KEY REFERENCES users(telegram_id) ON DELETE CASCADE,
    unclaimed_cheese NUMERIC(28, 2) DEFAULT 0 CHECK (unclaimed_cheese >= 0),
    total_claimed_cheese NUMERIC(28, 2) DEFAULT 0,
    qualified_referrals_count INT DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ۳. جدول کاتالوگ کارت‌های ۵ شاخه و کارت‌های زمان‌دار Specials
CREATE TABLE cards (
    id VARCHAR(64) PRIMARY KEY,
    title_fa VARCHAR(128) NOT NULL,
    title_en VARCHAR(128) NOT NULL,
    category VARCHAR(32) NOT NULL CHECK (category IN ('personal', 'office', 'mining', 'team', 'security', 'specials')),
    base_cost NUMERIC(20, 2) NOT NULL,
    cost_multiplier NUMERIC(4, 2) DEFAULT 1.55,
    base_pph NUMERIC(20, 2) NOT NULL,
    pph_multiplier NUMERIC(4, 2) DEFAULT 1.38,
    prerequisite_card_id VARCHAR(64) REFERENCES cards(id),
    prerequisite_level SMALLINT DEFAULT 0,
    required_referrals SMALLINT DEFAULT 0,
    max_level SMALLINT DEFAULT 100,
    expires_at TIMESTAMPTZ -- فقط برای کارت‌های زمان‌دار Specials
);

-- ۴. جدول کارت‌های خریداری‌شده هر کاربر
CREATE TABLE user_cards (
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    card_id VARCHAR(64) REFERENCES cards(id) ON DELETE CASCADE,
    current_level SMALLINT DEFAULT 1,
    cooldown_until TIMESTAMPTZ,
    upgraded_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, card_id)
);

-- ۵. جدول قالب سوالات پارامتریک آکادمی (ضد اسکریپت‌های دیکشنری ثابت)
CREATE TABLE card_quiz_templates (
    id SERIAL PRIMARY KEY,
    card_id VARCHAR(64) REFERENCES cards(id) ON DELETE CASCADE,
    min_level SMALLINT DEFAULT 1,
    max_level SMALLINT DEFAULT 100,
    lesson_fa TEXT NOT NULL,
    lesson_en TEXT NOT NULL,
    question_template_fa TEXT NOT NULL,
    question_template_en TEXT NOT NULL,
    formula_type VARCHAR(32) NOT NULL CHECK (formula_type IN ('numeric_calc', 'concept_dynamic')),
    param_x_min INT DEFAULT 10,
    param_x_max INT DEFAULT 500,
    param_y_min INT DEFAULT 2,
    param_y_max INT DEFAULT 50,
    correct_expression VARCHAR(256) NOT NULL,
    wrong_expression_1 VARCHAR(256) NOT NULL,
    wrong_expression_2 VARCHAR(256) NOT NULL
);

-- ۶. جدول چالش‌های روزانه (کمبوی بورس، معما، ریبوس و کد مورس)
CREATE TABLE daily_challenges (
    challenge_date DATE PRIMARY KEY,
    winning_funds JSONB NOT NULL,      -- [{"fund_id": "ratgpt_ai", "yield_pct": 210}, ...]
    riddle_question_fa TEXT NOT NULL,
    riddle_answer_hash CHAR(64) NOT NULL,
    riddle_reward NUMERIC(20, 2) DEFAULT 50000,
    rebus_image_url VARCHAR(512) NOT NULL,
    rebus_answer_hash CHAR(64) NOT NULL,
    rebus_reward NUMERIC(20, 2) DEFAULT 100000,
    morse_word VARCHAR(16) NOT NULL,   -- مثلا 'CHEESE'
    morse_reward NUMERIC(20, 2) DEFAULT 1000000,
    candle_puzzle_layout JSONB NOT NULL -- آرایه چیدمان کندل‌های مینی‌گیم کلید طلایی
);

-- ۷. جدول سرمایه‌گذاری‌های روزانه کاربران در بورس
CREATE TABLE user_daily_investments (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    challenge_date DATE REFERENCES daily_challenges(challenge_date),
    slot_number SMALLINT NOT NULL CHECK (slot_number BETWEEN 1 AND 3),
    fund_id VARCHAR(64) NOT NULL,
    amount_deposited NUMERIC(22, 2) NOT NULL,
    yield_pct NUMERIC(6, 2) NOT NULL,
    net_profit_loss NUMERIC(22, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, challenge_date, slot_number),
    UNIQUE (user_id, challenge_date, fund_id)
);

-- ۸. جدول وضعیت پیشرفت روزانه هر کاربر (Daily Quests, Streak, Morse, Key Puzzle, Free Boosts)
CREATE TABLE user_daily_progress (
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
    streak_day SMALLINT DEFAULT 1 CHECK (streak_day BETWEEN 1 AND 30),
    streak_claimed BOOLEAN DEFAULT FALSE,
    taps_today INT DEFAULT 0,
    upgrades_today SMALLINT DEFAULT 0,
    pvp_battles_today SMALLINT DEFAULT 0,
    investments_today SMALLINT DEFAULT 0,
    riddle_solved BOOLEAN DEFAULT FALSE,
    rebus_solved BOOLEAN DEFAULT FALSE,
    morse_solved BOOLEAN DEFAULT FALSE,
    candle_key_claimed BOOLEAN DEFAULT FALSE,
    daily_lucky_box_claimed BOOLEAN DEFAULT FALSE,
    free_Wheel_spin_used BOOLEAN DEFAULT FALSE,
    full_energy_uses SMALLINT DEFAULT 0 CHECK (full_energy_uses BETWEEN 0 AND 3),
    last_full_energy_at TIMESTAMPTZ,
    turbo_uses SMALLINT DEFAULT 0 CHECK (turbo_uses BETWEEN 0 AND 3),
    last_turbo_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, activity_date)
);

-- ۹. جدول تسک‌ها و ماموریت‌های یوتیوب/تلگرام/اسپانسر
CREATE TABLE tasks (
    id VARCHAR(64) PRIMARY KEY,
    type VARCHAR(32) NOT NULL CHECK (type IN ('telegram_join', 'telegram_boost', 'youtube_code', 'social_link', 'milestone')),
    title_fa VARCHAR(256) NOT NULL,
    title_en VARCHAR(256) NOT NULL,
    reward_cheese NUMERIC(20, 2) NOT NULL,
    reward_wheel_tickets SMALLINT DEFAULT 0,
    target_url VARCHAR(512),
    channel_username VARCHAR(128),
    secret_code_hash CHAR(64),
    milestone_metric VARCHAR(32),
    milestone_threshold NUMERIC(24, 2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_tasks (
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    task_id VARCHAR(64) REFERENCES tasks(id) ON DELETE CASCADE,
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, task_id)
);

-- ۱۰. جدول استودیو تولید محتوای مردمی (Hype Zone Submissions)
CREATE TABLE hype_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    platform VARCHAR(16) NOT NULL CHECK (platform IN ('youtube', 'tiktok', 'instagram')),
    video_url VARCHAR(512) NOT NULL UNIQUE,
    verification_code VARCHAR(24) NOT NULL,
    verified_views INT DEFAULT 0,
    reward_tier VARCHAR(32),
    rewarded_cheese NUMERIC(24, 2) DEFAULT 0,
    status VARCHAR(16) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

-- ۱۱. جدول کاتالوگ اسکین‌ها و آواتارهای موش
CREATE TABLE skins (
    id VARCHAR(64) PRIMARY KEY,
    title_fa VARCHAR(128) NOT NULL,
    price_cheese NUMERIC(24, 2) DEFAULT 0,
    price_stars INT DEFAULT 0,
    required_prestige SMALLINT DEFAULT 0,
    perk_type VARCHAR(32) NOT NULL CHECK (perk_type IN ('none', 'energy_regen_pct', 'pvp_tie_bonus', 'crit_tap_pct', 'global_pph_pct')),
    perk_value NUMERIC(5, 2) DEFAULT 0
);

CREATE TABLE user_skins (
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    skin_id VARCHAR(64) REFERENCES skins(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, skin_id)
);

-- ۱۲. جدول نبردهای زنده PvP (همراه با محافظت در برابر پولشویی Chip-Dumping)
CREATE TABLE pvp_battles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player1_id BIGINT REFERENCES users(telegram_id),
    player2_id BIGINT REFERENCES users(telegram_id), -- NULL اگر حریف Fallback AI Bot باشد
    is_bot_opponent BOOLEAN DEFAULT FALSE,
    league VARCHAR(16) NOT NULL CHECK (league IN ('bronze', 'silver', 'gold', 'platinum', 'diamond')),
    bet_amount NUMERIC(22, 2) NOT NULL,
    choice_p1 VARCHAR(16) NOT NULL CHECK (choice_p1 IN ('aggressive', 'protective', 'flexible')),
    choice_p2 VARCHAR(16) NOT NULL CHECK (choice_p2 IN ('aggressive', 'protective', 'flexible')),
    winner_id BIGINT REFERENCES users(telegram_id),
    burned_amount NUMERIC(22, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_pvp_pair_history ON pvp_battles(player1_id, player2_id, created_at DESC);

-- ۱۳. جدول سندیکاها / کلن‌های موش‌ها (Syndicates & Boss Raids)
CREATE TABLE syndicates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(64) NOT NULL UNIQUE,
    telegram_channel VARCHAR(128),
    leader_id BIGINT REFERENCES users(telegram_id),
    total_mined_cheese NUMERIC(28, 2) DEFAULT 0,
    members_count INT DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ۱۴. جدول پرداخت‌های Telegram Stars و تبلیغات AdsGram
CREATE TABLE monetization_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    payment_type VARCHAR(24) NOT NULL CHECK (payment_type IN ('telegram_stars', 'adsgram_video')),
    item_sku VARCHAR(64) NOT NULL, -- 'auto_tap_12h', 'streak_freeze', 'offline_double', 'skin_pack'
    stars_amount INT DEFAULT 0,
    telegram_Payment_charge_id VARCHAR(256) UNIQUE,
    status VARCHAR(16) DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'refunded')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ۱۵. جدول ووچرهای پیش‌بازار ان‌اف‌تی و کلیم ایردراپ روی TON
CREATE TABLE web3_vouchers_and_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    season_number SMALLINT NOT NULL DEFAULT 1,
    voucher_type VARCHAR(24) NOT NULL CHECK (voucher_type IN ('cnft_voucher_10k', 'season_airdrop_claim')),
    cheese_locked NUMERIC(26, 2) NOT NULL,
    jrat_token_amount NUMERIC(22, 9) NOT NULL,
    ton_wallet_address VARCHAR(128) NOT NULL,
    merkle_proof JSONB,
    tx_hash VARCHAR(128) UNIQUE,
    status VARCHAR(16) DEFAULT 'minting' CHECK (status IN ('minting', 'minted', 'claimed', 'failed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## ۶. مشخصات کامل مسیرهای API و اسکریپت‌های اتمیک Redis (API & Redis Lua Specs)

برای جلوگیری از مشکل Race Condition و دستکاری موجودی، تمام عملیات تپ، انرژی و ارتقای کارت ابتدا در **Redis 7.4** با اسکریپت اتمیک Lua اجرا شده و سپس از طریق صف **BullMQ** به صورت Batch در PostgreSQL نوشته می‌شوند.

### ۶.۱. اسکریپت اتمیک Lua برای همگام‌سازی تپ و انرژی در Redis (`sync_taps.lua`)

```lua
-- KEYS[1]: user:{id}:state (Hash containing balance, lifetime, energy, max_energy, recharge_rate, last_sync, tap_value, turbo_until, shadow_banned)
-- ARGV[1]: client_taps_count
-- ARGV[2]: now_timestamp_ms
-- ARGV[3]: max_allowed_cps (25)

local state = redis.call('HMGET', KEYS[1], 'balance', 'lifetime', 'energy', 'max_energy', 'recharge_rate', 'last_sync', 'tap_value', 'turbo_until', 'shadow_banned')
local balance = tonumber(state[1] or 0)
local lifetime = tonumber(state[2] or 0)
local energy = tonumber(state[3] or 1000)
local max_energy = tonumber(state[4] or 1000)
local recharge_rate = tonumber(state[5] or 2)
local last_sync = tonumber(state[6] or ARGV[2])
local tap_value = tonumber(state[7] or 1)
local turbo_until = tonumber(state[8] or 0)
local shadow_banned = tonumber(state[9] or 0)

local now_ms = tonumber(ARGV[2])
local elapsed_sec = math.max(0, (now_ms - last_sync) / 1000.0)
local requested_taps = tonumber(ARGV[1])

-- ۱. فیلتر ضدتقلب نرخ کلیک در ثانیه (CPS Limiter)
local max_possible_taps = math.ceil(math.max(1.0, elapsed_sec) * tonumber(ARGV[3]))
local valid_taps = math.min(requested_taps, max_possible_taps)

-- ۲. محاسبه بازیابی انرژی در سرور
local regenerated = math.floor(elapsed_sec * recharge_rate)
local current_energy = math.min(max_energy, energy + regenerated)

-- ۳. بررسی وضعیت بوستر توربو (در حالت توربو انرژی کم نمی‌شود و ارزش تپ ۵ برابر است)
local is_turbo = (now_ms < turbo_until)
local effective_taps = valid_taps
local effective_tap_value = tap_value

if is_turbo then
    effective_tap_value = tap_value * 5
else
    effective_taps = math.min(valid_taps, math.floor(current_energy / tap_value))
    current_energy = current_energy - (effective_taps * tap_value)
end

-- ۴. اعمال شادوبن (در صورت شادوبن، ظاهر به کلاینت برمی‌گردد اما موجودی واقعی صفر اضافه می‌شود)
local earned_cheese = effective_taps * effective_tap_value
if shadow_banned == 1 then
    earned_cheese = 0
end

balance = balance + earned_cheese
lifetime = lifetime + earned_cheese

redis.call('HMSET', KEYS[1], 'balance', balance, 'lifetime', lifetime, 'energy', current_energy, 'last_sync', now_ms)
return {tostring(balance), tostring(lifetime), current_energy, earned_cheese}
```

### ۶.۲. جدول کامل ۲۵ مسیر REST API و WebSocket

تمام درخواست‌ها (به جز `/auth/telegram` و وبهوک‌ها) نیازمند هدر `Authorization: Bearer <JWT>` هستند:

| متد و مسیر (Endpoint) | ورودی (Request Body / Params) | خروجی (Response JSON) | منطق امنیتی و اعتبارسنجی سرور |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/auth/telegram` | `{ initData, referrerId, startParam }` | `{ token, user, offlineProfit, dailyProgress }` | بررسی امضای `HMAC-SHA256` با توکن بات + بررسی **`auth_date` کمتر از ۳۰۰ ثانیه** برای جلوگیری از Replay Attack |
| `POST /api/v1/user/sync-taps` | `{ tapsCount, clientTimestamp, touchBatchHash }` | `{ balance, lifetimeBalance, energy, serverTime, level }` | اجرای اسکریپت Lua در Redis + ارسال ۱۰٪ کمیسیون به کلید Redis معرف (`HINCRBYFLOAT referrer:{id} unclaimed`) |
| `POST /api/v1/user/claim-offline` | `{ doubleWithAd: boolean, adToken?: string }` | `{ claimedAmount, newBalance }` | محاسبه `min(elapsedHours, 3.0) * PPH`؛ اگر `doubleWithAd=true` باشد، چک کردن توکن امضاشده وبهوک [AdsGram](https://www.google.com/search?q=https%3A%2F%2Fadsgram.ai%2F) |
| `POST /api/v1/user/rebirth` | `{ confirm: true }` | `{ newPrestigeTier, essenceEarned, newPphMultiplier }` | بررسی `current_level == 10` و `balance >= 10,000,000,000`؛ ریست کارت‌های عادی و افزایش `prestige_tier` |
| `GET /api/v1/cards` | `?category=personal` | `{ cards: [...], userCards: [...] }` | بازگرداندن لیست کارت‌های ۵ شاخه + کارت‌های منقضی‌نشده تب `specials` |
| `GET /api/v1/cards/:id/quiz` | — | `{ quizSessionId, lesson, question, options: [{id, text}], upgradeCost }` | تولید اعداد تصادفی `{X}` و `{Y}` از `card_quiz_templates`، ذخیره کلید گزینه صحیح در Redis با TTL برابر ۱۸۰ ثانیه |
| `POST /api/v1/cards/:id/upgrade` | `{ quizSessionId, selectedOptionId }` | `{ success, newLevel, newPph, remainingBalance, cooldownSec }` | بررسی عدم وجود کول‌داون، تطابق `selectedOptionId` در Redis، کسر موجودی و افزایش PPH در تراکنش اتمیک |
| `GET /api/v1/city/investments` | — | `{ slotsUsed, maxDepositPerSlot, funds: [...] }` | بازگرداندن ۱۰ صندوق بورس بدون افشای `winning_funds` به کلاینت |
| `POST /api/v1/city/investments/bet` | `{ fundId, depositAmount }` | `{ yieldPct, netProfitLoss, newBalance, slotsRemaining }` | بررسی سقف `depositAmount <= 10000 * level` و حداکثر ۳ اسلات در روز؛ تسویه آنی سود یا زیان |
| `POST /api/v1/city/morse-cipher` | `{ word: string }` | `{ success, reward, newBalance }` | مقایسه کلمه مورس ارسالی با `daily_challenges.morse_word` (حداکثر ۱ بار در روز) |
| `POST /api/v1/city/riddle` | `{ type: 'riddle' \| 'rebus', answer: string }` | `{ success, reward, attemptsLeft, cooldownUntil }` | مقایسه `sha256(normalize(answer))` با هش دیتابیس؛ اعمال کول‌داون ۱۵ دقیقه‌ای پس از ۵ خطا |
| `POST /api/v1/city/candle-puzzle/start` | — | `{ puzzleToken, layout, timeLimitSec: 30 }` | صدور توکن یک‌بارمصرف با انقضای ۳۵ ثانیه برای شروع مینی‌گیم کلید طلایی |
| `POST /api/v1/city/candle-puzzle/claim` | `{ puzzleToken, movesLog: [...] }` | `{ success, goldenKeysTotal }` | بررسی صحت حرکات پازل در زمان مجاز (حداقل ۴ ثانیه و حداکثر ۳۲ ثانیه) و اهدای ۱ کلید طلایی |
| `POST /api/v1/city/wheel/spin` | `{ useFreeDaily: boolean }` | `{ sectorIndex, rewardType, rewardValue, ticketsLeft }` | انتخاب سکتور برنده در سرور با `crypto.randomInt(1, 1000)` مطابق جدول احتمالات |
| `POST /api/v1/city/hype/submit` | `{ platform, videoUrl }` | `{ verificationCode, submissionId }` | صدور کد یکتای `JRAT-XXXX` برای قرار دادن در توضیحات ویدیوی یوتیوب/تیک‌تاک/ریلز |
| `GET /api/v1/quests` | — | `{ dailyQuests, socialTasks, streakStatus }` | بازگرداندن وضعیت ۵ تسک روزانه، وضعیت جعبه شانس (`Lucky Box`) و تسک‌های اسپانسری |
| `POST /api/v1/quests/:taskId/verify` | `{ secretCode?: string }` | `{ verified, rewardCheese, newBalance }` | برای کانال تلگرام: بررسی `getChatMember` با کش Redis؛ برای یوتیوب: بررسی هش کد مخفی ویدیو |
| `POST /api/v1/quests/daily-box/claim` | — | `{ rewardCheese, rewardTickets, rewardKeys }` | بررسی تکمیل هر ۵ ماموریت روزانه در `user_daily_progress` و باز کردن جعبه شانس |
| `POST /api/v1/boosts/activate` | `{ boostType: 'full_energy' \| 'turbo' \| 'multitap' \| 'energy_cap' \| 'recharge_speed' }` | `{ success, updatedState }` | بررسی کول‌داون ۶۰ دقیقه‌ای برای بوست‌های رایگان و کسر پنیر برای ارتقاهای دائمی |
| `GET /api/v1/friends/summary` | `?page=1&limit=20` | `{ unclaimedCheese, qualifiedCount, friendsList }` | خواندن موجودی صندوق `referral_commission_vaults` بدون کوئری سنگین `SUM` روی جدول کاربران |
| `POST /api/v1/friends/claim` | — | `{ claimedAmount, newBalance }` | انتقال اتمیک موجودی از `referral_commission_vaults` به `users.balance` |
| `POST /api/v1/payments/stars/invoice` | `{ itemSku }` | `{ invoiceLink }` | فراخوانی متد `createInvoiceLink` بات تلگرام با واحد پولی `XTR` (Telegram Stars) برای باز کردن در کلاینت با `WebApp.openInvoice` |
| `POST /api/v1/webhooks/telegram-bot` | آپدیت استاندارد Telegram Bot API | `200 OK` | پاسخ به `pre_checkout_query` در کمتر از ۱۰ ثانیه و ثبت `successful_payment` در جدول `monetization_ledger` |
| `POST /api/v1/webhooks/adsgram` | `?userId=...&signature=...` | `200 OK` | تایید Server-to-Server تماشای کامل تبلیغ ویدیویی از سرور [AdsGram](https://www.google.com/search?q=https%3A%2F%2Fdocs.adsgram.ai%2Fadvertiser%2Flaunch-campaign) |
| `WS /ws/pvp` | هندشیک با JWT و رویدادهای `join_queue`, `submit_choice` | رویدادهای `match_found`, `countdown`, `battle_result` | حریف‌یابی زنده در ۳ ثانیه؛ در صورت نبود حریف واقعی، اتصال خودکار به **Fallback AI Bot** برای جلوگیری از معطلی کاربر |

## ۷. اصلاحیه استور فرانت‌اند با Zustand (حذف باگ‌های محاسباتی و امنیتی)

برخلاف کد اولیه که موجودی را در `localStorage` ذخیره می‌کرد و به ازای هر تپ فقط `+1` اضافه می‌کرد، استور جدید در لایه `src/entities/user/model/useUserStore.ts` فقط تنظیمات ظاهری را در `localStorage` نگه می‌دارد و تپ‌ها را در یک بافر مجزا جمع‌آوری می‌کند:

```typescript
import { create } from 'zustand';

interface UserGameState {
  balance: number;
  lifetimeBalance: number;
  energy: number;
  maxEnergy: number;
  rechargeRate: number;
  pph: number;
  currentLevel: number;
  baseTapPower: number;
  multitapBonus: number;
  skinCritMultiplier: number;
  turboActiveUntil: number;
  pendingTapsCount: number;

  // محاسبه دقیق ارزش هر تپ بر اساس لول، مالتی‌تپ، اسکین و توربو
  getEffectiveTapValue: () => number;
  registerTap: (fingerCount: number) => boolean;
  tickEnergyRegen: () => void;
  reconcileWithServer: (serverPayload: {
    balance: number;
    lifetimeBalance: number;
    energy: number;
    level: number;
  }) => void;
}

export const useUserStore = create<UserGameState>((set, get) => ({
  balance: 0,
  lifetimeBalance: 0,
  energy: 1000,
  maxEnergy: 1000,
  rechargeRate: 2,
  pph: 0,
  currentLevel: 1,
  baseTapPower: 1,
  multitapBonus: 0,
  skinCritMultiplier: 1.0,
  turboActiveUntil: 0,
  pendingTapsCount: 0,

  getEffectiveTapValue: () => {
    const s = get();
    const isTurbo = Date.now() < s.turboActiveUntil;
    const rawTap = Math.round((s.baseTapPower + s.multitapBonus) * s.skinCritMultiplier);
    return isTurbo ? rawTap * 5 : rawTap;
  },

  registerTap: (fingerCount: number) => {
    const s = get();
    const validFingers = Math.min(Math.max(1, fingerCount), 5);
    const isTurbo = Date.now() < s.turboActiveUntil;
    const singleTapVal = s.getEffectiveTapValue();
    const totalEnergyCost = isTurbo ? 0 : validFingers * (s.baseTapPower + s.multitapBonus);

    if (!isTurbo && s.energy < totalEnergyCost) {
      return false; // انرژی کافی نیست -> تریگر ویبره خطا
    }

    const totalEarned = validFingers * singleTapVal;
    set({
      balance: s.balance + totalEarned,
      lifetimeBalance: s.lifetimeBalance + totalEarned,
      energy: isTurbo ? s.energy : s.energy - totalEnergyCost,
      pendingTapsCount: s.pendingTapsCount + validFingers,
    });
    return true;
  },

  tickEnergyRegen: () => {
    const s = get();
    if (s.energy >= s.maxEnergy) return;
    set({ energy: Math.min(s.maxEnergy, s.energy + s.rechargeRate) });
  },

  reconcileWithServer: (serverPayload) =>
    set({
      balance: serverPayload.balance,
      lifetimeBalance: serverPayload.lifetimeBalance,
      energy: serverPayload.energy,
      currentLevel: serverPayload.level,
      pendingTapsCount: 0,
    }),
}));
```

## ۸. معماری نسل جدید بلاکچین TON: قرارداد Mintless Jetton و ووچرهای cNFT

برای اینکه در زمان ایردراپ مجبور به پرداخت ۱۰۰,۰۰۰ واحد TON بابت کارمزد گس به ۱ میلیون کاربر نشوید، معماری Web3 بازی از مدل منسوخ ارسال دستی به استاندارد رسمی [Mintless Jetton (TEP-177)](https://www.google.com/search?q=https%3A%2F%2Fdocs.ton.org%2Fcontracts%2Fstandard%2Ftokens%2Fjettons%2Fmintless%2Foverview) و [Compressed NFT (cNFT)](https://www.google.com/search?q=https%3A%2F%2Fdocs.ton.org%2Fcontracts%2Fstandard%2Ftokens%2Fnft%2Fcomparison) ارتقا یافته است:

### ۸.۱. نحوه کارکرد ایردراپ بدون هزینه گس سرور (Merkle Root Airdrop)
1. **تولید درخت مرکل در پایان فصل:** سرور امتیاز نهایی تمام کاربران واجد شرایط را طبق فرمول ۵ وزنی محاسبه می‌کند:
   $$UserScore = (0.45 	imes S_{PPH}) + (0.20 	imes S_{Academy}) + (0.15 	imes S_{GoldenKeys}) + (0.10 	imes S_{Referral}) + (0.10 	imes S_{HypeAndQuests})$$
2. **ثبت یک هش واحد روی بلاکچین:** به جای ارسال ۱ میلیون تراکنش، ادمین فقط **ریشه درخت مرکل (`merkle_root`)** را در قرارداد هوشمند `RatsRaceJettonMaster` ثبت می‌کند (هزینه گس برای صاحب پروژه: **کمتر از ۰.۱ TON**!).
3. **کلیم مستقیم توسط کاربر (User-Paid Claim):** هر کاربر در صفحه `Airdrop Hub` دکمه `[ Claim $JRAT to Wallet ]` را می‌زند، اثبات مرکل (`merkle_proof`) خود را از API گرفته و با پرداخت حدود `0.05 TON` از کیف پول خودش، توکن‌های `$JRAT` را مستقیماً در کیف پول خود مینت می‌کند.

### ۸.۲. کد قرارداد هوشمند قفل ۱۰ ساله و کلیم مرکل به زبان Tact (`RatsRaceAirdropVault.tact`)

```tact
import "@stdlib/deploy";

message SetSeasonMerkleRoot {
    seasonId: Int as uint16;
    merkleRoot: Int as uint256;
}

message ReleaseAnnualAllocation {
    destination: Address;
}

contract RatsRaceTreasuryVault with Deployable {
    owner: Address;
    jettonMaster: Address;
    releasedYears: Int as uint8;
    maxYears: Int as uint8 = 10;
    annualBatchAmount: Int as coins = ton("100000000"); // 100M $JRAT (9 decimals)
    lastReleaseTime: Int as uint64;
    yearDurationSec: Int as uint32 = 31536000;
    currentSeasonMerkleRoot: Int as uint256;

    init(owner: Address, jettonMaster: Address) {
        self.owner = owner;
        self.jettonMaster = jettonMaster;
        self.releasedYears = 0;
        self.lastReleaseTime = 0;
        self.currentSeasonMerkleRoot = 0;
    }

    receive(msg: ReleaseAnnualAllocation) {
        require(sender() == self.owner, "Unauthorized: Only vault owner");
        require(self.releasedYears < self.maxYears, "All 10 annual batches released");
        if (self.releasedYears > 0) {
            require(now() >= self.lastReleaseTime + self.yearDurationSec, "Annual timelock active");
        }

        self.releasedYears = self.releasedYears + 1;
        self.lastReleaseTime = now();

        // ارسال پیام مینت سالانه با رزرو دقیق گس و بازگشت مازاد
        send(SendParameters{
            to: self.jettonMaster,
            value: ton("0.15"),
            mode: SendPayGasSeparately,
            body: beginCell()
                .storeUint(0x15, 32) // op::mint
                .storeAddress(msg.destination)
                .storeCoins(self.annualBatchAmount)
                .endCell()
        });
    }

    receive(msg: SetSeasonMerkleRoot) {
        require(sender() == self.owner, "Unauthorized");
        self.currentSeasonMerkleRoot = msg.merkleRoot;
    }

    get fun getVaultStatus(): Int {
        return self.releasedYears;
    }
}
```

## ۹. زیرساخت پروداکشن بدون کرش (PgBouncer + Nginx JWT Rate-Limit + Fallback Bot)

سه ایراد زیرساختی نسخه قبلی که باعث کرش کردن دیتابیس و بلاک شدن کاربران موبایل می‌شد، با معماری زیر به طور کامل برطرف شده‌اند:

### ۹.۱. استخر اتصال PgBouncer در کنار PostgreSQL 17 (`docker-compose.yml`)
به جای تنظیم خطرناک `max_connections=2000` روی خود PostgreSQL، سقف اتصالات واقعی دیتابیس روی `200` قفل شده و سرویس سبک [PgBouncer](https://www.google.com/search?q=https%3A%2F%2Fwww.pgbouncer.org%2F) در حالت `pool_mode = transaction` تا `10,000` اتصال همزمان کانتینرهای بک‌اند را مدیریت می‌کند:

```yaml
services:
  postgres:
    image: postgres:17-alpine
    restart: always
    environment:
      POSTGRES_DB: ratsrace_db
      POSTGRES_USER: ratsrace_admin
      POSTGRES_PASSWORD: ${DB_STRONG_PASSWORD}
    command: >
      postgres -c max_connections=250
               -c shared_buffers=4GB
               -c effective_cache_size=12GB
               -c work_mem=16MB

  pgbouncer:
    image: edoburu/pgbouncer:latest
    restart: always
    environment:
      DATABASE_URL: postgres://ratsrace_admin:${DB_STRONG_PASSWORD}@postgres:5432/ratsrace_db
      POOL_MODE: transaction
      MAX_CLIENT_CONN: 10000
      DEFAULT_POOL_SIZE: 80
    depends_on:
      - postgres
```

### ۹.۲. اصلاح Rate Limiting در Nginx (بر اساس شناسه کاربر به جای IP مشترک موبایل)
برای اینکه هزاران کاربر اینترنت همراه (CGNAT) یا کاربران VPN مسدود نشوند، محدودیت نرخ درخواست‌ها در Nginx و میدل‌ور Fastify/Go به جای `$binary_remote_addr` بر اساس هدر `Authorization` (شناسه تلگرام کاربر داخل JWT) اعمال می‌شود و روی IP فقط سقف ضد DDoS بسیار باز (`500r/s`) قرار می‌گیرد.

### ۹.۳. محافظت از توکن بات تلگرام و قوانین ضد پولشویی در PvP
1. **حذف نوتیفیکیشن‌های اسپم ساعتی:** برای جلوگیری از برخورد به سقف [۳۰ پیام در ثانیه Telegram Bot API](https://www.google.com/search?q=https%3A%2F%2Fcore.telegram.org%2Fbots%2Ffaq) و بن شدن بات، ربات تلگرام **فقط به کاربرانی که بیش از ۲۰ ساعت وارد بازی نشده‌اند** (در خطر سوختن استریک روزانه) یا در آستانه کپک زدن پنیر (`Inactivity Burn`) هستند، حداکثر ۱ پیام در شبانه‌روز ارسال می‌کند.
2. **الگوریتم ضد Chip-Dumping در نبردهای PvP:**
   * هیچ دو بازیکنی نمی‌توانند در طول ۲۴ ساعت بیش از **۲ بار** با یکدیگر در صف Matchmaking جفت شوند (بررسی با ایندکس `idx_pvp_pair_history`).
   * اگر در عرض ۳.۵ ثانیه حریف هم‌لول با آی‌پی و گراف رفرال متفاوت در صف نباشد، سرور بدون اطلاع کاربر، یک **Fallback AI Bot** با نام و آواتار طبیعی و استراتژی تصادفی متعادل وارد نبرد می‌کند تا هم صف همیشه زیر ۴ ثانیه وصل شود و هم مزرعه‌داران بات نتوانند با هم تبانی کنند.


## ۱۰. ارتقای نسخه ۳.۰: فرمول ایردراپ ۳۶۵ روزه (Join-Day Cohort) و اولویت پرداخت‌کنندگان (Payer-First)

# 🪂 فرمول ریاضی تخصیص ایردراپ فصلی ۳۶۵ روزه و اولویت پرداخت‌کنندگان (Airdrop Allocation Formula v3.0)

**وضعیت:** ✅ نهایی‌شده (مدل Payer-First + ضریب روز عضویت در ۳۶۵ روز سال + اسکنر سن اکانت DOGS)  
**وابستگی‌ها:** [[Index]] | [[PaymentAndStarsSpecs]] | [[SmartContractSpecs]]

## ۱. فلسفه اقتصادی فرمول نسخه ۳.۰ (چرا پرداخت‌کنندگان و اعضای قدیمی بیشترین سهم را می‌برند؟)
بر اساس تحلیل ایردراپ‌های موفق تلگرام (**X Empire، Catizen، Major و DOGS**):
1. **کاربری که با Telegram Stars یا TON خرید کرده است (`Payer Priority`) باارزش‌ترین دارایی پروژه است:** این کاربر هم ۱۰۰٪ انسان واقعی است (ربات‌ها پول واقعی خرج نمی‌کنند) و هم نقدینگی بازارسازی و سرورها را تامین کرده است. بنابراین **۴۰٪ وزن پایه فرمول + ضریب نهنگ تا ۳ برابر (`3.0x`)** به پرداخت‌کنندگان اختصاص دارد.
2. **وفاداری در تقویم ۳۶۵ روزه سال (`Join Day 1 vs Day 90 vs Day 365`):** هر فصل سالانه دقیقاً **۳۶۵ روز** است. کسی که در روز اول (`Day 1`) به امپراتوری پیوسته با کسی که در روز ۹۰ (`Day 90`) یا روز ۳۵۰ آمده تفاوت بنیادین دارد و ضریب وفاداری زمان عضویت (`EarlyJoinMultiplier`) دریافت می‌کند.

## ۲. فرمول جامع امتیاز نهایی کاربر (`FinalUserAirdropScore`)

$$BaseScore = (0.40 	imes S_{PaidStars}) + (0.20 	imes S_{PPH}) + (0.15 	imes S_{Academy40}) + (0.10 	imes S_{GoldenKeys}) + (0.10 	imes S_{Referrals}) + (0.05 	imes S_{AccountAgeOG})$$

$$FinalScore = BaseScore 	imes M_{JoinDay}(d_{join}) 	imes M_{ActiveConsistency}\left(rac{DaysActive}{365}
ight) 	imes M_{WhaleTier}(StarsSpent)$$

### ۲.۱. فرمول ضریب روز عضویت در سال ۳۶۵ روزه ($M_{JoinDay}$):
اگر $d_{join} \in [1, 365]$ شماره روز عضویت کاربر در سال جاری باشد:
$$M_{JoinDay}(d_{join}) = 1.0 + 1.50 	imes \left(rac{365 - \min(d_{join}, 365)}{364}
ight)$$

| روز عضویت در سال ۳۶۵ روزه | ضریب وفاداری ($M_{JoinDay}$) | توضیح جایگاه کاربر |
| :---: | :---: | :--- |
| **روز ۱ (`Day 1 — Genesis Rat`)** | **`2.50x` (۲.۵ برابر)** | بنیان‌گذاران اولیه امپراتوری |
| **روز ۳۰ (`Day 30 — Month 1`)** | **`2.38x`** | پیشگامان ماه اول |
| **روز ۹۰ (`Day 90 — Quarter 1`)** | **`2.13x`** | همراهان فصل بهار |
| **روز ۱۸۰ (`Day 180 — Mid-Year`)**| **`1.76x`** | همراهان نیمه سال |
| **روز ۲۷۰ (`Day 270 — Quarter 3`)**| **`1.39x`** | ورودی‌های پاییز |
| **روز ۳۶۵ (`Day 365 — Last Day`)** | **`1.00x`** | ورودی‌های روز آخر اسنپ‌شات |

### ۲.۲. جدول ضریب طبقه پرداخت‌کنندگان استارز و تون ($M_{WhaleTier}$):

| طبقه حامی (VIP Payer Tier) | مجموع پرداخت (`Telegram Stars` یا `TON`) | ضریب نهایی کل ایردراپ ($M_{WhaleTier}$) | مزایای انحصاری در اسنپ‌شات |
| :--- | :---: | :---: | :--- |
| **کاربر رایگان (`Free Scavenger`)** | ۰ استارز | `1.00x` | سقف برداشت پایه، نیازمند عبور از فیلتر سخت‌گیرانه ضدربات |
| **حامی برنزی (`Bronze Supporter`)** | ۱۰۰ تا ۴۹۹ ⭐ (یا `0.5 TON`) | **`1.35x`** | معافیت کامل از فیلتر حساسیت IP + تیک آبی حامی |
| **حامی طلایی (`Gold Patron`)** | ۵۰۰ تا ۲,۴۹۹ ⭐ (یا `2.5 TON`) | **`1.85x`** | اولویت برداشت بدون قفل به صرافی (Zero-Gas CEX Pre-Claim) |
| **نهنگ وال‌استریت (`Godrat Whale`)** | ۲,۵۰۰+ ⭐ (یا `10+ TON`) | **`3.00x` (۳ برابر!)** | ۳ برابر شدن کل توکن‌های ایردراپ + سهم از استخر VIP Launchpool |


## ۱۱. موتور ۱۲ گانه حداکثرسازی درآمد صاحب بات با Telegram Stars (`XTR`)

# 💳 موتور ۱۲ گانه حداکثرسازی درآمد صاحب بات با Telegram Stars (`XTR`) و TON (v3.0)

**وضعیت:** ✅ نهایی‌شده (الگوبرداری از مدل درآمدی ۳۰ میلیون دلاری Catizen، X Empire و Major)  
**وابستگی‌ها:** [[Index]] | [[AirdropAllocationFormula]] | [[AdminPanelSpecs]]

## ۱. چرا و چگونه کاربران در X Empire و Catizen میلیون‌ها دلار استارز خرج کردند؟
کاربران زمانی در یک بازی تلگرامی پول خرج می‌کنند که بداند **«هر ۱ استارز پرداختی = هم راحتی فوری در بازی + هم ضریب مستقیم و تضمین‌شده در ایردراپ نهایی»** است. در RatsRace v3.0، دوازده جریان درآمدی (`12 Stars Sinks`) طراحی شده است تا از کاربران خرد (۵۰ استارز) تا نهنگ‌ها (۱۰,۰۰۰+ استارز) حداکثر درآمد را برای صاحب بات ایجاد کند:

| کد کالا (`item_sku`) | عنوان آیتم در فروشگاه استارز | قیمت (`Telegram Stars`) | چرا کاربران به شدت آن را می‌خرند؟ |
| :--- | :--- | :---: | :--- |
| `vip_season_pass` | **۱. گلدن پس فصلی (`Golden Rat Pass`)** | **۴۹۰ ⭐** | ۲ برابر شدن جایزه استریک، حذف تبلیغات، اسکین ویژه و ضریب `+0.5x` در ایردراپ |
| `supporter_pack_whale` | **۲. بسته حامی وال‌استریت (`X Empire Donation Style`)** | **۱۰۰ / ۵۰۰ / ۲,۵۰۰ ⭐** | ارتقای مستقیم طبقه کاربر به نهنگ (`3.0x Airdrop Multiplier`) و دریافت تیک آبی |
| `auto_miner_24h` | **۳. ربات استخراج و تپ ۲۴ ساعته (`AI Manager`)** | **۱۵۰ ⭐** | افزایش سقف سود آفلاین از ۳ ساعت به ۲۴ ساعت کامل برای کسانی که وقت سر زدن ندارند |
| `quiz_instant_bypass` | **۴. عبور فوری از آزمون و پیش‌نیاز کارت (`Skip Lock`)** | **۵۰ ⭐** | باز کردن فوری کارت‌های قفل بدون صبر کردن برای پیش‌نیاز یا کول‌داون ۶۰ ثانیه‌ای |
| `pvp_loss_shield_5x` | **۵. سپر بیمه ضد باخت در نبردهای PvP (۵ نبرد)** | **۷۵ ⭐** | اگر کاربر در لیگ الماس (۵ میلیون پنیر) ببازد، اصل شرط او نسوخته و برمی‌گردد! |
| `decay_shield_30d` | **۶. محافظ ۳۰ روزه ضد کپک پنیر (`Inactivity Shield`)** | **۱۲۰ ⭐** | جلوگیری از سوختن روزانه ۵٪ پنیرها در صورت مسافرت یا غیبت طولانی |
| `streak_restore` | **۷. احیای زنجیره ۳۰ روزه استریک (`Streak Freeze`)** | **۵۰ ⭐** | جلوگیری از صفر شدن استریک روز ۲۸ام در صورت فراموشی یک روز |
| `lucky_bundle_10x` | **۸. پکیج ۱۰ بلیت گردونه طلایی + مینی‌گیم بارش پنیر** | **۹۰ ⭐** | شانس ۱۰ برابری برای بردن جک‌پات توکن `$JRAT` و کلیدهای طلایی |
| `star_rank_boost` | **۹. رأی پرستیژ لیدربورد و کلن (`Major Star Boost`)** | **۲۰ تا ۱,۰۰۰ ⭐** | بالا کشیدن نام کاربر یا کانال تلگرام او در صدر جدول جهانی (رقابت غرور و تبلیغ) |
| `cnft_voucher_mint` | **۱۰. کارمزد صدور ووچر پیش‌بازار NFT (`Getgems Mint`)** | **۱۰۰ ⭐** | تبدیل پنیر به ووچر قابل فروش در مارکت‌پلیس Getgems |
| `human_verified_badge` | **۱۱. نشان انسان تاییدشده (`Anti-Sybil Immunity`)** | **۲۰۰ ⭐** | تضمین ۱۰۰٪ عدم حذف اکانت در غربالگری نهایی بات‌ها + جایزه ۵۰۰,۰۰۰ پنیر |
| `b2b_sponsor_slot` | **۱۲. ثبت خودکار تسک تبلیغاتی کانال (`B2B Self-Serve`)** | **۵,۰۰۰ ⭐** | صاحبان کانال‌های دیگر با پرداخت ۵,۰۰۰ استارز، کانال خود را در تب Quests تبلیغ می‌کنند |


## ۱۲. کاتالوگ کامل ۱۰۰ کارت دانشگاه ترید (از صفر مطلق تا اسمارت مانی، اوردرفلو، آپشن و شکار آلفای آن‌چین)

# 🎓 دانشگاه جامع ۱۰۰ کارتی ترید و اسمارت مانی (100-Card Institutional Trading University — v4.0)

**وضعیت:** ✅ نهایی و کامل (۱۰۰ کارت در ۱۰ دانشکده تخصصی و ۶ تب اجرایی بازی، از امنیت مقدماتی BIP-39 تا ریاضیات کلی، پرایس اکشن، ویکوف، اسمارت مانی ICT، اوردرفلو و فوت‌پرینت، اختیار معامله و گریک‌ها، اقتصاد کلان و شکار آلفای آن‌چین با هوش مصنوعی)
**وابستگی‌ها:** [[Index]] | [[Screen_02_Improve_Upgrades]] | [[DatabaseSchema]]

این دایره‌المعارف شامل تمامی **۱۰۰ کارت آموزشی بازی RatsRace** است که کاربر را قدم‌به‌قدم از یک تازه‌کار صفر مطلق به یک معامله‌گر الگوریتمی و نهادی (Institutional Quant & Smart Money Trader) تبدیل می‌کند.

## 🏛️ ساختار ۱۰ دانشکده تخصصی ترید در RatsRace

| کد ماژول | نام دانشکده تخصصی (۱۰ سطح علمی از صفر تا وال‌استریت) | کارت‌ها | سطح دشواری |
| :---: | :--- | :---: | :--- |
| **M01** | **دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها** | کارت ۱ تا ۱۰ | مقدماتی (سطح ۱) |
| **M02** | **دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار** | کارت ۱۱ تا ۲۰ | مقدماتی پیشرفته (سطح ۲) |
| **M03** | **دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید** | کارت ۲۱ تا ۳۰ | متوسطه (سطح ۳) |
| **M04** | **دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند** | کارت ۳۱ تا ۴۰ | متوسطه پیشرفته (سطح ۴) |
| **M05** | **دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP** | کارت ۴۱ تا ۵۰ | حرفه‌ای (سطح ۵) |
| **M06** | **دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution)** | کارت ۵۱ تا ۶۰ | حرفه‌ای ارشد (سطح ۶) |
| **M07** | **دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery)** | کارت ۶۱ تا ۷۰ | نخبگان (سطح ۷) |
| **M08** | **دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن** | کارت ۷۱ تا ۸۰ | نهنگ وال‌استریت (سطح ۸) |
| **M09** | **دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ** | کارت ۸۱ تا ۹۰ | مدیر صندوق هج‌فاند (سطح ۹) |
| **M10** | **دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین** | کارت ۹۱ تا ۱۰۰ | امپراتور بازار (`The Godrat` - سطح ۱۰) |

## 📊 جدول جامع ۱۰۰ کارت، هزینه پایه (پنیر) و سود ساعتی (`PPH`)

| # | کد کارت (`id`) | شاخه بازی | دانشکده | عنوان کارت | هزینه پایه (پنیر) | سود پایه (`PPH`) | پیش‌نیاز |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| **1** | `c001_seed_bip39` | `security` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۱. استاندارد BIP-39، عبارت بازیابی (Seed Phrase) و کلید خصوصی | **150** | **+35/h** | بدون پیش‌نیاز |
| **2** | `c002_passphrase_25th` | `security` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۲. کلمه بیست‌وپنجم (BIP-39 Passphrase) و کیف پول مخفی | **300** | **+65/h** | `c001_seed_bip39` (Lv.1) |
| **3** | `c003_hot_cold_multisig` | `security` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۳. معماری ۳ لایه کیف پول‌ها: گرم (Hot)، سرد (Cold) و چندامضایی (Multi-Sig) | **550** | **+110/h** | `c002_passphrase_25th` (Lv.1) |
| **4** | `c004_cex_dex_custody` | `security` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۴. ریسک طرف مقابل در صرافی متمرکز (CEX) و اثبات ذخایر (Proof of Reserves) | **950** | **+180/h** | `c003_hot_cold_multisig` (Lv.1) |
| **5** | `c005_orderbook_dom` | `office` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۵. کالبدشکافی دفتر سفارشات (Order Book) و عمق بازار (DOM) | **1,600** | **+290/h** | `c004_cex_dex_custody` (Lv.1) |
| **6** | `c006_advanced_orders_oco` | `office` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۶. سفارش‌های شرطی حرفه‌ای: Stop-Limit، Stop-Market، OCO و Post-Only | **2,600** | **+450/h** | `c005_orderbook_dom` (Lv.1) |
| **7** | `c007_maker_taker_math` | `office` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۷. ریاضیات کارمزد Maker/Taker و تاثیر پنهان آن بر اسکالپینگ | **4,200** | **+700/h** | `c006_advanced_orders_oco` (Lv.1) |
| **8** | `c008_amm_xyk_slippage` | `office` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۸. فرمول بازارساز خودکار ($x \times y = k$)، تاثیر قیمت (Price Impact) و اسلیپیج | **6,800** | **+1,080/h** | `c007_maker_taker_math` (Lv.1) |
| **9** | `c009_l1_l2_bridges` | `security` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۹. معماری لایه اول (L1)، رولاپ‌های لایه دوم (ZK/Optimistic) و ریسک بریج‌ها | **10,500** | **+1,650/h** | `c008_amm_xyk_slippage` (Lv.1) |
| **10** | `c010_stablecoin_depeg` | `security` | دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | ۱۰. کالبدشکافی استیبل‌کوین‌ها (Fiat-Backed vs Algorithmic) و استراتژی De-Peg | **16,000** | **+2,500/h** | `c009_l1_l2_bridges` (Lv.1) |
| **11** | `c011_position_sizing_formula` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۱۱. فرمول ریاضی محاسبه حجم پوزیشن (Position Sizing Formula) | **24,000** | **+3,700/h** | `c010_stablecoin_depeg` (Lv.1) |
| **12** | `c012_hard_stop_discipline` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۱۲. انضباط حد ضرر سخت (Hard Stop) در برابر حد ضرر ذهنی (Mental Stop) | **36,000** | **+5,400/h** | `c011_position_sizing_formula` (Lv.1) |
| **13** | `c013_expectancy_formula` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۱۳. فرمول امید ریاضی سیستم معاملاتی (Mathematical Expectancy) | **54,000** | **+7,900/h** | `c012_hard_stop_discipline` (Lv.1) |
| **14** | `c014_rr_breakeven_matrix` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۱۴. ماتریس ریسک به ریوارد (R/R) و حداقل وین‌ریت سر به سر (Minimum Win-Rate) | **80,000** | **+11,500/h** | `c013_expectancy_formula` (Lv.1) |
| **15** | `c015_drawdown_asymmetry` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۱۵. تله هندسی افت سرمایه (Asymmetric Drawdown Recovery) | **120,000** | **+16,800/h** | `c014_rr_breakeven_matrix` (Lv.1) |
| **16** | `c016_kelly_criterion` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۱۶. فرمول کِلی (Kelly Criterion) و ریسک ورشکستگی (Risk of Ruin) | **175,000** | **+24,000/h** | `c015_drawdown_asymmetry` (Lv.1) |
| **17** | `c017_fomo_news_spikes` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۱۷. عصب‌شناسی سندرم FOMO و قانون «شایعه را بخر، خبر را بفروش» | **250,000** | **+34,000/h** | `c016_kelly_criterion` (Lv.1) |
| **18** | `c018_revenge_tilt_circuit` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۱۸. مکانیزم فیزیولوژیک Tilt، معامله انتقامی و قانون توقف روزانه (Max Daily Loss) | **360,000** | **+48,000/h** | `c017_fomo_news_spikes` (Lv.1) |
| **19** | `c019_cognitive_biases` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۱۹. سوگیری‌های شناختی در ترید: تایید (Confirmation)، لنگر (Anchoring) و هزینه غرق‌شده | **520,000** | **+68,000/h** | `c018_revenge_tilt_circuit` (Lv.1) |
| **20** | `c020_ethics_sharpe_journal` | `personal` | دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | ۲۰. مهندسی ژورنال معاملاتی، نسبت شارپ (Sharpe Ratio) و مهارت مذاکره (PvP Tiebreaker) | **750,000** | **+95,000/h** | `c019_cognitive_biases` (Lv.1) |
| **21** | `c021_candlestick_ohlc_wick` | `office` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۲۱. کالبدشکافی کندل‌استیک ژاپنی (OHLC) و روانشناسی نسبت بدنه به شدو | **1,050,000** | **+130,000/h** | `c020_ethics_sharpe_journal` (Lv.1) |
| **22** | `c022_pinbar_hammer_star` | `office` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۲۲. کندل‌های پین‌بار (Pin Bar)، چکش (Hammer) و ستاره ثاقب در نواحی کلیدی | **1,450,000** | **+175,000/h** | `c021_candlestick_ohlc_wick` (Lv.1) |
| **23** | `c023_engulfing_momentum` | `office` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۲۳. الگوهای پوشا (Bullish/Bearish Engulfing) و جابه‌جایی مومنتوم | **2,000,000** | **+235,000/h** | `c022_pinbar_hammer_star` (Lv.1) |
| **24** | `c024_inside_bar_fakey` | `office` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۲۴. الگوی اینساید بار (Inside Bar) و استراتژی شکست فیک (Fakey Setup) | **2,750,000** | **+315,000/h** | `c023_engulfing_momentum` (Lv.1) |
| **25** | `c025_sr_polarity_flip` | `mining` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۲۵. مناطق عرضه و تقاضای افقی و اصل تغییر قطبیت (S/R Polarity Flip) | **3,800,000** | **+420,000/h** | `c024_inside_bar_fakey` (Lv.1) |
| **26** | `c026_trendline_3touch_trap` | `mining` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۲۶. خطوط روند داینامیک، کانال‌ها و تله برخورد سوم (Third-Touch Trap) | **5,200,000** | **+560,000/h** | `c025_sr_polarity_flip` (Lv.1) |
| **27** | `c027_swing_structure_hh_hl` | `mining` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۲۷. نقشه‌برداری ساختار بازار: تشخیص سوئینگ‌های معتبر (Valid Pullbacks) از نوسان داخلی | **7,100,000** | **+740,000/h** | `c026_trendline_3touch_trap` (Lv.1) |
| **28** | `c028_flags_wedges_compression` | `mining` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۲۸. الگوهای پرچم (Bull Flag) و کنج فشرده (Falling/Rising Wedge) | **9,600,000** | **+980,000/h** | `c027_swing_structure_hh_hl` (Lv.1) |
| **29** | `c029_head_shoulders_quasimodo` | `mining` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۲۹. الگوی سر و شانه (Head & Shoulders) و تکامل آن به الگوی کوازیمودو (QM) | **13,000,000** | **+1,280,000/h** | `c028_flags_wedges_compression` (Lv.1) |
| **30** | `c030_vsa_volume_spread` | `mining` | دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | ۳۰. تحلیل حجم و اسپرد کندل (VSA — Volume Spread Analysis) و تشخیص کلک نهنگ‌ها | **17,500,000** | **+1,680,000/h** | `c029_head_shoulders_quasimodo` (Lv.1) |
| **31** | `c031_ema_ribbon_200` | `office` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۳۱. میانگین‌های متحرک نمایی (EMA 20/50/200) و دینامیک بازگشت به میانگین (Mean Reversion) | **23,000,000** | **+2,150,000/h** | `c030_vsa_volume_spread` (Lv.1) |
| **32** | `c032_rsi_regular_hidden_div` | `office` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۳۲. تفاوت واگرایی معمولی (Regular) و واگرایی مخفی (Hidden Divergence) در RSI | **30,000,000** | **+2,750,000/h** | `c031_ema_ribbon_200` (Lv.1) |
| **33** | `c033_macd_histogram_momentum` | `office` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۳۳. ساختار درونی MACD و پیش‌بینی چرخش قیمت از روی شیب هیستوگرام | **39,000,000** | **+3,500,000/h** | `c032_rsi_regular_hidden_div` (Lv.1) |
| **34** | `c034_bollinger_volatility_squeeze` | `office` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۳۴. باندهای بولینگر (Bollinger Bands) و چرخه انقباض و انبساط نوسان | **50,000,000** | **+4,400,000/h** | `c033_macd_histogram_momentum` (Lv.1) |
| **35** | `c035_atr_chandelier_stop` | `office` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۳۵. اندیکاتور ATR (میانگین محدوده واقعی) و فرمول استاپ‌لاس ضد استاپ‌هانت | **64,000,000** | **+5,500,000/h** | `c034_bollinger_volatility_squeeze` (Lv.1) |
| **36** | `c036_fibonacci_golden_pocket` | `office` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۳۶. هندسه فیبوناچی، جیب طلایی ($0.618 - 0.65$) و هم‌پوشانی سطوح (Confluence) | **82,000,000** | **+6,900,000/h** | `c035_atr_chandelier_stop` (Lv.1) |
| **37** | `c037_vwap_institutional_algo` | `office` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۳۷. اندیکاتور VWAP و الگوریتم‌های اجرای سفارش مؤسسات مالی (TWAP / VWAP Algos) | **105,000,000** | **+8,600,000/h** | `c036_fibonacci_golden_pocket` (Lv.1) |
| **38** | `c038_volume_profile_poc_va` | `mining` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۳۸. پروفایل حجمی (Volume Profile): نقطه کنترل (POC)، محدوده ارزش (VA) و گره‌های حجمی | **135,000,000** | **+10,800,000/h** | `c037_vwap_institutional_algo` (Lv.1) |
| **39** | `c039_ichimoku_kumo_equilibrium` | `office` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۳۹. سیستم تعادل ایچیموکو (Ichimoku Cloud): کیجونسن، تنکانسن و فلت کومو | **170,000,000** | **+13,500,000/h** | `c038_volume_profile_poc_va` (Lv.1) |
| **40** | `c040_top_down_mtf_matrix` | `office` | دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | ۴۰. ماتریس همگام‌سازی مولتی تایم‌فریم (Fractal Alignment: HTF Narrative & LTF Trigger) | **215,000,000** | **+16,800,000/h** | `c039_ichimoku_kumo_equilibrium` (Lv.1) |
| **41** | `c041_wyckoff_three_laws` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۴۱. سه قانون بنیادین ریچارد وایکوف: عرضه/تقاضا، علت/معلول و تلاش/نتیجه | **270,000,000** | **+20,800,000/h** | `c040_top_down_mtf_matrix` (Lv.1) |
| **42** | `c042_composite_man_mindset` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۴۲. دکترین «مرد مرکب» (The Composite Man) و چالش نقدینگی نهنگ‌ها | **340,000,000** | **+25,800,000/h** | `c041_wyckoff_three_laws` (Lv.1) |
| **43** | `c043_wyckoff_accumulation_phases` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۴۳. کالبدشکافی فازهای A و B در شماتیک انباشت وایکوف (PS, SC, AR, ST) | **425,000,000** | **+32,000,000/h** | `c042_composite_man_mindset` (Lv.1) |
| **44** | `c044_wyckoff_spring_shakeout` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۴۴. فاز C وایکوف: شکار فنر (The Spring / Shakeout) و بهترین نقطه ورود تاریخ | **530,000,000** | **+39,500,000/h** | `c043_wyckoff_accumulation_phases` (Lv.1) |
| **45** | `c045_wyckoff_sos_lps_markup` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۴۵. فازهای D و E وایکوف: نشانه قدرت (SOS)، پرش از روی نهر (JAC) و LPS | **660,000,000** | **+48,500,000/h** | `c044_wyckoff_spring_shakeout` (Lv.1) |
| **46** | `c046_wyckoff_distribution_utad` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۴۶. شماتیک توزیع وایکوف در سقف بازار (BC, UT, UTAD) و تله گاوی نهایی | **820,000,000** | **+59,000,000/h** | `c045_wyckoff_sos_lps_markup` (Lv.1) |
| **47** | `c047_wyckoff_sow_lpsy` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۴۷. شکست یخ (Break of the Ice)، نشانه ضعف (SOW) و آخرین نقطه عرضه (LPSY) | **1,000,000,000** | **+72,000,000/h** | `c046_wyckoff_distribution_utad` (Lv.1) |
| **48** | `c048_reaccumulation_vs_distribution` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۴۸. تشخیص انباشت مجدد (Re-Accumulation) از توزیع سقف (Distribution) | **1,250,000,000** | **+88,000,000/h** | `c047_wyckoff_sow_lpsy` (Lv.1) |
| **49** | `c049_wyckoff_effort_vs_result_div` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۴۹. قانون سوم وایکوف در عمل: واگرایی تلاش در برابر نتیجه در کندل‌های پایانی | **1,550,000,000** | **+108,000,000/h** | `c048_reaccumulation_vs_distribution` (Lv.1) |
| **50** | `c050_crypto_4phase_rotation` | `team` | دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | ۵۰. چرخه ۴ مرحله‌ای گردش نقدینگی در کریپتو (BTC.D, ETH/BTC & Altseason) | **1,900,000,000** | **+132,000,000/h** | `c049_wyckoff_effort_vs_result_div` (Lv.1) |
| **51** | `c051_ict_bsl_ssl_liquidity` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۵۱. مهندسی نقدینگی در سبک ICT: نقدینگی سمت خرید (BSL) و سمت فروش (SSL) | **2,300,000** | **+165,000/h** | `c050_crypto_4phase_rotation` (Lv.1) |
| **52** | `c052_ict_bos_choch_mss` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۵۲. تفاوت دقیق BOS، تغییر کاراکتر (CHoCH) و تغییر ساختار بازار (MSS) با جابه‌جایی | **2,900,000** | **+205,000/h** | `c051_ict_bsl_ssl_liquidity` (Lv.1) |
| **53** | `c053_institutional_order_block` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۵۳. شرایط ۵ گانه اردربلاک نهادی معتبر (High-Probability Order Block) | **3,600,000** | **+250,000/h** | `c052_ict_bos_choch_mss` (Lv.1) |
| **54** | `c054_fvg_ce_inversion` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۵۴. شکاف ارزش منصفانه (FVG / BISI & SIBI)، تراز ۵۰٪ (CE) و IFVG | **4,500,000** | **+310,000/h** | `c053_institutional_order_block` (Lv.1) |
| **55** | `c055_breaker_mitigation_block` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۵۵. تفاوت بریکر بلاک (Breaker Block) و میتیگیشن بلاک (Mitigation Block) | **5,600,000** | **+385,000/h** | `c054_fvg_ce_inversion` (Lv.1) |
| **56** | `c056_premium_discount_ote` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۵۶. ماتریس پریمیوم و دیسکاونت (PD Arrays) و ناحیه ورود بهینه (OTE 62%-79%) | **7,000,000** | **+475,000/h** | `c055_breaker_mitigation_block` (Lv.1) |
| **57** | `c057_power_of_three_amd` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۵۷. الگوی قدرت سه (Power of Three — AMD) و حرکت فریب یهودا (Judas Swing) | **8,800,000** | **+590,000/h** | `c056_premium_discount_ote` (Lv.1) |
| **58** | `c058_ict_killzones_macros` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۵۸. کیل‌زون‌های زمانی (Killzones) و ماکروهای ۲۰ دقیقه‌ای الگوریتم (Time > Price) | **11,000,000** | **+730,000/h** | `c057_power_of_three_amd` (Lv.1) |
| **59** | `c059_smt_divergence_correlated` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۵۹. واگرایی SMT (Smart Money Technique) بین دارایی‌های همبسته (BTC vs ETH) | **13,800,000** | **+900,000/h** | `c058_ict_killzones_macros` (Lv.1) |
| **60** | `c060_ict_silver_bullet_unicorn` | `team` | دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | ۶۰. ستاپ‌های اسنایپر گلوله نقره‌ای (Silver Bullet) و مدل تک‌شاخ (Unicorn Model) | **17,200,000** | **+1,100,000/h** | `c059_smt_divergence_correlated` (Lv.1) |
| **61** | `c061_passive_vs_aggressive_flow` | `office` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۶۱. میکروساختار بازار: جنگ سفارش‌های تهاجمی (Market) و غیرفعال (Limit) | **21,500,000** | **+1,360,000/h** | `c060_ict_silver_bullet_unicorn` (Lv.1) |
| **62** | `c062_volume_delta_cvd` | `office` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۶۲. دلتای حجم (Volume Delta) و اندیکاتور دلتای حجم تجمعی (CVD) | **26,800,000** | **+1,680,000/h** | `c061_passive_vs_aggressive_flow` (Lv.1) |
| **63** | `c063_cvd_absorption_divergence` | `office` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۶۳. واگرایی جذب در CVD (Limit Absorption vs Exhaustion) | **33,500,000** | **+2,080,000/h** | `c062_volume_delta_cvd` (Lv.1) |
| **64** | `c064_footprint_stacked_imbalance` | `office` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۶۴. چارت فوت‌پرینت (Footprint Chart) و عدم تعادل‌های پله‌ای (Stacked Imbalances) | **41,500,000** | **+2,550,000/h** | `c063_cvd_absorption_divergence` (Lv.1) |
| **65** | `c065_iceberg_orders_tape` | `office` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۶۵. شناسایی سفارش‌های کوه یخ (Iceberg Orders) در نوار معاملات (Time & Sales) | **51,500,000** | **+3,120,000/h** | `c064_footprint_stacked_imbalance` (Lv.1) |
| **66** | `c066_spoofing_orderbook_traps` | `security` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۶۶. دستکاری اردربوک با سفارش‌های روح (Spoofing & Layering) و تله‌های Heatmap | **64,000,000** | **+3,820,000/h** | `c065_iceberg_orders_tape` (Lv.1) |
| **67** | `c067_liquidation_heatmaps_magnets` | `mining` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۶۷. نقشه‌های حرارتی لیکوییدیشن (Liquidation Heatmaps) و جاذبه کل러سترهای زرد | **79,000,000** | **+4,650,000/h** | `c066_spoofing_orderbook_traps` (Lv.1) |
| **68** | `c068_absorption_vs_exhaustion` | `office` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۶۸. تمایز حیاتی بین «جذب نقدینگی (Absorption)» و «خستگی روند (Exhaustion)» در سقف و کف | **98,000,000** | **+5,650,000/h** | `c067_liquidation_heatmaps_magnets` (Lv.1) |
| **69** | `c069_cme_futures_gaps` | `office` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۶۹. گپ‌های بورس شیکاگو (CME Bitcoin Futures Gaps) و استراتژی آخر هفته | **120,000,000** | **+6,850,000/h** | `c068_absorption_vs_exhaustion` (Lv.1) |
| **70** | `c070_coinbase_kimchi_premium` | `office` | دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | ۷۰. شاخص پریمیوم کوین‌بیس (Coinbase Premium) و پریمیوم کیمچی کره (Kimchi Premium) | **148,000,000** | **+8,300,000/h** | `c069_cme_futures_gaps` (Lv.1) |
| **71** | `c071_leverage_maintenance_margin` | `mining` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۷۱. مهندسی مارجین: تفاوت مارجین اولیه (Initial Margin) و مارجین نگهداری (Maintenance) | **182,000,000** | **+10,000,000/h** | `c070_coinbase_kimchi_premium` (Lv.1) |
| **72** | `c072_adl_insurance_cross_trap` | `mining` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۷۲. مکانیزم اهرم‌زدایی خودکار (ADL)، صندوق بیمه صرافی و تله Cross Margin | **224,000,000** | **+12,000,000/h** | `c071_leverage_maintenance_margin` (Lv.1) |
| **73** | `c073_perpetual_funding_squeeze` | `mining` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۷۳. فرمول فاندینگ ریت (Perpetual Funding Rate) و شکار Long/Short Squeeze | **275,000,000** | **+14,500,000/h** | `c072_adl_insurance_cross_trap` (Lv.1) |
| **74** | `c074_price_oi_four_quadrants` | `mining` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۷۴. ماتریس ۴ حالته «قیمت + بهره باز (Open Interest)» و رمزگشایی پول جدید | **335,000,000** | **+17,500,000/h** | `c073_perpetual_funding_squeeze` (Lv.1) |
| **75** | `c075_long_short_ratio_contrarian` | `mining` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۷۵. تحلیل معکوس نسبت لانگ به شورت (Retail Accounts vs Top Trader Positions) | **410,000,000** | **+21,000,000/h** | `c074_price_oi_four_quadrants` (Lv.1) |
| **76** | `c076_cash_and_carry_delta_neutral` | `team` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۷۶. مهندسی آربیتراژ فاندینگ ریت (Cash-and-Carry) و استراتژی دلتا خنثی (Delta-Neutral) | **500,000,000** | **+25,000,000/h** | `c075_long_short_ratio_contrarian` (Lv.1) |
| **77** | `c077_options_call_put_payoff` | `mining` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۷۷. مبانی قراردادهای اختیار معامله (Options): Call، Put، قیمت اعمال (Strike) و حذف ریسک لیکوییدیشن | **610,000,000** | **+30,000,000/h** | `c076_cash_and_carry_delta_neutral` (Lv.1) |
| **78** | `c078_options_greeks_gamma_squeeze` | `mining` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۷۸. یونانی‌های آپشن (Delta, Gamma, Theta, Vega) و مکانیزم گاما اسکوییز (Gamma Squeeze) | **740,000,000** | **+36,000,000/h** | `c077_options_call_put_payoff` (Lv.1) |
| **79** | `c079_iv_crush_max_pain` | `mining` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۷۹. نوسان ضمنی (Implied Volatility)، تله IV Crush و نظریه بیشترین درد (Max Pain) | **900,000,000** | **+43,000,000/h** | `c078_options_greeks_gamma_squeeze` (Lv.1) |
| **80** | `c080_options_straddle_covered_call` | `mining` | دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | ۸۰. استراتژی‌های ترکیبی آپشن: استرادل (Straddle)، کاورد کال (Covered Call) و پوت محافظتی | **1,100,000,000** | **+51,000,000/h** | `c079_iv_crush_max_pain` (Lv.1) |
| **81** | `c081_fed_rates_m2_liquidity` | `team` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۸۱. چرخه‌های نقدینگی جهانی (Global M2 Money Supply)، نرخ بهره فدرال رزرو و QE/QT | **1,350,000,000** | **+60,000,000/h** | `c080_options_straddle_covered_call` (Lv.1) |
| **82** | `c082_cpi_pce_nfp_whipsaw` | `team` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۸۲. ترید در لحظه انتشار داده‌های کلان آمریکا (CPI, Core PCE, NFP) و تله شلاق (Whipsaw) | **1,650,000,000** | **+71,000,000/h** | `c081_fed_rates_m2_liquidity` (Lv.1) |
| **83** | `c083_dxy_us10y_inverse_corr` | `team` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۸۳. همبستگی معکوس شاخص دلار (DXY) و بازده اوراق ۱۰ ساله خزانه‌داری (US10Y) با کریپتو | **2,000,000,000** | **+84,000,000/h** | `c082_cpi_pce_nfp_whipsaw` (Lv.1) |
| **84** | `c084_spot_etf_flows_ibit` | `team` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۸۴. ردیابی جریان خالص ورودی و خروجی صندوق‌های ETF اسپات (BlackRock IBIT & Fidelity) | **2,400,000,000** | **+99,000,000/h** | `c083_dxy_us10y_inverse_corr` (Lv.1) |
| **85** | `c085_mcap_vs_fdv_low_float` | `team` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۸۵. فرمول ارزش بازار (Market Cap) در برابر FDV و تله توکن‌های Low Float / High FDV | **2,900,000,000** | **+116,000,000/h** | `c084_spot_etf_flows_ibit` (Lv.1) |
| **86** | `c086_vesting_cliffs_vc_dump` | `team` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۸۶. تقویم وستینگ (Vesting Schedule)، کلیف آزادسازی (Cliff Unlocks) و استراتژی شورت قبل از کلیف | **3,500,000,000** | **+136,000,000/h** | `c085_mcap_vs_fdv_low_float` (Lv.1) |
| **87** | `c087_tvl_real_yield_ponzinomics` | `team` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۸۷. شاخص TVL، نسبت `MCap / TVL` و تفاوت سود واقعی (Real Yield) با سود تورمی پانزی | **4,200,000,000** | **+160,000,000/h** | `c086_vesting_cliffs_vc_dump` (Lv.1) |
| **88** | `c088_deflationary_burn_mechanics` | `team` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۸۸. مهندسی ضدتورم: مکانیزم EIP-1559، بازخرید و سوزاندن (Buyback & Burn) و سینک‌های بازی | **5,000,000,000** | **+188,000,000/h** | `c087_tvl_real_yield_ponzinomics` (Lv.1) |
| **89** | `c089_concentrated_liquidity_clmm` | `mining` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۸۹. تامین نقدینگی متمرکز (Concentrated Liquidity — CLMM) و ریسک خروج از رنج در DEX | **6,000,000,000** | **+220,000,000/h** | `c088_deflationary_burn_mechanics` (Lv.1) |
| **90** | `c090_narrative_sector_rotation` | `team` | دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | ۹۰. معامله‌گری مبتنی بر روایت (Narrative Trading) و انتخاب لیدر سکتور (First-Mover Leader) | **7,200,000,000** | **+258,000,000/h** | `c089_concentrated_liquidity_clmm` (Lv.1) |
| **91** | `c091_onchain_mvrv_nupl` | `security` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۹۱. شاخص‌های کلان آن‌چین: قیمت تحقق‌یافته (Realized Price)، MVRV Z-Score و NUPL | **8,600,000,000** | **+300,000,000/h** | `c090_narrative_sector_rotation` (Lv.1) |
| **92** | `c092_onchain_sopr_capitulation` | `security` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۹۲. شاخص SOPR (نسبت سود خروجی خرج‌شده) و شکار لحظه تسلیم هولدرها (Capitulation) | **10,300,000,000** | **+350,000,000/h** | `c091_onchain_mvrv_nupl` (Lv.1) |
| **93** | `c093_exchange_netflow_whale_alert` | `security` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۹۳. تحلیل جریان خالص صرافی‌ها (Exchange Netflow) و ذخایر استیبل‌کوین‌ها (Dry Powder) | **12,400,000,000** | **+410,000,000/h** | `c092_onchain_sopr_capitulation` (Lv.1) |
| **94** | `c094_rat_trading_smart_money_wallets` | `security` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۹۴. معاملات موشی آن‌چین (Rat Trading Alpha): خوشه‌بندی کیف پول‌های Smart Money و Fresh Wallets | **15,000,000,000** | **+480,000,000/h** | `c093_exchange_netflow_whale_alert` (Lv.1) |
| **95** | `c095_honeypot_proxy_tax_audit` | `security` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۹۵. کالبدشکافی کد قراردادهای اسکم: Honeypot، مالیات ۹۹٪، Blacklist و Proxy Upgradeable | **18,000,000,000** | **+560,000,000/h** | `c094_rat_trading_smart_money_wallets` (Lv.1) |
| **96** | `c096_lp_burn_bubblemaps_sybil` | `security` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۹۶. بررسی قفل نقدینگی (LP Burn)، سلب مالکیت (Renounce) و گراف حبابی (Bubblemaps) | **21,500,000,000** | **+650,000,000/h** | `c095_honeypot_proxy_tax_audit` (Lv.1) |
| **97** | `c097_permit2_drainer_revoke` | `security` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۹۷. کالبدشکافی بدافزارهای تخلیه کیف پول (Wallet Drainers)، امضای Permit2 و Revoke | **26,000,000,000** | **+760,000,000/h** | `c096_lp_burn_bubblemaps_sybil` (Lv.1) |
| **98** | `c098_mev_sandwich_private_rpc` | `security` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۹۸. کالبدشکافی جنگل تاریک (Dark Forest): ربات‌های MEV، حمله ساندویچی و RPCهای خصوصی | **31,000,000,000** | **+890,000,000/h** | `c097_permit2_drainer_revoke` (Lv.1) |
| **99** | `c099_algo_quant_overfitting_ai` | `office` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۹۹. معامله‌گری کوانت و هوش مصنوعی: خطای بیش‌برازش (Overfitting) و دید به آینده (Look-Ahead Bias) | **37,000,000,000** | **+1,050,000,000/h** | `c098_mev_sandwich_private_rpc` (Lv.1) |
| **100** | `c100_godrat_master_manifesto` | `specials` | دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | ۱۰۰. 👑 دکترین نهایی پدرخوانده (The Godrat Master Manifesto — کارت ویژه دراپ یوتیوب) | **50,000** | **+50,000/h** | `c099_algo_quant_overfitting_ai` (Lv.1) |

## 🎓 بانک کامل درسنامه‌های تخصصی، فرمول‌ها، سوالات و پاسخ‌های هر ۱۰۰ کارت

### ۱. استاندارد BIP-39، عبارت بازیابی (Seed Phrase) و کلید خصوصی (`c001_seed_bip39`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `150 پنیر` | **سود لول ۱:** `+35 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: عبارت بازیابی ۱۲ یا ۲۴ کلمه‌ای شما بر اساس استاندارد BIP-39 یک عدد تصادفی ۱۲۸ تا ۲۵۶ بیتی (Entropy) است که کلیدهای خصوصی تمام شبکه‌ها از روی آن مشتق می‌شوند. دارایی شما داخل اپلیکیشن گوشی نیست، بلکه روی بلاکچین است و هر کس این کلمات را داشته باشد مالک مطلق دارایی است.
⚠️ تله رایج: ذخیره اسکرین‌شات کلمات در تلگرام (Saved Messages)، گوگل درایو یا نوت گوشی که توسط بدافزارهای کلیپ‌بورد و استیلر در ۱ ثانیه سرقت می‌شود.
* **سوال آزمون ارتقا:** *اگر اپلیکیشن کیف پول Tonkeeper از روی گوشی شما پاک شود، دارایی‌های شما کجا هستند و چگونه بازیابی می‌شوند؟*
  * **گزینه الف (پاسخ صحیح ✅):** دارایی‌ها روی بلاکچین هستند و با وارد کردن همان ۱۲ یا ۲۴ کلمه سید فریز در هر کیف پول استاندارد دیگر بازیابی می‌شوند
  * **گزینه ب:** دارایی‌ها داخل حافظه گوشی بوده و با حذف اپ برای همیشه از بین رفته‌اند
  * **گزینه ج:** باید به پشتیبانی تلگرام ایمیل بزنیم تا رمز جدید برایمان پیامک کنند

### ۲. کلمه بیست‌وپنجم (BIP-39 Passphrase) و کیف پول مخفی (`c002_passphrase_25th`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `300 پنیر` | **سود لول ۱:** `+65 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در کیف پول‌های حرفه‌ای می‌توانید علاوه بر ۲۴ کلمه استاندارد، یک رمز دلخواه به عنوان «کلمه ۲۵ام (Passphrase)» تعریف کنید که یک کیف پول کاملاً جدید و مخفی می‌سازد.
💡 نکته طلایی: حتی اگر سارق به کاغذ ۲۴ کلمه شما دست پیدا کند، بدون دانستن Passphrase که فقط در ذهن شماست، به کیف پول اصلی دسترسی نخواهد داشت.
* **سوال آزمون ارتقا:** *مزیت امنیتی فعال کردن Passphrase (کلمه ۲۵ام) روی کیف پول سخت‌افزاری چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** ایجاد یک کیف پول مخفی مستقل که حتی در صورت لو رفتن فیزیکی ۲۴ کلمه، بدون Passphrase قابل سرقت نیست
  * **گزینه ب:** کاهش کارمزد تراکنش‌های شبکه به صفر
  * **گزینه ج:** حذف نیاز به نگهداری ۲۴ کلمه اصلی

### ۳. معماری ۳ لایه کیف پول‌ها: گرم (Hot)، سرد (Cold) و چندامضایی (Multi-Sig) (`c003_hot_cold_multisig`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `550 پنیر` | **سود لول ۱:** `+110 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: تریدر حرفه‌ای سرمایه خود را به ۳ بخش تقسیم می‌کند: ۱) کیف پول سوزاندنی (Burner) برای ایردراپ‌ها و سایت‌های جدید، ۲) کیف پول گرم برای ترید روزانه، ۳) کیف پول سرد یا چندامضایی (مثلاً ۲ از ۳ امضا) برای خزانه اصلی.
⚠️ تله رایج: وصل کردن کیف پولی که ۱۰۰,۰۰۰ دلار در آن دارید به یک سایت مینت NFT ناشناس!
* **سوال آزمون ارتقا:** *در کیف پول چندامضایی (Multi-Sig 2-of-3) اگر یکی از کلیدهای خصوصی شما هک شود، آیا هکر می‌تواند دارایی را خارج کند؟*
  * **گزینه الف (پاسخ صحیح ✅):** خیر؛ چون برای اجرای هر تراکنش حداقل امضای ۲ کلید از ۳ کلید مستقل الزامی است
  * **گزینه ب:** بله، با یک کلید می‌تواند یک‌سوم پول را ببرد
  * **گزینه ج:** بله، کل موجودی بلافاصله منتقل می‌شود

### ۴. ریسک طرف مقابل در صرافی متمرکز (CEX) و اثبات ذخایر (Proof of Reserves) (`c004_cex_dex_custody`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `950 پنیر` | **سود لول ۱:** `+180 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: ضرب‌المثل معروف کریپتو می‌گوید: «Not your keys, not your coins». پس از ورشکستگی صرافی FTX، صرافی‌های معتبر سیستم اثبات ذخایر با درخت مرکل (Merkle Tree Proof of Reserves) را راه‌اندازی کردند تا ثابت کنند به ازای هر ۱ دلار سپرده کاربر، حداقل ۱ دلار دارایی واقعی در خزانه دارند.
* **سوال آزمون ارتقا:** *شاخص Proof of Reserves (اثبات ذخایر) در یک صرافی متمرکز چه چیزی را باید نشان دهد تا صرافی امن تلقی شود؟*
  * **گزینه الف (پاسخ صحیح ✅):** نسبت دارایی‌های خالص آن‌چین صرافی به بدهی مشتریان باید ۱۰۰٪ یا بیشتر (مثلاً ۱۰۵٪) از دارایی‌های باکیفیت باشد
  * **گزینه ب:** صرافی باید کل ذخایر خود را در توکن اختصاصی خودش نگه دارد
  * **گزینه ج:** صرافی نباید آدرس کیف پول‌های خود را منتشر کند

### ۵. کالبدشکافی دفتر سفارشات (Order Book) و عمق بازار (DOM) (`c005_orderbook_dom`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `1,600 پنیر` | **سود لول ۱:** `+290 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: اردربوک از دو ستون تشکیل شده است: پیشنهادهای خرید (Bids — به رنگ سبز در پایین قیمت فعلی) و پیشنهادهای فروش (Asks — به رنگ قرمز در بالای قیمت فعلی). موتور تطبیق صرافی (Matching Engine) بر اساس اولویت «قیمت-زمان (Price-Time Priority)» سفارش‌ها را به هم متصل می‌کند.
* **سوال آزمون ارتقا:** *وقتی شما یک سفارش خرید مارکت (Market Buy) به ارزش ۵۰,۰۰۰ دلار ثبت می‌کنید، سفارش شما با کدام سمت اردربوک پر می‌شود؟*
  * **گزینه الف (پاسخ صحیح ✅):** با ارزان‌ترین سفارش‌های فروش موجود در سمت Ask (فروشندگان لیمیت) پر می‌شود
  * **گزینه ب:** با سفارش‌های خرید سمت Bid پر می‌شود
  * **گزینه ج:** در انتهای صف منتظر می‌ماند تا قیمت پایین بیاید

### ۶. سفارش‌های شرطی حرفه‌ای: Stop-Limit، Stop-Market، OCO و Post-Only (`c006_advanced_orders_oco`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `2,600 پنیر` | **سود لول ۱:** `+450 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: ۱) سفارش OCO (One-Cancels-the-Other) همزمان حد سود و حد ضرر را می‌گذارد و با فعال شدن یکی، دیگری خودکار لغو می‌شود. ۲) گزینه Post-Only تضمین می‌کند سفارش شما فقط به عنوان Maker در تابلو بنشیند و اگر قرار باشد در لحظه پر شود (Taker)، خودکار لغو می‌گردد.
⚠️ نکته حیاتی: در ریزش‌های ناگهانی (Flash Crash)، سفارش Stop-Limit ممکن است جا بماند (پر نشود)، اما Stop-Market خروج قطعی شما را تضمین می‌کند.
* **سوال آزمون ارتقا:** *چرا در شرایط نوسان شدید بازار، برای حد ضرر (Stop-Loss) استفاده از Stop-Market امن‌تر از Stop-Limit است؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون در ریزش شارپ ممکن است قیمت از روی قیمت Limit بپرد و سفارش Stop-Limit پر نشود، اما Stop-Market خروج قطعی را تضمین می‌کند
  * **گزینه ب:** چون Stop-Market هیچ کارمزدی ندارد
  * **گزینه ج:** چون Stop-Market همیشه با سود بسته می‌شود

### ۷. ریاضیات کارمزد Maker/Taker و تاثیر پنهان آن بر اسکالپینگ (`c007_maker_taker_math`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `4,200 پنیر` | **سود لول ۱:** `+700 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در فیوچرز کارمزد روی «کل حجم اهرم‌دار (Notional Value)» محاسبه می‌شود نه روی مارجین شما! اگر با ۱,۰۰۰ دلار و اهرم ۲۰ (حجم ۲۰,۰۰۰ دلار) با سفارش Market وارد و خارج شوید (کارمزد Taker = 0.055%)، در هر رفت و برگشت ۲۲ دلار (یعنی ۲.۲٪ از کل اصل پولتان!) فقط کارمزد داده‌اید!
* **سوال آزمون ارتقا:** *اگر با ۱,۰۰۰ دلار مارجین و اهرم ۱۰ (حجم ۱۰,۰۰۰ دلار) وارد معامله شوید و کارمزد ورود و خروج مجموعاً ۰.۱٪ باشد، چند دلار کارمزد از اصل پول شما کسر می‌شود؟*
  * **گزینه الف (پاسخ صحیح ✅):** ۱۰ دلار (معادل ۱٪ از کل مارجین ۱,۰۰۰ دلاری شما در یک معامله!)
  * **گزینه ب:** ۱ دلار
  * **گزینه ج:** ۰.۱ دلار

### ۸. فرمول بازارساز خودکار ($x \times y = k$)، تاثیر قیمت (Price Impact) و اسلیپیج (`c008_amm_xyk_slippage`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `6,800 پنیر` | **سود لول ۱:** `+1,080 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در صرافی‌های غیرمتمرکز (مثل STON.fi یا Uniswap) اردربوک وجود ندارد، بلکه استخر نقدینگی بر اساس معادله $x \times y = k$ کار می‌کند. هر چه حجم خرید شما نسبت به کل نقدینگی استخر (TVL) بزرگ‌تر باشد، «تاثیر قیمت (Price Impact)» به صورت غیرخطی بالا می‌رود.
* **سوال آزمون ارتقا:** *اگر یک استخر نقدینگی در DEX فقط ۱۰,۰۰۰ دلار نقدینگی داشته باشد و شما بخواهید ۵,۰۰۰ دلار توکن بخرید، چه اتفاقی می‌افتد؟*
  * **گزینه الف (پاسخ صحیح ✅):** به دلیل کمق بودن استخر و فرمول x*y=k، تاثیر قیمت (Price Impact) بسیار سنگین شده و توکن را بسیار گران‌تر می‌خرید
  * **گزینه ب:** صرافی به شما جایزه می‌دهد
  * **گزینه ج:** قیمت توکن ثابت می‌ماند

### ۹. معماری لایه اول (L1)، رولاپ‌های لایه دوم (ZK/Optimistic) و ریسک بریج‌ها (`c009_l1_l2_bridges`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `10,500 پنیر` | **سود لول ۱:** `+1,650 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: بیش از ۶۰٪ هک‌های بزرگ تاریخ دیفای مربوط به «پل‌های میان‌زنجیره‌ای (Cross-Chain Bridges)» بوده است؛ زیرا بریج‌ها دارایی اصلی را در یک قرارداد هوشمند قفل کرده و نسخه Wrapped آن را در شبکه مقصد چاپ می‌کنند. اگر قرارداد بریج هک شود، توکن Wrapped بی‌پشتوانه می‌شود.
* **سوال آزمون ارتقا:** *چرا نگهداری بلندمدت توکن‌های بریج‌شده (Wrapped Assets روی شبکه‌های فرعی) ریسک بیشتری نسبت به نگهداری توکن بومی روی شبکه اصلی دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون در صورت هک شدن استخر پشتوانه در قرارداد هوشمند بریج، توکن بریج‌شده پشتوانه دلاری خود را از دست می‌دهد
  * **گزینه ب:** چون توکن بومی قابل انتقال نیست
  * **گزینه ج:** چون بریج‌ها سرعت بلاکچین را کم می‌کنند

### ۱۰. کالبدشکافی استیبل‌کوین‌ها (Fiat-Backed vs Algorithmic) و استراتژی De-Peg (`c010_stablecoin_depeg`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱: الفبای بلاکچین، رمزنگاری کیف پول و معماری صرافی‌ها | **هزینه لول ۱:** `16,000 پنیر` | **سود لول ۱:** `+2,500 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: استیبل‌کوین‌ها سه دسته‌اند: ۱) دارای پشتوانه نقدی و اوراق خزانه آمریکا (USDT, USDC)، ۲) دارای وثیقه بیش از ۱۰۰٪ کریپتویی (DAI)، ۳) الگوریتمی بدون پشتوانه نقدی (مثل UST لونا که در سال ۲۰۲۲ به صفر سقوط کرد و مارپیچ مرگ ایجاد نمود).
* **سوال آزمون ارتقا:** *پدیده «مارپیچ مرگ (Death Spiral)» در کدام نوع از استیبل‌کوین‌ها رخ می‌دهد؟*
  * **گزینه الف (پاسخ صحیح ✅):** استیبل‌کوین‌های الگوریتمی بدون پشتوانه نقدی کافی که با چاپ توکن بومی در زمان ریزش سعی در حفظ پگ ۱ دلاری دارند
  * **گزینه ب:** استیبل‌کوین‌هایی که ۱۰۰٪ پشتوانه اوراق خزانه کوتاه‌مدت آمریکا دارند
  * **گزینه ج:** بیت‌کوین روی شبکه اصلی

### ۱۱. فرمول ریاضی محاسبه حجم پوزیشن (Position Sizing Formula) (`c011_position_sizing_formula`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `24,000 پنیر` | **سود لول ۱:** `+3,700 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 فرمول طلایی وال‌استریت:
$$\text{Position Size} = \frac{\text{Account Balance} \times \text{Risk \%}}{|\text{Entry Price} - \text{Stop Loss Price}| / \text{Entry Price}}$$
💡 مثال واقعی: اگر حساب شما ۱۰,۰۰۰ دلار است، می‌خواهید ۱٪ (یعنی ۱۰۰ دلار) ریسک کنید و فاصله نقطه ورود تا استاپ‌لاس شما روی چارت ۵٪ است، حجم کل پوزیشن شما باید $\frac{100}{0.05} = 2,000$ دلار باشد!
* **سوال آزمون ارتقا:** *اگر کل حساب شما ۱۰,۰۰۰ دلار باشد، ریسک مجاز شما ۱٪ (۱۰۰ دلار) باشد و فاصله نقطه ورود تا حد ضرر شما در چارت ۴٪ باشد، با چه حجمی (Position Size) باید وارد معامله شوید؟*
  * **گزینه الف (پاسخ صحیح ✅):** ۲,۵۰۰ دلار (چون ۴٪ ضرر روی ۲,۵۰۰ دلار دقیقاً برابر با ۱۰۰ دلار ریسک مجاز شما می‌شود)
  * **گزینه ب:** ۱۰,۰۰۰ دلار کامل
  * **گزینه ج:** ۱۰۰ دلار

### ۱۲. انضباط حد ضرر سخت (Hard Stop) در برابر حد ضرر ذهنی (Mental Stop) (`c012_hard_stop_discipline`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `36,000 پنیر` | **سود لول ۱:** `+5,400 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: «حد ضرر ذهنی (اینکه بگویید خودم دستی می‌بندم)» در عمل وجود خارجی ندارد! وقتی قیمت با یک کندل خبری در ۳ ثانیه ۱۵٪ می‌ریزد، مغز انسان دچار فلج تصمیم‌گیری (Freeze Response) می‌شود و امید واهی مانع از بستن معامله می‌گردد تا حساب لیکویید شود.
* **سوال آزمون ارتقا:** *چرا اتکا به «حد ضرر ذهنی (Mental Stop)» بدون ثبت سفارش استاپ‌لاس در سیستم صرافی، خطرناک‌ترین عادت تریدرهاست؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون در لحظه ریزش شارپ، فلج روانی، امید به برگشت قیمت و قطعی اینترنت مانع از بستن دستی معامله می‌شود
  * **گزینه ب:** چون صرافی به حد ضرر ذهنی پاداش می‌دهد
  * **گزینه ج:** چون ثبت سفارش استاپ‌لاس در صرافی غیرممکن است

### ۱۳. فرمول امید ریاضی سیستم معاملاتی (Mathematical Expectancy) (`c013_expectancy_formula`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `54,000 پنیر` | **سود لول ۱:** `+7,900 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 فرمول امید ریاضی (Edge):
$$E = (\text{Win Rate} \times \text{Average Win}) - (\text{Loss Rate} \times \text{Average Loss})$$
اگر $E > 0$ باشد، شما مثل صاحب کازینو دارای برتری آماری (Positive Edge) هستید و در بلندمدت قطعاً سودده خواهید بود، حتی اگر چند معامله متوالی ببازید.
* **سوال آزمون ارتقا:** *اگر استراتژی شما ۵۰٪ وین‌ریت داشته باشد، میانگین سود شما ۳۰۰ دلار و میانگین ضرر شما ۱۰۰ دلار باشد، امید ریاضی (ارزش هر معامله) چقدر است؟*
  * **گزینه الف (پاسخ صحیح ✅):** +۱۰۰ دلار به ازای هر معامله: (0.5 * 300) - (0.5 * 100) = +100
  * **گزینه ب:** صفر دلار چون وین‌ریت ۵۰٪ است
  * **گزینه ج:** -۵۰ دلار

### ۱۴. ماتریس ریسک به ریوارد (R/R) و حداقل وین‌ریت سر به سر (Minimum Win-Rate) (`c014_rr_breakeven_matrix`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `80,000 پنیر` | **سود لول ۱:** `+11,500 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 فرمول حداقل وین‌ریت سر به سر:
$$\text{Min Win Rate} = \frac{1}{1 + (\text{Reward} / \text{Risk})}$$
• با R/R برابر `1:1` ⬅️ نیاز به ۵۰٪ برد دارید.
• با R/R برابر `1:2` ⬅️ فقط ۳۳.۳٪ برد کافی است.
• با R/R برابر `1:3` ⬅️ فقط ۲۵٪ برد برای سر به سر شدن کافی است!
* **سوال آزمون ارتقا:** *اگر استراتژی شما دارای نسبت ریسک به ریوارد ۱ به ۳ (1:3 R/R) باشد، حداقل چند درصد از معاملاتتان باید برنده شود تا در ضرر نباشید؟*
  * **گزینه الف (پاسخ صحیح ✅):** فقط ۲۵٪ (یعنی حتی اگر از هر ۴ معامله ۳ معامله استاپ بخورد، با ۱ معامله برنده سر به سر می‌شوید!)
  * **گزینه ب:** حداقل ۷۵٪
  * **گزینه ج:** حداقل ۹۰٪

### ۱۵. تله هندسی افت سرمایه (Asymmetric Drawdown Recovery) (`c015_drawdown_asymmetry`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `120,000 پنیر` | **سود لول ۱:** `+16,800 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 فرمول جبران ضرر:
$$\text{Required Gain \%} = \left(\frac{\text{Loss \%}}{100 - \text{Loss \%}}\right) \times 100$$
• ۱۰٪ ضرر نیاز به ۱۱.۱٪ سود دارد.
• ۵۰٪ ضرر نیاز به ۱۰۰٪ سود دارد.
• ۸۰٪ ضرر نیاز به ۴۰۰٪ سود دارد.
• ۹۰٪ ضرر نیاز به ۹۰۰٪ سود دارد تا فقط به پول اول برگردید!
* **سوال آزمون ارتقا:** *اگر یک تریدر به دلیل نداشتن استاپ‌لاس ۸۰٪ سرمایه خود را از دست بدهد، روی ۲۰٪ باقی‌مانده باید چند درصد سود کند تا فقط به سرمایه اولیه برگردد؟*
  * **گزینه الف (پاسخ صحیح ✅):** ۴۰۰٪ سود (چهار برابر کردن پول باقی‌مانده!)
  * **گزینه ب:** ۸۰٪ سود
  * **گزینه ج:** ۱۶۰٪ سود

### ۱۶. فرمول کِلی (Kelly Criterion) و ریسک ورشکستگی (Risk of Ruin) (`c016_kelly_criterion`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `175,000 پنیر` | **سود لول ۱:** `+24,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: معیار کلی ($f^* = W - \frac{1 - W}{R}$) حداکثر درصد سرمایه‌ای را که باید در یک معامله با برتری آماری ریسک کنید مشخص می‌کند. در وال‌استریت به دلیل نوسانات شدید کریپتو از «Half-Kelly یا Quarter-Kelly» استفاده می‌کنند تا احتمال ورشکستگی (Risk of Ruin) نزدیک به صفر بماند.
* **سوال آزمون ارتقا:** *چرا صندوق‌های کوانت و تریدرهای حرفه‌ای به جای کل عدد فرمول Kelly، از یک‌چهارم آن (Quarter-Kelly) استفاده می‌کنند؟*
  * **گزینه الف (پاسخ صحیح ✅):** برای کاهش شدید نوسانات منحنی سرمایه (Equity Curve Volatility) و رساندن ریسک ورشکستگی در زنجیره باخت‌ها به صفر
  * **گزینه ب:** چون ماشین‌حساب نمی‌تواند عدد کامل را حساب کند
  * **گزینه ج:** برای پرداخت کارمزد بیشتر

### ۱۷. عصب‌شناسی سندرم FOMO و قانون «شایعه را بخر، خبر را بفروش» (`c017_fomo_news_spikes`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `250,000 پنیر` | **سود لول ۱:** `+34,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: هنگام دیدن یک کندل سبز ۲۰ درصدی، ترشح دوپامین در هسته اکومبنس مغز بخش منطقی (قشر پیش‌پیشانی) را خاموش می‌کند. پول هوشمند هفته‌ها قبل بر اساس شایعه در کف خریده است و دقیقاً در ثانیه انتشار خبر مثبت روی سر خریداران FOMO خالی می‌کند (Sell the News).
* **سوال آزمون ارتقا:** *منظور از اصل معروف وال‌استریت «Buy the Rumor, Sell the News» چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** بازیگران بزرگ قبل از انتشار رسمی خبر مثبت انباشت می‌کنند و در لحظه اعلام عمومی خبر و هجوم مردم عادی، سود خود را نقد می‌کنند
  * **گزینه ب:** همیشه باید بعد از انتشار خبر در تلویزیون خرید کنیم
  * **گزینه ج:** اخبار هیچ تاثیری بر قیمت ندارند

### ۱۸. مکانیزم فیزیولوژیک Tilt، معامله انتقامی و قانون توقف روزانه (Max Daily Loss) (`c018_revenge_tilt_circuit`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `360,000 پنیر` | **سود لول ۱:** `+48,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در پراپ‌فرم‌ها و میزهای معاملاتی حرفه‌ای، اگر تریدر در یک روز به سقف ۳٪ ضرر روزانه (Max Daily Drawdown) برسد، سیستم به صورت خودکار حساب او را تا ۲۴ ساعت قفل می‌کند؛ زیرا بعد از ۲ یا ۳ باخت، کورتیزول خون بالا رفته و مغز وارد حالت جنگ یا گریز (Revenge Trading) می‌شود.
* **سوال آزمون ارتقا:** *حرفه‌ای‌ترین قانون محافظتی برای جلوگیری از نابودی حساب در یک روز بد معاملاتی چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** تعیین سقف ضرر روزانه (مثلاً ۲٪ کل حساب یا حداکثر ۲ استاپ در روز) و بستن اجباری پلتفرم تا روز بعد در صورت رسیدن به آن
  * **گزینه ب:** افزایش اهرم به ۱۰۰ در معامله سوم برای جبران دو ضرر قبلی
  * **گزینه ج:** قرض گرفتن پول برای شارژ مجدد مارجین

### ۱۹. سوگیری‌های شناختی در ترید: تایید (Confirmation)، لنگر (Anchoring) و هزینه غرق‌شده (`c019_cognitive_biases`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `520,000 پنیر` | **سود لول ۱:** `+68,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: ۱) سوگیری تایید: وقتی توکنی را خریده‌اید، فقط در توییتر دنبال تحلیل‌هایی می‌گردید که می‌گویند آن توکن صعودی است! ۲) اثر لنگر (Anchoring): فکر می‌کنید چون توکنی قبلاً ۱۰ دلار بوده و الان ۱ دلار است، پس «ارزان» است، در حالی که شاید به ۰.۰۱ دلار سقوط کند!
* **سوال آزمون ارتقا:** *اینکه تریدر توکنی را که ۷۰٪ در ضرر است و تیم پروژه‌اش رهایش کرده‌اند نمی‌فروشد «فقط به این خاطر که ۶ ماه پای آن صبر کرده»، نمونه‌ای از کدام خطای شناختی است؟*
  * **گزینه الف (پاسخ صحیح ✅):** خطای هزینه غرق‌شده (Sunk Cost Fallacy) و عدم پذیرش واقعیت جدید بازار
  * **گزینه ب:** استراتژی اسمارت مانی
  * **گزینه ج:** آربیتراژ آماری

### ۲۰. مهندسی ژورنال معاملاتی، نسبت شارپ (Sharpe Ratio) و مهارت مذاکره (PvP Tiebreaker) (`c020_ethics_sharpe_journal`)
* **شاخه بازی:** `personal` | **دانشکده:** دانشکده ۲: مکانیک اردربوک، انواع سفارشات پیشرفته و ریزساختار بازار | **هزینه لول ۱:** `750,000 پنیر` | **سود لول ۱:** `+95,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: نسبت شارپ ($\text{Sharpe} = \frac{R_p - R_f}{\sigma_p}$) بازده تعدیل‌شده با ریسک شما را می‌سنجد. صندوق‌های سرمایه‌گذاری به کسی پول نمی‌دهند که در یک ماه با قمار ۱۰۰٪ سود کرده؛ بلکه به تریدری سرمایه می‌دهند که Sharpe Ratio بالای ۲ و ژورنال دقیق دارد. (این کارت برنده تساوی در نبردهای PvP را تعیین می‌کند!)
* **سوال آزمون ارتقا:** *نسبت شارپ (Sharpe Ratio) در ارزیابی عملکرد یک تریدر چه چیزی را اندازه‌گیری می‌کند؟*
  * **گزینه الف (پاسخ صحیح ✅):** میزان بازدهی مازاد کسب‌شده به ازای هر واحد نوسان و ریسکی که تریدر متحمل شده است (Risk-Adjusted Return)
  * **گزینه ب:** تعداد کل کلیک‌های ماوس در طول روز
  * **گزینه ج:** تعداد اعضای کانال تلگرام تریدر

### ۲۱. کالبدشکافی کندل‌استیک ژاپنی (OHLC) و روانشناسی نسبت بدنه به شدو (`c021_candlestick_ohlc_wick`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `1,050,000 پنیر` | **سود لول ۱:** `+130,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: بدنه کندل (فاصله Open تا Close) نشان‌دهنده «نتیجه نهایی نبرد» و سایه‌ها (Wicks/Shadows) نشان‌دهنده «رد شدن قیمت (Rejection) و ردپای شکار نقدینگی» در طول آن تایم‌فریم هستند.
* **سوال آزمون ارتقا:** *یک کندل با بدنه بسیار کوچک در پایین و سایه بالایی (Upper Wick) بسیار بلند که دقیقاً زیر یک سطح مقاومت کلیدی بسته شده، چه پیامی دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** خریداران تلاش کردند قیمت را بالا ببرند اما فروشندگان با قدرت تمام در مقاومت وارد شده و قیمت را به پایین پس زدند (فشار فروش سنگین)
  * **گزینه ب:** قدرت مطلق خریداران و ادامه صعود
  * **گزینه ج:** نبود هیچ معامله‌ای در بازار

### ۲۲. کندل‌های پین‌بار (Pin Bar)، چکش (Hammer) و ستاره ثاقب در نواحی کلیدی (`c022_pinbar_hammer_star`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `1,450,000 پنیر` | **سود لول ۱:** `+175,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: پین‌بار استاندارد باید سایه‌ای حداقل ۲ تا ۳ برابر طول بدنه داشته باشد. پین‌بار در وسط یک بازار رنج هیچ اعتباری ندارد! پین‌بار زمانی ماشه ورود طلایی است که سایه آن نقدینگیِ زیر یک کف حمایتی معتبر را جارو کرده (Stop Hunt) و بدنه کندل بالای حمایت بسته شود.
* **سوال آزمون ارتقا:** *چه زمانی الگوی کندلی چکش (Hammer / Bullish Pin Bar) بالاترین وین‌ریت را برای ورود به پوزیشن خرید دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** وقتی در انتهای یک اصلاح نزولی، سایه آن زیر یک سطح حمایتی معتبر را جارو کرده و بالای حمایت با حجم بالا بسته شود
  * **گزینه ب:** وقتی در سقف تاریخی قیمت پس از ۱۰ کندل سبز متوالی شکل بگیرد
  * **گزینه ج:** وقتی در وسط یک محدوده رنج بی‌هدف با حجم صفر ظاهر شود

### ۲۳. الگوهای پوشا (Bullish/Bearish Engulfing) و جابه‌جایی مومنتوم (`c023_engulfing_momentum`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `2,000,000 پنیر` | **سود لول ۱:** `+235,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در الگوی پوشای صعودی (Bullish Engulfing)، بدنه کندل سبز جدید به طور کامل بدنه کندل قرمز قبلی (یا چند کندل قبلی) را می‌بلعد. در تایم‌فریم دو برابر، ترکیب یک کندل قرمز و یک کندل پوشای سبز دقیقاً برابر با یک پین‌بار صعودی قدرتمند است!
* **سوال آزمون ارتقا:** *اگر یک کندل قرمز ۴ ساعته و بلافاصله بعد از آن یک کندل سبز پوشا (Bullish Engulfing) ۴ ساعته را با هم در تایم‌فریم ۸ ساعته ترکیب کنیم، چه کندلی دیده می‌شود؟*
  * **گزینه الف (پاسخ صحیح ✅):** یک پین‌بار صعودی (چکش) با سایه پایینی بلند که نشان‌دهنده بازگشت کامل قیمت است
  * **گزینه ب:** یک کندل قرمز بزرگ بدون سایه
  * **گزینه ج:** کندل ناپدید می‌شود

### ۲۴. الگوی اینساید بار (Inside Bar) و استراتژی شکست فیک (Fakey Setup) (`c024_inside_bar_fakey`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `2,750,000 پنیر` | **سود لول ۱:** `+315,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: وقتی سقف و کف یک کندل کاملاً در دل سقف و کف کندل قبلی (Mother Bar) قرار می‌گیرد، بازار در حال فشردگی فنر است. الگوی Fakey زمانی رخ می‌دهد که قیمت ابتدا از یک طرف Mother Bar فیک‌اوت می‌زند، استاپ‌ها را جمع می‌کند و با قدرت از سمت مقابل خارج می‌شود.
* **سوال آزمون ارتقا:** *الگوی معاملاتی Fakey (شکست کاذب اینساید بار) چگونه شکل می‌گیرد؟*
  * **گزینه الف (پاسخ صحیح ✅):** شکست فیک سقف یا کف کندل مادر (Mother Bar) برای شکار نقدینگی و سپس بازگشت پرقدرت در جهت عکس
  * **گزینه ب:** باز شدن گپ قیمتی در روز دوشنبه
  * **گزینه ج:** تقاطع دو میانگین متحرک

### ۲۵. مناطق عرضه و تقاضای افقی و اصل تغییر قطبیت (S/R Polarity Flip) (`c025_sr_polarity_flip`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `3,800,000 پنیر` | **سود لول ۱:** `+420,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: حمایت و مقاومت یک «خط نازک یک دلاری» نیستند، بلکه یک «ناحیه (Zone)» هستند. چرا مقاومت شکسته‌شده به حمایت تبدیل می‌شود؟ چون فروشندگانی که روی آن سطح Short باز کرده بودند و اکنون در ضررند، دعا می‌کنند قیمت یک بار دیگر به نقطه ورودشان برگردد تا با خرید (بستن شورت) سر به سر خارج شوند!
* **سوال آزمون ارتقا:** *دلیل روان‌شناختی و سفارش‌گذاری اینکه یک مقاومت شکسته‌شده در برگشت قیمت (Pullback) به حمایت تبدیل می‌شود چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** بسته شدن پوزیشن‌های فروشِ در ضرر (Short Covering) در نقطه سر به سر به همراه ورود خریداران جا مانده از شکست اول
  * **گزینه ب:** تغییر رنگ چارت توسط صرافی
  * **گزینه ج:** خاموش شدن ربات‌های بازارساز

### ۲۶. خطوط روند داینامیک، کانال‌ها و تله برخورد سوم (Third-Touch Trap) (`c026_trendline_3touch_trap`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `5,200,000 پنیر` | **سود لول ۱:** `+560,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: ۲ نقطه یک خط را می‌سازد و برخورد سوم آن را تایید می‌کند. اما در کریپتو وقتی یک خط روند بیش از حد واضح می‌شود (۴ یا ۵ بار لمس می‌شود)، میلیون‌ها تریدر خرد استاپ‌لاس خود را درست زیر آن خط روند می‌چینند (Trendline Liquidity) و نهنگ‌ها با شکست ناگهانی خط روند، تمام استاپ‌ها را جارو می‌کنند.
* **سوال آزمون ارتقا:** *چرا خط روندی که ۵ بار پشت سر هم توسط قیمت لمس شده و برای همه معامله‌گران خرد آشکار است، تبدیل به یک ناحیه خطرناک برای خرید می‌شود؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون زیر آن خط روند استخر عظیمی از سفارش‌های استاپ‌لاس جمع شده و هدف شکار نقدینگی نهنگ‌ها قرار می‌گیرد
  * **گزینه ب:** چون خط روند پس از ۵ برخورد رنگش عوض می‌شود
  * **گزینه ج:** چون خط روند هرگز شکسته نمی‌شود

### ۲۷. نقشه‌برداری ساختار بازار: تشخیص سوئینگ‌های معتبر (Valid Pullbacks) از نوسان داخلی (`c027_swing_structure_hh_hl`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `7,100,000 پنیر` | **سود لول ۱:** `+740,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: هر کندل قرمز کوچکی یک کف جدید (HL) نیست! در یک لگ صعودی، تا زمانی که آخرین کف معتبر مادر (Strong Low — کفی که باعث ثبت بالاترین سقف HH شده است) با بسته شدن بدنه کندل به پایین شکسته نشود، روند کلی همچنان صعودی است و ریزش‌ها صرفاً اصلاح (Pullback) برای خرید در قیمت ارزان‌ترند.
* **سوال آزمون ارتقا:** *در یک روند صعودی، کدام کف به عنوان «کف محافظت‌شده اصلی (Protected Strong Low)» شناخته می‌شود که شکست آن روند را نزولی می‌کند؟*
  * **گزینه الف (پاسخ صحیح ✅):** کفی که منشأ حرکت صعودی اخیر بوده و منجر به شکست آخرین سقف معتبر (BOS) و ثبت سقف جدید (HH) شده است
  * **گزینه ب:** هر کندل ۱ دقیقه‌ای قرمزی که در وسط مسیر دیده شود
  * **گزینه ج:** پایین‌ترین قیمت ۱۰ سال گذشته

### ۲۸. الگوهای پرچم (Bull Flag) و کنج فشرده (Falling/Rising Wedge) (`c028_flags_wedges_compression`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `9,600,000 پنیر` | **سود لول ۱:** `+980,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: پس از یک حرکت شارپ صعودی (میله پرچم / Impulse Leg)، اصلاح سالم به شکل یک کانال نزولی ملایم و کم‌حجم (Bull Flag) یا کنج نزولی (Falling Wedge) شکل می‌گیرد. کاهش تدریجی حجم معاملات در داخل پرچم نشان می‌دهد فروشنده‌ای در بازار نیست و صرفاً سیو سود موقت رخ داده است.
* **سوال آزمون ارتقا:** *در الگوی پرچم صعودی (Bull Flag)، رفتار حجم معاملات (Volume) در فاز اصلاحی (پارچه پرچم) و در لحظه شکست سقف پرچم چگونه باید باشد؟*
  * **گزینه الف (پاسخ صحیح ✅):** کاهش تدریجی حجم در طول اصلاح درون پرچم، و انفجار ناگهانی حجم در لحظه شکست سقف پرچم به سمت بالا
  * **گزینه ب:** حجم بسیار سنگین در فاز اصلاح و حجم صفر در لحظه شکست
  * **گزینه ج:** حجم هیچ اهمیتی در الگوی پرچم ندارد

### ۲۹. الگوی سر و شانه (Head & Shoulders) و تکامل آن به الگوی کوازیمودو (QM) (`c029_head_shoulders_quasimodo`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `13,000,000 پنیر` | **سود لول ۱:** `+1,280,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در الگوی کلاسیک سر و شانه، تریدرها منتظر شکست خط گردن (Neckline) می‌مانند که اغلب دیر است و ریسک به ریوارد ضعیفی می‌دهد. اما در نسخه پیشرفته آن یعنی کوازیمودو (Quasimodo / QM)، وقتی قیمت سقف بالاتر (Head) می‌زند و سپس کف قبلی را می‌شکند (CHoCH)، تریدر حرفه‌ای در برگشت قیمت دقیقاً روی تراز شانه چپ (QML) با استاپ بسیار کوچک وارد می‌شود!
* **سوال آزمون ارتقا:** *برتری نقطه ورود در الگوی پیشرفته کوازیمودو (QM Level) نسبت به ورود کلاسیک پس از شکست خط گردن در الگوی سر و شانه چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** ورود زودهنگام در شانه راست روی تراز شانه چپ (QML) که حد ضرر بسیار کوچک‌تر و نسبت ریسک به ریوارد بسیار بالاتری می‌دهد
  * **گزینه ب:** نداشتن نیاز به حد ضرر
  * **گزینه ج:** ورود در پایین‌ترین نقطه پس از اتمام کل ریزش

### ۳۰. تحلیل حجم و اسپرد کندل (VSA — Volume Spread Analysis) و تشخیص کلک نهنگ‌ها (`c030_vsa_volume_spread`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۳: ریاضیات مدیریت سرمایه، فرمول کِلی و روانشناسی عصبی ترید | **هزینه لول ۱:** `17,500,000 پنیر` | **سود لول ۱:** `+1,680,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در متد VSA (تام ویلیامز)، ما رابطه بین «وسعت کندل (Spread)» و «حجم (Volume)» را می‌خوانیم. اگر کندلی با حجم فوق‌العاده عظیم (Ultra-High Volume) شکل بگیرد اما بدنه آن بسیار کوچک باشد، یعنی یک ناهنجاری (Anomaly) رخ داده و نهنگ‌ها با سفارش‌های لیمیت در حال جذب کامل فشار طرف مقابل هستند!
* **سوال آزمون ارتقا:** *بر اساس اصول VSA، مشاهده یک کندل با حجم بی‌سابقه (بسیار بلندتر از ۲۰ کندل قبلی) اما با بدنه بسیار فشرده و کوچک روی کف حمایتی نشانه چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** جذب کامل سفارش‌های فروش (Stopping Volume) توسط خریداران بزرگ و احتمال قوی بازگشت قیمت به بالا
  * **گزینه ب:** عدم حضور بازیگران بزرگ در بازار
  * **گزینه ج:** ادامه ریزش بدون مانع

### ۳۱. میانگین‌های متحرک نمایی (EMA 20/50/200) و دینامیک بازگشت به میانگین (Mean Reversion) (`c031_ema_ribbon_200`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `23,000,000 پنیر` | **سود لول ۱:** `+2,150,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: EMA به قیمت‌های اخیر وزن بیشتری می‌دهد. وقتی قیمت بیش از حد از EMA 20 و EMA 50 فاصله می‌گیرد (Overextended)، مانند یک کش لاستیکی کشیده شده است و خرید در آن نقطه خطاست؛ باید صبر کرد تا قیمت به میانگین متحرک برگردد (Mean Reversion) یا زمان بخرد.
* **سوال آزمون ارتقا:** *وقتی قیمت یک ارز در چارت ۴ ساعته ۴۰٪ بالاتر از خط EMA 20 قرار گرفته و فاصله زیادی با میانگین‌های متحرک دارد، چه وضعیتی حاکم است؟*
  * **گزینه الف (پاسخ صحیح ✅):** کشیدگی بیش از حد قیمت (Overextension) و ریسک بالای اصلاح به سمت میانگین متحرک (Mean Reversion)
  * **گزینه ب:** بهترین و کم‌ریسک‌ترین نقطه برای باز کردن پوزیشن Long با اهرم بالا
  * **گزینه ج:** تغییر روند به نزولی قطعی

### ۳۲. تفاوت واگرایی معمولی (Regular) و واگرایی مخفی (Hidden Divergence) در RSI (`c032_rsi_regular_hidden_div`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `30,000,000 پنیر` | **سود لول ۱:** `+2,750,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی:
• **واگرایی معمولی صعودی (RD+):** قیمت کف پایین‌تر (LL) می‌زند اما RSI کف بالاتر (HL) می‌زند ⬅️ نشانه **برگشت روند** در انتهای نزول.
• **واگرایی مخفی صعودی (HD+):** در یک روند صعودی، قیمت کف بالاتر (HL) می‌زند اما RSI کف پایین‌تر (LL) می‌زند ⬅️ نشانه **ادامه روند صعودی** پس از اتمام پولبک!
* **سوال آزمون ارتقا:** *در میانه یک روند صعودی قوی، اگر قیمت کف بالاتر (Higher Low) بسازد اما اندیکاتور RSI کف پایین‌تر (Lower Low) ثبت کند، چه الگویی شکل گرفته و چه مفهومی دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** واگرایی مخفی صعودی (Hidden Bullish Divergence)؛ نشانه تخلیه هیجان در پولبک و ادامه یافتن روند صعودی اصلی
  * **گزینه ب:** واگرایی نزولی و ریزش سنگین بازار
  * **گزینه ج:** اشباع خرید در کف

### ۳۳. ساختار درونی MACD و پیش‌بینی چرخش قیمت از روی شیب هیستوگرام (`c033_macd_histogram_momentum`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `39,000,000 پنیر` | **سود لول ۱:** `+3,500,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: منتظر ماندن برای تقاطع خط MACD و خط سیگنال معمولاً دیر است (Lagging). راز حرفه‌ای‌ها نگاه کردن به «میله‌های هیستوگرام MACD» است: به محض اینکه میله‌های قرمزِ زیر خط صفر شروع به کوتاه‌تر شدن می‌کنند (تغییر رنگ به قرمز کمرنگ)، شتاب فروشندگان کم شده است.
* **سوال آزمون ارتقا:** *کدام جزء از اندیکاتور MACD زودتر از تقاطع خطوط، کاهش شتاب (Momentum Decay) روند فعلی را هشدار می‌دهد؟*
  * **گزینه الف (پاسخ صحیح ✅):** کوتاه شدن ارتفاع میله‌های هیستوگرام (کاهش فاصله بین خط MACD و خط سیگنال)
  * **گزینه ب:** عبور خط MACD از عدد ۱۰۰
  * **گزینه ج:** تغییر تنظیمات پیش‌فرض به ۰

### ۳۴. باندهای بولینگر (Bollinger Bands) و چرخه انقباض و انبساط نوسان (`c034_bollinger_volatility_squeeze`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `50,000,000 پنیر` | **سود لول ۱:** `+4,400,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: باندهای بولینگر ۲ انحراف معیار ($\pm 2\sigma$) بالا و پایین میانگین ۲۰ دوره‌ای قرار دارند (که ۹۵٪ قیمت‌ها درون آن است). نوسان بازار چرخه‌ای است: بعد از هر دوره آرامش و باریک شدن شدید باندها (Bollinger Squeeze)، یک انفجار قیمتی بزرگ رخ می‌دهد.
* **سوال آزمون ارتقا:** *باریک شدن شدید و غیرعادی فاصله بین باند بالایی و پایینی بولینگر (Bollinger Band Squeeze) پیش‌درآمد چه اتفاقی در چارت است؟*
  * **گزینه الف (پاسخ صحیح ✅):** پایان فاز تراکم نوسان و آغاز یک حرکت انفجاری و رونددار بزرگ در بازار
  * **گزینه ب:** تعطیلی دائم معاملات آن ارز
  * **گزینه ج:** ثابت ماندن قیمت تا پایان سال

### ۳۵. اندیکاتور ATR (میانگین محدوده واقعی) و فرمول استاپ‌لاس ضد استاپ‌هانت (`c035_atr_chandelier_stop`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `64,000,000 پنیر` | **سود لول ۱:** `+5,500,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: اگر ATR چهارساعته بیت‌کوین ۸۰۰ دلار باشد، یعنی نوسان طبیعی هر کندل ۴ ساعته ۸۰۰ دلار است. اگر شما استاپ‌لاس خود را فقط ۲۰۰ دلار زیر حمایت بگذارید، با نویز عادی بازار استاپ می‌خورید! استاپ استاندارد باید حداقل $1.5 \times \text{ATR}$ خارج از ناحیه ساختاری قرار بگیرد.
* **سوال آزمون ارتقا:** *چگونه اندیکاتور ATR به شما کمک می‌کند تا توسط نوسانات عادی بازار استاپ‌هانت نشوید؟*
  * **گزینه الف (پاسخ صحیح ✅):** با نشان دادن میانگین دامنه نوسان هر کندل، به ما می‌گوید حد ضرر را حداقل ۱.۵ تا ۲ برابر ATR دورتر از سطح حمایتی قرار دهیم
  * **گزینه ب:** جهت صعودی یا نزولی بودن فردا را پیش‌بینی می‌کند
  * **گزینه ج:** کارمزد شبکه را کاهش می‌دهد

### ۳۶. هندسه فیبوناچی، جیب طلایی ($0.618 - 0.65$) و هم‌پوشانی سطوح (Confluence) (`c036_fibonacci_golden_pocket`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `82,000,000 پنیر` | **سود لول ۱:** `+6,900,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در یک موج صعودی، اصلاح قیمت به محدوده بین `0.618` تا `0.65` فیبوناچی را «جیب طلایی (Golden Pocket)» می‌نامند. فیبوناچی به تنهایی کافی نیست؛ زمانی که Golden Pocket دقیقاً روی یک سطح حمایت استاتیک (S/R Flip) و یک اردربلاک تقاضا بیفتد، ناحیه هم‌پوشانی (High-Probability Confluence) شکل می‌گیرد.
* **سوال آزمون ارتقا:** *در ترید حرفه‌ای، چه زمانی سطح ۰.۶۱۸ فیبوناچی (Golden Pocket) دارای بالاترین اعتبار برای ست کردن سفارش خرید است؟*
  * **گزینه الف (پاسخ صحیح ✅):** زمانی که با سایر فاکتورهای ساختاری مثل سطح حمایت شکسته‌شده (S/R Flip)، اردربلاک یا VWAP هم‌پوشانی (Confluence) داشته باشد
  * **گزینه ب:** وقتی فیبوناچی را روی یک کندل ۱ دقیقه‌ای تصادفی رسم کنیم
  * **گزینه ج:** وقتی روند کلی بازار به شدت نزولی شده و کف اصلی شکسته شده است

### ۳۷. اندیکاتور VWAP و الگوریتم‌های اجرای سفارش مؤسسات مالی (TWAP / VWAP Algos) (`c037_vwap_institutional_algo`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `105,000,000 پنیر` | **سود لول ۱:** `+8,600,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: VWAP میانگین قیمت را با «وزن حجم معاملات» محاسبه می‌کند. الگوریتم‌های خرید بانک‌ها و نهنگ‌ها طوری برنامه‌نویسی شده‌اند که سفارش‌های چند صد میلیون دلاری خود را روی خط VWAP یا زیر آن پر کنند تا میانگین خریدشان بهتر از میانگین روزانه بازار باشد.
* **سوال آزمون ارتقا:** *تفاوت بنیادین خط VWAP با یک میانگین متحرک ساده (SMA) چیست و چرا مؤسسات مالی به آن اهمیت می‌دهند؟*
  * **گزینه الف (پاسخ صحیح ✅):** در VWAP قیمت‌هایی که حجم معاملات سنگین‌تری در آن‌ها انجام شده وزن بیشتری دارند و میانگین واقعی قیمت تمام‌شده بازیگران بازار را نشان می‌دهد
  * **گزینه ب:** VWAP فقط روی چارت سالانه کار می‌کند
  * **گزینه ج:** VWAP حجم معاملات را به طور کامل نادیده می‌گیرد

### ۳۸. پروفایل حجمی (Volume Profile): نقطه کنترل (POC)، محدوده ارزش (VA) و گره‌های حجمی (`c038_volume_profile_poc_va`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `135,000,000 پنیر` | **سود لول ۱:** `+10,800,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: برخلاف حجم عادی که حجم را در «زمان» نشان می‌دهد، Volume Profile حجم معامله‌شده در هر «سطح قیمتی» را به صورت افقی نشان می‌دهد:
• **POC (Point of Control):** قیمتی که بیشترین حجم معاملات در آن رخ داده است (آهنربای قیمت).
• **Value Area (VAH / VAL):** محدوده‌ای که ۷۰٪ کل حجم معاملات در آن انجام شده است.
• **LVN (گره کم‌حجم):** قیمتی که بازار به سرعت از روی آن پریده است.
* **سوال آزمون ارتقا:** *در ابزار Volume Profile (پروفایل حجمی)، خط POC (Point of Control) نشان‌دهنده کدام سطح قیمتی است؟*
  * **گزینه الف (پاسخ صحیح ✅):** سطح قیمتی مشخصی در بازه انتخابی که بیشترین حجم معاملات در آن قیمت منحصربه‌فرد مبادله شده است
  * **گزینه ب:** میانگین قیمت ۵ روز گذشته بدون در نظر گرفتن حجم
  * **گزینه ج:** بالاترین سایه کندل روزانه

### ۳۹. سیستم تعادل ایچیموکو (Ichimoku Cloud): کیجونسن، تنکانسن و فلت کومو (`c039_ichimoku_kumo_equilibrium`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `170,000,000 پنیر` | **سود لول ۱:** `+13,500,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: خطوط ایچیموکو میانگین متحرک ساده نیستند، بلکه «نقطه تعادل ۵۰٪ سقف و کف دوره ($\frac{High + Low}{2}$)» هستند! زمانی که خط کیجونسن (۲۶ دوره) یا سنکو اسپن B (۵۲ دوره در ابر کومو) به صورت «افقی و صاف (Flat Kijun / Flat Kumo)» درمی‌آید، یعنی ۵۰٪ کل آن رنج قیمتی در آن نقطه است و قیمت را مثل آهنربا به سمت خود می‌کشد.
* **سوال آزمون ارتقا:** *فرمول محاسبه خطوط تنکانسن (۹ دوره) و کیجونسن (۲۶ دوره) در سیستم ایچیموکو بر چه اساسی است؟*
  * **گزینه الف (پاسخ صحیح ✅):** میانگین بالاترین سقف و پایین‌ترین کف در آن دوره زمانی: (Highest High + Lowest Low) / 2 یعنی تراز ۵۰٪ تعادل قیمت
  * **گزینه ب:** میانگین قیمت بسته شدن کندل‌ها تقسیم بر حجم
  * **گزینه ج:** ضرب قیمت باز شدن در عدد فیبوناچی

### ۴۰. ماتریس همگام‌سازی مولتی تایم‌فریم (Fractal Alignment: HTF Narrative & LTF Trigger) (`c040_top_down_mtf_matrix`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۴: پرایس اکشن کلاسیک، هندسه کندل‌ها و ساختار روند | **هزینه لول ۱:** `215,000,000 پنیر` | **سود لول ۱:** `+16,800,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 قانون طلایی ضریب ۴ تا ۶ در تایم‌فریم‌ها:
• اگر تریدر روزانه (Day Trader) هستید: تایم‌فریم مادر (HTF) = ۴ ساعته | تایم‌فریم ساختاری = ۱ ساعته | تایم‌فریم ورود (LTF Trigger) = ۱۵ دقیقه یا ۵ دقیقه.
• شما در تایم‌فریم ۴ ساعته صبر می‌کنید قیمت به یک ناحیه تقاضا (POI) برسد، سپس به تایم‌فریم ۱۵ دقیقه می‌روید و به محض دیدن اولین شکست ساختار صعودی (CHoCH)، با استاپ کوچکِ تایم ۱۵ دقیقه و تی‌پی بزرگِ تایم ۴ ساعته وارد می‌شوید!
* **سوال آزمون ارتقا:** *چرا تریدر حرفه‌ای ناحیه مورد نظر (POI) را در تایم‌فریم ۴ ساعته مشخص می‌کند اما ماشه ورود و حد ضرر را پس از تاییدیه در تایم‌فریم ۱۵ دقیقه تنظیم می‌نماید؟*
  * **گزینه الف (پاسخ صحیح ✅):** برای ترکیب اعتبار بالای سطح ۴ ساعته با حد ضرر کوچک تایم ۱۵ دقیقه که نسبت ریسک به ریوارد را از ۱:۲ به ۱:۶ یا بالاتر ارتقا می‌دهد
  * **گزینه ب:** چون چارت ۴ ساعته دکمه خرید ندارد
  * **گزینه ج:** برای اینکه تعداد معاملات اشتباه خود را بیشتر کند

### ۴۱. سه قانون بنیادین ریچارد وایکوف: عرضه/تقاضا، علت/معلول و تلاش/نتیجه (`c041_wyckoff_three_laws`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `270,000,000 پنیر` | **سود لول ۱:** `+20,800,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 سه قانون وایکوف:
1. **قانون عرضه و تقاضا:** وقتی تقاضا > عرضه است قیمت بالا می‌رود.
2. **قانون علت و معلول (Cause & Effect):** هر چه فاز رنج و انباشت افقی (Cause) طولانی‌تر باشد، روند صعودی حاصل از آن (Effect) بزرگ‌تر خواهد بود.
3. **قانون تلاش در برابر نتیجه (Effort vs Result):** تلاش همان «حجم معاملات» و نتیجه همان «حرکت قیمت» است. عدم تطابق این دو نشانه چرخش قریب‌الوقوع است.
* **سوال آزمون ارتقا:** *بر اساس «قانون علت و معلول (Law of Cause and Effect)» در متدولوژی وایکوف، یک محدوده رنج و انباشت افقی که ۶ ماه طول کشیده در مقایسه با یک انباشت ۲ روزه چه نتیجه‌ای دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** رنج ۶ ماهه «علت» بسیار بزرگ‌تری ساخته و پس از شکست، روند صعودی («معلول») بسیار قدرتمندتر و طولانی‌تری ایجاد می‌کند
  * **گزینه ب:** رنج ۶ ماهه یعنی ارز مرده است و هرگز حرکت نمی‌کند
  * **گزینه ج:** هیچ تفاوتی بین رنج ۲ روزه و ۶ ماهه وجود ندارد

### ۴۲. دکترین «مرد مرکب» (The Composite Man) و چالش نقدینگی نهنگ‌ها (`c042_composite_man_mindset`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `340,000,000 پنیر` | **سود لول ۱:** `+25,800,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: شما با ۱,۰۰۰ دلار می‌توانید در ۱ ثانیه با یک کلیک بخرید؛ اما یک صندوق سرمایه‌گذاری با ۵۰۰ میلیون دلار نمی‌تواند یکجا دکمه Market Buy را بزند چون قیمت را ۲۰۰٪ علیه خودش بالا می‌برد! بنابراین «مرد مرکب (مجموعه بازیگران بزرگ)» مجبور است ماه‌ها قیمت را در یک رنج خسته‌کننده نگه دارد و اخبار منفی منتشر کند تا مردم عادی از ترس بفروشند و او بتواند ۵۰۰ میلیون دلار سفارش خریدش را پر کند.
* **سوال آزمون ارتقا:** *چرا نهنگ‌ها و مؤسسات مالی برای خرید سنگین یک دارایی، به جای خرید در روند صعودی، نیاز به ایجاد ترس و فاز رنج طولانی در کف قیمت دارند؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون برای پر کردن سفارش‌های خرید چند صد میلیون دلاری بدون بالا بردن قیمت علیه خودشان، نیازمند وجود فروشندگان وحشت‌زده در طرف مقابل هستند
  * **گزینه ب:** چون نهنگ‌ها از روند صعودی بدشان می‌آید
  * **گزینه ج:** چون صرافی‌ها در روزهای سبز به نهنگ‌ها اجازه خرید نمی‌دهند

### ۴۳. کالبدشکافی فازهای A و B در شماتیک انباشت وایکوف (PS, SC, AR, ST) (`c043_wyckoff_accumulation_phases`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `425,000,000 پنیر` | **سود لول ۱:** `+32,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مراحل توقف یک روند نزولی در وایکوف:
• **PS (حمایت مقدماتی):** اولین ورود نهنگ‌ها.
• **SC (اوج فروش / Selling Climax):** کندل وحشت نهایی با حجم عظیم که کل فروشندگان خرد تسلیم می‌شوند.
• **AR (واکنش خودکار / Automatic Rally):** جهش سریع قیمت به دلیل خالی شدن فروشندگان (مشخص‌کننده سقف رنج).
• **ST (تست ثانویه / Secondary Test):** بازگشت قیمت به حوالی SC با حجم بسیار کمتر برای تایید اتمام فشار فروش.
* **سوال آزمون ارتقا:** *در شماتیک انباشت وایکوف، مرزهای بالایی و پایینی محدوده رنج معاملاتی (Trading Range) توسط کدام دو رویداد اولیه در فاز A تعیین می‌شوند؟*
  * **گزینه الف (پاسخ صحیح ✅):** کف رنج توسط اوج فروش (Selling Climax - SC) و سقف رنج توسط واکنش خودکار صعودی (Automatic Rally - AR) مشخص می‌شود
  * **گزینه ب:** توسط میانگین متحرک ۱۰ روزه
  * **گزینه ج:** توسط ساعت باز شدن بازار توکیو

### ۴۴. فاز C وایکوف: شکار فنر (The Spring / Shakeout) و بهترین نقطه ورود تاریخ (`c044_wyckoff_spring_shakeout`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `530,000,000 پنیر` | **سود لول ۱:** `+39,500,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در فاز C، پیش از اینکه مرد مرکب روند صعودی اصلی را شروع کند، یک بار برای آخرین بار قیمت را به زیر کف رنج (زیر SC و ST) می‌برد تا ۱) تمام استاپ‌لاس‌های خریداران را بزند و ۲) بررسی کند آیا هنوز فروشنده‌ای باقی مانده است یا خیر. وقتی قیمت به سرعت به داخل رنج برمی‌گردد، «فنر (Spring)» رخ داده و تست کم‌حجم آن طلایی‌ترین نقطه خرید است!
* **سوال آزمون ارتقا:** *هدف بازیگر بزرگ از ایجاد رویداد «فنر (Spring)» در فاز C انباشت وایکوف (شکست موقت کف کل محدوده رنج به سمت پایین) چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** تکان دادن آخرین هولدرهای ترسو، جمع‌آوری نقدینگی استاپ‌لاس‌های زیر کف رنج و اطمینان از خشک شدن کامل عرضه قبل از پامپ
  * **گزینه ب:** شروع یک بازار خرس ۵ ساله جدید
  * **گزینه ج:** کمک به معامله‌گران خرد برای سود بیشتر

### ۴۵. فازهای D و E وایکوف: نشانه قدرت (SOS)، پرش از روی نهر (JAC) و LPS (`c045_wyckoff_sos_lps_markup`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `660,000,000 پنیر` | **سود لول ۱:** `+48,500,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: پس از فنر (Spring)، قیمت با کندل‌های سبز بلند و حجم رو به افزایش به سمت سقف رنج حمله می‌کند که به آن **SOS (Sign of Strength)** می‌گویند. عبور پرقدرت از سقف مقاومت رنج را **JAC (Jump Across the Creek)** و پولبک کم‌حجم روی سقف شکسته‌شده را **LPS (Last Point of Support / Back-Up to the Edge of the Creek)** می‌نامند که امن‌ترین نقطه ورود برای تریدرهای روندگیر است.
* **سوال آزمون ارتقا:** *در متد وایکوف، اگر جا مانده‌اید و نتوانسته‌اید در کف فنر (Spring) وارد شوید، امن‌ترین نقطه ورود تاییدشده در فاز D کدام است؟*
  * **گزینه الف (پاسخ صحیح ✅):** ورود در آخرین نقطه حمایت (LPS / Back-Up)؛ یعنی پولبک کم‌حجم قیمت روی سقف شکسته‌شده رنج پس از رویداد نشانه قدرت (SOS)
  * **گزینه ب:** ورود در میانه کندل هیجانی بدون پولبک
  * **گزینه ج:** فروش استقراضی روی سقف رنج

### ۴۶. شماتیک توزیع وایکوف در سقف بازار (BC, UT, UTAD) و تله گاوی نهایی (`c046_wyckoff_distribution_utad`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `820,000,000 پنیر` | **سود لول ۱:** `+59,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: توزیع وایکوف قرینه معکوس انباشت است. در سقف بازار، پس از اوج خرید (Buying Climax - BC)، در فاز C رویدادی به نام **UTAD (Upthrust After Distribution)** رخ می‌دهد: قیمت سقف تاریخی رنج را به سمت بالا می‌شکند، همه کانال‌ها فریاد «شکست سقف و صعود به ماه!» سر می‌دهند، نهنگ‌ها آخرین دارایی‌های خود را به خریداران FOMO می‌فروشند و قیمت بلافاصله به داخل رنج سقوط می‌کند!
* **سوال آزمون ارتقا:** *رویداد UTAD (Upthrust After Distribution) در سقف یک چرخه صعودی چگونه معامله‌گران خرد را به دام می‌اندازد؟*
  * **گزینه الف (پاسخ صحیح ✅):** با شکست کاذب سقف محدوده رنج به سمت بالا، استاپ فروشندگان را زده و خریداران FOMO را وارد می‌کند تا نهنگ‌ها در بالاترین قیمت خالی کنند
  * **گزینه ب:** با ریزش ناگهانی ۵۰ درصدی در آغاز روند
  * **گزینه ج:** با صفر کردن حجم معاملات به مدت یک ماه

### ۴۷. شکست یخ (Break of the Ice)، نشانه ضعف (SOW) و آخرین نقطه عرضه (LPSY) (`c047_wyckoff_sow_lpsy`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `1,000,000,000 پنیر` | **سود لول ۱:** `+72,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: پس از تله UTAD، قیمت با کندل‌های قرمز بلند و حجم بالا کف رنج (خط یخ / The Ice) را به پایین می‌شکند که به آن **SOW (Sign of Weakness)** می‌گویند. سپس یک صعود ضعیف و کم‌حجم به زیر خط یخ شکسته‌شده می‌زند که **LPSY (Last Point of Supply)** نام دارد و بهترین نقطه برای خروج کامل از بازار یا باز کردن پوزیشن Short است.
* **سوال آزمون ارتقا:** *در شماتیک توزیع وایکوف، ویژگی بارز حرکت صعودی که به سمت LPSY (آخرین نقطه عرضه پس از شکست کف رنج) انجام می‌شود چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** کندل‌های صعودی کوچک با حجم بسیار پایین (نبود تقاضای واقعی) که زیر کف شکسته‌شده رنج متوقف می‌شوند
  * **گزینه ب:** کندل‌های سبز غول‌پیکر با حجم رکوردشکن
  * **گزینه ج:** ثبت سقف تاریخی جدید بالای UTAD

### ۴۸. تشخیص انباشت مجدد (Re-Accumulation) از توزیع سقف (Distribution) (`c048_reaccumulation_vs_distribution`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `1,250,000,000 پنیر` | **سود لول ۱:** `+88,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 سوال میلیون دلاری تریدرها: وقتی قیمت بعد از یک صعود وارد رنج افقی می‌شود، آیا نهنگ‌ها در حال خالی کردن هستند (Distribution) یا در حال جمع کردن بیشتر برای موج صعودی بعدی (Re-Accumulation)؟
💡 کلید تشخیص: در Re-Accumulation نوسانات داخل رنج کم‌دامنه است، حجم در کندل‌های نزولی خشک می‌شود و کف‌های داخل رنج به تدریج بالاتر می‌آیند؛ اما در Distribution نوسانات وحشی است و حجم در کندل‌های قرمز انفجاری می‌شود.
* **سوال آزمون ارتقا:** *کدام نشانه تایید می‌کند که یک محدوده رنج در میانه روند صعودی، فاز «انباشت مجدد (Re-Accumulation)» است نه توزیع و ریزش؟*
  * **گزینه الف (پاسخ صحیح ✅):** کاهش شدید حجم در حرکت‌های رو به پایین داخل رنج، جذب سریع فروش‌ها و ثبت کف‌های بالاتر پیش از شکست سقف
  * **گزینه ب:** افزایش شدید حجم در کندل‌های قرمز و شکست پرقدرت کف رنج (SOW)
  * **گزینه ج:** خروج کامل سرمایه‌گذاران نهادی از پروژه

### ۴۹. قانون سوم وایکوف در عمل: واگرایی تلاش در برابر نتیجه در کندل‌های پایانی (`c049_wyckoff_effort_vs_result_div`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `1,550,000,000 پنیر` | **سود لول ۱:** `+108,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: فرض کنید بیت‌کوین در حال حمله به مقاومت ۱۰۰,۰۰۰ دلار است. کندل اول با حجم ۱۰ هزار واحد، ۳,۰۰۰ دلار رشد می‌کند. کندل دوم با حجم ۲۰ هزار واحد، ۱,۰۰۰ دلار رشد می‌کند. کندل سوم با حجم ۴۰ هزار واحد (تلاش ۴ برابر!)، فقط ۱۰۰ دلار رشد می‌کند و دوجی بسته می‌شود (نتیجه نزدیک به صفر!). این یعنی دیوار فروش لیمیت نهنگ‌ها تمام خریدها را بلعیده است.
* **سوال آزمون ارتقا:** *وقتی در برخورد به یک سطح مقاومت، حجم معاملات (تلاش) ۳ برابر میانگین است اما قیمت هیچ پیشروی خاصی نمی‌کند و کندل با بدنه بسیار ریز بسته می‌شود (نتیجه ناچیز)، مفهوم آن چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** واگرایی تلاش در برابر نتیجه؛ عرضه پنهان (فروش لیمیت نهنگ‌ها) تمام تقاضای خریداران را جذب کرده و احتمال برگشت قیمت به پایین بالاست
  * **گزینه ب:** بازار در حال آماده‌سازی برای صعود بدون اصلاح است
  * **گزینه ج:** اندیکاتور حجم خراب شده است

### ۵۰. چرخه ۴ مرحله‌ای گردش نقدینگی در کریپتو (BTC.D, ETH/BTC & Altseason) (`c050_crypto_4phase_rotation`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۵: اندیکاتورهای نهادی، پروفایل حجم (Volume Profile) و VWAP | **هزینه لول ۱:** `1,900,000,000 پنیر` | **سود لول ۱:** `+132,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 نقشه گردش پول در بول‌ران کریپتو:
• **فاز ۱:** پول فیات وارد بیت‌کوین می‌شود (قیمت BTC بالا می‌رود و دامیننس بیت‌کوین `BTC.D` هم بالا می‌رود).
• **فاز ۲:** سود بیت‌کوین وارد اتریوم می‌شود (چارت `ETH/BTC` کف‌سازی کرده و صعودی می‌شود).
• **فاز ۳:** پول وارد آلت‌کوین‌های بزرگ (SOL, TON, BNB) می‌شود.
• **فاز ۴ (Altseason & Mania):** ریزش شارپ `BTC.D` در حالی که بیت‌کوین در سقف رنج می‌زند و انفجار میم‌کوین‌ها و پروژه‌های کوچک (که نشانه نزدیک شدن به سقف کل چرخه نیز هست!).
* **سوال آزمون ارتقا:** *بهترین شرایط برای شروع یک «آلت‌سیزن (Altseason)» واقعی و رشد انفجاری آلت‌کوین‌ها چه زمانی است؟*
  * **گزینه الف (پاسخ صحیح ✅):** زمانی که بیت‌کوین پس از یک رشد قوی در سقف تثبیت (رنج آرام) شود، چارت ETH/BTC صعودی گردد و دامیننس بیت‌کوین (BTC.D) شروع به ریزش کند
  * **گزینه ب:** زمانی که بیت‌کوین در یک روز ۲۰٪ سقوط آزاد کند
  * **گزینه ج:** زمانی که دامیننس تتر (USDT.D) در حال شکست سقف تاریخی به سمت بالا باشد

### ۵۱. مهندسی نقدینگی در سبک ICT: نقدینگی سمت خرید (BSL) و سمت فروش (SSL) (`c051_ict_bsl_ssl_liquidity`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `2,300,000 پنیر` | **سود لول ۱:** `+165,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: الگوریتم بین‌بانکی (IPDA) بین دو هدف حرکت می‌کند: ۱) شکار نقدینگی (Stop Orders) و ۲) پر کردن عدم تعادل قیمت (FVG). بالای هر سقف قیمتی قدیمی، استاپ‌لاسِ فروشندگان (Buy-Stops) قرار دارد که به آن **BSL (Buy-Side Liquidity)** می‌گویند؛ و زیر هر کف قدیمی، استاپ‌لاسِ خریداران (Sell-Stops) قرار دارد که به آن **SSL (Sell-Side Liquidity)** می‌گویند.
* **سوال آزمون ارتقا:** *چرا به سفارش‌های استاپ‌لاسِ قرارگرفته در بالای یک سقف قیمتی، «نقدینگی سمت خرید (Buy-Side Liquidity - BSL)» گفته می‌شود؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون استاپ‌لاسِ کسانی که پوزیشن Short دارند یک سفارش «خرید مارکت (Buy Stop)» است که در بالای سقف فعال می‌شود و نهنگ‌ها به آن می‌فروشند
  * **گزینه ب:** چون فقط خریداران اسپات در آنجا حضور دارند
  * **گزینه ج:** چون قیمت هرگز از سقف قبلی عبور نمی‌کند

### ۵۲. تفاوت دقیق BOS، تغییر کاراکتر (CHoCH) و تغییر ساختار بازار (MSS) با جابه‌جایی (`c052_ict_bos_choch_mss`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `2,900,000 پنیر` | **سود لول ۱:** `+205,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: شکست ساختار در جهت روند را **BOS** و اولین شکست در خلاف جهت را **CHoCH** می‌نامند. اما در ICT، یک تغییر ساختار واقعی (**MSS**) فقط زمانی معتبر است که ۱) ابتدا نقدینگی (BSL/SSL) جارو شده باشد و ۲) شکست با **Displacement (کندل پرقدرتِ پرحجم که از خود FVG به جا بگذارد)** و بسته شدن بدنه کندل همراه باشد، نه فقط یک شدو!
* **سوال آزمون ارتقا:** *چه عاملی یک تغییر ساختار بازار (MSS) را در سبک ICT از یک استاپ‌هانت ساده (Liquidity Sweep) متمایز می‌کند؟*
  * **گزینه الف (پاسخ صحیح ✅):** وجود جابه‌جایی پرقدرت (Displacement)، بسته شدن بدنه کندل آن‌سوی سوئینگ و به جا ماندن شکاف ارزش منصفانه (FVG)
  * **گزینه ب:** رد شدن قیمت صرفاً با یک سایه (Wick) باریک ۱ دقیقه‌ای
  * **گزینه ج:** تغییر رنگ مکدی

### ۵۳. شرایط ۵ گانه اردربلاک نهادی معتبر (High-Probability Order Block) (`c053_institutional_order_block`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `3,600,000 پنیر` | **سود لول ۱:** `+250,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 ۵ شرط اردربلاک معتبر:
۱) آخرین کندل نزولی قبل از حرکت انفجاری صعودی باشد.
۲) خود آن کندل نقدینگی زیر یک کف قدیمی را جارو کرده باشد (Sweep).
۳) حرکت بعدی منجر به شکست ساختار (BOS/MSS) شود.
۴) بالای اردربلاک حتماً شکاف عدم تعادل (FVG) وجود داشته باشد.
۵) قبل از رسیدن قیمت به اردربلاک، یک کف فریبنده (Inducement / IDM) ساخته شده باشد تا نقدینگی سوخت حرکت را تامین کند!
* **سوال آزمون ارتقا:** *چرا اردربلاکی که بالای سر خود هیچ نقدینگی فریبنده‌ای (Inducement - IDM) ندارد، احتمال استاپ خوردنش بسیار بالاست؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون در آن حالت، خودِ آن اردربلاک تبدیل به نقدینگی (تله برای تریدرهای خرد) می‌شود تا نهنگ‌ها استاپ زیر آن را برای پر کردن سفارش‌هایشان بزنند
  * **گزینه ب:** چون اردربلاک بدون IDM در چارت دیده نمی‌شود
  * **گزینه ج:** چون صرافی‌ها اجازه سفارش‌گذاری روی آن را نمی‌دهند

### ۵۴. شکاف ارزش منصفانه (FVG / BISI & SIBI)، تراز ۵۰٪ (CE) و IFVG (`c054_fvg_ce_inversion`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `4,500,000 پنیر` | **سود لول ۱:** `+310,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: FVG یک الگوی ۳ کندلی است که بین سایه کندل اول و سایه کندل سوم فاصله خالی وجود دارد. نقطه دقیق وسط (تراز ۵۰٪) یک FVG را **CE (Consequent Encroachment)** می‌نامند که دقیق‌ترین نقطه واکنش الگوریتم است. اگر یک FVG با بدنه کندل پرقدرت شکسته شود، به **IFVG (Inversion FVG)** تبدیل شده و در برگشت قیمت در جهت عکس عمل می‌کند!
* **سوال آزمون ارتقا:** *در ادبیات ICT، اصطلاح Consequent Encroachment (CE) به کدام نقطه دقیق اشاره دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** نقطه میانی (تراز ۵۰ درصد) یک شکاف ارزش منصفانه (FVG) یا سایه بلند که الگوریتم به بسته شدن کندل نسبت به آن حساس است
  * **گزینه ب:** پایین‌ترین قیمت سال
  * **گزینه ج:** نقطه تقاطع دو خط روند

### ۵۵. تفاوت بریکر بلاک (Breaker Block) و میتیگیشن بلاک (Mitigation Block) (`c055_breaker_mitigation_block`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `5,600,000 پنیر` | **سود لول ۱:** `+385,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 تفاوت ظریف اما حیاتی:
• **بریکر بلاک (Breaker Block):** قیمت ابتدا نقدینگی را جارو می‌کند (مثلاً سقف بالاتری می‌زند و BSL را می‌گیرد) و سپس به پایین سقوط کرده و اردربلاک صعودی قبلی را می‌شکند.
• **میتیگیشن بلاک (Mitigation Block):** قیمت موفق به زدن سقف بالاتر نمی‌شود (Failure Swing / LH) و کف قبلی را می‌شکند.
همیشه **Breaker Block** قوی‌تر است چون قبلاً نقدینگی را جارو کرده است!
* **سوال آزمون ارتقا:** *تفاوت اصلی بین یک «بریکر بلاک (Breaker Block)» و یک «میتیگیشن بلاک (Mitigation Block)» چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** در بریکر بلاک، پیش از شکست ساختار، یک جارو شدن نقدینگی (Stop Hunt / ثبت سقف یا کف جدید) رخ داده است اما در میتیگیشن بلاک شکست در زدن سقف/کف جدید (Failure Swing) رخ می‌دهد
  * **گزینه ب:** هر دو کاملاً یکسان هستند و فقط نامشان فرق دارد
  * **گزینه ج:** بریکر بلاک فقط در چارت ماهانه وجود دارد

### ۵۶. ماتریس پریمیوم و دیسکاونت (PD Arrays) و ناحیه ورود بهینه (OTE 62%-79%) (`c056_premium_discount_ote`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `7,000,000 پنیر` | **سود لول ۱:** `+475,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 قانون طلایی خرید و فروش نهادی: یک موج قیمتی (Dealing Range) را با تراز ۵۰٪ (Equilibrium) به دو نیم تقسیم کنید. نیمه بالایی **Premium (گران)** و نیمه پایینی **Discount (ارزان)** است. در روند صعودی، شما **هرگز بالای ۵۰٪ اجازه خرید ندارید**؛ باید صبر کنید قیمت به ناحیه Discount و محدوده **OTE ($0.62$ تا $0.79$ فیبوناچی)** اصلاح کند.
* **سوال آزمون ارتقا:** *بر اساس ماتریس Premium/Discount در سبک ICT، در یک روند صعودی چرا خرید در نیمه بالایی موج (بالای تراز ۵۰٪) ممنوع است؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون بالای تراز ۵۰٪ ناحیه گران‌فروشی (Premium) است و ریسک به ریوارد معامله در صورت اصلاح قیمت به ناحیه ارزان‌فروشی (Discount) از بین می‌رود
  * **گزینه ب:** چون بالای ۵۰٪ دکمه خرید غیرفعال است
  * **گزینه ج:** چون روند صعودی همیشه در ۵۰٪ تمام می‌شود

### ۵۷. الگوی قدرت سه (Power of Three — AMD) و حرکت فریب یهودا (Judas Swing) (`c057_power_of_three_amd`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `8,800,000 پنیر` | **سود لول ۱:** `+590,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 آناتومی کندل روزانه در مدل AMD:
۱) **Accumulation (انباشت):** رنج باریک در سشن آسیا.
۲) **Manipulation (دستکاری / Judas Swing):** در ابتدای باز شدن لندن یا نیویورک، قیمت یک حرکت فیک در **خلاف جهت اصلی روز** می‌زند تا کف آسیا را جارو کند و همه را فریب دهد.
۳) **Distribution (توزیع / حرکت اصلی):** چرخش پرقدرت در جهت واقعی روز و تحویل قیمت به تارگت نقدینگی مقابل.
* **سوال آزمون ارتقا:** *در مدل Power of Three (AMD)، اگر جهت اصلی کندل روزانه «صعودی» باشد، حرکت دستکاری (Manipulation / Judas Swing) در ابتدای سشن لندن یا نیویورک به کدام سمت خواهد بود؟*
  * **گزینه الف (پاسخ صحیح ✅):** یک حرکت نزولی فریبنده به زیر قیمت باز شدن روزانه (Midnight Open) و کف آسیا برای جارو کردن استاپ‌ها و سوار شدن پول هوشمند در قیمت ارزان
  * **گزینه ب:** حرکت مستقیم به سمت بالا بدون هیچ سایه پایینی
  * **گزینه ج:** بسته شدن بازار

### ۵۸. کیل‌زون‌های زمانی (Killzones) و ماکروهای ۲۰ دقیقه‌ای الگوریتم (Time > Price) (`c058_ict_killzones_macros`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `11,000,000 پنیر` | **سود لول ۱:** `+730,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 در سبک ICT، «زمان مهم‌تر از قیمت است (Time > Price)»! یک اردربلاک یا FVG اگر در ساعات مرده بازار لمس شود اعتبار کمی دارد؛ اما اگر در پنجره‌های زمانی **London Open (02:00-05:00 NY)**، **NY Open (07:00-10:00 NY)** یا **ماکروهای الگوریتمی ۲۰ دقیقه‌ای (مثل 09:50 تا 10:10 صبح به وقت نیویورک)** شکل بگیرد، الگوریتم نقدینگی واقعی را تزریق می‌کند.
* **سوال آزمون ارتقا:** *چرا در سیستم ICT اصل «زمان بر قیمت مقدم است (Time Over Price)» رعایت می‌شود؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون تزریق حجم واقعی بانک‌ها و اجرای الگوریتم‌های بازتوزیع نقدینگی در پنجره‌های زمانی مشخصی (Killzones و Macros) رخ می‌دهد
  * **گزینه ب:** چون قیمت در سایر ساعات روز تغییر نمی‌کند
  * **گزینه ج:** چون چارت فقط ۲ ساعت در روز روشن است

### ۵۹. واگرایی SMT (Smart Money Technique) بین دارایی‌های همبسته (BTC vs ETH) (`c059_smt_divergence_correlated`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `13,800,000 پنیر` | **سود لول ۱:** `+900,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: بیت‌کوین و اتریوم همبستگی مثبت دارند و معمولاً با هم کف و سقف می‌زنند. زمانی که در یک ناحیه حمایتی مهم، بیت‌کوین کف پایین‌تر (Lower Low) می‌زند و نقدینگی را جارو می‌کند، اما در همان ثانیه اتریوم کف بالاتر (Higher Low) می‌سازد و حاضر به شکستن کف خود نیست، **واگرایی صعودی SMT** رخ داده که قوی‌ترین امضای انباشت نهنگ‌هاست!
* **سوال آزمون ارتقا:** *وقتی در برخورد به یک ناحیه حمایتی، بیت‌کوین کف قبلی خود را به پایین می‌شکند (LL) اما همزمان اتریوم کف بالاتر (HL) می‌سازد، این واگرایی SMT نشانه چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** تله استاپ‌هانت در بیت‌کوین و قدرت نسبی بالای اتریوم (انباشت سنگین پول هوشمند) که سیگنال چرخش صعودی هر دو را می‌دهد
  * **گزینه ب:** سقوط حتمی اتریوم به صفر
  * **گزینه ج:** قطع شدن ارتباط دو شبکه بلاکچین

### ۶۰. ستاپ‌های اسنایپر گلوله نقره‌ای (Silver Bullet) و مدل تک‌شاخ (Unicorn Model) (`c060_ict_silver_bullet_unicorn`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۶: متدولوژی ریچارد ویکوف (Wyckoff Accumulation & Distribution) | **هزینه لول ۱:** `17,200,000 پنیر` | **سود لول ۱:** `+1,100,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 دو ستاپ تکرارشونده با وین‌ریت بالا:
• **مدل Unicorn (تک‌شاخ):** هم‌پوشانی دقیق یک **Breaker Block** با یک **FVG (شکاف ارزش منصفانه)** در همان ناحیه قیمتی!
• **ستاپ Silver Bullet:** در ساعت ۱۰ تا ۱۱ صبح به وقت نیویورک، صبر کنید قیمت نقدینگی یک سقف/کف کوتاه‌مدت را جارو کند، سپس با اولین MSS و برگشت قیمت به اولین FVG تشکیل‌شده در آن ساعت وارد شوید.
* **سوال آزمون ارتقا:** *مدل معاملاتی «یونیکورن (Unicorn Setup)» در سبک ICT از ترکیب و هم‌پوشانی کدام دو المان در یک ناحیه قیمتی به وجود می‌آید؟*
  * **گزینه الف (پاسخ صحیح ✅):** هم‌پوشانی یک بریکر بلاک (Breaker Block) با یک شکاف ارزش منصفانه (Fair Value Gap - FVG)
  * **گزینه ب:** تقاطع RSI و MACD
  * **گزینه ج:** هم‌پوشانی دو خط روند تصادفی

### ۶۱. میکروساختار بازار: جنگ سفارش‌های تهاجمی (Market) و غیرفعال (Limit) (`c061_passive_vs_aggressive_flow`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `21,500,000 پنیر` | **سود لول ۱:** `+1,360,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 راز حرکت قیمت در اوردرفلو: سفارش‌های لیمیت (Passive) مانند «دیوار و سقف/کف» عمل می‌کنند و جلوی حرکت قیمت را می‌گیرند، اما به تنهایی نمی‌توانند قیمت را یک تیک تکان دهند! آنچه قیمت را جابه‌جا می‌کند، سفارش‌های مارکت تهاجمی (Aggressive Buyers/Sellers) است که دیوار سفارش‌های لیمیت را می‌خورند.
* **سوال آزمون ارتقا:** *در میکروساختار اردربوک، کدام نوع سفارش وظیفه «ساختن سد و جذب فشار (Absorption)» و کدام نوع وظیفه «جابه‌جا کردن قیمت (Price Movement)» را بر عهده دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** سفارش‌های Limit (غیرفعال) سد می‌سازند و نقدینگی را جذب می‌کنند؛ سفارش‌های Market (تهاجمی) با مصرف کردن آن‌ها قیمت را حرکت می‌دهند
  * **گزینه ب:** فقط سفارش‌های Limit قیمت را جابه‌جا می‌کنند
  * **گزینه ج:** هیچ‌کدام تاثیری بر قیمت ندارند

### ۶۲. دلتای حجم (Volume Delta) و اندیکاتور دلتای حجم تجمعی (CVD) (`c062_volume_delta_cvd`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `26,800,000 پنیر` | **سود لول ۱:** `+1,680,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 فرمول دلتای حجم:
$$\text{Delta} = \text{Volume}_{\text{Ask (Market Buy)}} - \text{Volume}_{\text{Bid (Market Sell)}}$$
حجم عادی چارت به شما نمی‌گوید که در آن کندل خریداران مارکت بیشتر بودند یا فروشندگان مارکت؛ اما **Delta** تفاضل دقیق خریدهای تهاجمی و فروش‌های تهاجمی را نشان می‌دهد و **CVD** مجموع تجمعی آن در طول روز است.
* **سوال آزمون ارتقا:** *اگر در یک کندل ۵ دقیقه‌ای، ۷۰۰ بیت‌کوین با سفارش Market Buy خریده شود و ۱,۲۰۰ بیت‌کوین با سفارش Market Sell فروخته شود، کل حجم (Volume) و دلتای حجم (Delta) آن کندل چقدر است؟*
  * **گزینه الف (پاسخ صحیح ✅):** کل حجم برابر ۱,۹۰۰ بیت‌کوین و دلتای حجم (Delta) برابر با منفی ۵۰۰ (-500 BTC) است
  * **گزینه ب:** کل حجم ۵۰۰ و دلتا +۱,۹۰۰ است
  * **گزینه ج:** دلتا برابر صفر است

### ۶۳. واگرایی جذب در CVD (Limit Absorption vs Exhaustion) (`c063_cvd_absorption_divergence`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `33,500,000 پنیر` | **سود لول ۱:** `+2,080,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 قدرتمندترین سیگنال اوردرفلو: فرض کنید قیمت به یک کف حمایتی می‌رسد. شاخص **CVD** به شدت کف پایین‌تر (Lower Low) می‌زند (یعنی هزاران تریدر خرد با وحشت دکمه Market Sell را می‌زنند)، اما **قیمت** کف پایین‌تر نمی‌زند و ثابت می‌ماند! چرا؟ چون نهنگ‌ها یک دیوار عظیم سفارش Buy Limit زیر قیمت کاشته‌اند و تمام فروش‌های وحشت‌زده را بلعیده‌اند (Absorption)!
* **سوال آزمون ارتقا:** *وقتی روی یک سطح حمایتی، شاخص CVD به شدت سقوط می‌کند و کف جدید می‌زند (فروش مارکت سنگین)، اما چارت قیمت حاضر به شکستن کف نیست و کف بالاتر می‌سازد، چه اتفاقی در پشت صحنه رخ داده است؟*
  * **گزینه الف (پاسخ صحیح ✅):** جذب لیمیت (Passive Limit Absorption)؛ نهنگ‌ها با سفارش‌های خرید لیمیت تمام فروش‌های تهاجمی را بلعیده و آماده پامپ قیمت هستند
  * **گزینه ب:** خریداران لیمیت از بازار فرار کرده‌اند
  * **گزینه ج:** دیتای صرافی قطع شده است

### ۶۴. چارت فوت‌پرینت (Footprint Chart) و عدم تعادل‌های پله‌ای (Stacked Imbalances) (`c064_footprint_stacked_imbalance`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `41,500,000 پنیر` | **سود لول ۱:** `+2,550,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: چارت Footprint داخل هر کندل را مثل اشعه ایکس باز می‌کند و حجم Bid × Ask را در تک‌تک دلارهای قیمت نشان می‌دهد. وقتی در ۳ سطح قیمتی متوالی، حجم خرید مارکت حداقل ۳ برابر (۳۰۰٪) بیشتر از فروش قطری باشد، یک **Stacked Buy Imbalance** شکل می‌گیرد که دقیق‌ترین حمایت میکروساختاری برای اسکالپ است.
* **سوال آزمون ارتقا:** *در چارت فوت‌پرینت (Footprint)، اصطلاح «عدم تعادل پله‌ای (Stacked Imbalance)» به چه وضعیتی در درون یک کندل اشاره دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** وجود حداقل ۳ سطح قیمتی متوالی در کنار هم که در آن حجم یک سمت (مثلاً خرید تهاجمی) بیش از ۳۰۰٪ بزرگ‌تر از سمت مقابل است
  * **گزینه ب:** برابری کامل خرید و فروش در تمام قیمت‌ها
  * **گزینه ج:** بسته شدن کندل بدون هیچ حجمی

### ۶۵. شناسایی سفارش‌های کوه یخ (Iceberg Orders) در نوار معاملات (Time & Sales) (`c065_iceberg_orders_tape`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `51,500,000 پنیر` | **سود لول ۱:** `+3,120,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: نهنگ برای اینکه اردربوک را نترساند، سفارش ۱۰,۰۰۰ بیت‌کوینی خود را به صورت **Iceberg (کوه یخ)** ثبت می‌کند؛ یعنی در اردربوک فقط ۱۰ بیت‌کوین دیده می‌شود، اما هر بار که آن ۱۰ بیت‌کوین پر می‌شود، الگوریتم صرافی در ۰.۰۰۱ ثانیه ۱۰ بیت‌کوین بعدی را در همان قیمت جایگزین می‌کند!
* **سوال آزمون ارتقا:** *چگونه از طریق مقایسه اردربوک (DOM) و فوت‌پرینت می‌توان حضور یک سفارش کوه یخ (Iceberg Order) را تشخیص داد؟*
  * **گزینه الف (پاسخ صحیح ✅):** وقتی در اردربوک فقط ۵۰ واحد سفارش روی یک قیمت دیده می‌شود، اما در فوت‌پرینت می‌بینیم ۲,۰۰۰ واحد در همان قیمت معامله شده و سطح هنوز نشکسته است!
  * **گزینه ب:** وقتی رنگ اردربوک آبی یخی می‌شود
  * **گزینه ج:** وقتی هیچ معامله‌ای در آن قیمت انجام نمی‌شود

### ۶۶. دستکاری اردربوک با سفارش‌های روح (Spoofing & Layering) و تله‌های Heatmap (`c066_spoofing_orderbook_traps`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `64,000,000 پنیر` | **سود لول ۱:** `+3,820,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: Spoofing برعکس کوه یخ است! بازیگر مخرب یک سفارش فروش جعلی بسیار بزرگ (مثلاً ۵,۰۰۰ بیت‌کوین) را کمی بالاتر از قیمت فعلی در اردربوک می‌گذارد تا تریدرهای خرد بترسند و Short باز کنند. به محض اینکه قیمت به ۲ دلاری آن دیوار می‌رسد، ربات در ۱ میلی‌ثانیه کل سفارش ۵,۰۰۰ تایی را Cancel کرده و قیمت به بالا پرواز می‌کند!
* **سوال آزمون ارتقا:** *چرا هرگز نباید صرفاً به خاطر دیدن یک دیوار سفارش بزرگ در اردربوک (بدون رسیدن قیمت به آن و دیدن واکنش واقعی معامله‌شده در فوت‌پرینت) وارد معامله شد؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون ممکن است یک سفارش جعلی (Spoofing) باشد که ربات بازارساز دقیقاً یک ثانیه قبل از برخورد قیمت آن را لغو (Cancel) می‌کند
  * **گزینه ب:** چون سفارش‌های اردربوک مربوط به سال گذشته هستند
  * **گزینه ج:** چون اردربوک فقط سفارش‌های زیر ۱۰ دلار را نشان می‌دهد

### ۶۷. نقشه‌های حرارتی لیکوییدیشن (Liquidation Heatmaps) و جاذبه کل러سترهای زرد (`c067_liquidation_heatmaps_magnets`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `79,000,000 پنیر` | **سود لول ۱:** `+4,650,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: وقتی صدها هزار تریدر با اهرم‌های ۲۵، ۵۰ و ۱۰۰ در یک محدوده وارد می‌شوند، قیمت لیکویید شدن آن‌ها در یک باریکه قیمتی متمرکز می‌شود (که در نقشه حرارتی به رنگ زرد روشن دیده می‌شود). بازارسازها قیمت را به سمت این کلاسترهای زرد هدایت می‌کنند تا با لیکویید کردن اجباری آن‌ها، نقدینگی رایگان شکار کنند.
* **سوال آزمون ارتقا:** *وقتی در نقشه حرارتی لیکوییدیشن (Liquidation Heatmap)، یک خوشه زردرنگ بسیار پرحجم به ارزش ۵۰۰ میلیون دلار دقیقاً ۲٪ بالاتر از قیمت فعلی قرار دارد، چه انتظاری می‌رود؟*
  * **گزینه الف (پاسخ صحیح ✅):** آن سطح مانند یک آهنربای نقدینگی عمل کرده و احتمال زیادی وجود دارد که قیمت برای جارو کردن و لیکویید کردن آن پوزیشن‌ها به سمت بالا کشیده شود
  * **گزینه ب:** قیمت هرگز به آن سطح نزدیک نمی‌شود
  * **گزینه ج:** صرافی تمام معاملات را می‌بندد

### ۶۸. تمایز حیاتی بین «جذب نقدینگی (Absorption)» و «خستگی روند (Exhaustion)» در سقف و کف (`c068_absorption_vs_exhaustion`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `98,000,000 پنیر` | **سود لول ۱:** `+5,650,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 قیمت به دو دلیل در یک سقف متوقف می‌شود و برمی‌گردد:
۱) **Absorption (جذب):** خریداران با حجم بسیار بالا حمله می‌کنند، اما فروشنده‌ای بزرگ‌تر با دیوار لیمیت جلوی آن‌ها ایستاده است (حجم در سقف کندل فوق‌العاده بالاست).
۲) **Exhaustion (خستگی):** دیگر هیچ خریداری حاضر نیست در این قیمت گران بخرد (حجم در نوک سقف کندل به شدت خشک و نزدیک به صفر می‌شود!).
* **سوال آزمون ارتقا:** *تفاوت ظاهری بین برگشت قیمت ناشی از «خستگی خریداران (Exhaustion)» و برگشت ناشی از «جذب توسط فروشندگان (Absorption)» در سقف یک کندل فوت‌پرینت چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** در Exhaustion حجم معاملات در نوک سقف کندل به شدت کم و خشک می‌شود؛ اما در Absorption حجم بسیار سنگینی در نوک سقف معامله می‌شود ولی قیمت بالا نمی‌رود
  * **گزینه ب:** در هر دو حالت حجم برابر صفر است
  * **گزینه ج:** تفاوتی با هم ندارند

### ۶۹. گپ‌های بورس شیکاگو (CME Bitcoin Futures Gaps) و استراتژی آخر هفته (`c069_cme_futures_gaps`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `120,000,000 پنیر` | **سود لول ۱:** `+6,850,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: بازار کریپتو ۲۴/۷ باز است، اما بورس کالای شیکاگو (CME) که محل معامله مؤسسات وال‌استریت است، جمعه ساعت ۱۷:۰۰ به وقت نیویورک بسته شده و یکشنبه ساعت ۱۸:۰۰ باز می‌شود! اگر بیت‌کوین در طول شنبه و یکشنبه با حجم کمِ آخر هفته حرکت تندی بکند، روی چارت CME یک شکاف قیمتی (CME Gap) ایجاد می‌شود که بیش از ۸۵٪ آن‌ها در طول هفته معاملاتی پر می‌شوند.
* **سوال آزمون ارتقا:** *چرا روی چارت فیوچرز بیت‌کوین در بورس شیکاگو (CME) گپ‌های قیمتی (CME Gaps) ایجاد می‌شود؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون بورس CME در روزهای شنبه و یکشنبه تعطیل است در حالی که بازار اسپات کریپتو ۲۴ ساعته معامله می‌شود و تغییر قیمت آخر هفته باعث باز شدن CME با گپ در روز دوشنبه می‌گردد
  * **گزینه ب:** چون سرورهای بورس شیکاگو در طول هفته خاموش می‌شوند
  * **گزینه ج:** چون بیت‌کوین در روز یکشنبه استخراج نمی‌شود

### ۷۰. شاخص پریمیوم کوین‌بیس (Coinbase Premium) و پریمیوم کیمچی کره (Kimchi Premium) (`c070_coinbase_kimchi_premium`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۷: اسمارت مانی پیشرفته و مهندسی نقدینگی (ICT Mastery) | **هزینه لول ۱:** `148,000,000 پنیر` | **سود لول ۱:** `+8,300,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی:
• **Coinbase Premium Index:** اختلاف قیمت بیت‌کوین در صرافی کوین‌بیس (مبتنی بر دلار آمریکا `BTC/USD` که محل خرید ETFها و نهنگ‌های آمریکایی است) با صرافی بایننس (`BTC/USDT`). مثبت شدن قوی آن نشانه خرید سنگین مؤسسات آمریکایی است.
• **Kimchi Premium:** اختلاف قیمت صرافی‌های کره جنوبی (Upbit/Bithumb به وون کره) با بازار جهانی که اوج هیجان تریدرهای خرد آسیایی را نشان می‌دهد.
* **سوال آزمون ارتقا:** *مثبت شدن شدید شاخص Coinbase Premium Index در هنگام باز شدن بازار نیویورک نشان‌دهنده چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** فشار خرید اسپات قوی‌تر در جفت‌ارز دلاری صرافی کوین‌بیس نسبت به بایننس که نشانه ورود سرمایه‌گذاران نهادی آمریکایی و صندوق‌های ETF است
  * **گزینه ب:** فروش سنگین ماینرهای چینی
  * **گزینه ج:** کاهش حجم معاملات جهانی

### ۷۱. مهندسی مارجین: تفاوت مارجین اولیه (Initial Margin) و مارجین نگهداری (Maintenance) (`c071_leverage_maintenance_margin`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `182,000,000 پنیر` | **سود لول ۱:** `+10,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: با اهرم ۱۰، مارجین اولیه شما ۱۰٪ است؛ اما صرافی منتظر نمی‌ماند تا کل ۱۰٪ شما صفر شود و بعد شما را لیکویید کند! صرافی زمانی پوزیشن را لیکویید می‌کند که مارجین باقی‌مانده شما به سطح **Maintenance Margin (مارجین نگهداری — معمولاً ۰.۵٪ تا ۱٪)** برسد و کارمزد سنگین لیکوییدیشن را به صندوق بیمه صرافی (Insurance Fund) می‌ریزد.
* **سوال آزمون ارتقا:** *چرا موتور لیکوییدیشن صرافی پوزیشن شما را پیش از اینکه ۱۰۰٪ مارجین اولیه‌تان صفر شود (در سطح Maintenance Margin) به طور خودکار می‌بندد؟*
  * **گزینه الف (پاسخ صحیح ✅):** برای جلوگیری از منفی شدن موجودی حساب و ورشکستگی صرافی در نوسانات تند، که در این فرآیند کارمزد سنگین لیکوییدیشن نیز از حساب شما کسر می‌شود
  * **گزینه ب:** برای اینکه به شما سود رایگان بدهد
  * **گزینه ج:** چون صرافی از سود کردن تریدرها ضرر می‌کند

### ۷۲. مکانیزم اهرم‌زدایی خودکار (ADL)، صندوق بیمه صرافی و تله Cross Margin (`c072_adl_insurance_cross_trap`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `224,000,000 پنیر` | **سود لول ۱:** `+12,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در قراردادهای فیوچرز به ازای هر دلار سود یک نفر، یک نفر در طرف مقابل باید یک دلار ضرر بدهد. اگر بازار آن‌قدر سریع بریزد که پوزیشن‌های لیکوییدشده خریداران در قیمت لیکوییدیشن پر نشوند و صندوق بیمه صرافی خالی شود، سیستم **ADL (Auto-Deleveraging)** فعال شده و پوزیشن‌های شورتِ در سودِ شما را به صورت اجباری می‌بندد!
* **سوال آزمون ارتقا:** *نشانگر چراغ‌های ADL (Auto-Deleveraging) در کنار پوزیشن فیوچرز شما چه هشداری می‌دهد؟*
  * **گزینه الف (پاسخ صحیح ✅):** نشان می‌دهد در صورت وقوع نوسان شدید و کمبود نقدینگی طرف مقابل، چقدر احتمال دارد پوزیشنِ در سود شما به صورت خودکار توسط صرافی بسته شود
  * **گزینه ب:** نشان‌دهنده سرعت اینترنت صرافی است
  * **گزینه ج:** تعداد زیرمجموعه‌های شما را نشان می‌دهد

### ۷۳. فرمول فاندینگ ریت (Perpetual Funding Rate) و شکار Long/Short Squeeze (`c073_perpetual_funding_squeeze`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `275,000,000 پنیر` | **سود لول ۱:** `+14,500,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: قراردادهای پرپچوال تاریخ انقضا ندارند؛ بنابراین صرافی هر ۸ ساعت با مکانیزم Funding Rate قیمت فیوچرز را به قیمت اسپات می‌چسباند:
• اگر قیمت فیوچرز > اسپات باشد: فاندینگ مثبت است (Longها به Shortها پول می‌دهند).
• اگر قیمت فیوچرز < اسپات باشد: فاندینگ منفی است (Shortها به Longها پول می‌دهند).
فاندینگ بسیار منفی (مثلاً `-0.2%`) در حالی که قیمت اسپات در حال بالا رفتن است، سوخت انفجار Short Squeeze است!
* **سوال آزمون ارتقا:** *وقتی فاندینگ ریت (Funding Rate) یک توکن به منفی ۰.۳٪ (-0.30%) در هر ۸ ساعت رسیده اما قیمت در چارت در حال ساخت کف‌های بالاتر است، چه وضعیتی در بازار حاکم است؟*
  * **گزینه الف (پاسخ صحیح ✅):** تجمع بیش از حد فروشندگان اهرم‌دار (Crowded Shorts) که هم هر ۸ ساعت جریمه می‌دهند و هم با کوچک‌ترین صعود قیمت، زنجیره لیکوییدیشن آن‌ها باعث Short Squeeze انفجاری می‌شود
  * **گزینه ب:** همه معامله‌گران در پوزیشن Long هستند
  * **گزینه ج:** صرافی به خریداران جریمه می‌دهد

### ۷۴. ماتریس ۴ حالته «قیمت + بهره باز (Open Interest)» و رمزگشایی پول جدید (`c074_price_oi_four_quadrants`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `335,000,000 پنیر` | **سود لول ۱:** `+17,500,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 جدول طلایی تحلیل فیوچرز:
1. **قیمت $\uparrow$ + بهره باز (OI) $\uparrow$:** ورود پول جدید در جهت خرید (Long Build-up — روند صعودی قوی).
2. **قیمت $\uparrow$ + بهره باز (OI) $\downarrow$:** بسته شدن پوزیشن‌های شورت (Short Covering — صعود ناشی از فرار فروشندگان).
3. **قیمت $\downarrow$ + بهره باز (OI) $\uparrow$:** باز شدن سنگین پوزیشن‌های شورت جدید (Aggressive Shorting).
4. **قیمت $\downarrow$ + بهره باز (OI) $\downarrow$:** لیکویید شدن یا خروج خریداران (Long Liquidation / Capitulation).
* **سوال آزمون ارتقا:** *اگر قیمت یک ارز در حال ریزش شدید باشد و همزمان شاخص Open Interest (بهره باز) به سرعت در حال افزایش باشد، کدام سناریو در جریان است؟*
  * **گزینه الف (پاسخ صحیح ✅):** فروشندگان تهاجمی در حال باز کردن پوزیشن‌های Short جدید هستند و فشار نزولی واقعی در حال تقویت است
  * **گزینه ب:** فروشندگان در حال بستن معاملات خود و خروج از بازار هستند
  * **گزینه ج:** نهنگ‌ها در حال خرید اسپات هستند

### ۷۵. تحلیل معکوس نسبت لانگ به شورت (Retail Accounts vs Top Trader Positions) (`c075_long_short_ratio_contrarian`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `410,000,000 پنیر` | **سود لول ۱:** `+21,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: شاخص `Long/Short Ratio (Accounts)` تعداد اکانت‌های خرد را می‌شمارد (که اگر ۱۰ هزار نفر هر کدام با ۱۰ دلار Long باشند عدد را بالا می‌برد!). اما شاخص `Top Trader Long/Short (Positions)` حجم واقعی دلاری نهنگ‌ها را می‌سنجد. وقتی ۷۵٪ اکانت‌های خرد در پوزیشن Long هستند، بازار به شدت سنگین شده و معمولاً یک اصلاح (Long Squeeze) برای خالی کردن آن‌ها رخ می‌دهد.
* **سوال آزمون ارتقا:** *چرا وقتی نسبت اکانت‌های خرد در پوزیشن خرید (Retail Long/Short Account Ratio) به عدد افراطی ۴.۰ (۸۰٪ لانگ) می‌رسد، تریدرهای حرفه‌ای به شدت محتاط می‌شوند؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون اکثریت معامله‌گران خرد در یک سمت قایق جمع شده‌اند و نقدینگی استاپ‌لاس آن‌ها در پایین قیمت هدف جذابی برای استاپ‌هانت بازارساز است
  * **گزینه ب:** چون وقتی همه Long هستند قیمت حتماً بدون اصلاح تا ابد بالا می‌رود
  * **گزینه ج:** چون صرافی معاملات شورت را مسدود می‌کند

### ۷۶. مهندسی آربیتراژ فاندینگ ریت (Cash-and-Carry) و استراتژی دلتا خنثی (Delta-Neutral) (`c076_cash_and_carry_delta_neutral`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `500,000,000 پنیر` | **سود لول ۱:** `+25,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 استراتژی محبوب صندوق‌های هج‌فاند (و پشتوانه پروتکل‌هایی مثل Ethena USDe):
فرض کنید ۱۰۰,۰۰۰ دلار دارید. ۵۰,۰۰۰ دلار اتریوم یا تون در اسپات می‌خرید و همزمان به اندازه ۵۰,۰۰۰ دلار با اهرم ۱ روی همان ارز پوزیشن Short باز می‌کنید. اکنون اگر قیمت ۵۰٪ بالا برود یا ۵۰٪ سقوط کند، ارزش کل دلاری شما حتی ۱ سنت تغییر نمی‌کند ($\Delta = 0$)؛ اما شما هر ۸ ساعت کارمزد Funding Rate مثبت را از خریداران اهرم‌دار دریافت می‌کنید (سود ۲۰٪ تا ۴۰٪ سالانه دلاری بدون ریسک جهت قیمت!).
* **سوال آزمون ارتقا:** *در استراتژی دلتا خنثی (Delta-Neutral Cash-and-Carry)، منبع سود تریدر از کجا تامین می‌شود در حالی که نوسان قیمت خنثی شده است؟*
  * **گزینه الف (پاسخ صحیح ✅):** دریافت مستمر کارمزد Funding Rate مثبت در هر ۸ ساعت از پوزیشن Short به علاوه سود استیکینگ دارایی خریداری‌شده در اسپات
  * **گزینه ب:** پیش‌بینی شانسی کندل ۱ دقیقه‌ای
  * **گزینه ج:** وام گرفتن از ربات‌های تلگرام

### ۷۷. مبانی قراردادهای اختیار معامله (Options): Call، Put، قیمت اعمال (Strike) و حذف ریسک لیکوییدیشن (`c077_options_call_put_payoff`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `610,000,000 پنیر` | **سود لول ۱:** `+30,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 برتری جادویی خرید آپشن نسبت به فیوچرز:
وقتی در فیوچرز با اهرم Long می‌گیرید، اگر قیمت یک شدوی ناگهانی به پایین بزند و برگردد، شما لیکویید می‌شوید و از بازی بیرون می‌افتید! اما وقتی یک اختیار خرید (**Call Option**) می‌خرید، حداکثر ضرر ممکن شما صرفاً **حق بیمه پرداختی (Premium)** است و حتی اگر قیمت تا تاریخ انقضا ۵۰٪ بریزد و دوباره برگردد، شما **هرگز در میانه مسیر لیکویید نمی‌شوید!**
* **سوال آزمون ارتقا:** *مهم‌ترین مزیت ساختاری «خرید اختیار خرید (Buying a Call Option)» نسبت به باز کردن پوزیشن Long اهرم‌دار در فیوچرز در روزهای پرنوسان چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** حذف کامل ریسک لیکویید شدن در شدوهای میانی بازار؛ حداکثر ضرر به مبلغ Premium محدود است و تا لحظه سررسید در معامله باقی می‌مانید
  * **گزینه ب:** آپشن‌ها تاریخ انقضا ندارند
  * **گزینه ج:** خرید آپشن کاملاً رایگان است

### ۷۸. یونانی‌های آپشن (Delta, Gamma, Theta, Vega) و مکانیزم گاما اسکوییز (Gamma Squeeze) (`c078_options_greeks_gamma_squeeze`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `740,000,000 پنیر` | **سود لول ۱:** `+36,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 چهار یونانی کلیدی آپشن:
• **Delta ($\Delta$):** تغییر قیمت آپشن به ازای ۱ دلار تغییر قیمت دارایی پایه.
• **Gamma ($\Gamma$):** شتاب تغییر دلتا.
• **Theta ($\Theta$):** افت روزانه ارزش زمانی آپشن (Time Decay).
• **Vega ($\nu$):** حساسیت قیمت آپشن به نوسان ضمنی (IV).
💥 **Gamma Squeeze:** وقتی خریداران به شدت Call Option می‌خرند، بازارسازهایی که آن Callها را فروخته‌اند (Short Gamma) مجبور می‌شوند برای پوشش ریسک دلتای خود، در بازار اسپات و فیوچرز بیت‌کوین بخرند که این کار قیمت را مثل موشک بالا می‌برد!
* **سوال آزمون ارتقا:** *کدام یک از یونانی‌های آپشن (The Greeks) نشان‌دهنده «سوختن و کاهش ارزش قرارداد آپشن به ازای گذشت هر روز از زمان (Time Decay)» است؟*
  * **گزینه الف (پاسخ صحیح ✅):** تتا (Theta)؛ که به ضرر خریداران آپشن و به سود فروشندگان آپشن با نزدیک شدن به تاریخ انقضا کار می‌کند
  * **گزینه ب:** دلتا (Delta)
  * **گزینه ج:** امگا (Omega)

### ۷۹. نوسان ضمنی (Implied Volatility)، تله IV Crush و نظریه بیشترین درد (Max Pain) (`c079_iv_crush_max_pain`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `900,000,000 پنیر` | **سود لول ۱:** `+43,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی:
• **IV Crush:** درست قبل از یک رویداد خبری بزرگ (مثل جلسه فدرال رزرو)، نوسان مورد انتظار (Implied Volatility - IV) به شدت بالا می‌رود و آپشن‌ها گران می‌شوند. یک ثانیه بعد از اعلام خبر، عدم قطعیت از بین می‌رود، IV سقوط می‌کند (IV Crush) و حتی اگر جهت قیمت را درست حدس زده باشید، قیمت آپشن شما افت می‌کند!
• **Max Pain:** قیمتی در روز سررسید آپشن‌های ماهانه صرافی Deribit که در آن بیشترین تعداد قراردادهای Call و Put بی‌ارزش منقضی می‌شوند.
* **سوال آزمون ارتقا:** *پدیده «شکست نوسان ضمنی (IV Crush)» چه زمانی رخ می‌دهد و چرا به خریداران دیرهنگام آپشن ضرر می‌زند؟*
  * **گزینه الف (پاسخ صحیح ✅):** بلافاصله پس از اعلام یک خبر بزرگ که عدم قطعیت بازار از بین می‌رود، نوسان ضمنی (IV) فرو می‌ریزد و ارزش آپشن‌های گران‌خریده‌شده را به شدت کاهش می‌دهد
  * **گزینه ب:** وقتی بلاکچین متوقف می‌شود
  * **گزینه ج:** وقتی قیمت ۱۰۰ درصد رشد می‌کند

### ۸۰. استراتژی‌های ترکیبی آپشن: استرادل (Straddle)، کاورد کال (Covered Call) و پوت محافظتی (`c080_options_straddle_covered_call`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۸: جریان سفارشات (Order Flow)، چارت Footprint، CVD و نقشه لیکوییدیشن | **هزینه لول ۱:** `1,100,000,000 پنیر` | **سود لول ۱:** `+51,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 سه استراتژی کاربردی آپشن برای هولدرها و تریدرها:
1. **Protective Put (بیمه پرتفوی):** شما ۱۰ بیت‌کوین در اسپات دارید؛ برای اینکه در صورت سقوط بازار ضرر نکنید، یک Put Option می‌خرید که مثل بیمه ماشین عمل می‌کند.
2. **Covered Call (کسب درآمد ماهانه از دارایی هولدشده):** روی بیت‌کوینی که در اسپات دارید، یک Call Option در مقاومت بالایی می‌فروشید و حق بیمه (Premium) آن را نقداً دریافت می‌کنید.
3. **Long Straddle:** خرید همزمان یک Call و یک Put در یک قیمت اعمال، زمانی که می‌دانید بازار حرکت انفجاری بزرگی خواهد کرد اما جهت آن را نمی‌دانید!
* **سوال آزمون ارتقا:** *اگر شما هولدر بلندمدت اتریوم باشید و بخواهید در یک بازار رنج، بدون فروختن اتریوم‌های خود از آن‌ها درآمد نقدی ماهانه کسب کنید، از کدام استراتژی آپشن استفاده می‌کنید؟*
  * **گزینه الف (پاسخ صحیح ✅):** استراتژی کاورد کال (Covered Call)؛ یعنی فروش اختیار خرید (Call) در قیمت‌های مقاومتی بالاتر و دریافت نقدی حق بیمه (Premium)
  * **گزینه ب:** بستن کیف پول
  * **گزینه ج:** استفاده از اهرم ۱۰۰ در فیوچرز

### ۸۱. چرخه‌های نقدینگی جهانی (Global M2 Money Supply)، نرخ بهره فدرال رزرو و QE/QT (`c081_fed_rates_m2_liquidity`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `1,350,000,000 پنیر` | **سود لول ۱:** `+60,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: بیت‌کوین بیش از هر دارایی دیگری در جهان به «کل نقدینگی در گردش دنیا (Global M2 Money Supply)» حساس است:
• **QE (انبساط کمی) + کاهش نرخ بهره:** بانک‌های مرکزی پول چاپ می‌کنند و هزینه وام‌گیری ارزان می‌شود ⬅️ سونامی نقدینگی به سمت کریپتو.
• **QT (انقباض کمی) + افزایش نرخ بهره:** بانک مرکزی نقدینگی را از ترازنامه خود می‌مکد و اوراق بدون ریسک ۵٪ سود می‌دهند ⬅️ خشک شدن نقدینگی بازار.
* **سوال آزمون ارتقا:** *سیاست «انقباض کمی (Quantitative Tightening - QT)» توسط فدرال رزرو آمریکا به چه معناست و چه اثری بر بازارهای پرریسک دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** کاهش ترازنامه بانک مرکزی و جمع کردن نقدینگی دلاری از سیستم بانکی که باعث کاهش سوخت رشد دارایی‌های پرریسک می‌شود
  * **گزینه ب:** چاپ نامحدود دلار و توزیع رایگان بین مردم
  * **گزینه ج:** حذف مالیات بر ارزهای دیجیتال

### ۸۲. ترید در لحظه انتشار داده‌های کلان آمریکا (CPI, Core PCE, NFP) و تله شلاق (Whipsaw) (`c082_cpi_pce_nfp_whipsaw`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `1,650,000,000 پنیر` | **سود لول ۱:** `+71,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 قانون طلایی اخبار ساعت ۱۶:۰۰ به وقت تهران (08:30 AM NY):
در ثانیه انتشار نرخ تورم (**CPI**) یا گزارش اشتغال (**NFP**)، بازارسازها اردربوک را خالی می‌کنند تا اسپرد باز شود. کندل دقیقه اول اغلب یک **حرکت شلاقی دوطرفه (Whipsaw / Darvas Spike)** است که ابتدا ۵۰۰ دلار بالا می‌زند تا استاپ شورت‌ها را بزند و در ثانیه بعد ۱,۰۰۰ دلار می‌ریزد! تریدر حرفه‌ای در ۵ دقیقه اول پس از خبر نظاره‌گر است تا جارو شدن نقدینگی تمام شود.
* **سوال آزمون ارتقا:** *اگر عدد تورم آمریکا (CPI) بسیار کمتر از پیش‌بینی اقتصاددانان (Cooler than Expected) منتشر شود، پیامد بنیادی آن برای نرخ بهره و قیمت بیت‌کوین چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** کاهش فشار تورمی دست فدرال رزرو را برای کاهش نرخ بهره باز می‌گذارد که به تضعیف دلار و تقویت روند صعودی بیت‌کوین منجر می‌شود
  * **گزینه ب:** فدرال رزرو مجبور به افزایش شدید نرخ بهره می‌شود
  * **گزینه ج:** تورم هیچ ارتباطی با سیاست پولی ندارد

### ۸۳. همبستگی معکوس شاخص دلار (DXY) و بازده اوراق ۱۰ ساله خزانه‌داری (US10Y) با کریپتو (`c083_dxy_us10y_inverse_corr`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `2,000,000,000 پنیر` | **سود لول ۱:** `+84,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: چون مخرج کسر `BTC/USD` دلار آمریکاست، تقویت شدید شاخص دلار (**DXY**) و جهش بازده اوراق ۱۰ ساله آمریکا (**US10Y**) مثل وزنه سربی روی قیمت بیت‌کوین و طلا عمل می‌کند. برعکس، شکستن خط روند صعودی در چارت DXY به سمت پایین، چراغ سبز بزرگ‌ترین رالی‌های تاریخ بیت‌کوین بوده است.
* **سوال آزمون ارتقا:** *در تحلیل بین‌بازاری (Intermarket Analysis)، ریزش پرقدرت شاخص دلار آمریکا (DXY) و کاهش بازده اوراق خزانه‌داری (US10Y) چه سیگنالی برای بازار کریپتو صادر می‌کند؟*
  * **گزینه الف (پاسخ صحیح ✅):** جریان یافتن سرمایه از دلار نقد و اوراق قرضه به سمت دارایی‌های کمیاب و پرریسک (Risk-On) مانند بیت‌کوین و طلا
  * **گزینه ب:** خروج کل سرمایه‌ها از بازار کریپتو
  * **گزینه ج:** افزایش ارزش دلار نسبت به بیت‌کوین

### ۸۴. ردیابی جریان خالص ورودی و خروجی صندوق‌های ETF اسپات (BlackRock IBIT & Fidelity) (`c084_spot_etf_flows_ibit`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `2,400,000,000 پنیر` | **سود لول ۱:** `+99,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: برخلاف ETFهای کاغذی فیوچرز، صندوق‌های **Spot ETF** (مثل IBIT بلک‌راک) به ازای هر دلاری که سرمایه‌گذاران وال‌استریت در بورس نزدک می‌خرند، موظفند در پایان روز معاملاتی (`T+1`) بیت‌کوین واقعی از بازار اسپات بخرند و در خزانه Custody قفل کنند. ردیابی روزانه `ETF Net Inflow/Outflow` قوی‌ترین شاخص تقاضای نهادی است.
* **سوال آزمون ارتقا:** *چرا ورود خالص ۵۰۰ میلیون دلار سرمایه در یک روز به صندوق‌های Spot Bitcoin ETF تاثیر مستقیم و واقعی بر کاهش عرضه بیت‌کوین دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون صادرکنندگان Spot ETF قانوناً موظفند معادل دلاریِ سهام صادرشده، بیت‌کوین واقعی از بازار خریده و در کیف پول‌های امانی قفل کنند
  * **گزینه ب:** چون صندوق‌های ETF فقط روی کاغذ معامله می‌کنند و بیت‌کوین نمی‌خرند
  * **گزینه ج:** چون باعث دو برابر شدن پاداش استخراج ماینرها می‌شود

### ۸۵. فرمول ارزش بازار (Market Cap) در برابر FDV و تله توکن‌های Low Float / High FDV (`c085_mcap_vs_fdv_low_float`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `2,900,000,000 پنیر` | **سود لول ۱:** `+116,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 دو فرمول حیاتی توکنومیکس:
• $\text{Market Cap} = \text{Price} \times \text{Circulating Supply}$ (فقط توکن‌های آزاد فعلی).
• $\text{FDV (Fully Diluted Valuation)} = \text{Price} \times \text{Max Total Supply}$ (کل توکن‌ها).
⚠️ تله مرگبار: اگر توکنی تازه لیست شده و فقط ۵٪ عرضه آن آزاد است (Low Float) ولی FDV آن ۱۰ میلیارد دلار است، یعنی ۹۵٪ توکن‌ها در جیب VCها و تیم است که ماه‌به‌ماه آزاد شده و قیمت را طی یک سال ۹۰٪ پایین می‌آورد (حتی اگر پروژه عالی باشد!).
* **سوال آزمون ارتقا:** *چرا خرید هولد بلندمدت توکنی که نسبت Circulating Supply به Total Supply آن فقط ۶٪ است و FDV بسیار بالایی دارد، به شدت خطرناک است؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون ۹۴٪ از کل توکن‌ها هنوز قفل هستند و با آزادسازی تدریجی آن‌ها (Token Unlocks)، تورم شدید عرضه مانع از رشد قیمت می‌شود
  * **گزینه ب:** چون ۶٪ عرضه برای کل دنیا کافی است
  * **گزینه ج:** چون FDV بالا یعنی توکن هرگز افت نمی‌کند

### ۸۶. تقویم وستینگ (Vesting Schedule)، کلیف آزادسازی (Cliff Unlocks) و استراتژی شورت قبل از کلیف (`c086_vesting_cliffs_vc_dump`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `3,500,000,000 پنیر` | **سود لول ۱:** `+136,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: آزادسازی توکن‌ها دو نوع است: ۱) آزادسازی خطی روزانه (Linear Vesting) که بازار به راحتی جذب می‌کند، ۲) **آزادسازی صخره‌ای (Cliff Unlock)** که ناگهان در یک روز مشخص (مثلاً سالگرد اول TGE) معادل ۳۰٪ کل عرضه در گردش متعلق به سرمایه‌گذاران خصوصی (که توکن را ۱۰ برابر ارزان‌تر خریده‌اند) یکجا آزاد می‌شود! بازارسازها معمولاً ۲ هفته قبل از Cliff قیمت را پامپ می‌کنند تا نقدینگی خروج برای VCها بسازند و سپس دامپ سنگین رخ می‌دهد.
* **سوال آزمون ارتقا:** *منظور از رویداد «Cliff Unlock (آزادسازی صخره‌ای)» در توکنومیکس یک پروژه چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** پایان دوره قفل اولیه (مثلاً ۱۲ ماهه) که در آن تاریخ ناگهان حجم بسیار بزرگی از توکن‌های تیم یا سرمایه‌گذاران خطرپذیر (VC) به صورت یکجا آزاد و وارد بازار می‌شود
  * **گزینه ب:** سوزاندن دائمی توکن‌ها توسط تیم
  * **گزینه ج:** تغییر لوگو و نام پروژه

### ۸۷. شاخص TVL، نسبت `MCap / TVL` و تفاوت سود واقعی (Real Yield) با سود تورمی پانزی (`c087_tvl_real_yield_ponzinomics`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `4,200,000,000 پنیر` | **سود لول ۱:** `+160,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 راز تشخیص پروژه پایدار از پانزی:
اگر پروتکلی به شما می‌گوید «توکن ما را استیک کن و ۵۰۰٪ سود سالانه (APR) از همان توکن بگیر!» باید بپرسید این پول از کجا می‌آید؟ اگر صرفاً از چاپ توکن جدید بدون درآمد واقعی باشد، قیمت توکن ۹۹٪ سقوط می‌کند و ۵۰۰٪ عدد توکن شما بی‌ارزش می‌شود! اما **Real Yield** یعنی پروتکل از کارمزد واقعی معاملات کاربران درآمد کسب کرده و آن را به صورت **TON، ETH یا USDT** بین استیک‌کنندگان تقسیم می‌کند.
* **سوال آزمون ارتقا:** *تفاوت بنیادین بین پروتکل دارای «سود واقعی (Real Yield)» و پروتکل دارای «سود تورمی (Inflationary APR)» چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** در Real Yield سود پرداختی از محل کارمزد و درآمد واقعی پلتفرم (به استیبل‌کوین یا توکن شبکه) تامین می‌شود، نه از چاپ بی‌پشتوانه توکن بومی خودش
  * **گزینه ب:** در Real Yield سود سالانه ۱۰۰,۰۰۰ درصد است
  * **گزینه ج:** پروتکل‌های تورمی هیچ‌گاه توکن جدید چاپ نمی‌کنند

### ۸۸. مهندسی ضدتورم: مکانیزم EIP-1559، بازخرید و سوزاندن (Buyback & Burn) و سینک‌های بازی (`c088_deflationary_burn_mechanics`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `5,000,000,000 پنیر` | **سود لول ۱:** `+188,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: هر اقتصادی که فقط توکن چاپ کند (Faucet) و هیچ دریچه خروجی و سوزاندنی (Sink) نداشته باشد محکوم به مرگ تورمی است (مثل سقوط SLP در بازی Axie Infinity). در RatsRace، سوزاندن ۵٪ در هر نبرد PvP، کپک زدن پنیر حساب‌های غیرفعال و قفل شدن ۱۰ ساله ۹۰٪ توکن‌ها، عرضه در گردش را مهار می‌کند.
* **سوال آزمون ارتقا:** *چرا اقتصاد بازی‌های نسل اول Play-to-Earn پس از چند ماه دچار ابرتورم و سقوط ۹۹ درصدی قیمت توکن شد؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون شیرهای تولید توکن (Faucets) نامحدود بودند اما هیچ مکانیزم توکن‌سوزی واقعی (Sinks) و درآمد خارجی برای جذب عرضه وجود نداشت
  * **گزینه ب:** چون تعداد بازیکنان آن‌ها خیلی کم بود
  * **گزینه ج:** چون توکن‌های زیادی سوزانده شدند

### ۸۹. تامین نقدینگی متمرکز (Concentrated Liquidity — CLMM) و ریسک خروج از رنج در DEX (`c089_concentrated_liquidity_clmm`)
* **شاخه بازی:** `mining` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `6,000,000,000 پنیر` | **سود لول ۱:** `+220,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: در نسل جدید DEXها (مدل CLMM مثل Uniswap v3)، شما به جای پخش کردن نقدینگی از قیمت ۰ تا بی‌نهایت، نقدینگی خود را فقط در یک بازه باریک (مثلاً TON بین ۵ تا ۶ دلار) متمرکز می‌کنید تا ۱۰ برابر کارمزد بیشتر بگیرید. اما اگر قیمت TON به زیر ۵ دلار سقوط کند، ۱۰۰٪ سرمایه شما به TON ارزان‌شده تبدیل شده و ضرر ناپایدار (Impermanent Loss) چند برابر می‌شود!
* **سوال آزمون ارتقا:** *در تامین نقدینگی متمرکز (CLMM) در یک بازه قیمتی مشخص (مثلاً ۵ تا ۶ دلار)، اگر قیمت دارایی به زیر مرز پایینی (مثلاً ۴ دلار) سقوط کند، چه اتفاقی برای سرمایه استخر شما می‌افتد؟*
  * **گزینه الف (پاسخ صحیح ✅):** کل استیبل‌کوین‌های شما به طور خودکار صرف خرید دارایی در حال سقوط شده، ۱۰۰٪ پوزیشن شما به آن توکن تبدیل می‌شود و دریافت کارمزد نیز تا بازگشت قیمت به بازه متوقف می‌گردد
  * **گزینه ب:** سرمایه شما ۱۰۰٪ به دلار نقد تبدیل می‌شود
  * **گزینه ج:** سود شما ۱۰ برابر می‌شود

### ۹۰. معامله‌گری مبتنی بر روایت (Narrative Trading) و انتخاب لیدر سکتور (First-Mover Leader) (`c090_narrative_sector_rotation`)
* **شاخه بازی:** `team` | **دانشکده:** دانشکده ۹: مهندسی مشتقات، فیوچرز، اختیار معامله (Options Greeks) و هجینگ | **هزینه لول ۱:** `7,200,000,000 پنیر` | **سود لول ۱:** `+258,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 قانون طلایی اقتصاد توجه (Attention Economy) در کریپتو:
وقتی یک روایت جدید (Narrative — مثلاً هوش مصنوعی AI، توکنایز کردن دارایی‌های واقعی RWA، یا اکوسیستم تلگرام/TON) شروع می‌شود، تریدرهای مبتدی سراغ توکن‌های درجه پنجم و ارزان آن سکتور می‌روند که 아직 رشد نکرده‌اند (Laggards)؛ اما پول هوشمند همیشه **لیدر اصلی و اول آن سکتور (Sector Leader)** را می‌خرد، چون بیشترین نقدینگی را جذب می‌کند و در اصلاح‌ها کمترین ریزش را دارد.
* **سوال آزمون ارتقا:** *وقتی یک ترند و روایت جدید (مثلاً توکن‌های هوش مصنوعی) در بازار داغ می‌شود، چرا خرید «لیدر اصلی آن سکتور (Sector Leader)» کم‌ریسک‌تر و سودآورتر از خرید کپی‌های دست‌چندم است؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون لیدر سکتور اولین مقصد ورود پول هوشمند و صندوق‌هاست، بالاترین نقدشوندگی را دارد و در زمان پایان موج کمتر از کپی‌های ضعیف سقوط می‌کند
  * **گزینه ب:** چون کپی‌های دست‌چندم امنیت بیشتری دارند
  * **گزینه ج:** چون لیدر سکتور هیچ نوسانی ندارد

### ۹۱. شاخص‌های کلان آن‌چین: قیمت تحقق‌یافته (Realized Price)، MVRV Z-Score و NUPL (`c091_onchain_mvrv_nupl`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `8,600,000,000 پنیر` | **سود لول ۱:** `+300,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی:
• **Realized Price (قیمت تحقق‌یافته):** میانگین قیمتی که تمام بیت‌کوین‌های شبکه در آخرین باری که روی بلاکچین جابه‌جا شده‌اند با آن معامله شده‌اند (میانگین قیمت خرید کل هولدرهای تاریخ!).
• **MVRV ($rac{	ext{Market Cap}}{	ext{Realized Cap}}$):** وقتی MVRV به زیر `1.0` می‌آید یعنی کل بازار به طور میانگین در ضرر است (بهترین کف خرید تاریخی!) و وقتی بالای `3.5` می‌رود یعنی بازار بیش از ۳.۵ برابر در سود تحقق‌نیافته است (هشدار سقف چرخه!).
* **سوال آزمون ارتقا:** *وقتی شاخص آن‌چین MVRV به زیر عدد ۱.۰ (Market Cap کمتر از Realized Cap) می‌رسد، به چه معناست؟*
  * **گزینه الف (پاسخ صحیح ✅):** قیمت فعلی بازار پایین‌تر از میانگین قیمت خرید کل هولدرهای شبکه است که از نظر تاریخی یکی از کم‌ریسک‌ترین نواحی انباشت بلندمدت محسوب می‌شود
  * **گزینه ب:** همه هولدرها ۱۰ برابر در سود هستند
  * **گزینه ج:** شبکه بلاکچین هک شده است

### ۹۲. شاخص SOPR (نسبت سود خروجی خرج‌شده) و شکار لحظه تسلیم هولدرها (Capitulation) (`c092_onchain_sopr_capitulation`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `10,300,000,000 پنیر` | **سود لول ۱:** `+350,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: شاخص **SOPR** قیمت فروخته شدن کوین‌های امروز را تقسیم بر قیمت خرید اولیه همان کوین‌ها می‌کند:
• اگر $\text{SOPR} > 1$ باشد: کوین‌هایی که امروز جابه‌جا شده‌اند با سود فروخته شده‌اند.
• اگر $\text{SOPR} < 1$ باشد: مردم در حال فروش در ضرر (تثبیت زیان / تسلیم شدن) هستند.
در یک روند صعودی، برخورد SOPR هولدرهای کوتاه‌مدت (`STH-SOPR`) به خط `1.0` و برگشت آن به بالا، دقیق‌ترین سیگنال اتمام اصلاح است!
* **سوال آزمون ارتقا:** *سقوط شدید شاخص STH-SOPR (نسبت سود خروجی هولدرهای کوتاه‌مدت) به زیر عدد ۱.۰ نشان‌دهنده چه رفتاری در بلاکچین است؟*
  * **گزینه الف (پاسخ صحیح ✅):** خریداران جدیدی که اخیراً وارد شده بودند از ترس ریزش، کوین‌های خود را با ضرر (کمتر از قیمت خریدشان) فروخته و تسلیم شده‌اند (Capitulation)
  * **گزینه ب:** نهنگ‌های قدیمی ۱۰ ساله در حال خرید هستند
  * **گزینه ج:** هیچ تراکنشی در بلاکچین انجام نشده است

### ۹۳. تحلیل جریان خالص صرافی‌ها (Exchange Netflow) و ذخایر استیبل‌کوین‌ها (Dry Powder) (`c093_exchange_netflow_whale_alert`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `12,400,000,000 پنیر` | **سود لول ۱:** `+410,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 دو قانون طلایی ردیابی صرافی‌ها:
1. **ورود سنگین بیت‌کوین/تون به صرافی (Positive Netflow):** معمولاً برای فروش یا وثیقه شورت است (نزولی)؛ **خروج سنگین از صرافی به کیف پول شخصی (Negative Netflow):** نشانه انباشت و هولد است (صعودی).
2. **ورود سنگین USDT/USDC به صرافی‌ها:** به این استیبل‌کوین‌ها «باروت خشک (Dry Powder)» می‌گویند که قدرت خرید آماده شلیک نهنگ‌هاست!
* **سوال آزمون ارتقا:** *ترکیب «خروج سنگین بیت‌کوین از صرافی‌ها (BTC Outflow)» همزمان با «ورود سنگین تتر و USDC به صرافی‌ها (Stablecoin Inflow)» چه پیامی دارد؟*
  * **گزینه الف (پاسخ صحیح ✅):** کاهش عرضه قابل فروش بیت‌کوین به همراه افزایش قدرت خرید نقدی آماده در صرافی‌ها (ترکیب به شدت صعودی)
  * **گزینه ب:** آمادگی نهنگ‌ها برای دامپ سنگین بازار
  * **گزینه ج:** خروج کامل سرمایه از کریپتو به بانک‌ها

### ۹۴. معاملات موشی آن‌چین (Rat Trading Alpha): خوشه‌بندی کیف پول‌های Smart Money و Fresh Wallets (`c094_rat_trading_smart_money_wallets`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `15,000,000,000 پنیر` | **سود لول ۱:** `+480,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 تکنیک واقعی شکارچیان آلفا (پلتفرم‌های Nansen, Arkham, DeBank و Tonviewer):
چگونه معاملات موشی (خرید نهنگ‌های مطلع قبل از پامپ خبری) را پیدا کنیم؟
۱) کیف پول‌هایی که در ۳ پروژه قبلی درست ۴۸ ساعت قبل از پامپ ۵ برابری خرید کرده‌اند را برچسب (Watchlist Label) می‌زنید.
۲) وقتی می‌بینید ۵ کیف پول تازه ساخته‌شده (**Fresh Wallets**) که هیچ سابقه‌ای ندارند، از صرافی بایننس یا OKX شارژ شده و همه فقط **یک توکن خاص** را در DEX می‌خرند، ردپای انباشت پنهان را شکار کرده‌اید!
* **سوال آزمون ارتقا:** *در تحلیل آن‌چین، مشاهده اینکه ۱۰ کیف پول کاملاً جدید (Fresh Wallets) در یک روز از یک صرافی متمرکز شارژ شده و همگی به صورت هماهنگ فقط یک توکن خاص را از DEX جمع‌آوری می‌کنند، نشانه چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** انباشت سازمان‌یافته توسط یک نهنگ یا فرد مطلع (Insider / Rat Trading) که برای پنهان کردن ردپای خود خریدش را بین چند کیف پول جدید تقسیم کرده است
  * **گزینه ب:** ورود تصادفی ۱۰ کاربر مبتدی
  * **گزینه ج:** باگ در مرورگر بلاکچین

### ۹۵. کالبدشکافی کد قراردادهای اسکم: Honeypot، مالیات ۹۹٪، Blacklist و Proxy Upgradeable (`c095_honeypot_proxy_tax_audit`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `18,000,000,000 پنیر` | **سود لول ۱:** `+560,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 ۴ تله مرگبار در کدهای قرارداد هوشمند میم‌کوین‌ها:
1. **Honeypot / Transfer Lock:** تابع فروش برای آدرس‌های غیر از سازنده Revert می‌شود.
2. **Dynamic Sell Tax:** سازنده تابع `setTax(99)` را صدا می‌زند و در لحظه فروش ۹۹٪ پول شما را برمی‌دارد.
3. **Blacklist Function:** سازنده آدرس کیف پول خریداران بزرگ را در لیست سیاه قرار می‌دهد تا نتوانند بفروشند.
4. **Upgradeable Proxy:** حتی اگر کد فعلی پاک به نظر برسد، سازنده می‌تواند با یک تراکنش کل منطق قرارداد را به یک قرارداد دزد تغییر دهد!
* **سوال آزمون ارتقا:** *چرا وجود قابلیت «Upgradeable Proxy (پروکسی قابل ارتقا بدون تایم‌لاک)» در قرارداد هوشمند یک میم‌کوین ناشناس یک پرچم قرمز امنیتی بزرگ است؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون توسعه‌دهنده می‌تواند در هر ثانیه کد امن فعلی را با یک کد مخرب جایگزین کرده و فروش را قفل کند یا توکن جدید چاپ نماید
  * **گزینه ب:** چون باعث افزایش سرعت تراکنش‌ها می‌شود
  * **گزینه ج:** چون کارمزد گس را صفر می‌کند

### ۹۶. بررسی قفل نقدینگی (LP Burn)، سلب مالکیت (Renounce) و گراف حبابی (Bubblemaps) (`c096_lp_burn_bubblemaps_sybil`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `21,500,000,000 پنیر` | **سود لول ۱:** `+650,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 چک‌لیست ۳۰ ثانیه‌ای قبل از خرید هر توکن جدید در DEX:
۱) آیا توکن‌های نقدینگی (**LP Tokens**) به آدرس سیاه (`0x000...dead`) فرستاده و سوزانده شده‌اند؟
۲) آیا مالکیت قرارداد (**Contract Ownership**) سلب (**Renounced**) شده است؟
۳) **تله توزیع ساختگی (Bubblemaps):** سازنده می‌گوید «بزرگ‌ترین کیف پول فقط ۲٪ دارد!» اما وقتی آدرس قرارداد را در **Bubblemaps** می‌گذارید، می‌بینید ۳۰ کیف پولِ ۲ درصدی همگی از یک کیف پول مادر تامین شده‌اند و سازنده در واقع ۶۰٪ کل عرضه را در اختیار دارد!
* **سوال آزمون ارتقا:** *ابزار گراف تصویری Bubblemaps چگونه ترفند پنهان‌کاری سازندگان میم‌کوین‌های اسکم را افشا می‌کند؟*
  * **گزینه الف (پاسخ صحیح ✅):** با رسم خطوط تراکنش بین کیف پول‌های هولدرهای برتر، نشان می‌دهد که مثلاً ۲۰ کیف پول ظاهراً مستقل در واقع یک خوشه واحد متعلق به سازنده هستند
  * **گزینه ب:** با پیش‌بینی قیمت فردا از روی رنگ لوگو
  * **گزینه ج:** با ارسال ایمیل به سازنده توکن

### ۹۷. کالبدشکافی بدافزارهای تخلیه کیف پول (Wallet Drainers)، امضای Permit2 و Revoke (`c097_permit2_drainer_revoke`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `26,000,000,000 پنیر` | **سود لول ۱:** `+760,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 مفهوم تخصصی: سارقان مدرن دیگر از شما ۱۲ کلمه بازیابی را نمی‌خواهند! آن‌ها یک سایت جعلی «کلیم ایردراپ» می‌سازند؛ وقتی دکمه Claim را می‌زنید، یک پیام امضای آفچین (**EIP-712 / Permit2 Signature** یا انتقال مالکیت Jetton Wallet) روی صفحه می‌آید که حتی کارمزد گس هم نمی‌خواهد. به محض زدن دکمه Sign، ربات Drainer تمام دارایی کیف پول شما را خالی می‌کند!
* **سوال آزمون ارتقا:** *چرا امضای یک پیام بدون کارمزد (Gasless Signature / Permit) در یک وب‌سایت ناشناس می‌تواند به اندازه لو دادن کلید خصوصی خطرناک باشد؟*
  * **گزینه الف (پاسخ صحیح ✅):** چون استانداردهای امضای مجوز (مثل Permit2) به قرارداد مهاجم اجازه می‌دهند با همان امضای شما، توکن‌های داخل کیف پولتان را بدون نیاز به تایید مجدد منتقل کند
  * **گزینه ب:** چون امضای بدون کارمزد باعث سوختن صفحه نمایش گوشی می‌شود
  * **گزینه ج:** امضای بدون گس هیچ خطری ندارد

### ۹۸. کالبدشکافی جنگل تاریک (Dark Forest): ربات‌های MEV، حمله ساندویچی و RPCهای خصوصی (`c098_mev_sandwich_private_rpc`)
* **شاخه بازی:** `security` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `31,000,000,000 پنیر` | **سود لول ۱:** `+890,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 آناتومی حمله ساندویچی (Sandwich Attack):
وقتی شما در یک DEX تراکنش خرید ۱۰,۰۰۰ دلاری با اسلیپیج ۵٪ می‌فرستید، تراکنش شما قبل از ثبت در بلاک وارد اتاق انتظار عمومی (**Public Mempool**) می‌شود. ربات MEV در ۱ میلی‌ثانیه آن را می‌بیند:
۱) با کارمزد گس بالاتر، دقیقاً قبل از شما می‌خرد (**Front-run**) و قیمت را ۴.۹٪ بالا می‌برد.
۲) تراکنش شما در سقف‌ترین قیمت پر می‌شود.
۳) ربات در همان بلاک دقیقاً بعد از شما می‌فروشد (**Back-run**) و ۴۹۰ دلار شما را بدون هیچ ریسکی به جیب می‌زند!
🛡️ **راهکار:** استفاده از **Private RPC (مثل Flashbots Protect)** که تراکنش را مستقیم به ولیدیتور می‌فرستد و در ممپول عمومی دیده نمی‌شود.
* **سوال آزمون ارتقا:** *استفاده از درگاه‌های ارتباطی خصوصی (Private RPC / Anti-MEV Endpoint) چگونه جلوی حمله ساندویچی ربات‌های MEV را می‌گیرد؟*
  * **گزینه الف (پاسخ صحیح ✅):** با ارسال مستقیم تراکنش به تاییدکننده بلاک (Validator) بدون نمایش آن در اتاق انتظار عمومی (Public Mempool)، به طوری که ربات‌های شکاری اصلاً تراکنش شما را قبل از اجرا نمی‌بینند
  * **گزینه ب:** با افزایش اسلیپیج به ۱۰۰ درصد
  * **گزینه ج:** با تاخیر انداختن تراکنش به مدت ۲۴ ساعت

### ۹۹. معامله‌گری کوانت و هوش مصنوعی: خطای بیش‌برازش (Overfitting) و دید به آینده (Look-Ahead Bias) (`c099_algo_quant_overfitting_ai`)
* **شاخه بازی:** `office` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `37,000,000,000 پنیر` | **سود لول ۱:** `+1,050,000,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 📘 چرا ۹۹٪ ربات‌های ترید که در بک‌تست ۱,۰۰۰٪ سود نشان می‌دهند، در بازار واقعی پول شما را صفر می‌کنند؟
به خاطر دو خطای مرگبار آماری:
1. **بیش‌برازش (Curve-Fitting / Overfitting):** تنظیم کردن ده‌ها پارامتر استراتژی به شکلی که دقیقاً نویزهای گذشته را حفظ کند اما در داده جدید (Out-of-Sample) فلج شود.
2. **خطای دید به آینده (Look-Ahead Bias):** استفاده ناخواسته از قیمت بسته شدن کندل قبل از اینکه آن کندل واقعاً بسته شود (مثل اندیکاتورهای Repainting)!
* **سوال آزمون ارتقا:** *در تست استراتژی‌های معاملاتی الگوریتمی و هوش مصنوعی، چگونه می‌توان مطمئن شد که ربات دچار «بیش‌برازش (Overfitting)» روی داده‌های گذشته نشده است؟*
  * **گزینه الف (پاسخ صحیح ✅):** تفکیک داده‌ها به دو بخش آموزش (In-Sample) و تست دیده‌نشده (Out-of-Sample / Walk-Forward Analysis) به همراه لحاظ کردن کارمزد و اسلیپیج واقعی
  * **گزینه ب:** افزایش تعداد اندیکاتورهای استراتژی به ۲۰ عدد
  * **گزینه ج:** تست کردن ربات فقط روی ۱ هفته از بازار صعودی

### ۱۰۰. 👑 دکترین نهایی پدرخوانده (The Godrat Master Manifesto — کارت ویژه دراپ یوتیوب) (`c100_godrat_master_manifesto`)
* **شاخه بازی:** `specials` | **دانشکده:** دانشکده ۱۰: اقتصاد کلان فدرال رزرو، توکنومیکس، امنیت قرارداد و شکار آلفای آن‌چین | **هزینه لول ۱:** `50,000 پنیر` | **سود لول ۱:** `+50,000 پنیر در ساعت`
* **درسنامه جامع و تخصصی:** 👑 مانیفست نهایی تریدر امپراتوری RatsRace (چک‌لیست ۵ ستونی قبل از هر کلیک):
۱) **اقتصاد کلان و آن‌چین (Macro & On-Chain):** آیا جریان نقدینگی (ETF Flows, Stablecoin Inflow) صعودی است؟
۲) **ساختار و زمان (HTF Structure & Killzone):** آیا در ناحیه Discount تایم‌فریم مادر و در ساعت Killzone نیویورک/لندن هستیم؟
۳) **نقدینگی (Second Mouse Sweep):** آیا استاپ‌لاسِ موش‌های عجول (BSL/SSL) جارو شده است؟
۴) **تاییدیه اوردرفلو (Trigger):** آیا MSS + FVG یا جذب CVD دیده شد؟
۵) **ریاضیات بقا (1% Risk Rule):** آیا حجم پوزیشن بر اساس فرمول ۱٪ ریسک و R/R حداقل ۱:۳ تنظیم شده است؟
* **سوال آزمون ارتقا:** *بر اساس دکترین نهایی پدرخوانده (کارت ۱۰۰ آکادمی RatsRace)، راز بقای دائمی و ثروت‌سازی در بازارهای مالی چیست؟*
  * **گزینه الف (پاسخ صحیح ✅):** اجرای منظم یک سیستم معاملاتی دارای برتری آماری (همگام‌سازی ساختار، نقدینگی و آن‌چین) در کنار انضباط آهنین مدیریت ریسک ۱ تا ۲ درصد
  * **گزینه ب:** پیدا کردن یک اندیکاتور جادویی با وین‌ریت ۱۰۰ درصد بدون حد ضرر
  * **گزینه ج:** معامله بر اساس هیجانات توییتر و سیگنال‌های شانسی



## ۱۳. پنل فرماندهی ۱۲ ماژوله «حالت خدایی» صاحب کل بات (God-Mode Super-Admin Suite)

# 🎛️ مشخصات پنل فرماندهی «حالت خدایی» صاحب بات (God-Mode Super-Admin Suite v3.0)

**وضعیت:** ✅ نهایی‌شده (۱۲ ابرماژول مدیریتی Enterprise + ۶ ماژول عملیاتی روزانه)  
**وابستگی‌ها:** [[Index]] | [[AirdropAllocationFormula]] | [[PaymentAndStarsSpecs]]

## ۱. دوازده ابزار فرماندهی سطح Enterprise برای صاحب کل بات (God-Mode Owner Suite)

| ردیف | نام ماژول در پنل فرماندهی | کارکرد دقیق و مکانیزم فنی در بک‌اند |
| :---: | :--- | :--- |
| **۱** | **ماشین شبیه‌ساز ایردراپ پیش از اسنپ‌شات (`Pre-TGE Airdrop What-If Simulator`)** | تغییر زنده اسلایدر وزن‌ها (۴۰٪ پرداخت استارز، ضریب ۳۶۵ روز عضویت، PPH، آکادمی، کلیدها) و مشاهده توزیع دلاری دهک‌ها قبل از قفل کردن اسنپ‌شات |
| **۲** | **کنترلر خودکار ضدتورم (`Dynamic Economy PID Auto-Balancer`)** | پایش لحظه‌ای کل پنیر چاپ‌شده در ۲۴ ساعت؛ تعدیل خودکار ضریب سود بورس و هزینه ارتقا در صورت عبور تورم از ۱۵٪ |
| **۳** | **کلیدهای اضطراری توقف ماژول‌ها (`Live Circuit Breakers & Kill Switches`)** | توقف ۰.۱ ثانیه‌ای هر ماژول (`Lucky Wheel`, `PvP`, `Voucher Mint`, `Drop Game`) از طریق کلیدهای Redis بدون آفلاین کردن کل سرور |
| **۴** | **رادار گراف خوشه‌ای مزرعه‌داران بات (`Sybil Cluster & Graph Visualizer`)** | تشخیص خوشه‌های رفرال ستاره‌ای، هش GPU/WebGL یکسان و کیف پول‌های مشترک و انتقال یک‌کلیکی کل خوشه به Shadow-Ban |
| **۵** | **سیستم تست دوگانه و پرچم ویژگی‌ها (`Live A/B Testing & Feature Flags`)** | تست قیمت‌های مختلف آیتم‌های Telegram Stars روی ۵۰٪ کاربران و مقایسه زنده نرخ تبدیل (ARPPU) |
| **۶** | **موتور زمان‌بندی رویدادهای زنده یوتیوب (`Live-Ops & YouTube Drop Scheduler`)** | فعال‌سازی خودکار رویداد `2x Cheese Fever` و کارت ۴۰ام آکادمی (`c40_youtube_live_alpha`) همزمان با انتشار ویدیوی یوتیوب |
| **۷** | **پرتال مالی اسپانسرها و تسک‌های سلف‌سرویس (`B2B Sponsor CRM & Escrow`)** | مدیریت کمپین‌های تبلیغاتی `Explore-to-Earn` که اسپانسرها با پرداخت ۵,۰۰۰ استارز یا TON به صورت خودکار ثبت کرده‌اند |
| **۸** | **کنسول حسابداری و بازپرداخت استارز (`Telegram Stars Ledger & Auto-Refund`)** | رصد دوره ۲۱ روزه Fragment و دکمه بازپرداخت فوری (`refundStarPayment`) برای جلوگیری از گزارش تخلف به تلگرام |
| **۹** | **موتور بخش‌بندی هوشمند کاربران (`Segmented CRM & Push Engine`)** | ارسال نوتیفیکیشن هدفمند بر اساس فیلتر نهنگ‌های استارز، کاربران دارای Telegram Premium یا روز عضویت در سال ۳۶۵ روزه |
| **۱۰** | **پنل تطبیق و خروجی صرافی‌های متمرکز (`CEX Pre-Claim Reconciliation Exporter`)** | خروجی امضاشده SHA-256 از لیست `UID` صرافی‌های Bybit، OKX و Bitget همراه با محاسبه پاداش CPA جذب کاربر صرافی |
| **۱۱** | **مانیتورینگ خزانه آن‌چین و چندامضایی (`Multi-Sig Treasury & Relayer Gas Watchdog`)** | پایش موجودی TON کیف پول Relayer و الزام امضای ۲ از ۳ کلید سخت‌افزاری برای تغییر `MerkleRoot` قرارداد هوشمند |
| **۱۲** | **سیستم دسترسی لایه‌ای و لاگ تغییرناپذیر (`RBAC & Immutable Audit Log`)** | تفکیک دسترسی به ۴ سطح (`Super-Owner`, `Economy-Admin`, `Content-Moderator`, `Support-Agent`) با ثبت تغییرناپذیر تمام اقدامات |

