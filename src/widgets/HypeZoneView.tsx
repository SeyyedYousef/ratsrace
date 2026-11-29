import React, { useState, useMemo, useEffect } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { GoldCoinIcon } from './HeaderStatsWidget';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import {
  HYPE_VIEW_TIERS,
  HypePlatform,
  HypeSubmissionRecord,
  calculateHypeMaxReward,
  calculateHypeTierReward,
  detectHypePlatformFromUrl,
  validateHypeContentUrl,
  generateHypeVerificationCode,
  loadHypeSubmissionsFromStorage,
  saveHypeSubmissionsToStorage,
} from '../shared/lib/hypeZoneEngine';
import { syncHypeSubmissionToFirestore } from '../shared/lib/firebaseClient';

interface HypeZoneViewProps {
  onBackToCity: () => void;
}

/**
 * Crisp SVG App Icons for TikTok, YouTube, and Instagram
 * Matching the exact 3 rounded-square social icons in the X Empire Hype Zone screenshot.
 */
export const TikTokAppIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <rect width="48" height="48" rx="11" fill="#0B0E14" />
    {/* Cyan glitch layer */}
    <path
      d="M28.2 12.5c.7 3.2 2.9 5.5 6.1 6v4.1c-2.2 0-4.1-.7-5.8-1.9v8.4c0 4.8-3.9 8.6-8.7 8.6-4.8 0-8.6-3.8-8.6-8.6 0-4.8 3.8-8.6 8.6-8.6.5 0 1 .1 1.5.2v4.3c-.5-.2-1-.3-1.5-.3-2.5 0-4.5 2-4.5 4.4 0 2.5 2 4.5 4.5 4.5 2.5 0 4.6-2 4.6-4.5V12.5h3.8z"
      fill="#25F4EE"
      transform="translate(-1.1, -0.9)"
    />
    {/* Red-magenta glitch layer */}
    <path
      d="M28.2 12.5c.7 3.2 2.9 5.5 6.1 6v4.1c-2.2 0-4.1-.7-5.8-1.9v8.4c0 4.8-3.9 8.6-8.7 8.6-4.8 0-8.6-3.8-8.6-8.6 0-4.8 3.8-8.6 8.6-8.6.5 0 1 .1 1.5.2v4.3c-.5-.2-1-.3-1.5-.3-2.5 0-4.5 2-4.5 4.4 0 2.5 2 4.5 4.5 4.5 2.5 0 4.6-2 4.6-4.5V12.5h3.8z"
      fill="#FE2C55"
      transform="translate(1.1, 0.9)"
    />
    {/* Crisp white foreground note */}
    <path
      d="M28.2 12.5c.7 3.2 2.9 5.5 6.1 6v4.1c-2.2 0-4.1-.7-5.8-1.9v8.4c0 4.8-3.9 8.6-8.7 8.6-4.8 0-8.6-3.8-8.6-8.6 0-4.8 3.8-8.6 8.6-8.6.5 0 1 .1 1.5.2v4.3c-.5-.2-1-.3-1.5-.3-2.5 0-4.5 2-4.5 4.4 0 2.5 2 4.5 4.5 4.5 2.5 0 4.6-2 4.6-4.5V12.5h3.8z"
      fill="#FFFFFF"
    />
  </svg>
);

export const YouTubeAppIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <rect width="48" height="48" rx="11" fill="#FF1A00" />
    <polygon points="19.5,16 19.5,32 32.5,24" fill="#FFFFFF" />
  </svg>
);

export const InstagramAppIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="igGradHype" cx="30%" cy="107%" r="125%">
        <stop offset="0%" stopColor="#FDF497" />
        <stop offset="8%" stopColor="#FDF497" />
        <stop offset="45%" stopColor="#FD5949" />
        <stop offset="65%" stopColor="#D6249F" />
        <stop offset="95%" stopColor="#285AEB" />
      </radialGradient>
    </defs>
    <rect width="48" height="48" rx="11" fill="url(#igGradHype)" />
    <rect
      x="11.5"
      y="11.5"
      width="25"
      height="25"
      rx="7"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.8"
    />
    <circle
      cx="24"
      cy="24"
      r="5.8"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.8"
    />
    <circle cx="31.3" cy="16.7" r="1.7" fill="#FFFFFF" />
  </svg>
);

export const HypeZoneView: React.FC<HypeZoneViewProps> = () => {
  const {
    telegramId,
    username,
    characterLevel,
    profitPerHour,
    soundEnabled,
    hapticsEnabled,
    addToast,
  } = useGameStore();

  const [showAddContentModal, setShowAddContentModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<HypePlatform>('youtube');
  const [contentUrl, setContentUrl] = useState('');
  const [selectedTierIdx, setSelectedTierIdx] = useState<number | null>(null);
  const [checkedViewsValid, setCheckedViewsValid] = useState(false);
  const [checkedCodeIncluded, setCheckedCodeIncluded] = useState(false);
  const [checkedDataWarning, setCheckedDataWarning] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [submissions, setSubmissions] = useState<HypeSubmissionRecord[]>(() =>
    loadHypeSubmissionsFromStorage()
  );

  useEffect(() => {
    const tid = telegramId || 918273645;
    fetch(`/api/hype/submissions?telegramId=${encodeURIComponent(String(tid))}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.submissions) && data.submissions.length > 0) {
          setSubmissions((prev) => {
            const byId = new Map<string, HypeSubmissionRecord>();
            for (const item of prev) byId.set(item.id, item);
            for (const srv of data.submissions as HypeSubmissionRecord[]) byId.set(srv.id, srv);
            return Array.from(byId.values()).sort((a, b) => b.submittedAt - a.submittedAt);
          });
        }
      })
      .catch(() => {});
  }, [telegramId]);

  useEffect(() => {
    saveHypeSubmissionsToStorage(submissions);
  }, [submissions]);

  const maxHeroReward = useMemo(
    () => calculateHypeMaxReward(characterLevel, profitPerHour),
    [characterLevel, profitPerHour]
  );

  const verificationCode = useMemo(
    () => generateHypeVerificationCode(telegramId, characterLevel),
    [telegramId, characterLevel]
  );

  const handleCopyVerificationCode = async (e: React.MouseEvent) => {
    e.stopPropagation();
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(verificationCode);
      }
    } catch {
      // Fallback handled silently
    }
    addToast('کد اختصاصی کپی شد', `کد ${verificationCode} را در توضیحات ویدیو قرار دهید.`, 'success');
  };

  const handleOpenAddModalForPlatform = (platform?: HypePlatform) => {
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    if (platform) {
      setSelectedPlatform(platform);
    }
    setFormError(null);
    setShowAddContentModal(true);
  };

  const handleUrlInputChange = (val: string) => {
    setContentUrl(val);
    setFormError(null);
    if (val.trim().length > 4) {
      const detected = detectHypePlatformFromUrl(val, selectedPlatform);
      setSelectedPlatform(detected);
    }
  };

  const handleSubmitContent = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateHypeContentUrl(contentUrl);
    if (!check.valid) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      setFormError(check.errorFa || 'لطفاً لینک به محتوای خود را وارد کنید.');
      return;
    }

    if (selectedTierIdx === null) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      setFormError('لطفاً تعداد بازدیدهای ویدیوی خود را انتخاب کنید.');
      return;
    }

    if (!checkedViewsValid || !checkedCodeIncluded || !checkedDataWarning) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      setFormError('لطفاً هر سه گزینه تأییدیه را تیک بزنید.');
      return;
    }

    const chosenTier = HYPE_VIEW_TIERS[selectedTierIdx] || HYPE_VIEW_TIERS[0];
    const platform = detectHypePlatformFromUrl(check.normalizedUrl, selectedPlatform);
    const { tier, rewardCoins } = calculateHypeTierReward(
      chosenTier.minViews,
      characterLevel,
      profitPerHour
    );

    playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);

    const newRecord: HypeSubmissionRecord = {
      id: `hype_${Date.now()}`,
      telegramId,
      username: username ? `@${username.replace(/^@/, '')}` : `@User_${telegramId}`,
      url: check.normalizedUrl,
      platform,
      views: tier.minViews,
      tierId: tier.id,
      tierLabelFa: tier.labelFa,
      rewardDisplay: tier.rewardDisplay,
      rewardCoins,
      verificationCode,
      submittedAt: Date.now(),
      status: 'pending',
    };

    setSubmissions((prev) => [newRecord, ...prev]);

    fetch('/api/hype/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRecord),
    }).catch(() => {});

    void syncHypeSubmissionToFirestore({
      id: newRecord.id,
      telegramId: newRecord.telegramId || 0,
      username: newRecord.username || '@JustRatsUser',
      platform: newRecord.platform,
      videoUrl: newRecord.url,
      verificationCode: newRecord.verificationCode,
      claimedViews: newRecord.views,
      rewardCoins: newRecord.rewardCoins,
      status: 'pending',
      submittedAt: newRecord.submittedAt,
    }).catch(() => {});

    setContentUrl('');
    setSelectedTierIdx(null);
    setCheckedViewsValid(false);
    setCheckedCodeIncluded(false);
    setCheckedDataWarning(false);
    setFormError(null);
    setShowAddContentModal(false);

    addToast(
      'ویدیو در صف تایید مدیر ثبت شد ⏳',
      `پس از بررسی کد اختصاصی (${verificationCode}) توسط مدیر، پاداش ${tier.rewardDisplay} سکه واریز می‌شود.`,
      'levelup'
    );
  };

  return (
    <div
      dir="rtl"
      data-testid="hype-zone-view"
      className="relative w-full h-full overflow-y-auto pb-28 bg-[#1C273C] text-white select-none"
    >
      {/* Top subtle radial lighting matching X Empire's Hype Zone backdrop */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-40"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(56, 151, 240, 0.22) 0%, rgba(28, 39, 60, 0) 75%)',
        }}
      />

      {/* Main Centered Hype Zone Content (Exact X Empire Layout) */}
      <div className="relative z-10 px-5 pt-20 pb-8 flex flex-col items-center text-center">
        {/* Title: منطقه هیجان */}
        <h1 className="text-[26px] font-black text-white tracking-tight leading-snug">
          منطقه هیجان
        </h1>

        {/* Subtitle */}
        <p className="mt-5 text-[13px] font-bold text-[#94A3B8]">
          به دیگران درباره امپراتوری ما بگویید و تا
        </p>

        {/* Huge Golden Number + Coin Icon on the right (matching reference 82,057,800,000 🪙) */}
        <div
          dir="ltr"
          data-testid="hype-max-reward-display"
          className="mt-1.5 flex items-center justify-center gap-2"
        >
          <span className="text-[24px] sm:text-[26px] font-black text-[#FCD34D] tabular-nums tracking-tight drop-shadow-[0_2px_10px_rgba(251,191,36,0.22)]">
            {maxHeroReward.toLocaleString('en-US')}
          </span>
          <GoldCoinIcon className="w-6 h-6 shrink-0" />
        </div>

        {/* 3 Social Platform App Icons: Left=TikTok, Center=YouTube, Right=Instagram */}
        <div
          dir="ltr"
          className="mt-7 flex items-center justify-center gap-3.5"
          data-testid="hype-platform-icons"
        >
          <button
            type="button"
            aria-label="ثبت ویدیوی TikTok"
            onClick={() => handleOpenAddModalForPlatform('tiktok')}
            className="rounded-[11px] shadow-md hover:scale-105 active:scale-95 transition-transform focus:outline-none"
          >
            <TikTokAppIcon className="w-11 h-11" />
          </button>

          <button
            type="button"
            aria-label="ثبت ویدیوی YouTube"
            onClick={() => handleOpenAddModalForPlatform('youtube')}
            className="rounded-[11px] shadow-md hover:scale-105 active:scale-95 transition-transform focus:outline-none"
          >
            <YouTubeAppIcon className="w-11 h-11" />
          </button>

          <button
            type="button"
            aria-label="ثبت ویدیوی Instagram"
            onClick={() => handleOpenAddModalForPlatform('instagram')}
            className="rounded-[11px] shadow-md hover:scale-105 active:scale-95 transition-transform focus:outline-none"
          >
            <InstagramAppIcon className="w-11 h-11" />
          </button>
        </div>

        {/* User Unique Verification Code Pill Card */}
        <div className="mt-6 w-full max-w-[290px] rounded-2xl bg-[#151F30]/90 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="text-right min-w-0">
            <div className="text-[10.5px] font-bold text-[#94A3B8]">
              کد اختصاصی کپشن ویدیوی شما:
            </div>
            <div dir="ltr" className="text-[13px] font-black font-mono text-amber-300 truncate">
              {verificationCode}
            </div>
          </div>
          <button
            type="button"
            data-testid="hype-copy-code-btn"
            onClick={handleCopyVerificationCode}
            className="px-3 py-1.5 rounded-xl bg-[#2C3A52] hover:bg-[#364763] text-white text-[11px] font-extrabold shrink-0 active:scale-95 transition"
          >
            کپی کد 📋
          </button>
        </div>

        {/* Primary Action Pill CTA: + اضافه کردن محتوا و کسب درآمد */}
        <div className="mt-5 w-full flex justify-center">
          <button
            type="button"
            data-testid="hype-add-content-btn"
            onClick={() => handleOpenAddModalForPlatform()}
            className="w-full max-w-[236px] py-3 px-5 rounded-full bg-gradient-to-b from-[#4BA7FF] to-[#2B88E6] hover:from-[#5BB0FF] hover:to-[#3290EE] active:scale-[0.98] text-white font-black text-[12.5px] shadow-[0_6px_20px_rgba(43,136,230,0.38)] transition flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span className="text-sm leading-none font-bold">+</span>
            <span>اضافه کردن محتوا و کسب درآمد</span>
          </button>
        </div>

        {/* Secondary Pill Button: قوانین (?) */}
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            data-testid="hype-rules-btn"
            onClick={() => {
              playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
              setShowRulesModal(true);
            }}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#2C3A52] hover:bg-[#364763] active:scale-95 text-xs font-bold text-slate-200 transition whitespace-nowrap"
          >
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full border border-slate-300/75 text-[10px] text-slate-200 leading-none">
              ?
            </span>
            <span>قوانین</span>
          </button>
        </div>

        {/* Submitted Content History Section */}
        {submissions.length > 0 && (
          <div
            data-testid="hype-submissions-list"
            className="mt-8 w-full max-w-sm text-right space-y-2.5"
          >
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black text-slate-200">
                ویدیوهای ثبت‌شده ({submissions.length})
              </span>
              <span className="text-[11px] font-bold text-amber-300">
                بررسی توسط مدیر بات
              </span>
            </div>

            <div className="space-y-2">
              {submissions.map((item) => {
                const statusBadge =
                  item.status === 'approved'
                    ? { label: 'تایید و واریز شد ✓', cls: 'text-emerald-400' }
                    : item.status === 'rejected'
                      ? { label: 'رد شده ✕', cls: 'text-rose-400' }
                      : { label: 'در انتظار تایید مدیر ⏳', cls: 'text-amber-300' };
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#151F30] border border-white/10"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0">
                        {item.platform === 'tiktok' && <TikTokAppIcon className="w-9 h-9" />}
                        {item.platform === 'youtube' && <YouTubeAppIcon className="w-9 h-9" />}
                        {item.platform === 'instagram' && <InstagramAppIcon className="w-9 h-9" />}
                      </div>
                      <div className="min-w-0 text-right">
                        <div className="text-xs font-extrabold text-white truncate max-w-[165px]" dir="ltr">
                          {item.url}
                        </div>
                        <div className="text-[10.5px] text-slate-400 mt-0.5">
                          {item.tierLabelFa} · کد <span dir="ltr">{item.verificationCode}</span>
                        </div>
                        <div className={`text-[10px] font-black mt-0.5 ${statusBadge.cls}`}>
                          {statusBadge.label}
                        </div>
                      </div>
                    </div>

                    <div
                      dir="ltr"
                      className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-black tabular-nums"
                    >
                      <span>{item.rewardDisplay || '3.9B+'}</span>
                      <GoldCoinIcon className="w-3.5 h-3.5" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          SCREEN / MODAL 1: افزودن لینک برای تایید (Exact 1-to-1 Match to image_f60e98f1.png)
          - Title: افزودن لینک برای تایید + top-right X close button
          - Slate Card (#2C3A52):
            * لینک به محتوای شما + Dark Input Box (#192338)
            * تعداد بازدیدها: + 8 Right-Aligned Radio Rows (100-999 up to +1M)
            * 3 Confirmation Checkboxes separated by horizontal dividers
          - Full-width bottom blue pill button: ثبت کردن
         ===================================================================== */}
      {showAddContentModal && (
        <div
          data-testid="hype-add-modal"
          className="fixed inset-0 z-50 bg-[#1C273C] overflow-y-auto px-4 pt-4 pb-8 flex flex-col items-center"
        >
          {/* Top Header Row with Close X on the Right and Centered Title */}
          <div className="relative w-full max-w-[370px] pt-2 pb-4 flex items-center justify-center">
            <button
              type="button"
              aria-label="بستن"
              data-testid="hype-add-close-btn"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                setShowAddContentModal(false);
              }}
              className="absolute right-0 top-1 p-1.5 text-slate-400 hover:text-white transition"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h2 className="text-[22px] font-black text-white tracking-tight text-center mt-2">
              افزودن لینک برای تایید
            </h2>
          </div>

          {/* Main Slate Container Card (#2B384E) */}
          <form
            onSubmit={handleSubmitContent}
            className="w-full max-w-[370px] flex flex-col items-center"
          >
            <div className="w-full rounded-2xl bg-[#2B384E] px-4 py-4 shadow-xl">
              {/* 1. Link Input Section */}
              <div className="w-full">
                <label
                  htmlFor="hype-content-url-input"
                  className="block text-left text-[13px] font-bold text-[#94A3B8] mb-2"
                >
                  لینک به محتوای شما
                </label>
                <input
                  id="hype-content-url-input"
                  data-testid="hype-url-input"
                  type="text"
                  dir="ltr"
                  value={contentUrl}
                  onChange={(e) => handleUrlInputChange(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#192338] border border-transparent focus:border-[#3897F0]/60 text-xs text-white focus:outline-none"
                />
              </div>

              {/* Divider */}
              <div className="border-t border-white/10 my-3.5" />

              {/* 2. Views Count Section (تعداد بازدیدها:) + 8 Right-Aligned Radio Rows */}
              <div className="w-full">
                <div className="text-left text-[13px] font-bold text-[#94A3B8] mb-2.5">
                  تعداد بازدیدها:
                </div>

                <div className="space-y-2" dir="ltr">
                  {HYPE_VIEW_TIERS.map((tier, idx) => {
                    const isSelected = selectedTierIdx === idx;
                    const rangeDisplay =
                      tier.id === 'tier_100'
                        ? '999 - 100'
                        : tier.id === 'tier_1m'
                        ? '+1M'
                        : tier.rangeText.replace('–', '-');
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        data-testid={`hype-tier-btn-${tier.id}`}
                        onClick={() => {
                          playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                          setSelectedTierIdx(idx);
                          setFormError(null);
                        }}
                        className="w-full flex items-center justify-end gap-1.5 py-0.5 text-right group focus:outline-none"
                      >
                        {/* Golden Reward Amount (e.g. 3.9B+) */}
                        <span className="text-[13px] font-black text-[#FCD34D] tabular-nums tracking-tight">
                          {tier.rewardDisplay}
                        </span>

                        {/* Gold Coin Icon */}
                        <GoldCoinIcon className="w-4 h-4 shrink-0" />

                        {/* Equals sign between Coin and بازدیدها */}
                        <span className="text-[13px] font-bold text-[#94A3B8]">=</span>

                        {/* بازدیدها */}
                        <span className="text-[13px] font-bold text-[#94A3B8]">بازدیدها</span>

                        {/* Range (e.g. 999 - 100, 1K - 4.9K, ..., +1M) */}
                        <span className="text-[13px] font-bold text-[#B6C2D6] tabular-nums">
                          {rangeDisplay}
                        </span>

                        {/* Radio Circle on Far Right */}
                        <span
                          className={`ml-1.5 w-[21px] h-[21px] rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'border-[#3897F0] bg-[#3897F0]/20'
                              : 'border-[#64748B] group-hover:border-slate-300'
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2.5 h-2.5 rounded-full bg-[#3897F0]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-white/10 my-3.5" />

              {/* 3. Checkbox 1: تأیید می‌کنم که تعداد بازدیدها صحیح است */}
              <button
                type="button"
                data-testid="hype-check-views"
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setCheckedViewsValid((v) => !v);
                  setFormError(null);
                }}
                dir="ltr"
                className="w-full flex items-center justify-end gap-3 py-1 text-right focus:outline-none"
              >
                <span className="text-[12.5px] font-bold text-[#94A3B8] leading-snug" dir="rtl">
                  تأیید می‌کنم که تعداد بازدیدها صحیح است
                </span>
                <span
                  className={`w-[21px] h-[21px] rounded-[4px] border-2 flex items-center justify-center shrink-0 transition-colors ${
                    checkedViewsValid
                      ? 'border-[#3897F0] bg-[#3897F0]'
                      : 'border-[#64748B]'
                  }`}
                >
                  {checkedViewsValid && (
                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5l3 3 6-6.5" />
                    </svg>
                  )}
                </span>
              </button>

              {/* Divider */}
              <div className="border-t border-white/10 my-3" />

              {/* 4. Checkbox 2: کد معرفی من hero93288525 در زیر ویدیو درج شده است */}
              <button
                type="button"
                data-testid="hype-check-code"
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setCheckedCodeIncluded((v) => !v);
                  setFormError(null);
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(verificationCode).catch(() => {});
                  }
                }}
                dir="ltr"
                className="w-full flex items-center justify-end gap-3 py-1 text-right focus:outline-none"
              >
                <span className="text-[12.5px] font-bold text-[#94A3B8] leading-relaxed" dir="rtl">
                  کد معرفی من{' '}
                  <span className="font-bold text-[#B6C2D6]" dir="ltr">
                    {verificationCode}
                  </span>{' '}
                  در زیر ویدیو درج شده است
                </span>
                <span
                  className={`w-[21px] h-[21px] rounded-[4px] border-2 flex items-center justify-center shrink-0 transition-colors ${
                    checkedCodeIncluded
                      ? 'border-[#3897F0] bg-[#3897F0]'
                      : 'border-[#64748B]'
                  }`}
                >
                  {checkedCodeIncluded && (
                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5l3 3 6-6.5" />
                    </svg>
                  )}
                </span>
              </button>

              {/* Divider */}
              <div className="border-t border-white/10 my-3" />

              {/* 5. Checkbox 3: من می‌دانم که اگر داده‌های نادرست ارائه کنم، دسترسی به این قابلیت را از دست خواهم داد */}
              <button
                type="button"
                data-testid="hype-check-warning"
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setCheckedDataWarning((v) => !v);
                  setFormError(null);
                }}
                dir="ltr"
                className="w-full flex items-center justify-end gap-3 py-1 text-right focus:outline-none"
              >
                <span className="text-[12.5px] font-bold text-[#94A3B8] leading-relaxed" dir="rtl">
                  من می‌دانم که اگر داده‌های نادرست ارائه کنم، دسترسی به این قابلیت را از دست خواهم داد
                </span>
                <span
                  className={`w-[21px] h-[21px] rounded-[4px] border-2 flex items-center justify-center shrink-0 transition-colors ${
                    checkedDataWarning
                      ? 'border-[#3897F0] bg-[#3897F0]'
                      : 'border-[#64748B]'
                  }`}
                >
                  {checkedDataWarning && (
                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5l3 3 6-6.5" />
                    </svg>
                  )}
                </span>
              </button>

              {formError && (
                <p
                  data-testid="hype-url-error"
                  className="mt-3 text-center text-xs font-bold text-rose-400"
                >
                  {formError}
                </p>
              )}
            </div>

            {/* Bottom Full-Width Blue Pill Button: ثبت کردن */}
            <button
              type="submit"
              data-testid="hype-submit-content-btn"
              className="mt-4 w-full py-3.5 rounded-2xl bg-[#3897F0] hover:bg-[#2F89E0] active:scale-[0.99] text-white font-black text-sm shadow-[0_6px_20px_rgba(56,151,240,0.35)] transition"
            >
              ثبت کردن
            </button>
          </form>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: OFFICIAL X EMPIRE HYPE ZONE RULES (قوانین ?)
          Shows exact participation rules + 8-tier view payout table
         ===================================================================== */}
      {showRulesModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setShowRulesModal(false)}
        >
          <div
            data-testid="hype-rules-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[#1C273C] border border-white/15 p-5 text-white shadow-2xl space-y-4 max-h-[86vh] overflow-y-auto"
          >
            <div className="text-center">
              <h3 className="text-base font-black text-white">قوانین منطقه هیجان</h3>
              <p className="text-xs text-slate-300 mt-1">
                تولید محتوا درباره بازی و دریافت پاداش میلیاردی
              </p>
            </div>

            <div className="space-y-2.5 text-xs text-slate-200 leading-relaxed bg-[#141D2E] p-3.5 rounded-xl border border-white/10">
              <p>
                ۱. درباره بازی ویدیو بسازید و در یکی از شبکه‌های اجتماعی{' '}
                <strong className="text-white">TikTok</strong>،{' '}
                <strong className="text-white">YouTube Shorts</strong> یا{' '}
                <strong className="text-white">Instagram Reels</strong> منتشر کنید.
              </p>
              <p>
                ۲. کد معرفی اختصاصی خود (<span className="font-mono text-amber-300">{verificationCode}</span>) را حتماً در زیر ویدیو (توضیحات) قرار دهید.
              </p>
              <p>
                ۳. پس از رسیدن ویدیو به حداقل <strong className="text-amber-300">۱۰۰ بازدید</strong>، لینک آن را در بخش «افزودن لینک برای تایید» ثبت کنید:
              </p>
            </div>

            {/* Official 8-Tier View Payout Table */}
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-300 px-1">
                جدول پاداش بر اساس تعداد بازدید:
              </div>
              <div className="rounded-xl bg-[#141D2E] border border-white/10 divide-y divide-white/10 overflow-hidden">
                {HYPE_VIEW_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    className="flex items-center justify-between px-3.5 py-2 text-xs"
                  >
                    <span className="font-bold text-slate-200">{tier.labelFa}</span>
                    <div
                      dir="ltr"
                      className="flex items-center gap-1.5 font-black text-[#FCD34D] tabular-nums"
                    >
                      <span>{tier.rewardDisplay}</span>
                      <GoldCoinIcon className="w-4 h-4" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center pt-1">
              <button
                type="button"
                data-testid="hype-rules-close-btn"
                onClick={() => setShowRulesModal(false)}
                className="w-full max-w-[180px] py-2.5 rounded-full bg-[#3897F0] hover:bg-[#2884DB] text-xs font-black text-white shadow-lg transition"
              >
                واضحه
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
