# 🗺️ نقشه کامل صفحات بازی (برگرفته از مهندسی معکوس X Empire)

**وضعیت:** ✅ نهایی شده  
**وابستگی‌ها:** [[Index]] | [[BottomBar]]

---

## 🏛️ ساختار کلان صفحات و معماری ناوبری (Screen Navigation Hierarchy)
بر اساس کالبدشکافی و مهندسی معکوس ساختار **X Empire (Musk Empire)** در مخازن گیتهاب و تحلیل رفتار کلاینت، رابط کاربری بر اساس **۵ تب اصلی در نوار ناوبری پایین (Bottom Bar)** و **زیرصفحات تخصصی هاب شهر (City Hub)** و **بخش‌های هدر (Airdrop & Leaderboard)** به شرح زیر مهندسی شده است:

```
RatsRace Full App Hierarchy
├── 0. SplashScreen                     # لودینگ ورودی با نکات تصادفی ترید
│
├── 1. Mining (Home Screen)             # تب ۱: استخراج، کاراکتر موش، تپ، انرژی
├── 2. Improve (Cards / Academy)        # تب ۲: ارتقای کارت‌ها در ۴ دسته‌بندی با آزمون
│
├── 3. City Hub (مرکز فعالیت‌های ویژه) # تب ۳: شهر زیرزمینی و دسترسی به ۵ ماژول:
│   ├── SubScreen: Investments          # بورس و سرمایه‌گذاری روزانه (Daily Combo)
│   ├── SubScreen: Negotiations (PvP)   # نبردهای مذاکره رودررو در ۵ لیگ
│   ├── SubScreen: Riddle & Rebus       # معمای متنی و معمای تصویری روزانه
│   ├── SubScreen: Lucky Wheel          # گردونه شانس پنیری
│   └── SubScreen: Avatar Skins         # کمد لباس و پوسته‌های اختصاصی موش
│
├── 4. Friends (Referral System)        # تب ۴: زیرمجموعه‌گیری، لینک دعوت و پورسانت
├── 5. Quests (Tasks & Daily Missions)  # تب ۵: تسک‌های روزانه، کدهای یوتیوب و شبکه‌ها
│
├── 6. Airdrop Hub                      # بخش هدر: اتصال والت TON، چک‌لیست شرایط و ووچر
└── 7. Leaderboard & Leagues            # بخش هدر: جدول رتبه‌بندی جهانی از برنز تا امپراتور
```

---

## 📑 فهرست تفصیلی تمام صفحات برای مطالعه:
1. [[Screen_01_Mining_Home]]: جزئیات صفحه استخراج و تپینگ
2. [[Screen_02_Improve_Upgrades]]: جزئیات ۴ تب کارت‌های ارتقا (Personal, Office, Mining, Team)
3. [[Screen_03_City_Hub]]: نقشه مرکزی شهر و ورودی‌های ۵ ماژول تعاملی
4. [[SubScreen_City_Investments]]: بورس روزانه و صندوق‌های ریسک
5. [[SubScreen_City_Negotiations]]: آرنای نبردهای دونفره PvP
6. [[SubScreen_City_RiddleAndRebus]]: معما و ریبوس تصویری روزانه
7. [[SubScreen_City_LuckyWheel]]: گردونه شانس
8. [[SubScreen_City_Avatars]]: پوسته‌ها و کمد لباس کاراکتر
9. [[Screen_04_Friends_Referral]]: سیستم دوستان و کمیسیون
10. [[Screen_05_Quests_Tasks]]: ماموریت‌ها و کدهای مخفی ویدیوها
11. [[Screen_06_Airdrop_Wallet]]: ایردراپ، ووچرها و اتصال والت
12. [[Screen_07_Leaderboard_Leagues]]: لیگ‌های رتبه‌بندی جهانی
