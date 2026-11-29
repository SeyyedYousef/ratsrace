# 🐳 زیرساخت، داکر، PgBouncer و استقرار سرورها (Docker & High-Load Deployment v2.0)

**وضعیت:** ✅ نهایی‌شده (مجهز به PgBouncer و Rate-Limiting مبتنی بر JWT)  
**وابستگی‌ها:** [[Index]] | [[TechStack]] | [[DatabaseSchema]]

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
      POSTGRES_DB: justrats_db
      POSTGRES_USER: justrats_admin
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
      DATABASE_URL: postgres://justrats_admin:${DB_STRONG_PASSWORD}@postgres:5432/justrats_db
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
