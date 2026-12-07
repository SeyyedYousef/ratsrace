import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Download,
  HelpCircle,
  Shuffle,
  Sparkles,
  Star,
  Upload,
  X,
} from '../shared/ui/MicroIcons';
import {
  CUSTOM_MOUSE_AVATAR_PRICE_STARS,
  DEMO_SELFIE_PRESETS,
  MOUSE_AVATAR_TIER_ODDS,
  MouseAvatarRarityTier,
  PHOTO_GUIDE_RULES_FA,
  PhotoQualityAssessment,
  XEMPIRE_MOUSE_POSES,
  XEmpireMousePoseSpec,
  analyzeUserPhotoDataUrl,
  buildGeminiMouseCaricaturePrompt,
  renderCustomMouseAvatarDataUrl,
  renderXEmpireComparisonBannerDataUrl,
  rollMysteryMousePoses,
} from '../shared/lib/customMouseAvatarEngine';
import { useGameStore } from '../entities/user/model/useGameStore';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { DEFAULT_ENV_OWNER, isAuthorizedNumericOwnerId } from '../shared/lib/botOwnerEngine';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAvatarEquipped?: (customSkinId: string) => void;
}

export const CustomPhotoAvatarStudioModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onAvatarEquipped,
}) => {
  const {
    telegramId,
    isServerVerifiedOwner,
    botOwnerConfig,
    soundEnabled,
    hapticsEnabled,
    addCustomStoreSkin,
    equipSkin,
    buyWithTelegramStars,
    addToast,
  } = useGameStore();

  const envOwnerRaw =
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_OWNER ||
    botOwnerConfig?.envOwnerHandle ||
    DEFAULT_ENV_OWNER;
  const isOwnerFree =
    Boolean(isServerVerifiedOwner) || isAuthorizedNumericOwnerId(telegramId, envOwnerRaw);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultPanelRef = useRef<HTMLDivElement | null>(null);

  const [activeModalTab, setActiveModalTab] = useState<'studio' | 'guide'>('studio');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [userPhotoDataUrl, setUserPhotoDataUrl] = useState<string>(
    DEMO_SELFIE_PRESETS[0].photoUrl
  );
  const [isCustomUploadedPhoto, setIsCustomUploadedPhoto] = useState<boolean>(false);
  const [photoAssessment, setPhotoAssessment] = useState<
    (PhotoQualityAssessment & { dominantColorHex: string }) | null
  >(null);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [roulettePoseIndex, setRoulettePoseIndex] = useState<number>(0);

  const [rolledResult, setRolledResult] = useState<{
    rolledTier: MouseAvatarRarityTier;
    primaryPose: XEmpireMousePoseSpec;
    secondaryPose: XEmpireMousePoseSpec;
    primaryDataUrl: string;
    secondaryDataUrl: string;
    bannerDataUrl: string;
    traitsSummaryFa?: string;
  } | null>(null);

  const [activePreviewMode, setActivePreviewMode] = useState<'single' | 'banner'>('single');

  useEffect(() => {
    if (!isOpen || !userPhotoDataUrl) return;
    let cancelled = false;
    const activePreset = !isCustomUploadedPhoto ? DEMO_SELFIE_PRESETS[selectedPresetIndex] : undefined;
    analyzeUserPhotoDataUrl(userPhotoDataUrl, {
      hasGlasses: activePreset?.hasGlasses,
      hasBeard: activePreset?.hasBeard,
    })
      .then((res) => {
        if (!cancelled) setPhotoAssessment(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, userPhotoDataUrl, isCustomUploadedPhoto, selectedPresetIndex]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addToast('فرمت نامعتبر', 'لطفاً یک عکس معتبر (JPG یا PNG) انتخاب کنید.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUserPhotoDataUrl(reader.result);
        setIsCustomUploadedPhoto(true);
        setRolledResult(null);
        playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
        addToast(
          'عکس شما با موفقیت بارگذاری شد',
          isOwnerFree
            ? 'اکنون دکمه ساخت رایگان کاراکتر موشی ویژه سازنده (۰ ⭐) را بزنید.'
            : 'اکنون دکمه ساخت شانسی کاراکتر موشی (۱,۰۰۰ ⭐) را بزنید.',
          'success'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectRealHumanPreset = (idx: number) => {
    const preset = DEMO_SELFIE_PRESETS[idx];
    if (!preset) return;
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    setSelectedPresetIndex(idx);
    setIsCustomUploadedPhoto(false);
    setUserPhotoDataUrl(preset.photoUrl);
    setRolledResult(null);
  };

  const handleRollAndGenerateMouseAvatar = async () => {
    if (!userPhotoDataUrl) {
      addToast('عکس انتخاب نشده', 'ابتدا عکس سلفی خود را آپلود یا انتخاب کنید.', 'error');
      return;
    }

    if (isOwnerFree) {
      addToast(
        '👑 دسترسی ویژه سازنده ربات فعال است',
        'ساخت کاراکتر سه‌بعدی اختصاصی برای صاحب ربات کاملاً رایگان (۰ ⭐) است!',
        'stars'
      );
    } else {
      // Strictly verify 1,000 Telegram Stars payment BEFORE rolling & rendering custom 3D mouse avatar
      const paid = await buyWithTelegramStars(
        'custom_photo_mouse_avatar_1000',
        CUSTOM_MOUSE_AVATAR_PRICE_STARS,
        {
          cheese: 0,
          keys: 2,
        }
      );
      if (!paid) {
        return;
      }
    }

    setIsGenerating(true);
    playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);

    // Animate the mystery roulette reel across Basic, Premium, and Epic poses
    const spinInterval = window.setInterval(() => {
      setRoulettePoseIndex((prev) => (prev + 1) % XEMPIRE_MOUSE_POSES.length);
    }, 95);

    try {
      // Roll random tier (50% Basic, 35% Premium, 15% Epic) and random pose
      const { rolledTier, primaryPose, secondaryPose } = rollMysteryMousePoses();
      const traitsNote = (photoAssessment?.detectedTraitsFa || []).join('، ');
      const prompt = buildGeminiMouseCaricaturePrompt(primaryPose, traitsNote);

      // Call backend AI / 3D Mouse Caricature engine in parallel with roulette spin
      const serverRenderPromise = (async (): Promise<{
        generatedImageDataUrl?: string;
        traitsSummaryFa?: string;
      }> => {
        try {
          let payloadDataUrl = userPhotoDataUrl;
          const imgEl = new Image();
          if (!userPhotoDataUrl.startsWith('data:')) {
            imgEl.crossOrigin = 'anonymous';
          }
          await new Promise<void>((res, rej) => {
            imgEl.onload = () => res();
            imgEl.onerror = () => rej();
            imgEl.src = userPhotoDataUrl;
          });
          const rawW = imgEl.naturalWidth || 400;
          const rawH = imgEl.naturalHeight || 400;
          const scale = Math.min(1, 480 / Math.max(rawW, rawH));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(rawW * scale));
          c.height = Math.max(1, Math.round(rawH * scale));
          c.getContext('2d')?.drawImage(imgEl, 0, 0, c.width, c.height);
          try {
            payloadDataUrl = c.toDataURL('image/jpeg', 0.85);
          } catch {
            payloadDataUrl = userPhotoDataUrl;
          }

          const tgInitData = (
            window as unknown as { Telegram?: { WebApp?: { initData?: string } } }
          )?.Telegram?.WebApp?.initData;

          const resp = await fetch('/api/avatar/generate-custom-rat', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(tgInitData ? { 'X-Telegram-Init-Data': tgInitData } : {}),
            },
            body: JSON.stringify({
              photoDataUrl: payloadDataUrl,
              poseId: primaryPose.id,
              prompt,
            }),
          });
          if (resp.ok) {
            return await resp.json();
          }
        } catch {
          // Graceful fallback to local 3D studio compositor
        }
        return {};
      })();

      const [serverResult] = await Promise.all([
        serverRenderPromise,
        new Promise((r) => setTimeout(r, 850)),
      ]);

      const [primaryDataUrl, secondaryDataUrl] = await Promise.all([
        renderCustomMouseAvatarDataUrl({
          userPhotoDataUrl,
          pose: primaryPose,
          morphMode: 'full_mouse_hybrid',
          serverGeneratedDataUrl: serverResult.generatedImageDataUrl || null,
          dominantColorHex: photoAssessment?.dominantColorHex,
        }),
        renderCustomMouseAvatarDataUrl({
          userPhotoDataUrl,
          pose: secondaryPose,
          morphMode: 'full_mouse_hybrid',
          dominantColorHex: photoAssessment?.dominantColorHex,
        }),
      ]);

      const bannerDataUrl = await renderXEmpireComparisonBannerDataUrl({
        userPhotoDataUrl,
        generatedAvatarDataUrls: [primaryDataUrl, secondaryDataUrl],
      });

      setRolledResult({
        rolledTier,
        primaryPose,
        secondaryPose,
        primaryDataUrl,
        secondaryDataUrl,
        bannerDataUrl,
        traitsSummaryFa: serverResult.traitsSummaryFa,
      });
      setActivePreviewMode('single');

      const tierMeta = MOUSE_AVATAR_TIER_ODDS[rolledTier];
      addToast(
        `🎉 ژست ${tierMeta.titleFa} برنده شدید!`,
        `«${primaryPose.titleFa}» با +${primaryPose.pphBonusPct}٪ سود ساعتی ساخته شد!`,
        'stars'
      );

      window.setTimeout(() => {
        resultPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 120);
    } catch {
      addToast('خطا در ساخت کاراکتر موشی', 'لطفاً دوباره تلاش کنید.', 'error');
    } finally {
      window.clearInterval(spinInterval);
      setIsGenerating(false);
    }
  };

  const handleSaveAndEquipRolledAvatar = () => {
    if (!rolledResult) return;
    const { primaryPose, primaryDataUrl, rolledTier } = rolledResult;
    const customTitleFa = `موش چهره من (${primaryPose.titleFa})`;

    const newSkinId = addCustomStoreSkin({
      tier: rolledTier,
      titleFa: customTitleFa,
      titleEn: `My Mouse (${primaryPose.titleEn})`,
      descFa: `کاراکتر موشی ${primaryPose.tierLabelFa} ساخته‌شده از عکس چهره شما در ژست ${primaryPose.titleFa}`,
      bonusFa: `+${primaryPose.pphBonusPct}٪ سود ساعتی دائمی / +${primaryPose.tapBonusPct}٪ قدرت ضربه`,
      priceStars: isOwnerFree ? 0 : CUSTOM_MOUSE_AVATAR_PRICE_STARS,
      priceCheese: 0,
      ratImage: primaryDataUrl,
      bgImage: '/assets/backgrounds/bg_prem_dubai_burj.jpg',
    });

    equipSkin(newSkinId);
    playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);
    addToast(
      `✅ آواتار «${customTitleFa}» فعال شد!`,
      'کاراکتر موشی ساخته‌شده با چهره شما در صفحه اصلی استخراج قرار گرفت.',
      'levelup'
    );
    if (onAvatarEquipped) onAvatarEquipped(newSkinId);
  };

  const handleDownloadImage = (dataUrl: string, filename: string) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const currentSpinPose = XEMPIRE_MOUSE_POSES[roulettePoseIndex] || XEMPIRE_MOUSE_POSES[0];

  return (
    <div
      dir="rtl"
      data-testid="custom-photo-avatar-studio-modal"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto select-none"
    >
      <div className="relative w-full max-w-md rounded-[28px] bg-[#131C2E] border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.9)] overflow-hidden my-auto max-h-[92dvh] flex flex-col">
        {/* TOP HEADER */}
        <div className="px-4 py-3.5 bg-[#18243C] border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0066FF] to-[#1D4ED8] border border-sky-300/40 flex items-center justify-center shrink-0 shadow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-black text-white truncate">
                ساخت کاراکتر موشی با عکس شما
              </h2>
              <p
                className={`text-[11px] font-bold truncate mt-0.5 ${
                  isOwnerFree ? 'text-emerald-300' : 'text-sky-300'
                }`}
              >
                {isOwnerFree
                  ? '👑 ویژه سازنده ربات • ساخت نامحدود و کاملاً رایگان (۰ ⭐)'
                  : 'ژست شانسی (بیسیک • پریمیوم • حماسی) • ۱,۰۰۰ ⭐'}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-photo-studio-modal-btn"
            aria-label="بستن"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 shrink-0 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* TOP SEGMENTED TABS: STUDIO VS VISUAL GUIDE */}
        <div className="px-3.5 pt-3 bg-[#131C2E] shrink-0">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#1A263D] border border-white/10">
            <button
              type="button"
              data-testid="photo-studio-tab-main"
              onClick={() => setActiveModalTab('studio')}
              className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 whitespace-nowrap transition ${
                activeModalTab === 'studio'
                  ? 'bg-[#0066FF] text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span>استودیو ساخت</span>
            </button>

            <button
              type="button"
              data-testid="photo-studio-tab-guide"
              onClick={() => setActiveModalTab('guide')}
              className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 whitespace-nowrap transition ${
                activeModalTab === 'guide'
                  ? 'bg-emerald-500 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>راهنمای تصویری عکس</span>
            </button>
          </div>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="p-3.5 overflow-y-auto space-y-3.5 text-right">
          {activeModalTab === 'guide' ? (
            /* ===============================================================
               TAB 2: FULL VISUAL DO'S & DON'TS PHOTO GUIDE (X EMPIRE STANDARD)
               =============================================================== */
            <div data-testid="visual-photo-guide-panel" className="space-y-3.5">
              {/* Visual Do's vs Don'ts Comparison Card */}
              <div className="rounded-2xl bg-[#1A263D] border border-white/10 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-black text-white">
                    نمونه عکس استاندارد در برابر عکس‌های نامناسب
                  </h3>
                  <span className="text-[10.5px] font-bold text-emerald-400">
                    موتور چهره REA
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {/* 1 GOOD EXAMPLE */}
                  <div className="rounded-xl bg-emerald-950/50 border-2 border-emerald-400 p-1.5 text-center space-y-1">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-900">
                      <img
                        src="/assets/samples/real_selfie_1.jpg"
                        alt="عکس درست و تمام‌رخ"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    </div>
                    <div className="text-[10px] font-black text-emerald-300">
                      ✓ تمام‌رخ و روشن
                    </div>
                  </div>

                  {/* BAD EXAMPLE 1: Too Dark */}
                  <div className="rounded-xl bg-rose-950/40 border border-rose-500/50 p-1.5 text-center space-y-1">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-950">
                      <img
                        src="/assets/samples/real_selfie_2.jpg"
                        alt="عکس تاریک"
                        className="w-full h-full object-cover brightness-[0.28] contrast-125"
                      />
                      <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow">
                        <X className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    </div>
                    <div className="text-[10px] font-black text-rose-300">
                      ✕ تاریک و ضدنور
                    </div>
                  </div>

                  {/* BAD EXAMPLE 2: Blurry */}
                  <div className="rounded-xl bg-rose-950/40 border border-rose-500/50 p-1.5 text-center space-y-1">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-900">
                      <img
                        src="/assets/samples/real_selfie_3.jpg"
                        alt="عکس تار"
                        className="w-full h-full object-cover blur-[2.8px]"
                      />
                      <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow">
                        <X className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    </div>
                    <div className="text-[10px] font-black text-rose-300">
                      ✕ تار و بی‌کیفیت
                    </div>
                  </div>

                  {/* BAD EXAMPLE 3: Far / Tilted */}
                  <div className="rounded-xl bg-rose-950/40 border border-rose-500/50 p-1.5 text-center space-y-1">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center">
                      <img
                        src="/assets/samples/real_selfie_2.jpg"
                        alt="عکس دور یا کج"
                        className="w-full h-full object-cover scale-50 rotate-12 rounded-md opacity-80"
                      />
                      <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow">
                        <X className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    </div>
                    <div className="text-[10px] font-black text-rose-300">
                      ✕ دور یا کج
                    </div>
                  </div>
                </div>
              </div>

              {/* Official Reference Example (Upload Photo -> Get Avatars) */}
              <div className="rounded-2xl bg-[#1A263D] border border-white/10 p-3 space-y-2">
                <div className="text-xs font-black text-sky-300">
                  نمونه تبدیل چهره واقعی به کاراکتر ۳ بعدی اختصاصی:
                </div>
                <div className="rounded-xl overflow-hidden border border-white/15 bg-[#0055EE]">
                  <img
                    src="/assets/mice/epic_24k_gold_titan.png"
                    alt="نمونه تبدیل چهره"
                    className="w-full h-36 object-contain bg-gradient-to-b from-[#0E244E] to-[#081226]"
                  />
                </div>
              </div>

              {/* 4 Golden Rules List */}
              <div className="rounded-2xl bg-[#1A263D] border border-white/10 divide-y divide-white/[0.06]">
                {PHOTO_GUIDE_RULES_FA.map((rule) => (
                  <div key={rule.id} className="p-3 space-y-1">
                    <div className="text-xs font-black text-white">{rule.titleFa}</div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {rule.descriptionFa}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-[10.5px] font-bold">
                      <span className="text-emerald-400">✓ {rule.goodTipFa}</span>
                      <span className="text-rose-400">✕ {rule.badTipFa}</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveModalTab('studio')}
                className="w-full py-3 rounded-2xl bg-[#0066FF] hover:bg-[#0055EE] text-white font-black text-xs shadow-lg transition"
              >
                متوجه شدم، بازگشت به ساخت کاراکتر
              </button>
            </div>
          ) : (
            /* ===============================================================
               TAB 1: MAIN PHOTO-TO-MOUSE MYSTERY STUDIO
               =============================================================== */
            <>
              {/* COMPACT VISUAL DO'S & DON'TS STRIP (Always visible at top!) */}
              <div
                data-testid="studio-inline-visual-guide"
                className="rounded-2xl bg-[#1A263D] border border-white/10 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-black text-white">
                    راهنمای سریع عکس چهره:
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('guide')}
                    className="text-[10.5px] font-black text-sky-400 hover:underline shrink-0"
                  >
                    راهنمای کامل ›
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {/* Correct Photo */}
                  <div className="rounded-xl bg-emerald-950/45 border border-emerald-400/70 p-1 text-center">
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                      <img
                        src="/assets/samples/real_selfie_1.jpg"
                        alt="درست"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-emerald-500 text-[9px] font-black text-white">
                        ✓ درست
                      </span>
                    </div>
                    <div className="text-[9.5px] font-bold text-emerald-300 mt-1 truncate">
                      تمام‌رخ و واضح
                    </div>
                  </div>

                  {/* Bad 1: Dark */}
                  <div className="rounded-xl bg-rose-950/35 border border-rose-500/40 p-1 text-center">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-black">
                      <img
                        src="/assets/samples/real_selfie_2.jpg"
                        alt="تاریک"
                        className="w-full h-full object-cover brightness-[0.28]"
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-rose-600 text-[9px] font-black text-white">
                        ✕ غلط
                      </span>
                    </div>
                    <div className="text-[9.5px] font-bold text-rose-300 mt-1 truncate">
                      تاریک / ضدنور
                    </div>
                  </div>

                  {/* Bad 2: Blurry */}
                  <div className="rounded-xl bg-rose-950/35 border border-rose-500/40 p-1 text-center">
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                      <img
                        src="/assets/samples/real_selfie_3.jpg"
                        alt="تار"
                        className="w-full h-full object-cover blur-[2.5px]"
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-rose-600 text-[9px] font-black text-white">
                        ✕ غلط
                      </span>
                    </div>
                    <div className="text-[9.5px] font-bold text-rose-300 mt-1 truncate">
                      تار / بی‌کیفیت
                    </div>
                  </div>

                  {/* Bad 3: Far / Tilted */}
                  <div className="rounded-xl bg-rose-950/35 border border-rose-500/40 p-1 text-center">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-950 flex items-center justify-center">
                      <img
                        src="/assets/samples/real_selfie_2.jpg"
                        alt="دور"
                        className="w-full h-full object-cover scale-50 rotate-12 rounded"
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-rose-600 text-[9px] font-black text-white">
                        ✕ غلط
                      </span>
                    </div>
                    <div className="text-[9.5px] font-bold text-rose-300 mt-1 truncate">
                      دور یا نیم‌رخ
                    </div>
                  </div>
                </div>
              </div>

              {/* STEP 1: UPLOAD REAL PHOTO OR PICK REAL HUMAN PORTRAIT SAMPLE */}
              <div className="rounded-2xl bg-[#1A263D] border border-white/10 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-sky-400" />
                    <span>۱. عکس چهره شما</span>
                  </span>
                  <span className="text-[10.5px] font-bold text-slate-400">
                    {isCustomUploadedPhoto ? 'عکس آپلودی شما' : 'نمونه عکس واقعی انسان'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Large Real Human Face Preview */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="relative w-20 h-20 rounded-2xl overflow-hidden bg-[#0E1626] border-2 border-sky-400/70 shrink-0 cursor-pointer shadow-lg group"
                  >
                    <img
                      src={userPhotoDataUrl}
                      alt="چهره انتخاب‌شده"
                      data-testid="uploaded-user-photo-preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <Upload className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  {/* Upload CTA */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <button
                      type="button"
                      data-testid="trigger-upload-photo-btn"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#2563EB] hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow active:scale-98 transition whitespace-nowrap"
                    >
                      <Upload className="w-4 h-4 shrink-0" />
                      <span>آپلود عکس چهره شما</span>
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    <div className="text-[10.5px] font-bold text-slate-300 leading-snug">
                      یک عکس سلفی تمام‌رخ از گالری انتخاب کنید یا با نمونه‌های واقعی زیر تست کنید:
                    </div>
                  </div>
                </div>

                {/* Full-width 3-column Real Human Portrait Samples (Zero text truncation!) */}
                <div className="grid grid-cols-3 gap-2 pt-0.5">
                  {DEMO_SELFIE_PRESETS.map((preset, idx) => {
                    const isSelected = !isCustomUploadedPhoto && selectedPresetIndex === idx;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        data-testid={`sample-portrait-${idx}`}
                        onClick={() => handleSelectRealHumanPreset(idx)}
                        className={`p-1.5 rounded-xl border flex items-center gap-2 text-right transition ${
                          isSelected
                            ? 'bg-sky-500/25 border-sky-400 text-white shadow'
                            : 'bg-[#111A2E] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <img
                          src={preset.photoUrl}
                          alt={preset.shortLabelFa}
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                        <span className="text-[10.5px] font-black leading-tight">
                          {preset.shortLabelFa}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {photoAssessment && (
                  <div
                    data-testid="photo-quality-analysis-card"
                    className="rounded-xl bg-[#111A2E] border border-emerald-500/35 px-3 py-2 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black text-emerald-300">
                        ✓ {photoAssessment.verdictTitleFa}
                      </span>
                      <span
                        dir="ltr"
                        className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-[10px] font-black text-emerald-200 font-mono-num"
                      >
                        {photoAssessment.scorePct}% REA
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {photoAssessment.detectedTraitsFa.map((trait, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-bold text-slate-200"
                        >
                          • {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* STEP 2: MYSTERY POSE & RARITY ODDS (NO MANUAL POSE SELECTION!) */}
              <div
                data-testid="mystery-pose-odds-card"
                className="rounded-2xl bg-[#1A263D] border border-white/10 p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white flex items-center gap-1.5">
                    <Shuffle className="w-4 h-4 text-amber-400" />
                    <span>۲. ژست و کمیابی موش (کاملاً شانسی)</span>
                  </span>
                  <span className="text-[10.5px] font-black text-amber-300">
                    ۱۲ ژست ۳ بعدی
                  </span>
                </div>

                <p className="text-[11px] font-medium text-slate-300 leading-relaxed">
                  ژست کاراکتر به‌صورت دستی انتخاب نمی‌شود؛ با هر بار ساخت، سیستم به‌صورت شانسی چهره شما را روی یکی از ژست‌های{' '}
                  <span className="text-white font-black">بیسیک، پریمیوم یا حماسی</span> قرار می‌دهد:
                </p>

                {/* 3 Tier Probability Cards */}
                <div className="grid grid-cols-3 gap-2">
                  {/* Basic 50% */}
                  <div className="rounded-xl bg-[#111A2E] border border-sky-400/35 p-2 text-center space-y-1">
                    <div className="w-12 h-12 mx-auto">
                      <img
                        src="/assets/mice/prem_jordan_belfort.png?v=75"
                        alt="بیسیک"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-[11px] font-black text-sky-300">بیسیک ویژه</div>
                    <div dir="ltr" className="text-xs font-black text-white font-mono-num">
                      50% شانس
                    </div>
                    <div className="text-[9.5px] font-bold text-slate-400">+۱۵٪ سود ساعتی</div>
                  </div>

                  {/* Premium 35% */}
                  <div className="rounded-xl bg-[#111A2E] border border-purple-400/45 p-2 text-center space-y-1">
                    <div className="w-12 h-12 mx-auto">
                      <img
                        src="/assets/mice/xemp_bodybuilder_flex.png?v=75"
                        alt="پریمیوم"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-[11px] font-black text-purple-300">پریمیوم</div>
                    <div dir="ltr" className="text-xs font-black text-white font-mono-num">
                      35% شانس
                    </div>
                    <div className="text-[9.5px] font-bold text-slate-400">+۲۵٪ سود ساعتی</div>
                  </div>

                  {/* Epic 15% */}
                  <div className="rounded-xl bg-[#111A2E] border border-amber-400/55 p-2 text-center space-y-1">
                    <div className="w-12 h-12 mx-auto">
                      <img
                        src="/assets/mice/epic_24k_gold_titan.png?v=75"
                        alt="حماسی"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-[11px] font-black text-amber-300">حماسی (Epic)</div>
                    <div dir="ltr" className="text-xs font-black text-white font-mono-num">
                      15% شانس
                    </div>
                    <div className="text-[9.5px] font-bold text-amber-300/90">+۴۰٪ سود ساعتی</div>
                  </div>
                </div>

                {/* Live Roulette Animation when generating */}
                {isGenerating && (
                  <div className="rounded-2xl bg-[#0F172A] border border-amber-400/60 p-3 flex items-center justify-between gap-3 animate-pulse">
                    <div className="w-14 h-14 rounded-xl bg-[#18243D] p-1 shrink-0">
                      <img
                        src={`${currentSpinPose.baseMouseImageUrl}?v=75`}
                        alt={currentSpinPose.titleFa}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-black text-amber-300">
                        🎲 در حال قرعه‌کشی ژست و رندر چهره شما...
                      </div>
                      <div className="text-[11px] font-bold text-white truncate mt-0.5">
                        {currentSpinPose.titleFa} ({currentSpinPose.tierLabelFa})
                      </div>
                    </div>
                  </div>
                )}

                {/* 1,000 STARS (OR OWNER FREE) GENERATE BUTTON */}
                <button
                  type="button"
                  data-testid="generate-mouse-avatars-btn"
                  disabled={isGenerating}
                  onClick={handleRollAndGenerateMouseAvatar}
                  className={`w-full py-3.5 px-4 rounded-2xl hover:brightness-110 text-white font-black text-[13.5px] active:scale-98 transition flex items-center justify-between gap-2 disabled:opacity-60 ${
                    isOwnerFree
                      ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 shadow-[0_8px_24px_rgba(16,185,129,0.45)]'
                      : 'bg-gradient-to-r from-[#F59E0B] via-[#EA580C] to-[#D97706] shadow-[0_8px_24px_rgba(234,88,12,0.45)]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Shuffle className={`w-4.5 h-4.5 shrink-0 ${isGenerating ? 'animate-spin' : ''}`} />
                    <span className="truncate">
                      {isGenerating
                        ? 'در حال قرعه‌کشی ژست و ساخت کاراکتر...'
                        : isOwnerFree
                        ? '👑 ساخت رایگان ویژه سازنده ربات'
                        : 'ساخت شانسی کاراکتر موشی با چهره من'}
                    </span>
                  </div>

                  {isOwnerFree ? (
                    <span
                      dir="ltr"
                      data-testid="owner-free-avatar-badge"
                      className="px-2.5 py-1 rounded-xl bg-black/30 border border-emerald-200/40 text-xs font-black text-emerald-100 font-mono-num flex items-center gap-1 shrink-0"
                    >
                      <span>FREE • 0</span>
                      <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                    </span>
                  ) : (
                    <span
                      dir="ltr"
                      className="px-2.5 py-1 rounded-xl bg-black/30 border border-white/20 text-xs font-black text-amber-200 font-mono-num flex items-center gap-1 shrink-0"
                    >
                      <span>1,000</span>
                      <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                    </span>
                  )}
                </button>
              </div>

              {/* STEP 3: GENERATED MYSTERY RESULT CARD */}
              {rolledResult && (
                <div
                  ref={resultPanelRef}
                  data-testid="generated-avatar-result-panel"
                  className="rounded-2xl bg-gradient-to-b from-[#1E2E4F] to-[#16223A] border-2 border-amber-400/60 p-3.5 space-y-3 shadow-2xl"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-black text-amber-300">
                        🎉 ژست برنده شده ({rolledResult.primaryPose.tierLabelFa}):
                      </div>
                      <h4 className="text-sm font-black text-white truncate">
                        {rolledResult.primaryPose.titleFa}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1 bg-[#0F172A] p-1 rounded-xl border border-white/10 shrink-0">
                      <button
                        type="button"
                        onClick={() => setActivePreviewMode('single')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition ${
                          activePreviewMode === 'single'
                            ? 'bg-sky-500 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        کاراکتر ۳ بعدی
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePreviewMode('banner')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition ${
                          activePreviewMode === 'banner'
                            ? 'bg-sky-500 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        بنر ۳ تایی
                      </button>
                    </div>
                  </div>

                  {activePreviewMode === 'single' ? (
                    <div className="rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-b from-[#0066FF] to-[#003EBB] p-3 flex items-center justify-between gap-3">
                      <div className="w-36 h-40 shrink-0 mx-auto flex items-center justify-center">
                        <img
                          src={rolledResult.primaryDataUrl}
                          alt={rolledResult.primaryPose.titleFa}
                          data-testid="generated-primary-avatar-img"
                          className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5 text-right">
                        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-black/30 text-amber-300 text-[10.5px] font-black">
                          کمیابی: {rolledResult.primaryPose.tierLabelFa}
                        </span>
                        <div className="text-xs font-black text-white leading-snug">
                          {rolledResult.primaryPose.roleFa}
                        </div>
                        <div className="text-[11px] font-black text-emerald-300">
                          +{rolledResult.primaryPose.pphBonusPct}٪ سود ساعتی دائمی
                        </div>
                        <div className="text-[10.5px] font-bold text-sky-200">
                          +{rolledResult.primaryPose.tapBonusPct}٪ قدرت هر ضربه
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#0047CC]">
                      <img
                        src={rolledResult.bannerDataUrl}
                        alt="بنر کاراکتر موشی اختصاصی"
                        data-testid="xempire-generated-banner-img"
                        className="w-full h-auto block"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      data-testid="equip-generated-primary-btn"
                      onClick={handleSaveAndEquipRolledAvatar}
                      className="col-span-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-black text-xs shadow active:scale-98 transition"
                    >
                      انتخاب در صفحه استخراج ✅
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadImage(
                          activePreviewMode === 'banner'
                            ? rolledResult.bannerDataUrl
                            : rolledResult.primaryDataUrl,
                          'ratsrace_mouse_avatar.png'
                        )
                      }
                      className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>دانلود</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
