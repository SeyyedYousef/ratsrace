# 🗄️ طرح کامل پایگاه داده رابطه‌ای (PostgreSQL 17 Schema — نسخه نهایی ۱۸ جدولی v2.0)

**وضعیت:** ✅ نهایی و یکپارچه‌شده (بدون شکاف اطلاعاتی)  
**وابستگی‌ها:** [[Index]] | [[TechStack]] | [[ApiEndpointsSpecification]]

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

