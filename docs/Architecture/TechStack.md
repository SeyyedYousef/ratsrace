# 🏛️ معماری کلان و استک فنی (Tech Stack & Architecture)

**وضعیت:** ✅ نهایی شده  
**وابستگی‌ها:** [[Index]]

---

## ۱. اصول حاکم بر معماری (Guiding Principles)
پروژه **RatsRace** برای میزبانی ده‌ها میلیون کاربر همزمان طراحی شده است. از این رو تفکیک وظایف و ساختار بدون وابستگی (Decoupled) اصل بنیادین آن است:
1. **فرانت‌اند:** Feature-Sliced Design (FSD)
2. **بک‌اند:** Clean Architecture (لایه‌های Domain، Use-Cases، Infrastructure، Presentation)
3. **مخزن کد (Repository):** Monorepo منظم با پوشه‌های کاملاً تفکیک‌شده

---

## ۲. استک فرانت‌اند (Frontend Stack - FSD)
* **هسته:** React 19 + TypeScript + Vite (کامپایل سریع و سازگاری ۱۰۰٪ با کتابخانه‌های رسمی تلگرام)
* **لایه بصری/گرافیکی:** رندر هیبریدی:
  * بخش HUD و منوها با React DOM و Tailwind CSS
  * کاراکتر موش و افکت‌های تپ با **HTML5 Canvas / PixiJS** برای حفظ ۶۰ الی ۱۲۰ فریم بر ثانیه
* **مدیریت استیت:** Zustand (با رویکرد Optimistic UI برای ثبت آنی تپ‌ها در ظاهر قبل از تایید سرور)
* **پکیج‌های تلگرام:** `@telegram-apps/sdk-react` و پکیج رسمی وب۳ `@tonconnect/ui-react`

### ساختار پوشه‌های فرانت‌اند (FSD):
```
frontend/src/
├── app/          # پیکربندی، Providerها، تم، استایل‌های سراسری
├── pages/        # صفحات اصلی (Home, Cards, Empire, Tasks)
├── widgets/      # ابزارک‌های ترکیبی (BottomBar, UserHeader, EnergyBar)
├── features/     # اکشن‌های کاربر (tap-action, upgrade-card-quiz, daily-invest)
├── entities/     # مدل‌ها و وضعیت داده‌ها (user, card, quest, league)
└── shared/       # رابط کاربری عمومی (UI Kit)، API Client، ابزارها
```

---

## ۳. استک بک‌اند (Backend Stack - Clean Architecture)
* **زبان/فریم‌ورک:** **Go (Golang)** یا **Node.js (Fastify + TypeScript)** برای بالاترین سرعت پاسخ‌دهی غیرهمگام (Async I/O)
* **لایه‌بندی Clean Architecture:**
  * `Domain`: موجودیت‌های خالص (User, Card, Question, Transaction) بدون هیچ وابستگی خارجی
  * `Application / Use-Cases`: سناریوهای کاربری (UpgradeCardWithQuizUseCase, BatchTapSyncUseCase, ValidateTelegramAuthUseCase)
  * `Infrastructure`: مخازن دیتابیس (PostgreSQL)، کش (Redis)، صف (RabbitMQ/BullMQ)، کلاینت بات تلگرام
  * `Presentation`: کنترلرهای HTTP REST، وب‌سوکت برای نبردهای لایو PvP، و میدل‌ورهای ضد تقلب

---

## ۴. استراتژی دیتابیس و مدیریت بار بالا (High-Load Data Layer)
1. **Redis Cluster (لایه حافظه موقت):**
   * ذخیره انرژی جاری، سشن‌های فعال، رتبه‌بندی‌های جهانی با `ZSET (Sorted Sets)`
   * پردازش فوق‌سریع شمارنده تپ‌ها در میلی‌ثانیه
2. **صف پیام (RabbitMQ / BullMQ):**
   * بسته‌های تپ هر ۳ تا ۵ ثانیه یک‌بار از کلاینت به سرور می‌آیند، به صف فرستاده می‌شوند و به صورت دسته‌ای (Batch Write) در دیتابیس ثبت می‌شوند.
3. **PostgreSQL 17 (دیتابیس پایدار):**
   * ثبت قطعی کیف پول‌ها، دارایی‌ها، درخت لول کارت‌ها و روابط رفرال.

---

## ۵. امنیت و ضد تقلب (Anti-Cheat & Security)
* اعتبارسنجی قطعی رشته `initData` با امضای HMAC-SHA256 توکن بات تلگرام
* نرخ‌بندی درخواست‌ها (Rate Limiting) با الگوریتم Leaky Bucket
* اعتبارسنجی آزمون‌های کارت‌ها کاملاً در سمت سرور (کلاینت جواب درست را نمی‌بیند)
* محاسبه فرمول بازسازی انرژی در سرور (Zero-Trust Client Architecture)
