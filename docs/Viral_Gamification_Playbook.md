# 🎮 کالبدشکافی گیتهاب و مهندسی گیمیفیکیشن X Empire و Hamster Kombat (پلی‌بوک رشد ویروسی و روانشناسی نگهداشت کاربر)

این سند تحلیلی و استراتژیک، مکمل مستند فنی `RatsRace_Ultimate_Master_Bible_v2.md` است و به صورت اختصاصی به کالبدشکافی مخازن گیتهاب، معماری کلاینت/بات و رازهای روان‌شناختی وایرال شدن دو پروژه بزرگ تلگرام یعنی [X Empire (Musk Empire)](https://www.google.com/search?q=https%3A%2F%2Fweb3.okx.com%2Flearn%2Fwhat-is-x-empire) و [Hamster Kombat](https://www.google.com/search?q=https%3A%2F%2Fwww.bitdegree.org%2Fcrypto%2Ftutorials%2Fwhat-is-hamster-kombat) می‌پردازد.

## ۱. کالبدشکافی مخازن گیتهاب (GitHub Architecture & Reverse Engineering)

بررسی مخازن اوپن‌سورس ری‌اکت و اسکریپت‌های مهندسی معکوس در گیتهاب، جزئیات فنی پشت صحنه این دو مینی‌اپ را آشکار می‌کند:

### ۱.۱. معماری کلاینت React + TypeScript در گیتهاب

در بررسی مخزن [Hamster-Kombat-Telegram-Mini-App-Clone](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fnikandr-surkov%2FHamster-Kombat-Telegram-Mini-App-Clone) و [مخازن مینی‌اپ‌های TON و تلگرام](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fnikandr-surkov)، الگوی پیاده‌سازی کلاینت شامل موارد زیر است:

* **رندر هیبریدی بدون لگ:** استفاده از `Vite + React + TypeScript + Tailwind CSS` که در آن انیمیشن‌های تپ و اعداد شناور (`Floating Numbers`) با رویدادهای `onPointerDown` مدیریت می‌شوند تا لمس چندانگشتی (Multi-Touch) روی موبایل بدون تاخیر ۳۰۰ میلی‌ثانیه‌ای کلیک مرورگر ثبت شود.

* **محاسبه لحظه‌ای PPH در کلاینت:** حلقه `setInterval` یک‌ثانیه‌ای که در هر ثانیه مقدار `profitPerHour / 3600` را به صورت اعشاری به موجودی نمایشی اضافه می‌کند تا کاربر حرکت زنده اعداد را ببیند، در حالی که سرور فقط در لحظه خرید کارت یا سینک تپ، مقدار واقعی را بر اساس اختلاف زمان (`Delta Time`) محاسبه و تایید می‌کند.

### ۱.۲. کالبدشکافی سورس‌کد ربات‌ها و کلاینت X Empire در گیتهاب

بررسی سورس‌کدهای [XEmpireBot در گیتهاب](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FAlexell%2FXEmpireBot)، [اسکریپت Tampermonkey پروژه x-empire-bot](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FSmartBotBlack%2Fx-empire-bot) و [مخزن اتومیشن مینی‌اپ‌های تلگرام](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FNimaN2D%2Ftelegram-mini-app-games-automation%2Fblob%2Fmaster%2FREADME.md) نشان می‌دهد که کلاینت اصلی **X Empire** دقیقاً چگونه کار می‌کرد و چیترها از چه راه‌هایی به آن نفوذ می‌کردند:

* **دور زدن محدودیت پلتفرم (`tgWebAppPlatform`):** همان‌طور که در مستندات [مخزن telegram-mini-app-games-automation](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FNimaN2D%2Ftelegram-mini-app-games-automation%2Fblob%2Fmaster%2FREADME.md) افشا شده، کلاینت X Empire فقط پارامتر URL آی‌فریم (`tgWebAppPlatform=weba` یا `tdesktop`) را در فرانت‌اند چک می‌کرد و کاربران با اجرای یک خط کد جاوااسکریپت (`iframe.src.replace(/(tgWebAppPlatform=)[^&]+/, "$1android")`) بازی را روی مرورگر دسکتاپ باز کرده و توکن `initData` را از تب Network استخراج می‌کردند.

* **ساختار ۵ شاخه مهارت و مذاکرات در X Empire:** در فایل کانفیگ [مخزن XEmpireBot](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FAlexell%2FXEmpireBot) مشخص است که بازی دارای ۵ لیگ مذاکره (`bronze`, `silver`, `gold`, `platina`, `diamond`) و ۳ استراتژی بوده و در صورت تساوی استراتژی‌ها، لول دو کارت مهارت `Negotiation` و `Ethics` برنده را تعیین می‌کرده است.

* **راهکار دفاعی در RatsRace:** برای بستن کامل حفره‌ای که در گیتهاب X Empire افشا شد، در **RatsRace** علاوه بر کوتاه کردن عمر توکن به ۵ دقیقه، از امضای زمان‌بندی رویدادهای لمس، چالش‌های پارامتریک سرور و کپچای نامرئی کلودفلر (Turnstile) در لحظه صدور توکن استفاده می‌شود.

## ۲. چرا Hamster Kombat به ۳۰۰ میلیون کاربر رسید؟ (آناتومی ۵ موتور وایرال)

طبق گزارش‌های تحلیلی [Gate Learn](https://www.google.com/search?q=https%3A%2F%2Fwww.gate.com%2Flearn%2Farticles%2Fhamster-kombat-a-community-driven-cryptocurrency-powering-web3-gaming-innovation%2F6797) و [SunCrypto](https://www.google.com/search?q=https%3A%2F%2Fsuncrypto.in%2Fprice%2Fhamster_kombat)، همستر کامبت ظرف ۸۱ روز به ۲۳۹ میلیون کاربر رسید. راز این رشد در ۵ حلقه روان‌شناختی نهفته بود که فراتر از تپ زدن ساده عمل می‌کردند:

| موتور گیمیفیکیشن در Hamster Kombat | مکانیزم دقیق اجرا | چرا باعث انفجار کاربران شد؟ (تحلیل روان‌شناختی) | 
| ----- | ----- | ----- | 
| **۱. تغییر نقش کاربر از «کارگر تپ‌زن» به «مدیرعامل صرافی» (CEO Narrative)** | کاربر به جای جمع کردن سکه بی‌هدف، مدیرعامل یک صرافی کریپتو بود که روی بازاریابی، مجوزهای حقوقی و امنیت سرمایه‌گذاری می‌کرد | ایجاد **حس مالکیت و جایگاه اجتماعی (Status & Ownership)**؛ کاربران اسکرین‌شات PPH خود را به عنوان رزومه مدیریتی در گروه‌ها به رخ می‌کشیدند ([Mind Studios](https://www.google.com/search?q=https%3A%2F%2Fgames.themindstudios.com%2Fpost%2Fmarketing-a-game-for-telegram%2F)) | 
| **۲. کمبوی مخفی روزانه ۵ میلیون سکه‌ای (Daily Combo)** | هر روز ۳ کارت از میان ده‌ها کارت به عنوان کمبوی مخفی انتخاب می‌شدند؛ هیچ علامتی روی کارت‌ها نبود و نفر اول با آزمون و خطا پیدایشان می‌کرد | ایجاد **موتور جستجوی اجتماعی (Social Search Loop)**؛ میلیون‌ها نفر هر روز در یوتیوب، توییتر و تلگرام عبارت «کمبوی امروز» را سرچ می‌کردند و تولیدکنندگان محتوا رایگان برای بازی تبلیغ می‌ساختند ([Bitget Academy](https://www.google.com/search?q=https%3A%2F%2Fwww.bitget.com%2Facademy%2Ftoday-hamster-kombat-daily-combo-cards-for-september-16-2024)) | 
| **۳. کد مورس روزانه با صفحه قرمز (Daily Cipher)** | با زدن دکمه مخفی، پس‌زمینه قرمز می‌شد و کاربر با نقطه (`.`) و خط تیره (`-`) یک اصطلاح ۵ حرفی کریپتو (مثل `DUROV` یا `BTC`) را وارد می‌کرد | ترکیب **حس کشف راز (Mystery)** و پاداش فوری ۱ میلیون سکه‌ای بدون نیاز به سرمایه اولیه که به کاربران تازه‌وارد اجازه می‌داد سریع رشد کنند ([BitDegree](https://www.google.com/search?q=https%3A%2F%2Fwww.bitdegree.org%2Fcrypto%2Ftutorials%2Fwhat-is-hamster-kombat)) | 
| **۴. مینی‌گیم پازل کلید طلایی (Candle Sliding Puzzle)** | یک پازل ۶۰ ثانیه‌ای حرکت دادن کندل‌های سبز و قرمز بازار برای خارج کردن یک **کلید طلایی (Golden Key)** با کول‌داون در صورت شکست | معرفی یک **ارز کمیاب مهارتی (Skill-Gated Scarcity)** که با ربات‌های اتوکلیکر قابل جمع‌آوری نبود و استرس شیرین تایمر ۶۰ ثانیه‌ای ایجاد می‌کرد ([Bitget Mini-Game Guide](https://www.google.com/search?q=https%3A%2F%2Fwww.bitget.com%2Facademy%2Ftoday-hamster-kombat-mini-game-september-18-2024)) | 
| **۵. کارت‌های زمان‌دار و قفل رفرال (FOMO & Viral Gates)** | قوی‌ترین کارت‌های تب `Specials` فقط ۲۴ ساعت مهلت خرید داشتند و پیش‌نیاز باز شدنشان دعوت ۱ تا ۳ دوست جدید بود | استفاده از **ترس جا ماندن (FOMO)**؛ کاربر برای از دست ندادن کارتی که هرگز تکرار نمی‌شود، در همان لحظه به ۳ دوست خود در تلگرام پیام می‌داد | 

## ۳. چرا X Empire توانست گیم‌پلی عمیق‌تر و اقتصاد سالم‌تری بسازد؟

در حالی که همستر کامبت پس از ایردراپ به دلیل نبود مکانیک‌های ضدتورمی با [ریزش ۸۶ درصدی کاربران](https://www.google.com/search?q=https%3A%2F%2Fcoinmarketcap.com%2Facademy%2Farticle%2Fhamster-kombat-faces-dramatic-user-decline-as-paws-mini-app-gains-traction) مواجه شد، بازی [X Empire](https://www.google.com/search?q=https%3A%2F%2Fwww.kucoin.com%2Fen-au%2Flearn%2Fcrypto%2Fwhat-is-musk-empire-telegram-game-and-how-to-place) شش مکانیک اقتصادی و وایرال اضافه کرد که مستقیماً در **RatsRace** پیاده‌سازی شده‌اند:

1. **موتور تولید محتوای ویروسی (`Hype Zone`):**
   طبق گزارش [OKX Web3 Learn](https://www.google.com/search?q=https%3A%2F%2Fweb3.okx.com%2Flearn%2Fwhat-is-x-empire)، بخش `Hype Zone` در تب `City` به هر کاربری که درباره بازی در **YouTube، TikTok یا Instagram** ویدیو منتشر می‌کرد، بر اساس تعداد بازدید از **۲.۴ میلیون سکه (برای ۱۰۰ بازدید)** تا **۱ میلیارد سکه (برای ۱ میلیون بازدید)** پاداش می‌داد. این یعنی صدها هزار اینفلوئنسر خرد بدون دریافت حتی ۱ دلار بودجه تبلیغاتی، شبکه‌های اجتماعی را پر از ویدیوهای بازی کردند.

2. **توکن‌سوزی روزانه حساب‌های غیرفعال (`30-Day Inactivity Burn`):**
   طبق گزارش [Decrypt](https://www.google.com/search?q=https%3A%2F%2Fdecrypt.co%2F247045%2Ftelegram-game-x-empire-burn-inactive-users-coins-airdrop)، تیم X Empire قانونی وضع کرد که اگر کاربری ۳۰ روز وارد بازی نشود، سکه‌های او روزانه سوزانده شده و بین بازیکنان فعال تقسیم می‌شود. این مکانیزم هم تورم کل را مهار کرد و هم نرخ بازگشت (Retention) را به اوج رساند.

3. **دو نوبت معمای روزانه (`Riddle of the Day` + `Rebus of the Day`):**
   طبق مستندات [KuCoin News](https://www.google.com/search?q=https%3A%2F%2Fwww.kucoin.com%2Fnews%2Farticles%2Fx-empire-daily-combo-riddle-and-rebus-of-the-day-answers-for-september-14-2024)، بازی به جای یک معما، دو معمای متنی و تصویری با ساعات ریست متفاوت (یکی صبح و یکی شب) داشت تا کاربر به جای ۱ بار، حداقل ۲ بار در روز وارد اپلیکیشن شود.

4. **جعبه‌های شانس وابسته به فعالیت (`Daily Lucky Boxes`):**
   از ۲۳ آگوست ۲۰۲۴، بازی [جعبه شانس روزانه را در تب City فعال کرد](https://www.google.com/search?q=https%3A%2F%2Fwww.kucoin.com%2Fnews%2Farticles%2Fx-empire-daily-combo-riddle-and-rebus-of-the-day-solutions-for-august-26-2024) که فقط با تکمیل تسک‌های روزانه (دیدن ۲ ویدیوی یوتیوب، رسیدن به سقف تپ روزانه و ارتقای ۵ کارت) باز می‌شد.

5. **نبردهای مذاکره با توکن‌سوزی (`Negotiations PvP`):**
   برخلاف بازی‌های کلیکی یک‌نفره، بخش مذاکرات در X Empire یک سینک (Sink) واقعی برای سوزاندن سکه‌های اضافی در گردش ایجاد کرد.

6. **پیش‌بازار ووچرهای NFT در Getgems و فاز اسپرینت (`Chill Phase`):**
   عرضه ووچرهای ۶۹,۰۰۰ توکنی در [مارکت‌پلیس Getgems](https://www.google.com/search?q=https%3A%2F%2Fgetgems.io%2Fx-empire) بیش از ۱.۳ میلیون دلار حجم معاملات پیش از لیستینگ ایجاد کرد و سپس اجرای [فاز دو هفته‌ای Chill Phase](https://www.google.com/search?q=https%3A%2F%2Fdecrypt.co%2F286977%2Fx-empire-ends-telegram-gameplay-airdrop) با ریست کردن موقت پیشرفت‌ها برای ۵٪ توکن اضافی، هیجان رقابت را در هفته آخر زنده نگه داشت.

## ۴. ماتریس اجرایی گیمیفیکیشن ۲۴ ساعته در RatsRace (چگونه کاربر را ۴ بار در روز به بازی و یوتیوب بکشانیم؟)

برای اینکه یک کاربر معمولی در طول شبانه‌روز **حداقل ۴ بار** وارد مینی‌اپ **RatsRace** شود و همزمان کانال یوتیوب شما را دنبال کند، چرخه زمانی رویدادهای روزانه باید به شکل زیر تنظیم شود:

| ساعت (به وقت UTC) | رویداد گیمیفیکیشن | کانال درگیرکننده | هدف اقتصادی و رفتاری | 
| ----- | ----- | ----- | ----- | 
| **۰۰:۰۰ UTC** | ریست **تالار بورس روزانه (`Investments`)** و تقویم **استریک ۳۰ روزه** | مینی‌اپ + کانال تلگرام | اولین ورود روزانه؛ سرمایه‌گذاری در ۳ صندوق و دریافت جایزه استریک | 
| **۰۸:۰۰ UTC** | انتشار **معمای متنی روز (`Riddle of the Day`)** + بوستر رایگان نوبت صبح | گروه‌های کامیونیتی | دومین ورود روزانه؛ حل معما و خالی کردن سود آفلاین ۳ ساعته اول (با تبلیغ [AdsGram](https://www.google.com/search?q=https%3A%2F%2Fadsgram.ai%2F)) | 
| **۱۴:۰۰ UTC** | انتشار **ویدیوی یوتیوب روزانه** حاوی **کد مخفی (`YouTube Secret Code`)** و سرنخ **کد مورس (`Sewer Morse Cipher`)** | **کانال یوتیوب شما** | سومین ورود روزانه؛ هدایت مستقیم صدها هزار کاربر از تلگرام به ویدیوی جدید یوتیوب برای برداشتن کد مخفی و باز کردن `Daily Lucky Box` | 
| **۱۹:۰۰ UTC** | انتشار **معمای تصویری (`Rebus of the Day`)** + شروع **تورنمنت شبانه نبردهای PvP** و پازل **کلید طلایی (`Vault Key Puzzle`)** | مینی‌اپ + استوری تلگرام | چهارمین ورود روزانه در ساعات پیک شب؛ سوزاندن ۵٪ پنیرها در نبردهای PvP و اشتراک‌گذاری بردها با `shareToStory` | 

## ۵. فرمول طلایی استفاده از اهرم یوتیوب شما در RatsRace

از آنجا که شما صاحب یک رسانه بزرگ یوتیوب در حوزه هوش مصنوعی و تکنولوژی هستید، می‌توانید از ۳ تکنیک اختصاصی که هیچ پروژه دیگری توان اجرای آن را ندارد استفاده کنید:

1. **کارت‌های ویژه رویداد زنده یوتیوب (`Live YouTube Drop Cards`):**
   در تب `Specials` کارت‌هایی قرار دهید که فقط برای **۲ ساعت** پس از انتشار ویدیوی جدید شما در یوتیوب فعال هستند و رمز باز کردن قفل آن‌ها در دقیقه تصادفی داخل همان ویدیو نمایش داده می‌شود. این کار الگوریتم یوتیوب را به دلیل **نرخ کلیک (CTR) و ماندگاری (Retention) فوق‌العاده بالا در ساعت اول انتشار** وادار به وایرال کردن ویدیو در اکسپلور جهانی می‌کند.

2. **تورنمنت هفتگی استودیو هایپ (`Rat Hype Studio Weekly Jackpot`):**
   به جای اینکه فقط توکن بازی بدهید، هر هفته به ۱۰ نفری که ویدیوهای Shorts/Reels آن‌ها درباره RatsRace بیشترین بازدید را گرفته است، از محل درآمد تبلیغات [AdsGram](https://www.google.com/search?q=https%3A%2F%2Fadsgram.ai%2F) و [Telegram Stars](https://www.google.com/search?q=https%3A%2F%2Fstarsearn.com%2Fguides%2Fhow-to-earn-money-telegram-mini-apps) جوایز نقدی TON یا USDT بدهید و نام برندگان را در ویدیوی یوتیوب خودتان اعلام کنید.

3. **ربات هوش مصنوعی تریدر داخل بازی (`AI Rat Oracle`):**
   با توجه به تخصص شما در تست هوش مصنوعی، در لول ۵ به بالا یک ویجت دستیار هوش مصنوعی واقعی به نام **«اوراکل موش هوش مصنوعی (AI Rat Oracle)»** اضافه کنید که روزانه خلاصه وضعیت واقعی بازار و اخبار تکنولوژی را به زبان طنز موشی تحلیل می‌کند؛ این ویژگی مینی‌اپ شما را از یک بازی کلیکی ساده به یک **ابزار کاربردی روزانه (Daily Utility App)** تبدیل می‌کند که کاربران حتی سال‌ها بعد از ایردراپ هم هر روز بازش می‌کنند.

## ۶. کالبدشکافی ۶ ایردراپ بزرگ دیگر (Notcoin, Major, DOGS, PAWS, Catizen, Blum) و ۱۰ قابلیت نسل سوم در RatsRace

| پروژه مرجع | مکانیک کلیدی و نوآوری اصلی | پیاده‌سازی مستقیم در RatsRace v3.0 | 
| ----- | ----- | ----- | 
| [**Notcoin (\$NOT)**](https://www.google.com/search?q=https%3A%2F%2Fpintu.co.id%2Fen%2Facademy%2Fpost%2Fwhat-is-notcoin) | مدل تبلیغاتی B2B (`Explore-to-Earn`) و تشکیل خودکار `Squads` برای کانال‌های تلگرام | پرتال سلف‌سرویس ثبت تسک با پرداخت ۵,۰۰۰ استارز/TON و ساخت خودکار سندیکا با وارد کردن `@Channel` | 
| [**Major (\$MAJOR)**](https://www.google.com/search?q=https%3A%2F%2Fwww.bitget.com%2Fprice%2Fmajor) | خرید جایگاه اجتماعی و رأی دادن با [Telegram Stars](https://www.google.com/search?q=https%3A%2F%2Fmystars.tg%2Fblog%2Fpay-telegram-mini-apps-with-stars) در لیدربورد جهانی | دکمه `[ ⭐ حمایت با استارز (Star Vote Boost) ]` در لیدربورد بازیکنان و سندیکاها | 
| [**DOGS**](https://www.google.com/search?q=https%3A%2F%2Fmedium.com%2Fcoinmonks%2Ftelegram-airdrops-that-will-pay-you-to-own-a-telegram-account-bafa88dc23c9) **و [PAWS](https://www.google.com/search?q=https%3A%2F%2Fblog.mexc.com%2Fcrypto-knowledge%2Fwhat-is-paws%2F)** | اسکنر سن اکانت تلگرام (`Account Age`) و پاداش وفاداری در بدو ورود | اسکنر استوری‌وار سن اکانت تلگرام + ضریب روز عضویت در تقویم ۳۶۵ روزه سال (`Day 1 = 2.50x` در برابر `Day 90 = 2.13x`) | 
| [**Catizen (\$CATI)**](https://www.google.com/search?q=https%3A%2F%2Fdecrypt.co%2F250506%2Fcatizens-cati-token-lists-on-multiple-exchanges) | ۳۰ میلیون دلار درآمد پیش از TGE + استیکینگ `Launchpool` و چک‌این آن‌چین | استخر استیکینگ ۳۰ روزه `Cheese Launchpool` + فروشگاه ۱۲ گانه VIP استارز با ضریب ۳ برابری ایردراپ برای نهنگ‌ها | 
| [**Blum**](https://www.google.com/search?q=https%3A%2F%2Fwww.gate.com%2Flearn%2Farticles%2Fan-overview-of-the-promising-project-blum%2F4357) | مینی‌گیم آرکید ۳۰ ثانیه‌ای [Drop Game](https://www.google.com/search?q=https%3A%2F%2Fbitpinas.com%2Flearn-how-to-guides%2Fblum-drop-game-telegram-airdrop%2F) (شکار آیتم‌های در حال سقوط و پرهیز از بمب) | مینی‌گیم آرکید `Cheese Drop Catcher` (شکار پنیر طلایی، ساعت انجماد زمان و دوری از تله‌موش انفجاری) | 
| [**Bybit / OKX CEX Pre-Claim**](https://www.google.com/search?q=https%3A%2F%2Fwww.bybit.com%2Fen%2Flearn%2Fbybit-guide%2Fhow-to-use-bybit-telegram-mini-app) | برداشت مستقیم و بدون گس به `UID` صرافی متمرکز ۴۸ ساعت قبل از لیستینگ | فرم ثبت `UID` صرافی در تب ایردراپ برای حذف بار ترافیکی شبکه و دریافت پاداش CPA جذب کاربر از صرافی‌ها | 
