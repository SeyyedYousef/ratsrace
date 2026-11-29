# 📡 مشخصات کامل مسیرهای سرور و اسکریپت‌های اتمیک Redis (API & Lua Specs v2.0)

**وضعیت:** ✅ نهایی‌شده (۲۵ مسیر کامل REST/WS + اسکریپت اتمیک Lua)  
**وابستگی‌ها:** [[Index]] | [[DatabaseSchema]] | [[PaymentAndStarsSpecs]]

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

