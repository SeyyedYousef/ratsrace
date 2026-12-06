# 🤖 راهنمای گام‌به‌گام پیاده‌سازی برای ایجنت‌های هوش مصنوعی (AI Agent Implementation Guide)

**وضعیت:** ✅ نهایی شده  
**وابستگی‌ها:** [[Index]] | [[TechStack]] | [[DatabaseSchema]] | [[ApiEndpointsSpecification]]

---

## 🎯 ماموریت ایجنت کدنویس (Agent Mission)
این سند دستورالعمل رسمی پیاده‌سازی پروژه **RatsRace** از روی مستندات پوشه `DOC` است. هر ایجنت هوش مصنوعی باید فازهای زیر را به ترتیب، با رعایت کامل متدولوژی FSD در فرانت‌اند و Clean Architecture در بک‌اند اجرا کند.

---

## 🏗️ فازبندی اجرایی و تقدم توسعه (Execution Order):

### 🔹 فاز ۱: زیرساخت داده و دیتابیس (Database Layer)
1. ایجاد فایل `docker-compose.yml` بر اساس مستند [[DockerAndDeployment]].
2. پیاده‌سازی مایگریشن‌های PostgreSQL بر اساس اسناد [[DatabaseSchema]].
3. راه‌اندازی اتصال ردیس (Redis) برای ذخیره انرژی، سشن‌ها و صف تپ‌ها.

### 🔹 فاز ۲: هسته بک‌اند (Backend Core - Clean Architecture)
1. **لایه Domain:** تعریف Entityها و تایپ‌های خالص (User, Card, Task, PvPBattle).
2. **لایه Use-Cases:**
   * سناریوی تایید احراز هویت تلگرام (`ValidateTelegramAuthUseCase`)
   * سناریوی سینک دسته‌ای تپ‌ها با الگوریتم ضدتقلب (`BatchTapSyncUseCase` مطابق [[AntiCheatEngine]])
   * سناریوی ارتقای کارت با بررسی پیش‌نیاز و آزمون تستی (`UpgradeCardWithQuizUseCase`)
3. **لایه Infrastructure:** مخازن داده با استفاده از TypeORM / Prisma یا Go sqlc.
4. **لایه Presentation:** کنترلرهای REST مطابق [[ApiEndpointsSpecification]] و سرور WebSocket نبردهای PvP.

### 🔹 فاز ۳: هسته فرانت‌اند (Frontend Core - FSD Architecture)
1. راه‌اندازی پروژه با `Vite + React 19 + TypeScript + Tailwind CSS v4`.
2. پوشه‌بندی استاندارد FSD مطابق [[TechStack]]:
   * `src/shared/`: کامپوننت‌های پایه UI، تم کدهای هگز [[ColorsAndTypography]] و صداها [[SoundAndHapticSpecs]].
   * `src/entities/`: مدل‌های داده و اینترفیس‌های API.
   * `src/features/`: اکشن‌های تپ زدن و آزمون‌های کارتی.
   * `src/widgets/`: کامپوننت‌های ترکیبی [[BottomBar]]، [[HeaderStatsWidget]]، و [[EnergyBarWidget]].
   * `src/pages/`: صفحات کامل مطابق [[00_Screens_Master_Map]].
   * `src/entities/`: مدل‌های داده و استورهای مجزای Zustand مطابق [[StateManagement_Zustand]] (رعایت قانون ایمپورت یک‌طرفه FSD).
   * `src/app/`: فقط Providerهای سراسری (`TonConnectUIProvider`, `TelegramSDKProvider`) و راه‌انداز برنامه.

### 🔹 فاز ۴: پاپ‌آپ‌ها، انیمیشن‌ها و وب۳ (Modals, Polish & Web3)
1. پیاده‌سازی پاپ‌آپ‌های ۹گانه پوشه `Frontend/Modals/`.
2. اتصال ماژول `@tonconnect/ui-react` برای اتصال کیف پول مطابق [[WalletConnectModal]].
3. اتصال کدهای آزمون‌های آکادمی بر اساس [[AllCardsCatalog]].

---

## ⚠️ قوانین طلایی کدنویسی برای ایجنت (Strict Rules):
1. **عدم استفاده از `any` در تایپ‌اسکریپت:** تمام ورودی‌ها و خروجی‌ها باید دارای تایپ مشخص اینترفیس باشند.
2. **محاسبه امنیتی در سرور:** کلاینت فرانت‌اند هرگز جواب درست سوالات را دریافت نمی‌کند و مقدار انرژی و موجودی را به سرور دیکته نمی‌کند؛ سرور خود محاسبه‌گر نهایی است.
3. **معماری تک‌صفحه‌ای با ناوبری بدون رفرش:** جابه‌جایی بین تب‌های نوار پایین باید بدون لود مجدد و با تغییر استیت صفحه در Zustand انجام شود.
