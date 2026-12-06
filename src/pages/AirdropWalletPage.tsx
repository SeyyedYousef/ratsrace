import React, { useEffect, useState } from 'react';
import { useTonAddress, useTonConnectUI } from '@tonconnect/ui-react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { DEFAULT_BOT_OWNER_CONFIG } from '../shared/lib/botOwnerEngine';
import { validateTonWalletAddress } from '../shared/lib/tonAndTelegramClientUtils';
import {
  calculateVaultInsuranceCost,
  getStreakWheelMultiplier,
  SYNERGY_SKIN_SETS,
  evaluateEquippedSynergySetBonus,
  STAKING_VAULT_PLANS,
  evaluateStakingPosition,
} from '../shared/lib/economyEngine';
import { getTranslation, isRtlLanguage } from '../shared/i18n/dictionaries';
import { getSubPageTranslation } from '../shared/i18n/pageTranslations';
import { getGamificationI18n } from '../shared/i18n/gamificationI18n';

function formatShortWalletAddress(addr: string | null): string {
  if (!addr) return '';
  const clean = addr.trim();
  if (clean.length <= 12) return clean;
  return `${clean.slice(0, 5)}....${clean.slice(-5)}`;
}

const GreenCheckBadge: React.FC<{ done?: boolean }> = ({ done = true }) => {
  if (!done) {
    return (
      <span className="w-[20px] h-[20px] rounded-full border-2 border-amber-400/80 bg-amber-400/15 flex items-center justify-center shrink-0">
        <span className="w-2 h-2 rounded-full bg-amber-400" />
      </span>
    );
  }
  return (
    <span className="w-[20px] h-[20px] rounded-full bg-[#32D74B] flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(50,215,75,0.45)]">
      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-[#172136]" fill="none">
        <path
          d="M3.5 8.3L6.6 11.4L12.6 4.8"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
};

const WhiteWalletIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <path
      d="M4 7.5C4 5.84315 5.34315 4.5 7 4.5H16.5C17.3284 4.5 18 5.17157 18 6C18 6.82843 17.3284 7.5 16.5 7.5H6.5C5.67157 7.5 5 6.82843 5 6"
      fill="white"
      fillOpacity="0.7"
    />
    <rect x="3" y="6.5" width="18" height="13" rx="3.2" fill="white" />
    <rect x="14.2" y="10.8" width="6.8" height="4.4" rx="2.2" fill="#172136" />
    <circle cx="16.5" cy="13" r="1.25" fill="white" />
  </svg>
);

export const AirdropWalletPage: React.FC = () => {
  const {
    lang,
    walletAddress,
    connectWallet,
    profitPerHour,
    characterLevel,
    referralsCount,
    starsSpentTotal,
    streakDay,
    onchainCheckinsCount,
    performOnchainCheckin,
    joinedCommunityId,
    luckyBoxesOpenedTotal,
    freeDailyBoxesOpenedTotal,
    paidStarsBoxesOpenedTotal,
    equippedSkin,
    equippedBackground,
    equippedFrame,
    vaultInsuranceExpiresAt,
    purchaseVaultInsurance,
    spinDailyStreakWheel,
    wheelTickets,
    activeStakingPositions,
    createCheeseStakingVault,
    claimCheeseStakingVault,
    setTab,
    setCitySubScreen,
    addToast,
    telegramId,
    botOwnerConfig,
  } = useGameStore();

  const ins3dCost = calculateVaultInsuranceCost(characterLevel, profitPerHour, 3);
  const ins7dCost = calculateVaultInsuranceCost(characterLevel, profitPerHour, 7);
  const isVaultInsured = (vaultInsuranceExpiresAt || 0) > Date.now();
  const streakWheelMult = getStreakWheelMultiplier(streakDay);
  const synergyStatus = evaluateEquippedSynergySetBonus(
    equippedSkin,
    equippedBackground,
    equippedFrame
  );

  const t = getTranslation(lang);
  const st = getSubPageTranslation(lang);
  const gT = getGamificationI18n(lang);
  const isRtl = isRtlLanguage(lang);

  const [tonConnectUI] = useTonConnectUI();
  const tonConnectedAddress = useTonAddress();

  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [customWalletInput, setCustomWalletInput] = useState('');
  const [walletBindError, setWalletBindError] = useState<string | null>(null);
  const [walletBindLoading, setWalletBindLoading] = useState(false);
  const [checkinLoading, setCheckinLoading] = useState(false);

  const effectiveWallet = walletAddress || tonConnectedAddress || null;
  const shortWallet = formatShortWalletAddress(effectiveWallet);

  // 6 Core Eligibility Conditions
  const step1Wallet = Boolean(effectiveWallet);
  const step2OnchainTx = onchainCheckinsCount > 0;
  const step3Community = Boolean(joinedCommunityId);
  const step4LevelAndPph = characterLevel >= 3 && profitPerHour >= 5_000;
  const freeBoxesCount = freeDailyBoxesOpenedTotal ?? luckyBoxesOpenedTotal ?? 0;
  const paidStarsBoxesCount = paidStarsBoxesOpenedTotal ?? (starsSpentTotal > 0 ? 1 : 0);
  const step5LuckyBox = paidStarsBoxesCount >= 1 || freeBoxesCount >= 30;
  const step6FriendsOrTeddy = (referralsCount || 0) >= 3;

  const completedStepsCount = [
    step1Wallet,
    step2OnchainTx,
    step3Community,
    step4LevelAndPph,
    step5LuckyBox,
    step6FriendsOrTeddy,
  ].filter(Boolean).length;

  const airdropPhase = botOwnerConfig?.airdropPhase || 'mining';
  const isWalletLockedBySnapshot = airdropPhase !== 'mining';
  const snapshotApprovedByOwner = Boolean(botOwnerConfig?.snapshotApprovedByOwner);
  const approvedAllocation =
    botOwnerConfig?.approvedSnapshotAllocations?.[String(telegramId)] || null;

  // Auto-bind wallet when user connects via TON Connect 2.0 (Tonkeeper / Telegram Wallet)
  useEffect(() => {
    if (!tonConnectedAddress || isWalletLockedBySnapshot) return;
    if (tonConnectedAddress === walletAddress) return;

    let cancelled = false;
    (async () => {
      try {
        const resp = await fetch('/api/wallet/bind', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            telegramId,
            walletAddress: tonConnectedAddress,
          }),
        });
        const data = (await resp.json().catch(() => null)) as {
          ok?: boolean;
          walletAddress?: string;
          errorFa?: string;
        } | null;
        if (cancelled) return;
        if (!resp.ok || data?.ok === false) {
          setWalletBindError(
            data?.errorFa ||
              'این آدرس کیف‌پول قبلاً روی اکانت دیگری ثبت شده است.'
          );
          void tonConnectUI.disconnect().catch(() => {});
          return;
        }
        connectWallet(data?.walletAddress || tonConnectedAddress);
        setShowWalletModal(false);
        addToast(
          lang === 'fa' ? '💎 کیف‌پول TON متصل شد' : '💎 TON Wallet Connected',
          formatShortWalletAddress(data?.walletAddress || tonConnectedAddress),
          'success'
        );
      } catch {
        if (!cancelled) {
          if ((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD) {
            setWalletBindError(
              lang === 'fa'
                ? 'خطا در اتصال به سرور برای تایید یکتایی کیف‌پول. دوباره تلاش کنید.'
                : 'Network error verifying wallet uniqueness. Please retry.'
            );
          } else {
            connectWallet(tonConnectedAddress);
            setShowWalletModal(false);
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [tonConnectedAddress, walletAddress, isWalletLockedBySnapshot, telegramId, connectWallet, tonConnectUI, addToast, lang]);

  const handleBindRealTonWallet = async () => {
    setWalletBindError(null);
    if (isWalletLockedBySnapshot) {
      setWalletBindError('تغییر کیف‌پول در فاز اسنپ‌شات و پایان بازی قفل شده است.');
      return;
    }
    const cleanAddr = customWalletInput.trim();
    const addrCheck = validateTonWalletAddress(cleanAddr);
    if (!addrCheck.valid) {
      setWalletBindError(
        'لطفاً آدرس معتبر شبکه TON خود را وارد کنید (۴۸ کاراکتر با پیشوند UQ یا EQ و چک‌سام صحیح).'
      );
      return;
    }

    setWalletBindLoading(true);
    try {
      const resp = await fetch('/api/wallet/bind', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegramId,
          walletAddress: addrCheck.normalizedFriendly,
        }),
      });
      const data = (await resp.json().catch(() => null)) as {
        ok?: boolean;
        walletAddress?: string;
        errorFa?: string;
      } | null;

      if (!resp.ok || data?.ok === false) {
        setWalletBindError(
          data?.errorFa ||
            'این آدرس کیف‌پول قبلاً روی اکانت دیگری ثبت شده یا قابل ثبت نیست.'
        );
        return;
      }

      connectWallet(data?.walletAddress || addrCheck.normalizedFriendly);
      setCustomWalletInput('');
      setShowWalletModal(false);
    } catch {
      if ((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD) {
        setWalletBindError(
          lang === 'fa'
            ? 'ارتباط با سرور برقرار نشد. لطفاً اینترنت خود را بررسی کنید.'
            : 'Could not reach server to verify wallet. Check your connection.'
        );
      } else {
        connectWallet(addrCheck.normalizedFriendly);
        setCustomWalletInput('');
        setShowWalletModal(false);
      }
    } finally {
      setWalletBindLoading(false);
    }
  };

  const handleDisconnectTonWallet = async () => {
    setWalletBindError(null);
    if (isWalletLockedBySnapshot) {
      setWalletBindError('قطع اتصال کیف‌پول در فاز اسنپ‌شات قفل شده است.');
      return;
    }
    if (tonConnectedAddress) {
      await tonConnectUI.disconnect().catch(() => {});
    }
    try {
      await fetch('/api/wallet/bind', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegramId,
          walletAddress: '',
        }),
      });
    } catch {
      // ignore offline error
    }
    connectWallet(null);
    setShowWalletModal(false);
  };

  const handlePerformVerifiedTonCheckin = async () => {
    if (checkinLoading) return;
    if (!effectiveWallet) {
      setShowWalletModal(true);
      addToast(
        lang === 'fa' ? 'ابتدا کیف‌پول TON را متصل کنید' : 'Connect TON Wallet First',
        lang === 'fa'
          ? 'برای ثبت چک‌این آن‌چین ابتدا کیف‌پول خود را در مرحله ۱ متصل نمایید.'
          : 'Connect your TON wallet in Step 1 before verifying on-chain check-in.',
        'warning'
      );
      return;
    }

    setCheckinLoading(true);
    try {
      let signedBoc = '';
      const destination =
        botOwnerConfig?.tonTreasuryWallet || DEFAULT_BOT_OWNER_CONFIG.tonTreasuryWallet;

      // If connected via TON Connect 2.0, prompt real 0.02 TON check-in transaction signature
      if (tonConnectedAddress) {
        try {
          const txRes = await tonConnectUI.sendTransaction({
            validUntil: Math.floor(Date.now() / 1000) + 300,
            messages: [
              {
                address: destination,
                amount: '20000000', // 0.02 TON
              },
            ],
          });
          signedBoc = txRes?.boc || '';
        } catch {
          addToast(
            lang === 'fa' ? 'تراکنش لغو شد' : 'Transaction Cancelled',
            lang === 'fa'
              ? 'امضای تراکنش چک‌این در کیف‌پول لغو گردید.'
              : 'On-chain check-in signature was cancelled in wallet.',
            'warning'
          );
          return;
        }
      }

      const resp = await fetch('/api/ton/verify-checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegramId,
          walletAddress: effectiveWallet,
          boc: signedBoc,
          amountNanoton: 20_000_000,
        }),
      });

      const data = (await resp.json().catch(() => null)) as {
        ok?: boolean;
        verified?: boolean;
        alreadyUsed?: boolean;
        errorFa?: string;
      } | null;

      if (!resp.ok || !data?.ok || !data?.verified) {
        if (!tonConnectedAddress) {
          void tonConnectUI.openModal().catch(() => {});
        }
        addToast(
          lang === 'fa' ? 'نیاز به تایید آن‌چین TON' : 'On-Chain Verification Required',
          data?.errorFa ||
            (lang === 'fa'
              ? 'لطفاً با TON Connect متصل شوید و تراکنش چک‌این شبکه TON را تایید کنید.'
              : 'Connect with TON Connect to sign your on-chain check-in transaction.'),
          'warning'
        );
        return;
      }

      if (data.alreadyUsed) {
        addToast(
          lang === 'fa' ? 'تراکنش قبلاً ثبت شده است' : 'Transaction Already Recorded',
          lang === 'fa'
            ? 'این تراکنش قبلاً در سیستم ضدتقلب ثبت شده است.'
            : 'This transaction hash was already counted.',
          'warning'
        );
        return;
      }

      const earned = performOnchainCheckin();
      if (earned > 0) {
        addToast(
          st.airdrop_step_2_done,
          `TON On-Chain Verified: ${onchainCheckinsCount + 1} (+${earned.toLocaleString('en-US')} 🪙)`,
          'success'
        );
      } else {
        addToast(
          lang === 'fa' ? 'چک‌این امروز ثبت شده است' : 'Already Checked In Today',
          'TON On-Chain Verified ✅',
          'warning'
        );
      }
    } catch {
      addToast(
        lang === 'fa' ? 'خطا در بررسی شبکه TON' : 'TON Verification Error',
        lang === 'fa'
          ? 'ارتباط با سرور بررسی بلاکچین برقرار نشد. دوباره تلاش کنید.'
          : 'Could not reach TON verification server. Please retry.',
        'error'
      );
    } finally {
      setCheckinLoading(false);
    }
  };

  return (
    <div
      data-testid="airdrop-wallet-page"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-full bg-[#182236] text-white px-4 pt-3 pb-12 select-none"
    >
      {/* 1. MINIMAL HEADER */}
      <div className="pt-1 pb-3 text-center space-y-1">
        <h1
          data-testid="airdrop-page-title"
          dir="ltr"
          className="text-[26px] font-black text-[#FFE599] tracking-tight"
        >
          Airdrop
        </h1>
        <p className="text-xs font-bold text-[#9BA9C6]">
          {st.airdrop_hero_subtitle}
        </p>
      </div>

      {/* 1B. END-OF-GAME SNAPSHOT / OWNER-APPROVED WINNER ALLOCATION CARD */}
      {airdropPhase !== 'mining' && (
        <div
          data-testid="airdrop-endgame-status-card"
          className="mb-3.5 rounded-2xl bg-gradient-to-b from-[#2A395A] to-[#1D2842] border border-amber-400/40 p-4 shadow-[0_10px_30px_rgba(0,0,0,0.45)] space-y-3"
        >
          {!snapshotApprovedByOwner || airdropPhase === 'snapshot' ? (
            <div
              data-testid="airdrop-snapshot-calculating-state"
              className="text-center space-y-2.5 py-1"
            >
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-2xl animate-pulse">
                ⏳
              </div>
              <div className="text-[15px] font-black text-[#FFE599]">
                فصل استخراج به پایان رسید • در حال محاسبه نهایی ایردراپ...
              </div>
              <p className="text-[11.5px] font-bold text-[#D2DCEF] leading-relaxed">
                اطلاعات حساب، ۶ شرط واجد شرایط بودن و امتیازات شما برای مدیریت ارسال شده و در حال بررسی و تایید نهایی است. به محض تایید لیست نهایی توسط مدیر، مبلغ دقیق برنده شده شما در همین کادر نمایش داده می‌شود.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#141D30] border border-white/10 text-[11px] font-black text-sky-300">
                <span>وضعیت ۶ شرط شما:</span>
                <span dir="ltr" className="font-mono-num text-amber-300">
                  {completedStepsCount} / 6 ✓
                </span>
              </div>
            </div>
          ) : approvedAllocation && approvedAllocation.isEligible ? (
            <div
              data-testid="airdrop-approved-winner-card"
              className="text-center space-y-3 py-1"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-black">
                <span>🎉 تایید نهایی توسط مدیریت</span>
              </div>
              <div className="text-[15px] font-black text-white">
                تبریک! شما در ایردراپ بزرگ برنده شدید:
              </div>
              <div className="rounded-2xl bg-[#131C2E] border border-amber-400/35 p-3.5 space-y-1">
                <div
                  dir="ltr"
                  data-testid="airdrop-winner-gram-amount"
                  className="text-[24px] font-black text-[#FFE599] font-mono-num tracking-tight"
                >
                  {approvedAllocation.totalAllocatedGram.toLocaleString('en-US')} GRAM
                </div>
                <div
                  dir="ltr"
                  className="text-[12px] font-extrabold text-emerald-400 font-mono-num"
                >
                  ≈ ${approvedAllocation.totalAllocatedUsdValue.toLocaleString('en-US')} USD ({approvedAllocation.totalAllocatedTonEquivalent} TON)
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10.5px] text-right">
                <div className="rounded-xl bg-[#172238] px-2.5 py-2">
                  <div className="text-[#9BA9C6]">بازپرداخت ۱۰۰٪ استارز:</div>
                  <div dir="ltr" className="font-mono-num font-black text-amber-300 mt-0.5">
                    {approvedAllocation.guaranteedStarsRefundGram.toLocaleString('en-US')} GRAM
                  </div>
                </div>
                <div className="rounded-xl bg-[#172238] px-2.5 py-2">
                  <div className="text-[#9BA9C6]">پاداش فعالیت و وفاداری:</div>
                  <div dir="ltr" className="font-mono-num font-black text-emerald-300 mt-0.5">
                    {(
                      approvedAllocation.surplusActivityShareGram +
                      approvedAllocation.communityFounderBonusGram
                    ).toLocaleString('en-US')}{' '}
                    GRAM
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-3 py-2 text-[11px] font-bold text-emerald-200 leading-relaxed">
                💎 مبلغ تاییدشده شما توسط مدیریت به آدرس کیف‌پول TON ثبت‌شده شما ({shortWallet || 'متصل'}) واریز می‌شود.
              </div>
            </div>
          ) : (
            <div
              data-testid="airdrop-approved-ineligible-card"
              className="text-center space-y-2.5 py-1"
            >
              <div className="w-11 h-11 mx-auto rounded-2xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-center text-xl">
                ⚠️
              </div>
              <div className="text-[14.5px] font-black text-rose-300">
                متاسفانه حساب شما واجد شرایط دریافت ایردراپ نشد
              </div>
              <p className="text-[11.5px] font-bold text-[#D2DCEF] leading-relaxed">
                علت:{' '}
                <span className="text-amber-300">
                  {approvedAllocation?.ineligibleReasonFa ||
                    (completedStepsCount < 6
                      ? `عدم تکمیل کامل ۶ شرط ایردراپ (${completedStepsCount}/6)`
                      : 'عدم احراز شرایط اسنپ‌شات نهایی')}
                </span>
              </p>
              <div className="text-[10.5px] text-[#9BA9C6]">
                طبق قوانین فصل، سهم حساب‌های فاقد شرایط به خزانه اصلی برگشت داده شد.
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. MINIMAL 6-STEP CHECKLIST CARD */}
      <div
        data-testid="airdrop-tasks-card"
        className="rounded-2xl bg-[#24314D] border border-white/[0.08] p-4 shadow-lg space-y-3"
      >
        {/* Top Progress Header */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
          <h2 className="text-[14px] font-black text-white">
            {st.airdrop_conditions_title}
          </h2>
          <span
            data-testid="airdrop-steps-progress-badge"
            dir="ltr"
            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-black font-mono-num ${
              completedStepsCount === 6
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
            }`}
          >
            {completedStepsCount} / 6 ✓
          </span>
        </div>

        {/* STEP 1: Wallet Connect */}
        <div className="rounded-xl bg-[#1A243B] px-3 py-2.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <GreenCheckBadge done={step1Wallet} />
            <span className="text-[12.5px] sm:text-[13px] font-bold text-white leading-snug break-words text-start">
              {st.airdrop_step_1_wallet}
            </span>
          </div>

          {effectiveWallet ? (
            <button
              type="button"
              data-testid="airdrop-wallet-pill"
              onClick={() => setShowWalletModal(true)}
              className="rounded-xl bg-[#11192B] hover:bg-[#0D1424] px-3 py-1.5 inline-flex items-center gap-2 border border-white/10 shrink-0 transition"
            >
              <WhiteWalletIcon className="w-4 h-4 shrink-0" />
              <span dir="ltr" className="text-xs font-bold text-emerald-400 font-mono-num">
                {shortWallet}
              </span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="airdrop-connect-wallet-btn"
              onClick={() => setShowWalletModal(true)}
              className="rounded-xl bg-[#2492FF] hover:bg-[#1B84EC] px-3 py-1.5 inline-flex items-center gap-1.5 text-white font-black text-[11.5px] shrink-0 transition"
            >
              <WhiteWalletIcon className="w-4 h-4 shrink-0" />
              <span>{t.connect_ton}</span>
            </button>
          )}
        </div>

        {/* STEP 2: TON Transaction Check-in */}
        <button
          type="button"
          data-testid="airdrop-step2-tx-btn"
          disabled={checkinLoading}
          onClick={() => void handlePerformVerifiedTonCheckin()}
          className="w-full rounded-xl bg-[#1A243B] hover:bg-[#1E2A44] disabled:opacity-60 px-3 py-2.5 flex items-center justify-between gap-2.5 text-start transition"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <GreenCheckBadge done={step2OnchainTx} />
            <span className="text-[12.5px] sm:text-[13px] font-bold text-white leading-snug break-words">
              {st.airdrop_step_2_ton_tx}
            </span>
          </div>
          <span className="text-[11px] font-black text-sky-300 shrink-0">
            {checkinLoading
              ? '...'
              : step2OnchainTx
                ? `${onchainCheckinsCount} ${st.airdrop_step_2_done} ✓`
                : `${st.airdrop_step_2_verify_btn} ←`}
          </span>
        </button>

        {/* STEP 3: Join Telegram Community */}
        <button
          type="button"
          data-testid="airdrop-step3-community-btn"
          onClick={() => {
            setTab('city');
            setCitySubScreen('communities');
          }}
          className="w-full rounded-xl bg-[#1A243B] hover:bg-[#1E2A44] px-3 py-2.5 flex items-center justify-between gap-2.5 text-start transition"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <GreenCheckBadge done={step3Community} />
            <span className="text-[12.5px] sm:text-[13px] font-bold text-white leading-snug break-words">
              {st.airdrop_step_3_tg_sub}
            </span>
          </div>
          <span className="text-[11px] font-black text-sky-300 shrink-0">
            {step3Community ? `${st.airdrop_step_3_done} ✓` : `${st.airdrop_step_3_join_btn} ←`}
          </span>
        </button>

        {/* STEP 4: Min Level 3 & PPH >= 5,000 */}
        <button
          type="button"
          data-testid="airdrop-step4-level-pph-btn"
          onClick={() => setTab('improve')}
          className="w-full rounded-xl bg-[#1A243B] hover:bg-[#1E2A44] px-3 py-2.5 flex items-center justify-between gap-2.5 text-start transition"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <GreenCheckBadge done={step4LevelAndPph} />
            <span className="text-[12.5px] sm:text-[13px] font-bold text-white leading-snug break-words">
              {st.airdrop_step_4_level_pph}
            </span>
          </div>
          <span dir="ltr" className="text-[11px] font-black text-amber-300 font-mono-num shrink-0">
            Lv.{characterLevel}
          </span>
        </button>

        {/* STEP 5: 30 Free Daily Boxes OR 1 Paid Stars Box */}
        <button
          type="button"
          data-testid="airdrop-step5-luckybox-btn"
          onClick={() => {
            setTab('city');
            setCitySubScreen('lucky_box');
          }}
          className="w-full rounded-xl bg-[#1A243B] hover:bg-[#1E2A44] px-3 py-2.5 flex items-center justify-between gap-2.5 text-start transition"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <GreenCheckBadge done={step5LuckyBox} />
            <span className="text-[12.5px] sm:text-[13px] font-bold text-white leading-snug break-words">
              {st.airdrop_step_5_boxes}
            </span>
          </div>
          <span dir="ltr" className="text-[11px] font-black text-amber-300 font-mono-num shrink-0">
            {paidStarsBoxesCount >= 1 ? '1/1 ⭐' : `${Math.min(30, freeBoxesCount)}/30`}
          </span>
        </button>

        {/* STEP 6: 3 Friends OR Teddy Friend */}
        <button
          type="button"
          data-testid="airdrop-step6-friends-teddy-btn"
          onClick={() => setTab('friends')}
          className="w-full rounded-xl bg-[#1A243B] hover:bg-[#1E2A44] px-3 py-2.5 flex items-center justify-between gap-2.5 text-start transition"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <GreenCheckBadge done={step6FriendsOrTeddy} />
            <span className="text-[12.5px] sm:text-[13px] font-bold text-white leading-snug break-words">
              {st.airdrop_step_6_friends}
            </span>
          </div>
          <span dir="ltr" className="text-[11px] font-black text-amber-300 font-mono-num shrink-0">
            {Math.min(3, referralsCount || 0)}/3
          </span>
        </button>
      </div>

      {/* 3. WALLET GUIDE BUTTON */}
      <button
        type="button"
        data-testid="airdrop-wallet-instructions-btn"
        onClick={() => setShowInstructionsModal(true)}
        className="mt-3 w-full rounded-xl bg-[#FFF4B8] hover:bg-[#FFEC8B] active:scale-[0.99] transition px-4 py-2.5 flex items-center justify-center gap-2 shadow"
      >
        <span className="w-4 h-4 rounded-full bg-[#F5B027] text-[#FFF4B8] flex items-center justify-center font-black text-[11px] shrink-0">
          !
        </span>
        <span className="text-xs font-bold text-[#8A6D2B]">
          {st.airdrop_wallet_guide_btn}
        </span>
      </button>

      {/* MODAL A: WALLET INSTRUCTIONS */}
      {showInstructionsModal && (
        <div
          data-testid="airdrop-instructions-modal"
          onClick={() => setShowInstructionsModal(false)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[28px] sm:rounded-[28px] bg-[#283246] border-t border-white/15 px-6 pt-6 pb-7 space-y-4 shadow-2xl text-start"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-black text-[#FFE599]">
                {st.airdrop_guide_modal_title}
              </h3>
              <button
                type="button"
                onClick={() => setShowInstructionsModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-[13px] text-[#D2DCEF] leading-relaxed">
              <p>1. <strong className="text-white">Tonkeeper</strong> / <strong className="text-white">Telegram Wallet</strong></p>
              <p>2. <strong className="text-white">{st.airdrop_step_1_wallet}</strong></p>
              <p>3. <strong className="text-white">{st.airdrop_step_2_ton_tx}</strong></p>
            </div>

            <button
              type="button"
              onClick={() => setShowInstructionsModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#2492FF] hover:bg-[#1A83EC] text-white font-black text-sm shadow-lg transition"
            >
              {st.airdrop_guide_got_it_btn}
            </button>
          </div>
        </div>
      )}

      {/* MODAL B: TON WALLET CONNECT / MANAGE (Real User TON Address Only + Snapshot Lock + Duplicate Prevention) */}
      {showWalletModal && (
        <div
          data-testid="airdrop-wallet-modal"
          onClick={() => {
            setShowWalletModal(false);
            setWalletBindError(null);
          }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[28px] sm:rounded-[28px] bg-[#283246] border-t border-white/15 px-6 pt-6 pb-7 space-y-4 shadow-2xl text-start"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-black text-white">
                {st.airdrop_manage_wallet_title}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowWalletModal(false);
                  setWalletBindError(null);
                }}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white"
              >
                ✕
              </button>
            </div>

            {effectiveWallet && (
              <div className="rounded-2xl bg-[#172136] border border-white/10 p-3 space-y-1">
                <div className="text-[11px] text-[#9BA9C6]">{st.airdrop_step_1_connected}:</div>
                <div
                  dir="ltr"
                  className="text-xs font-mono-num font-bold text-[#32D74B] break-all text-left"
                >
                  {effectiveWallet}
                </div>
              </div>
            )}

            {isWalletLockedBySnapshot ? (
              <div
                data-testid="airdrop-wallet-locked-notice"
                className="rounded-2xl bg-amber-500/15 border border-amber-400/35 p-3.5 text-xs font-bold text-amber-200 leading-relaxed"
              >
                🔒 بازی در فاز اسنپ‌شات و محاسبه نهایی قرار دارد؛ امکان تغییر یا قطع اتصال کیف‌پول بسته شده است.
              </div>
            ) : (
              <>
                <button
                  type="button"
                  data-testid="airdrop-tonconnect-launch-btn"
                  onClick={() => {
                    setWalletBindError(null);
                    setShowWalletModal(false);
                    void tonConnectUI.openModal().catch(() => {});
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#0098EA] to-[#2492FF] hover:brightness-110 active:scale-[0.99] text-white font-black text-[13px] flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(0,152,234,0.38)] transition"
                >
                  <WhiteWalletIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'fa'
                      ? 'اتصال مستقیم TON Connect (Tonkeeper / Wallet)'
                      : 'Connect with TON Connect 2.0'}
                  </span>
                </button>

                <div className="rounded-xl bg-[#172136]/80 border border-white/[0.07] p-3 text-[11.5px] text-[#D2DCEF] leading-relaxed space-y-1">
                  <div className="font-black text-[#FFE599]">
                    💎 ثبت آدرس واقعی کیف‌پول شبکه TON
                  </div>
                  <div>
                    آدرس کیف‌پول شخصی خود در Tonkeeper یا Telegram Wallet (شروع با{' '}
                    <span dir="ltr" className="font-mono-num text-sky-300 font-bold">
                      UQ...
                    </span>{' '}
                    یا{' '}
                    <span dir="ltr" className="font-mono-num text-sky-300 font-bold">
                      EQ...
                    </span>
                    ) را وارد کنید. هر کیف‌پول فقط روی یک اکانت قابل ثبت است.
                  </div>
                </div>

                <div className="space-y-2 pt-0.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      data-testid="airdrop-real-wallet-input"
                      value={customWalletInput}
                      onChange={(e) => {
                        setCustomWalletInput(e.target.value);
                        if (walletBindError) setWalletBindError(null);
                      }}
                      placeholder="UQ... / EQ... (48 chars)"
                      className="flex-1 rounded-xl bg-[#172136] border border-white/15 px-3 py-2.5 text-xs text-white font-mono-num focus:outline-none focus:border-[#2492FF]"
                    />
                    <button
                      type="button"
                      data-testid="airdrop-save-real-wallet-btn"
                      disabled={walletBindLoading}
                      onClick={() => void handleBindRealTonWallet()}
                      className="px-4 py-2.5 rounded-xl bg-[#2492FF] hover:bg-[#1B84EC] disabled:opacity-50 text-white font-black text-xs shrink-0 transition"
                    >
                      {walletBindLoading ? '...' : st.airdrop_cex_save_btn}
                    </button>
                  </div>

                  {walletBindError && (
                    <div
                      data-testid="airdrop-wallet-bind-error"
                      className="rounded-xl bg-red-500/15 border border-red-400/35 px-3 py-2 text-[11px] font-bold text-red-300 leading-relaxed"
                    >
                      ⚠️ {walletBindError}
                    </div>
                  )}
                </div>

                {effectiveWallet && (
                  <button
                    type="button"
                    data-testid="airdrop-disconnect-wallet-btn"
                    onClick={() => void handleDisconnectTonWallet()}
                    className="w-full py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-red-300 font-bold text-xs transition"
                  >
                    {st.airdrop_disconnect_wallet_btn}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

