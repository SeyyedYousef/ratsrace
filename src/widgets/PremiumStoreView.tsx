import React, { useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import {
  AvatarTier,
  TRADER_AVATARS_CATALOG,
  TRADER_BACKGROUNDS_CATALOG,
  TraderAvatarIllustration,
  TraderAvatarSpec,
  TraderBackgroundIllustration,
  TraderBackgroundSpec,
} from '../shared/config/traderAvatarsCatalog';
import {
  AVATAR_FRAMES_CATALOG,
  AvatarFrameSpec,
  FramedAvatarBox,
  getAvatarFrameById,
} from '../shared/config/avatarFramesCatalog';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { CustomPhotoAvatarStudioModal } from './CustomPhotoAvatarStudioModal';
import {
  STORE_CARD_PRODUCTS,
  STORE_CARD_SECTIONS,
  StoreCardProductSpec,
  StoreCardsHubCover3D,
  StoreProductArtwork3D,
} from './StoreCardsCatalog3D';
import {
  preloadImageIntoRam,
  warmTierAssetsInRam,
} from '../shared/lib/persistentAssetCache';

interface Props {
  onBackToCity?: () => void;
  initialSubView?: 'hub' | 'avatars' | 'backgrounds' | 'frames' | 'cards';
}

const StarSvgIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" className={className} fill="currentColor">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const CheckSvgIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" className={className} fill="currentColor">
    <path
      fillRule="evenodd"
      d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
      clipRule="evenodd"
    />
  </svg>
);

export const PremiumStoreView: React.FC<Props> = ({
  onBackToCity,
  initialSubView = 'hub',
}) => {
  const {
    lang,
    characterLevel,
    balanceCheese,
    equippedSkin,
    ownedSkins,
    equippedBackground,
    ownedBackgrounds,
    equippedFrame,
    ownedFrames,
    customStoreSkins,
    equipSkin,
    equipBackground,
    equipFrame,
    pvpLossShields,
    referralsCount,
    autoBotExpiresAt,
    autoBotMaxHours,
    soundEnabled,
    hapticsEnabled,
    addToast,
    setCitySubScreen,
  } = useGameStore();

  const isFa = lang === 'fa' || lang === 'ar';

  const [subView, setSubView] = useState<'hub' | 'avatars' | 'backgrounds' | 'frames' | 'cards'>(
    initialSubView
  );
  const [avatarTab, setAvatarTab] = useState<AvatarTier>('basic');
  const [bgTab, setBgTab] = useState<AvatarTier>('basic');
  const [frameTab, setFrameTab] = useState<AvatarTier>('basic');
  const [showPhotoStudioModal, setShowPhotoStudioModal] = useState<boolean>(false);

  const customAvatarsAsSpecs: TraderAvatarSpec[] = React.useMemo(
    () =>
      customStoreSkins.map((cs) => ({
        id: cs.id,
        tier: 'epic' as AvatarTier,
        title_fa: cs.titleFa || 'موش چهره من',
        title_en: cs.titleEn || cs.titleFa || 'My Mouse Face',
        role_fa: 'کاراکتر موشی اختصاصی ساخته‌شده با عکس چهره شما',
        story_fa: 'آواتار سه‌بعدی اختصاصی شما که از روی عکس سلفی شما ساخته شده است.',
        bonus_fa: '+۳۵٪ سود ساعتی / +۳۵٪ قدرت ضربه',
        priceStars: 0,
        priceCheese: 0,
        pphBonusPct: 35,
        tapBonusPct: 35,
        imageUrl: cs.ratImage,
        primaryColor: '#0066FF',
        secondaryColor: '#1E3A8A',
        accentColor: '#FBBF24',
      })),
    [customStoreSkins]
  );

  const allAvatarsWithCustom = React.useMemo(
    () => [...customAvatarsAsSpecs, ...TRADER_AVATARS_CATALOG],
    [customAvatarsAsSpecs]
  );

  const [selectedAvatar, setSelectedAvatar] = useState<TraderAvatarSpec>(() => {
    return (
      allAvatarsWithCustom.find((a) => a.id === equippedSkin) ||
      TRADER_AVATARS_CATALOG[0]
    );
  });

  const [selectedBg, setSelectedBg] = useState<TraderBackgroundSpec>(() => {
    const activeId =
      equippedBackground && equippedBackground !== 'level_default'
        ? equippedBackground
        : `bg_lvl${characterLevel}_bronze_vault`;
    return (
      TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === activeId) ||
      TRADER_BACKGROUNDS_CATALOG.find((b) => b.unlockLevel === characterLevel) ||
      TRADER_BACKGROUNDS_CATALOG[0]
    );
  });

  const [selectedFrame, setSelectedFrame] = useState<AvatarFrameSpec>(() => {
    return getAvatarFrameById(equippedFrame);
  });

  const filteredAvatars = TRADER_AVATARS_CATALOG.filter((a) => a.tier === avatarTab);
  const filteredBackgrounds = TRADER_BACKGROUNDS_CATALOG.filter((b) => b.tier === bgTab);
  const filteredFrames = AVATAR_FRAMES_CATALOG.filter((f) => f.tier === frameTab);

  // Immediately pin and decode all avatars & backgrounds in the active tier into RAM
  React.useEffect(() => {
    warmTierAssetsInRam(avatarTab);
  }, [avatarTab]);

  React.useEffect(() => {
    warmTierAssetsInRam(bgTab);
  }, [bgTab]);

  const activeEquippedAvatarSpec =
    allAvatarsWithCustom.find((a) => a.id === equippedSkin) || TRADER_AVATARS_CATALOG[0];

  const isAvatarOwnedOrUnlocked = (av: TraderAvatarSpec) => {
    if (av.id === 'default_rat' || av.id.startsWith('custom_xemp_')) return true;
    if (ownedSkins.includes(av.id)) return true;
    if (av.unlockLevel && characterLevel >= av.unlockLevel && av.priceStars === 0 && av.priceCheese === 0) {
      return true;
    }
    return false;
  };

  const isBackgroundOwnedOrUnlocked = (bg: TraderBackgroundSpec) => {
    if (bg.id === 'bg_lvl1_bronze_vault') return true;
    if (ownedBackgrounds.includes(bg.id)) return true;
    if (bg.unlockLevel && characterLevel >= bg.unlockLevel && bg.priceStars === 0 && bg.priceCheese === 0) {
      return true;
    }
    return false;
  };

  const isFrameOwnedOrUnlocked = (frame: AvatarFrameSpec) => {
    if (frame.unlockType === 'free_starter') return true;
    if ((ownedFrames || []).includes(frame.id)) return true;
    if (frame.unlockType === 'level' && frame.unlockLevel && characterLevel >= frame.unlockLevel) {
      return true;
    }
    return false;
  };

  const isBackgroundCurrentlyEquipped = (bg: TraderBackgroundSpec) => {
    if (equippedBackground === 'level_default') {
      return bg.unlockLevel === characterLevel;
    }
    return equippedBackground === bg.id;
  };

  const handleEquipOrBuyAvatar = (av: TraderAvatarSpec) => {
    const unlocked = isAvatarOwnedOrUnlocked(av);

    if (unlocked) {
      equipSkin(av.id);
      playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);
      addToast(
        isFa ? `✅ آواتار «${av.title_fa}» انتخاب شد!` : `✅ Equipped ${av.title_en}!`,
        isFa ? 'آواتار موش شما در صفحه اصلی استخراج تغییر کرد.' : 'Updated on main Mining screen.',
        'levelup'
      );
      return;
    }

    // Characters cannot be purchased directly; route user to Lucky Boxes
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    setCitySubScreen('lucky_box');
  };

  const handleEquipOrBuyBackground = (bg: TraderBackgroundSpec) => {
    const unlocked = isBackgroundOwnedOrUnlocked(bg);

    if (unlocked) {
      equipBackground(bg.id);
      playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);
      addToast(
        isFa ? `✅ پس‌زمینه «${bg.title_fa}» فعال شد!` : `✅ Equipped ${bg.title_en}!`,
        isFa ? 'پس‌زمینه صفحه اصلی استخراج تغییر کرد.' : 'Updated on main Mining screen.',
        'levelup'
      );
      return;
    }

    // Backgrounds cannot be purchased directly; route user to Lucky Boxes
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    setCitySubScreen('lucky_box');
  };

  const handleEquipOrGetFrame = (frame: AvatarFrameSpec) => {
    const unlocked = isFrameOwnedOrUnlocked(frame);

    if (unlocked) {
      equipFrame(frame.id);
      playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);
      addToast(
        isFa ? `✅ فریم «${frame.title_fa}» فعال شد!` : `✅ Equipped ${frame.title_en}!`,
        isFa
          ? 'فریم جدید در هدر بالا، پروفایل کاربری و جدول رتبه‌بندی نمایش داده می‌شود.'
          : 'Frame updated across Header, Profile, and Leaderboard.',
        'levelup'
      );
      return;
    }

    // Frames are obtained exclusively via Lucky Boxes
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    setCitySubScreen('lucky_box');
  };

  const handleBuyStoreCardProduct = (
    product: StoreCardProductSpec,
    payWithCoins: boolean
  ) => {
    const stateNow = useGameStore.getState();

    if (payWithCoins && stateNow.balanceCheese < product.coinPrice) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      addToast(
        'موجودی سکه کافی نیست',
        `برای خرید این کارت به ${product.coinPrice.toLocaleString('en-US')} سکه نیاز دارید یا با استارز خرید کنید.`,
        'error'
      );
      return;
    }

    useGameStore.setState((s) => {
      const nextBalanceAfterPayment = payWithCoins
        ? Math.max(0, s.balanceCheese - product.coinPrice)
        : s.balanceCheese;
      const nextSpentCheese = payWithCoins
        ? (s.lifetimeSpentCheese || 0) + product.coinPrice
        : s.lifetimeSpentCheese || 0;
      const nextStarsSpent = payWithCoins
        ? s.starsSpentTotal
        : s.starsSpentTotal + product.starsPrice;
      const nextStarsPurchases = payWithCoins
        ? s.starsPurchasesCount || 0
        : (s.starsPurchasesCount || 0) + 1;

      switch (product.id) {
        case 'bot_ai_scalper_12h': {
          const bonusCoins = Math.max(90_000, s.profitPerHour * 12);
          return {
            balanceCheese: nextBalanceAfterPayment + bonusCoins,
            lifetimeMinedCheese: s.lifetimeMinedCheese + bonusCoins,
            lifetimeSpentCheese: nextSpentCheese,
            starsSpentTotal: nextStarsSpent,
            starsPurchasesCount: nextStarsPurchases,
            autoBotExpiresAt: Math.max(Date.now(), s.autoBotExpiresAt) + 12 * 3600 * 1000,
            autoBotMaxHours: Math.max(12, s.autoBotMaxHours || 3),
          };
        }
        case 'bot_quantum_miner_24h': {
          const bonusCoins = Math.max(220_000, s.profitPerHour * 24);
          return {
            balanceCheese: nextBalanceAfterPayment + bonusCoins,
            lifetimeMinedCheese: s.lifetimeMinedCheese + bonusCoins,
            lifetimeSpentCheese: nextSpentCheese,
            starsSpentTotal: nextStarsSpent,
            starsPurchasesCount: nextStarsPurchases,
            autoBotExpiresAt: Math.max(Date.now(), s.autoBotExpiresAt) + 24 * 3600 * 1000,
            autoBotMaxHours: Math.max(24, s.autoBotMaxHours || 3),
            energyCurrent: s.energyMax,
          };
        }
        case 'bot_imperial_citadel_72h': {
          const bonusCoins = Math.max(650_000, s.profitPerHour * 48);
          return {
            balanceCheese: nextBalanceAfterPayment + bonusCoins,
            lifetimeMinedCheese: s.lifetimeMinedCheese + bonusCoins,
            lifetimeSpentCheese: nextSpentCheese,
            starsSpentTotal: nextStarsSpent,
            starsPurchasesCount: nextStarsPurchases,
            autoBotExpiresAt: Math.max(Date.now(), s.autoBotExpiresAt) + 72 * 3600 * 1000,
            autoBotMaxHours: Math.max(72, s.autoBotMaxHours || 3),
            turboBoostsRemaining: s.turboBoostsRemaining + 2,
          };
        }
        case 'card_bloomberg_terminal_pph': {
          const pphAdd = Math.max(8_500, Math.round(s.profitPerHour * 0.2));
          const updatedCards = { ...(s.cardLevels || {}) };
          const defaultIds = ['m01_energy', 'm02_profit_per_tap', 'c01_what_is_crypto'];
          for (const cid of defaultIds) {
            updatedCards[cid] = Math.min(15, (updatedCards[cid] || 0) + 1);
          }
          return {
            balanceCheese: nextBalanceAfterPayment,
            lifetimeSpentCheese: nextSpentCheese,
            starsSpentTotal: nextStarsSpent,
            starsPurchasesCount: nextStarsPurchases,
            profitPerHour: s.profitPerHour + pphAdd,
            cardLevels: updatedCards,
            upgradesToday: s.upgradesToday + 3,
          };
        }
        case 'card_sovereign_black_vip': {
          const pphAdd = Math.max(25_000, Math.round(s.profitPerHour * 0.5));
          const tapAdd = Math.max(15, Math.round((s.tapBonusPower + 10) * 0.35));
          return {
            balanceCheese: nextBalanceAfterPayment,
            lifetimeSpentCheese: nextSpentCheese,
            starsSpentTotal: nextStarsSpent,
            starsPurchasesCount: nextStarsPurchases,
            profitPerHour: s.profitPerHour + pphAdd,
            tapBonusPower: s.tapBonusPower + tapAdd,
            energyMax: s.energyMax + 2500,
            energyCurrent: s.energyMax + 2500,
          };
        }
        case 'card_academy_master_pass': {
          const updatedCards = { ...(s.cardLevels || {}) };
          const targetIds = [
            'm01_energy',
            'm02_profit_per_tap',
            'm03_energy_recovery',
            'm04_bonus_chance',
            'm05_bonus_size',
            'c01_what_is_crypto',
            'c02_blockchain_ledger',
            'c03_bitcoin_digital_gold',
            'c04_ethereum_smart_contracts',
            'c04b_gram_ton_ecosystem',
          ];
          for (const cid of targetIds) {
            updatedCards[cid] = Math.min(15, (updatedCards[cid] || 0) + 1);
          }
          return {
            balanceCheese: nextBalanceAfterPayment,
            lifetimeSpentCheese: nextSpentCheese,
            starsSpentTotal: nextStarsSpent,
            starsPurchasesCount: nextStarsPurchases,
            profitPerHour: s.profitPerHour + 18_500,
            cardLevels: updatedCards,
            upgradesToday: s.upgradesToday + 10,
          };
        }
        case 'teddy_friend_1': {
          return {
            balanceCheese: nextBalanceAfterPayment + 100_000,
            lifetimeMinedCheese: s.lifetimeMinedCheese + 100_000,
            lifetimeSpentCheese: nextSpentCheese,
            starsSpentTotal: nextStarsSpent,
            starsPurchasesCount: nextStarsPurchases,
            referralsCount: s.referralsCount + 1,
          };
        }
        case 'teddy_friend_5': {
          return {
            balanceCheese: nextBalanceAfterPayment + 500_000,
            lifetimeMinedCheese: s.lifetimeMinedCheese + 500_000,
            lifetimeSpentCheese: nextSpentCheese,
            starsSpentTotal: nextStarsSpent,
            starsPurchasesCount: nextStarsPurchases,
            referralsCount: s.referralsCount + 5,
          };
        }
        case 'card_pvp_shield_arsenal':
        default: {
          return {
            balanceCheese: nextBalanceAfterPayment,
            lifetimeSpentCheese: nextSpentCheese,
            starsSpentTotal: nextStarsSpent,
            starsPurchasesCount: nextStarsPurchases,
            pvpLossShields: (s.pvpLossShields || 0) + 5,
            turboBoostsRemaining: s.turboBoostsRemaining + 5,
            freeRefillsRemaining: s.freeRefillsRemaining + 5,
          };
        }
      }
    });

    playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);
    addToast(
      `✅ «${product.titleFa}» فعال شد!`,
      product.perksFa.join(' • '),
      'levelup'
    );
  };

  // Top Store Section Switcher Bar (آواتارها | پس‌زمینه‌ها | فریم‌ها | کارت‌ها)
  const renderStoreTopTabs = () => (
    <div
      dir="rtl"
      className="grid grid-cols-4 gap-1 bg-[#111A2E] p-1.5 mx-3.5 mb-2 rounded-2xl border border-white/10"
    >
      {(
        [
          { id: 'avatars', label: 'آواتارها' },
          { id: 'backgrounds', label: 'پس‌زمینه‌ها' },
          { id: 'frames', label: 'فریم‌ها' },
          { id: 'cards', label: 'کارت‌ها' },
        ] as const
      ).map((item) => {
        const active = subView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            data-testid={`store-top-tab-${item.id}`}
            onClick={() => {
              playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
              setSubView(item.id);
            }}
            className={`py-2 rounded-xl text-[12.5px] font-black transition whitespace-nowrap ${
              active
                ? 'bg-gradient-to-r from-[#2584F4] to-[#1D4ED8] text-white shadow-md'
                : 'text-[#8FA3C4] hover:text-white'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );

  // ===========================================================================
  // VIEW 1: PREMIUM STORE MAIN HUB (کارت‌ها | آواتارها | پس‌زمینه‌ها | فریم‌ها)
  // ===========================================================================
  if (subView === 'hub') {
    const heroGoldMogul =
      TRADER_AVATARS_CATALOG.find((a) => a.id === 'epic_golden_armor_mogul') ||
      TRADER_AVATARS_CATALOG[0];
    const martaAv =
      TRADER_AVATARS_CATALOG.find((a) => a.id === 'basic_marta_trader') ||
      TRADER_AVATARS_CATALOG[1];
    const fightyAv =
      TRADER_AVATARS_CATALOG.find((a) => a.id === 'basic_fighty_bull') ||
      TRADER_AVATARS_CATALOG[2];
    const ceoAv =
      TRADER_AVATARS_CATALOG.find((a) => a.id === 'basic_bigbrain_ai') ||
      TRADER_AVATARS_CATALOG[6];
    const sheikhAv =
      TRADER_AVATARS_CATALOG.find((a) => a.id === 'prem_dubai_whale') ||
      TRADER_AVATARS_CATALOG[18];
    const bronzeAv = TRADER_AVATARS_CATALOG[0];

    const dubaiBg =
      TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === 'bg_prem_dubai_burj') ||
      TRADER_BACKGROUNDS_CATALOG[10];
    const gramBg =
      TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === 'bg_epic_gram_palace') ||
      TRADER_BACKGROUNDS_CATALOG[19];
    const moonBg =
      TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === 'bg_epic_moon_base') ||
      TRADER_BACKGROUNDS_CATALOG[18];

    return (
      <div
        dir="ltr"
        data-testid="premium-store-hub"
        className="min-h-[calc(100dvh-68px)] bg-[#19253D] text-white px-3.5 pt-20 pb-28 select-none relative overflow-x-hidden"
      >
        <div className="text-center mt-1 mb-4">
          <h1 className="text-[30px] sm:text-[34px] font-black text-white tracking-tight leading-none">
            Premium Store
          </h1>
          <p dir="rtl" className="text-[13.5px] font-bold text-[#8FA3C4] mt-2">
            {isFa
              ? 'کاراکترهای سه‌بعدی، فریم‌های پروفایل، پس‌زمینه‌ها و کارت‌های ویژه'
              : 'Fun. Flex. Happiness.'}
          </p>
        </div>

        {/* Top 4-Tab Bar: آواتارها | پس‌زمینه‌ها | فریم‌ها | کارت‌ها */}
        {renderStoreTopTabs()}

        {/* Two Large Vertical Feature Cards: Left = کارت‌ها | Right = آواتارها */}
        <div className="grid grid-cols-2 gap-3.5 max-w-md mx-auto mt-3">
          {/* LEFT CARD: کارت‌ها */}
          <div
            onClick={() => {
              playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
              setSubView('cards');
            }}
            data-testid="store-open-cards-btn"
            className="group cursor-pointer rounded-[22px] overflow-hidden relative aspect-[0.76] bg-gradient-to-b from-[#1E1B4B] via-[#3B0764] to-[#78350F] border border-amber-400/35 shadow-[0_14px_34px_rgba(0,0,0,0.45)] flex flex-col justify-end p-3 active:scale-98 transition"
          >
            <StoreCardsHubCover3D />

            <button
              type="button"
              className="relative z-10 w-full py-2.5 rounded-full bg-gradient-to-b from-[#FBBF24] via-[#F59E0B] to-[#EA580C] text-white font-black text-[15px] shadow-[0_6px_18px_rgba(0,0,0,0.35),inset_0_1.5px_1px_rgba(255,255,255,0.55)] group-hover:brightness-105 transition"
            >
              {isFa ? 'کارت‌ها' : 'Cards'}
            </button>
          </div>

          {/* RIGHT CARD: آواتارها */}
          <div
            onClick={() => {
              playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
              setSubView('avatars');
            }}
            data-testid="store-open-avatars-btn"
            className="group cursor-pointer rounded-[22px] overflow-hidden relative aspect-[0.76] bg-gradient-to-b from-[#047857] via-[#0284C7] to-[#1D4ED8] border border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.45)] flex flex-col justify-end p-3 active:scale-98 transition"
          >
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute top-1 left-1/2 -translate-x-1/2 w-20 h-20">
                <TraderAvatarIllustration avatar={ceoAv} mode="portrait" />
              </div>
              <div className="absolute top-8 left-1 w-20 h-20">
                <TraderAvatarIllustration avatar={martaAv} mode="portrait" />
              </div>
              <div className="absolute top-8 right-1 w-20 h-20">
                <TraderAvatarIllustration avatar={fightyAv} mode="portrait" />
              </div>
              <div className="absolute bottom-14 left-0 w-24 h-24">
                <TraderAvatarIllustration avatar={sheikhAv} mode="portrait" />
              </div>
              <div className="absolute bottom-14 right-0 w-24 h-24">
                <TraderAvatarIllustration avatar={bronzeAv} mode="portrait" />
              </div>
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-32 h-32 drop-shadow-[0_10px_20px_rgba(0,0,0,0.65)]">
                <TraderAvatarIllustration avatar={heroGoldMogul} mode="portrait" />
              </div>
            </div>

            <button
              type="button"
              className="relative z-10 w-full py-2.5 rounded-full bg-gradient-to-b from-[#FBBF24] via-[#F59E0B] to-[#EA580C] text-white font-black text-[15px] shadow-[0_6px_18px_rgba(0,0,0,0.35),inset_0_1.5px_1px_rgba(255,255,255,0.55)] group-hover:brightness-105 transition"
            >
              {isFa ? 'آواتارها' : 'Avatars'}
            </button>
          </div>
        </div>

        {/* FULL-WIDTH 3RD FEATURE BANNER CARD: پس‌زمینه‌ها */}
        <div
          onClick={() => {
            playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
            setSubView('backgrounds');
          }}
          data-testid="store-open-backgrounds-btn"
          className="group cursor-pointer rounded-[22px] overflow-hidden relative h-[142px] max-w-md mx-auto mt-3.5 bg-gradient-to-r from-[#451A03] via-[#0C4A6E] to-[#3B0764] border border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.45)] flex items-end justify-between p-3.5 active:scale-98 transition"
        >
          <div className="absolute inset-0 grid grid-cols-3 gap-1 opacity-80 pointer-events-none">
            <TraderBackgroundIllustration background={dubaiBg} className="w-full h-full" />
            <TraderBackgroundIllustration background={gramBg} className="w-full h-full" />
            <TraderBackgroundIllustration background={moonBg} className="w-full h-full" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

          <div dir="rtl" className="relative z-10 text-right">
            <div className="text-[17px] font-black text-white drop-shadow">
              {isFa ? 'پس‌زمینه‌های استخراج (۶۰ تالار ۳ بعدی)' : '60 3D Stage Backgrounds'}
            </div>
            <div className="text-[11px] font-bold text-amber-300 mt-0.5">
              {isFa ? 'بیسیک • پریمیوم • حماسی (از طریق جعبه شانس)' : 'Basic • Premium • Epic'}
            </div>
          </div>

          <button
            type="button"
            className="relative z-10 px-5 py-2 rounded-full bg-gradient-to-b from-[#FBBF24] via-[#F59E0B] to-[#EA580C] text-white font-black text-[13.5px] shadow-[0_6px_18px_rgba(0,0,0,0.35),inset_0_1.5px_1px_rgba(255,255,255,0.55)] whitespace-nowrap"
          >
            {isFa ? 'پس‌زمینه‌ها' : 'Backgrounds'}
          </button>
        </div>

        {/* FULL-WIDTH 4TH FEATURE BANNER CARD: فریم‌های سلطنتی پروفایل (Basic / Premium / Epic Frames!) */}
        <div
          onClick={() => {
            playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
            setSubView('frames');
          }}
          data-testid="store-open-frames-btn"
          className="group cursor-pointer rounded-[22px] overflow-hidden relative max-w-md mx-auto mt-3.5 bg-gradient-to-r from-[#2E1065] via-[#1E293B] to-[#451A03] border border-amber-400/35 shadow-[0_14px_34px_rgba(0,0,0,0.45)] p-3.5 flex items-center justify-between gap-3 active:scale-98 transition"
        >
          {/* Left: 3 Ornate Framed Avatars Preview (Basic, Premium, Epic) */}
          <div className="flex items-center -space-x-2 shrink-0">
            <FramedAvatarBox
              avatarSrc={activeEquippedAvatarSpec.imageUrl}
              alt="Basic Frame"
              frameId="frame_basic_gold_ring"
              sizeClass="w-11 h-11"
            />
            <FramedAvatarBox
              avatarSrc={activeEquippedAvatarSpec.imageUrl}
              alt="Premium Frame"
              frameId="frame_prem_phoenix_wings"
              sizeClass="w-13 h-13 z-10"
            />
            <FramedAvatarBox
              avatarSrc={activeEquippedAvatarSpec.imageUrl}
              alt="Epic Frame"
              frameId="frame_epic_king_of_rats"
              sizeClass="w-14 h-14 z-20"
            />
          </div>

          <div dir="rtl" className="flex-1 min-w-0 text-right space-y-1">
            <div className="text-[15px] font-black text-white leading-snug">
              فریم‌های سلطنتی پروفایل (۳۰ قاب ویژه)
            </div>
            <div className="text-[11px] font-bold text-amber-300 leading-snug">
              بیسیک • پریمیوم • حماسی (نمایش در هدر و رتبه‌بندی)
            </div>
            <div className="pt-0.5">
              <span className="px-4 py-1 rounded-full bg-gradient-to-b from-[#FBBF24] via-[#F59E0B] to-[#EA580C] text-white font-black text-[12px] shadow inline-block">
                مشاهده فریم‌ها ✨
              </span>
            </div>
          </div>
        </div>

        {/* 5TH FEATURE CARD IN STORE HUB: PHOTO-TO-MOUSE MYSTERY AVATAR STUDIO (1,000 STARS) */}
        <div
          onClick={() => {
            playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
            setShowPhotoStudioModal(true);
          }}
          data-testid="store-open-photo-avatar-studio-btn"
          className="group cursor-pointer rounded-[24px] overflow-hidden relative max-w-md mx-auto mt-3.5 bg-gradient-to-r from-[#1A2947] via-[#1E3258] to-[#17253F] hover:brightness-105 border border-sky-400/35 shadow-[0_12px_30px_rgba(0,0,0,0.45)] p-3 flex items-center justify-between gap-2.5 active:scale-98 transition"
        >
          {/* Left: Real Human Selfie -> 3D Mouse Caricature Preview */}
          <div className="flex items-center gap-1 shrink-0">
            <div className="w-13 h-15 rounded-2xl bg-[#0F172A] border border-white/15 overflow-hidden relative shadow">
              <img
                src="/assets/samples/real_selfie_1.jpg"
                alt="عکس واقعی"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-0.5 inset-x-0.5 rounded bg-black/75 text-[8px] font-black text-white text-center">
                عکس شما
              </span>
            </div>

            <span className="text-sky-400 font-black text-xs">←</span>

            <div className="w-13 h-15 rounded-2xl bg-gradient-to-b from-[#0066FF] to-[#003EBB] border border-sky-300/40 overflow-hidden flex items-center justify-center p-1 relative shadow">
              <img
                src="/assets/mice/xemp_bodybuilder_flex.png?v=42"
                alt="کاراکتر موشی اختصاصی"
                className="w-full h-full object-contain"
              />
              <span className="absolute bottom-0.5 inset-x-0.5 rounded bg-amber-500 text-[8px] font-black text-slate-950 text-center">
                ژست شانسی
              </span>
            </div>
          </div>

          {/* Right: Title, Mystery Rarity Subtitle & 1,000 Stars CTA */}
          <div dir="rtl" className="flex-1 min-w-0 text-right space-y-1">
            <div className="text-[13px] font-black text-white leading-snug">
              ساخت کاراکتر موشی با عکس شما
            </div>
            <div className="text-[10.5px] font-bold text-sky-200 leading-snug">
              ژست شانسی: بیسیک • پریمیوم • حماسی
            </div>
            <div className="pt-1 flex items-center justify-start gap-2">
              <span className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white font-black text-[11px] shadow inline-flex items-center gap-1.5">
                <span>ساخت شانسی</span>
                <span dir="ltr" className="font-mono-num">
                  1,000 ⭐
                </span>
              </span>
            </div>
          </div>
        </div>

        <CustomPhotoAvatarStudioModal
          isOpen={showPhotoStudioModal}
          onClose={() => setShowPhotoStudioModal(false)}
          onAvatarEquipped={(newId) => {
            const found = useGameStore.getState().customStoreSkins.find((s) => s.id === newId);
            if (found) {
              const resolvedTier: AvatarTier =
                found.tier === 'basic' || found.tier === 'premium' || found.tier === 'epic'
                  ? found.tier
                  : 'epic';
              setSelectedAvatar({
                id: found.id,
                tier: resolvedTier,
                title_fa: found.titleFa || 'موش چهره من',
                title_en: found.titleEn || found.titleFa || 'My Mouse Face',
                role_fa: found.descFa || 'کاراکتر موشی اختصاصی ساخته‌شده با عکس چهره شما',
                story_fa: 'آواتار سه‌بعدی اختصاصی شما که از روی عکس سلفی شما ساخته شده است.',
                bonus_fa: found.bonusFa || '+۳۵٪ سود ساعتی / +۳۵٪ قدرت ضربه',
                priceStars: 1000,
                priceCheese: 0,
                pphBonusPct: 35,
                tapBonusPct: 35,
                imageUrl: found.ratImage,
                primaryColor: '#0066FF',
                secondaryColor: '#1E3A8A',
                accentColor: '#FBBF24',
              });
            }
            setShowPhotoStudioModal(false);
          }}
        />

        {onBackToCity && (
          <button
            onClick={onBackToCity}
            aria-label="بازگشت"
            data-testid="store-back-to-city-btn"
            className="fixed bottom-20 left-0 z-40 w-11 h-11 rounded-r-xl bg-[#2B3954]/95 hover:bg-[#364768] border border-l-0 border-white/15 flex items-center justify-center text-white shadow-lg active:scale-95 transition"
          >
            <span className="text-xl font-black">›</span>
          </button>
        )}
      </div>
    );
  }

  // ===========================================================================
  // VIEW 2: AVATARS WARDROBE (بیسیک / پریمیوم / حماسی)
  // ===========================================================================
  if (subView === 'avatars') {
    const isEquipped = equippedSkin === selectedAvatar.id;
    const isUnlocked = isAvatarOwnedOrUnlocked(selectedAvatar);

    return (
      <div
        dir="rtl"
        data-testid="premium-store-avatars"
        className="min-h-[calc(100dvh-68px)] bg-[#19253D] text-white pt-[72px] pb-28 select-none relative overflow-x-hidden flex flex-col"
      >
        {renderStoreTopTabs()}

        {/* TOP 3D DRESSING ROOM PEDESTAL STAGE */}
        <div
          dir="ltr"
          className="relative w-full min-h-[312px] sm:min-h-[328px] flex items-stretch overflow-hidden bg-gradient-to-r from-[#261726] via-[#1B2741] to-[#19253D] border-y border-white/[0.08]"
        >
          {/* Ambient Backstage Glow */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_115px_145px,rgba(245,158,11,0.14),transparent_58%)]" />

          {/* Locked Left 3D Stage & Pedestal Column (Character + Podium Locked in Identical SVG Coordinate Space) */}
          <div className="relative w-[170px] sm:w-[216px] shrink-0 min-h-[304px] sm:min-h-[328px] select-none pointer-events-none">
            <svg
              viewBox="0 0 240 320"
              preserveAspectRatio="xMidYMax meet"
              className="absolute inset-0 w-full h-full"
              fill="none"
            >
              <defs>
                {/* Backstage Mirror Frame Gradient */}
                <linearGradient id="mirrorFrameGold" x1="18" y1="18" x2="165" y2="245" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.75" />
                  <stop offset="50%" stopColor="#B45309" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#78350F" stopOpacity="0.35" />
                </linearGradient>
                <linearGradient id="mirrorGlass" x1="25" y1="24" x2="155" y2="240" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2A1B2E" stopOpacity="0.85" />
                  <stop offset="55%" stopColor="#1A162B" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#121829" stopOpacity="0.9" />
                </linearGradient>

                {/* Velvet Curtain Gradients */}
                <linearGradient id="velvetCurtainBase" x1="16" y1="20" x2="96" y2="245" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#DC2626" />
                  <stop offset="45%" stopColor="#B91C1C" />
                  <stop offset="85%" stopColor="#7F1D1D" />
                  <stop offset="100%" stopColor="#450A0A" />
                </linearGradient>
                <linearGradient id="velvetFoldShade" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#450A0A" stopOpacity="0.75" />
                  <stop offset="50%" stopColor="#EF4444" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#450A0A" stopOpacity="0.8" />
                </linearGradient>

                {/* Overhead Spotlight Cone */}
                <linearGradient id="stageSpotlight" x1="120" y1="10" x2="120" y2="265" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.22" />
                  <stop offset="65%" stopColor="#38BDF8" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#1E293B" stopOpacity="0" />
                </linearGradient>

                {/* 3D Podium Cylinder Wall & Deck Gradients */}
                <linearGradient id="podiumWall" x1="20" y1="255" x2="220" y2="296" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#17223B" />
                  <stop offset="22%" stopColor="#2B3E66" />
                  <stop offset="48%" stopColor="#3B5284" />
                  <stop offset="78%" stopColor="#223152" />
                  <stop offset="100%" stopColor="#111A2E" />
                </linearGradient>
                <linearGradient id="podiumDeckTop" x1="35" y1="234" x2="205" y2="270" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#526D9E" />
                  <stop offset="45%" stopColor="#384D78" />
                  <stop offset="100%" stopColor="#233252" />
                </linearGradient>
                <radialGradient id="podiumCenterGlow" cx="50%" cy="48%" r="50%">
                  <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.32" />
                  <stop offset="65%" stopColor="#3B82F6" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#1E293B" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="podiumGoldTrim" x1="22" y1="252" x2="218" y2="252" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#92400E" stopOpacity="0.5" />
                  <stop offset="35%" stopColor="#FBBF24" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#FEF08A" stopOpacity="0.95" />
                  <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#78350F" stopOpacity="0.5" />
                </linearGradient>
              </defs>

              {/* 1. Backstage Vanity Mirror Frame (Left-Anchored) */}
              <rect
                x="16"
                y="18"
                width="136"
                height="226"
                rx="10"
                fill="url(#mirrorGlass)"
                stroke="url(#mirrorFrameGold)"
                strokeWidth="3.5"
              />
              {/* Subtle Inner Mirror Trim & Diagonal Sheen */}
              <rect
                x="22"
                y="24"
                width="124"
                height="214"
                rx="6"
                stroke="#FDE68A"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
              <path
                d="M95 26 L138 26 L78 236 L42 236 Z"
                fill="#FFFFFF"
                fillOpacity="0.03"
              />

              {/* Subtle Decorative Oval Wall Mirror on Backstage Wall (Behind Character, Not Text) */}
              <ellipse
                cx="188"
                cy="126"
                rx="32"
                ry="62"
                fill="#231F33"
                fillOpacity="0.45"
                stroke="#855E3C"
                strokeOpacity="0.4"
                strokeWidth="4.5"
              />
              <ellipse
                cx="188"
                cy="126"
                rx="26"
                ry="55"
                stroke="#FDE68A"
                strokeOpacity="0.1"
                strokeWidth="1"
              />

              {/* 2. Lush 3D Red Velvet Stage Drapery inside the Frame */}
              <path
                d="M19 21 H92 C88 95 82 168 74 241 H19 Z"
                fill="url(#velvetCurtainBase)"
              />
              {/* 3D Pleated Curtain Folds */}
              <path
                d="M31 21 C33 95 30 168 28 241 M48 21 C49 95 45 168 42 241 M66 21 C65 95 60 168 56 241 M82 21 C79 95 74 168 68 241"
                stroke="#450A0A"
                strokeOpacity="0.65"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M25 21 C26 95 24 168 22 241 M40 21 C41 95 38 168 35 241 M57 21 C57 95 53 168 49 241 M74 21 C72 95 67 168 62 241"
                stroke="#FCA5A5"
                strokeOpacity="0.22"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Overhead Stage Spotlight Cone */}
              <path
                d="M82 18 L158 18 L208 256 L32 256 Z"
                fill="url(#stageSpotlight)"
              />

              {/* 3. Multi-Layered 3D Cylindrical VIP Stage Pedestal (Centered at cx=120) */}
              {/* Floor Ambient Drop Shadow */}
              <ellipse cx="120" cy="296" rx="106" ry="18" fill="#090D16" fillOpacity="0.7" />
              <ellipse cx="120" cy="293" rx="98" ry="15" fill="#000000" fillOpacity="0.55" />

              {/* Lower Metallic Base Step */}
              <path
                d="M18 264 L18 288 A102 18 0 0 0 222 288 L222 264 Z"
                fill="#141E33"
              />
              <ellipse
                cx="120"
                cy="288"
                rx="102"
                ry="18"
                stroke="#475569"
                strokeOpacity="0.35"
                strokeWidth="1.2"
              />

              {/* Main 3D Cylinder Body */}
              <path
                d="M22 250 L22 282 A98 17 0 0 0 218 282 L218 250 Z"
                fill="url(#podiumWall)"
              />
              {/* Bottom Rim Glow on Cylinder */}
              <path
                d="M22 282 A98 17 0 0 0 218 282"
                stroke="#64748B"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                fill="none"
              />

              {/* Main Podium Top Deck Surface (Character Stands Here at cx=120, cy=250) */}
              <ellipse
                cx="120"
                cy="250"
                rx="98"
                ry="17.5"
                fill="url(#podiumDeckTop)"
                stroke="url(#podiumGoldTrim)"
                strokeWidth="1.8"
              />
              {/* Spotlight Pool & Inner VIP Ring on Podium Deck */}
              <ellipse
                cx="120"
                cy="250"
                rx="86"
                ry="14"
                fill="url(#podiumCenterGlow)"
                stroke="#93C5FD"
                strokeOpacity="0.22"
                strokeWidth="1"
              />
              {/* Contact Shadow Under Character's Feet */}
              <ellipse
                cx="120"
                cy="252"
                rx="52"
                ry="8"
                fill="#090D16"
                fillOpacity="0.6"
              />

              {/* 4. Full-Body 3D Mouse Locked Directly to Podium Top Deck Surface (cx=120, shoes at cy=253) */}
              <image
                href={
                  selectedAvatar.imageUrl.startsWith('/assets/mice/')
                    ? `${selectedAvatar.imageUrl.split('?')[0]}?v=42`
                    : selectedAvatar.imageUrl
                }
                x="18"
                y="16"
                width="204"
                height="245"
                preserveAspectRatio="xMidYMid meet"
                data-testid="stage-avatar-image"
              />
            </svg>
          </div>

          {/* Right Side Cohesive Info Card (Zero Awkward Empty Gap!) */}
          <div
            dir="rtl"
            className="relative flex-1 min-w-0 pl-2 pr-3 sm:pr-4 my-auto py-3 flex flex-col justify-center z-10"
          >
            <div className="rounded-2xl bg-[#0D1526]/82 backdrop-blur-md border border-white/12 p-3 shadow-xl space-y-2 text-right">
              <div className="space-y-1">
                <h2 className="text-[15px] sm:text-[17.5px] font-black text-white leading-snug">
                  {selectedAvatar.title_fa}
                </h2>
                <p className="text-[10.5px] font-semibold text-sky-300 leading-snug">
                  {selectedAvatar.role_fa}
                </p>
                <p className="text-[10px] text-slate-300/90 leading-relaxed line-clamp-2">
                  {selectedAvatar.story_fa}
                </p>
              </div>

              <div className="pt-0.5 border-t border-white/[0.08] flex flex-col items-start gap-2">
                <span className="text-[11px] font-extrabold text-amber-300 leading-snug">
                  {selectedAvatar.bonus_fa}
                </span>

                {isEquipped ? (
                  <div className="inline-flex items-center gap-1.5 text-emerald-300 text-[12.5px] font-extrabold">
                    <CheckSvgIcon className="w-4 h-4 text-emerald-400" />
                    <span>آواتار فعال</span>
                  </div>
                ) : isUnlocked ? (
                  <button
                    type="button"
                    data-testid="equip-avatar-btn"
                    onClick={() => handleEquipOrBuyAvatar(selectedAvatar)}
                    className="w-full py-2 px-3 rounded-xl bg-[#2584F4] hover:bg-[#1B72DA] text-white font-black text-[12px] shadow-md active:scale-95 transition text-center"
                  >
                    انتخاب آواتار
                  </button>
                ) : selectedAvatar.unlockLevel && characterLevel < selectedAvatar.unlockLevel ? (
                  <div className="w-full space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-300">
                      باز شدن خودکار در سطح {selectedAvatar.unlockLevel} یا از جعبه شانس
                    </div>
                    <button
                      type="button"
                      data-testid="go-to-lucky-box-from-avatars-btn"
                      onClick={() => handleEquipOrBuyAvatar(selectedAvatar)}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white font-black text-[11.5px] shadow-md active:scale-95 transition flex items-center justify-center gap-1"
                    >
                      <span>دریافت از جعبه شانس 🎁</span>
                    </button>
                  </div>
                ) : (
                  <div className="w-full space-y-1.5">
                    <div className="text-[10px] font-bold text-sky-300">
                      فقط از طریق جعبه شانس قابل دریافت است
                    </div>
                    <button
                      type="button"
                      data-testid="go-to-lucky-box-from-avatars-btn"
                      onClick={() => handleEquipOrBuyAvatar(selectedAvatar)}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#EA580C] text-white font-black text-[11.5px] shadow-md active:scale-95 transition flex items-center justify-center gap-1"
                    >
                      <span>امتحان شانس در جعبه شانس 🎁</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3 CATEGORY TABS: بیسیک | پریمیوم | حماسی */}
        <div
          dir="rtl"
          className="grid grid-cols-3 border-b border-white/[0.08] bg-[#19253D] px-4 pt-2.5"
        >
          {(
            [
              { id: 'basic', label: 'بیسیک' },
              { id: 'premium', label: 'پریمیوم' },
              { id: 'epic', label: 'حماسی' },
            ] as const
          ).map((tab) => {
            const active = avatarTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`avatar-tab-${tab.id}`}
                onClick={() => {
                  setAvatarTab(tab.id);
                  const firstInTab = TRADER_AVATARS_CATALOG.find((a) => a.tier === tab.id);
                  if (firstInTab) setSelectedAvatar(firstInTab);
                }}
                className={`pb-2.5 text-[15px] font-black transition relative ${
                  active ? 'text-white' : 'text-[#8FA3C4] hover:text-white/85'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-[3px] bg-white rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* CUSTOM PHOTO AVATARS ROW (IF USER GENERATED ANY) */}
        {customAvatarsAsSpecs.length > 0 && (
          <div className="px-3.5 pt-3">
            <div className="text-[11.5px] font-black text-sky-300 mb-2">
              ✨ آواتارهای اختصاصی ساخته‌شده با عکس چهره شما ({customAvatarsAsSpecs.length})
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {customAvatarsAsSpecs.map((av) => {
                const isSelected = selectedAvatar.id === av.id;
                const isCurrentEquipped = equippedSkin === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    data-testid={`custom-avatar-card-${av.id}`}
                    onClick={() => {
                      playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                      setSelectedAvatar(av);
                    }}
                    className={`relative aspect-square rounded-[16px] overflow-hidden bg-gradient-to-b from-[#0066FF] to-[#003EBB] border transition-all active:scale-95 ${
                      isSelected
                        ? 'border-amber-300 ring-2 ring-amber-300/50 shadow-lg'
                        : 'border-sky-300/30'
                    }`}
                  >
                    <img
                      src={av.imageUrl}
                      alt={av.title_fa}
                      className="w-full h-full object-contain p-1"
                    />
                    {isCurrentEquipped && (
                      <div className="absolute inset-x-0 bottom-0 bg-black/75 py-0.5 px-1.5 flex items-center justify-between">
                        <span className="text-[9.5px] font-extrabold text-amber-300 truncate">
                          چهره من
                        </span>
                        <CheckSvgIcon className="w-3 h-3 text-emerald-400 shrink-0" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4-COLUMN AVATAR GRID */}
        <div className="p-3.5 grid grid-cols-4 gap-2.5">
          {filteredAvatars.map((av) => {
            const isSelected = selectedAvatar.id === av.id;
            const isCurrentEquipped = equippedSkin === av.id;
            const unlocked = isAvatarOwnedOrUnlocked(av);

            return (
              <button
                key={av.id}
                type="button"
                data-testid={`avatar-card-${av.id}`}
                onMouseEnter={() => preloadImageIntoRam(av.imageUrl, 'high')}
                onPointerDown={() => preloadImageIntoRam(av.imageUrl, 'high')}
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setSelectedAvatar(av);
                }}
                className={`relative aspect-square rounded-[16px] overflow-hidden bg-[#2B3954] border transition-all active:scale-95 ${
                  isSelected
                    ? 'border-white ring-2 ring-white/40 shadow-[0_6px_16px_rgba(0,0,0,0.45)]'
                    : 'border-white/[0.08] hover:border-white/25'
                }`}
              >
                <div className="w-full h-full pt-1 px-1 flex items-end justify-center">
                  <TraderAvatarIllustration avatar={av} mode="portrait" className="w-full h-full" />
                </div>

                {isCurrentEquipped ? (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent pt-3 pb-1 px-1.5 flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-[#CBD5E1] truncate">
                      {av.id === 'default_rat' ? 'پیش فرض' : av.title_fa}
                    </span>
                    <CheckSvgIcon className="w-3.5 h-3.5 text-white shrink-0" />
                  </div>
                ) : !unlocked ? (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent pt-2.5 pb-1 px-1.5 flex items-center justify-center">
                    <span className="text-[9.5px] font-black text-amber-300 inline-flex items-center gap-0.5">
                      {av.unlockLevel ? `Lv.${av.unlockLevel}` : '🎁 جعبه شانس'}
                    </span>
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setSubView('hub')}
          aria-label="بازگشت به فروشگاه ویژه"
          data-testid="avatars-back-btn"
          className="fixed bottom-20 left-0 z-40 w-11 h-11 rounded-r-xl bg-[#2B3954]/95 hover:bg-[#364768] border border-l-0 border-white/15 flex items-center justify-center text-white shadow-lg active:scale-95 transition"
        >
          <span className="text-xl font-black">›</span>
        </button>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 3: BACKGROUNDS STORE (پس‌زمینه‌ها — بیسیک / پریمیوم / حماسی)
  // ===========================================================================
  if (subView === 'backgrounds') {
    const isBgEquipped = isBackgroundCurrentlyEquipped(selectedBg);
    const isBgUnlocked = isBackgroundOwnedOrUnlocked(selectedBg);

    return (
      <div
        dir="rtl"
        data-testid="premium-store-backgrounds"
        className="min-h-[calc(100dvh-68px)] bg-[#19253D] text-white pt-[72px] pb-28 select-none relative overflow-x-hidden flex flex-col"
      >
        {renderStoreTopTabs()}

        {/* TOP 3D LIVE BACKGROUND + MOUSE PREVIEW STAGE */}
        <div
          dir="ltr"
          className="relative w-full min-h-[308px] sm:min-h-[320px] flex items-stretch overflow-hidden border-y border-white/[0.08]"
        >
          {/* Full Live 3D Background Preview */}
          <TraderBackgroundIllustration
            background={selectedBg}
            className="absolute inset-0 w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/30 to-[#090F16]/88 pointer-events-none" />

          {/* Current Equipped 3D Mouse Standing Firmly on the Selected Background Floor with Soft Contact Shadow */}
          <div className="absolute left-[12px] sm:left-[24px] bottom-[16px] w-[184px] sm:w-[194px] h-[256px] flex items-end justify-center pointer-events-none">
            {/* Soft Multi-Layer Floor Contact Shadow Under Shoes */}
            <div
              data-testid="store-bg-preview-contact-shadow"
              className="absolute bottom-[4px] left-1/2 -translate-x-1/2 pointer-events-none flex items-center justify-center"
            >
              <div
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.24) 54%, rgba(0,0,0,0) 78%)',
                }}
                className="w-[156px] h-[26px] rounded-[100%] blur-[5px]"
              />
              <div
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.32) 60%, rgba(0,0,0,0) 84%)',
                }}
                className="absolute w-[104px] h-[13px] rounded-[100%] blur-[2.5px]"
              />
            </div>

            <TraderAvatarIllustration
              avatar={activeEquippedAvatarSpec}
              mode="fullbody"
              className="relative z-10 w-full h-full drop-shadow-[0_5px_12px_rgba(0,0,0,0.35)]"
            />
          </div>

          {/* Right Side Cohesive Background Info Card (Zero Awkward Empty Gap & Lucky Box Only!) */}
          <div
            dir="rtl"
            className="relative ml-[184px] sm:ml-[206px] mr-3 my-auto py-3 flex-1 flex flex-col justify-center z-10"
          >
            <div className="rounded-2xl bg-[#0D1526]/84 backdrop-blur-md border border-white/15 p-3 shadow-xl space-y-2 text-right">
              <div className="space-y-1">
                <h2 className="text-[15px] sm:text-[18px] font-black text-white leading-snug">
                  {selectedBg.title_fa}
                </h2>
                <p className="text-[10.5px] font-semibold text-sky-300 leading-snug">
                  {selectedBg.subtitle_fa}
                </p>
                <p className="text-[10px] text-slate-200/90 leading-relaxed line-clamp-2">
                  {selectedBg.story_fa}
                </p>
              </div>

              <div className="pt-1 border-t border-white/[0.08] flex flex-col items-start gap-2">
                <span className="text-[11px] font-extrabold text-amber-300 leading-snug">
                  {selectedBg.bonus_fa}
                </span>

                {isBgEquipped ? (
                  <div className="inline-flex items-center gap-1.5 text-emerald-300 text-[12.5px] font-extrabold">
                    <CheckSvgIcon className="w-4 h-4 text-emerald-400" />
                    <span>پس‌زمینه فعال</span>
                  </div>
                ) : isBgUnlocked ? (
                  <button
                    type="button"
                    data-testid="equip-bg-btn"
                    onClick={() => handleEquipOrBuyBackground(selectedBg)}
                    className="w-full py-2 px-3 rounded-xl bg-[#2584F4] hover:bg-[#1B72DA] text-white font-black text-[12px] shadow-md active:scale-95 transition text-center"
                  >
                    انتخاب پس‌زمینه
                  </button>
                ) : selectedBg.unlockLevel &&
                  characterLevel < selectedBg.unlockLevel &&
                  selectedBg.priceStars === 0 ? (
                  <div className="w-full space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-300">
                      باز شدن خودکار در سطح {selectedBg.unlockLevel} یا از جعبه شانس
                    </div>
                    <button
                      type="button"
                      data-testid="go-to-lucky-box-from-bgs-btn"
                      onClick={() => handleEquipOrBuyBackground(selectedBg)}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white font-black text-[11.5px] shadow-md active:scale-95 transition flex items-center justify-center gap-1"
                    >
                      <span>دریافت از جعبه شانس 🎁</span>
                    </button>
                  </div>
                ) : (
                  <div className="w-full space-y-1.5">
                    <div className="text-[10px] font-bold text-sky-300">
                      فقط از طریق جعبه شانس قابل دریافت است
                    </div>
                    <button
                      type="button"
                      data-testid="go-to-lucky-box-from-bgs-btn"
                      onClick={() => handleEquipOrBuyBackground(selectedBg)}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#EA580C] text-white font-black text-[11.5px] shadow-md active:scale-95 transition flex items-center justify-center gap-1"
                    >
                      <span>امتحان شانس در جعبه شانس 🎁</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3 CATEGORY TABS FOR BACKGROUNDS: بیسیک | پریمیوم | حماسی */}
        <div
          dir="rtl"
          className="grid grid-cols-3 border-b border-white/[0.08] bg-[#19253D] px-4 pt-2.5"
        >
          {(
            [
              { id: 'basic', label: 'بیسیک' },
              { id: 'premium', label: 'پریمیوم' },
              { id: 'epic', label: 'حماسی' },
            ] as const
          ).map((tab) => {
            const active = bgTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`bg-tab-${tab.id}`}
                onClick={() => {
                  setBgTab(tab.id);
                  const firstInTab = TRADER_BACKGROUNDS_CATALOG.find((b) => b.tier === tab.id);
                  if (firstInTab) setSelectedBg(firstInTab);
                }}
                className={`pb-2.5 text-[15px] font-black transition relative ${
                  active ? 'text-white' : 'text-[#8FA3C4] hover:text-white/85'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-[3px] bg-white rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* 3-COLUMN GRID OF 3D STAGE BACKGROUNDS */}
        <div className="p-3.5 grid grid-cols-3 gap-2.5">
          {filteredBackgrounds.map((bg) => {
            const isSelected = selectedBg.id === bg.id;
            const isCurrentEquipped = isBackgroundCurrentlyEquipped(bg);
            const unlocked = isBackgroundOwnedOrUnlocked(bg);

            return (
              <button
                key={bg.id}
                type="button"
                data-testid={`bg-card-${bg.id}`}
                onMouseEnter={() => preloadImageIntoRam(bg.imageUrl, 'high')}
                onPointerDown={() => preloadImageIntoRam(bg.imageUrl, 'high')}
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setSelectedBg(bg);
                }}
                className={`relative aspect-[0.82] rounded-[16px] overflow-hidden bg-[#2B3954] border transition-all active:scale-95 ${
                  isSelected
                    ? 'border-white ring-2 ring-white/40 shadow-[0_6px_16px_rgba(0,0,0,0.45)]'
                    : 'border-white/[0.08] hover:border-white/25'
                }`}
              >
                <TraderBackgroundIllustration background={bg} className="w-full h-full" />

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent pt-4 pb-1.5 px-2 flex items-center justify-between gap-1">
                  <span className="text-[10px] font-extrabold text-white truncate">
                    {bg.title_fa}
                  </span>
                  {isCurrentEquipped ? (
                    <CheckSvgIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : !unlocked ? (
                    <span className="text-[9.5px] font-black text-amber-300 inline-flex items-center gap-0.5 shrink-0">
                      {bg.unlockLevel && bg.priceStars === 0 ? `Lv.${bg.unlockLevel}` : '🎁'}
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setSubView('hub')}
          aria-label="بازگشت به فروشگاه ویژه"
          data-testid="backgrounds-back-btn"
          className="fixed bottom-20 left-0 z-40 w-11 h-11 rounded-r-xl bg-[#2B3954]/95 hover:bg-[#364768] border border-l-0 border-white/15 flex items-center justify-center text-white shadow-lg active:scale-95 transition"
        >
          <span className="text-xl font-black">›</span>
        </button>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 3.5: LUXURY PROFILE AVATAR FRAMES STORE (فریم‌ها — بیسیک / پریمیوم / حماسی)
  // ===========================================================================
  if (subView === 'frames') {
    const isFrameEquipped = equippedFrame === selectedFrame.id;
    const isFrameUnlocked = isFrameOwnedOrUnlocked(selectedFrame);

    return (
      <div
        dir="rtl"
        data-testid="premium-store-frames"
        className="min-h-[calc(100dvh-68px)] bg-[#19253D] text-white pt-[72px] pb-28 select-none relative overflow-x-hidden flex flex-col"
      >
        {renderStoreTopTabs()}

        {/* TOP LIVE FRAME PREVIEW STAGE */}
        <div
          dir="ltr"
          className="relative w-full min-h-[268px] flex items-center justify-between overflow-hidden bg-gradient-to-r from-[#1E1436] via-[#17233B] to-[#19253D] border-y border-white/[0.08] px-3.5 py-4 gap-3"
        >
          {/* Ambient Spotlight behind the Frame */}
          <div
            className="absolute left-6 top-1/2 -translate-y-1/2 w-44 h-44 rounded-full blur-2xl pointer-events-none"
            style={{ background: selectedFrame.glowColor }}
          />

          {/* Left: Live Framed Avatar Preview Pedestal */}
          <div className="relative w-[148px] sm:w-[168px] shrink-0 flex flex-col items-center justify-center">
            <FramedAvatarBox
              avatarSrc={activeEquippedAvatarSpec.imageUrl}
              alt={selectedFrame.title_fa}
              frameId={selectedFrame.id}
              sizeClass="w-[126px] h-[126px] sm:w-[138px] sm:h-[138px]"
            />
            <span className="mt-2.5 px-2.5 py-0.5 rounded-full bg-black/50 border border-white/15 text-[10px] font-black text-amber-300">
              پیش‌نمایش روی عکس پروفایل
            </span>
          </div>

          {/* Right: Cohesive Frame Details Card (Tight Spacing, Lucky Box Only) */}
          <div dir="rtl" className="relative flex-1 min-w-0 z-10">
            <div className="rounded-2xl bg-[#0D1526]/84 backdrop-blur-md border border-white/15 p-3 shadow-xl space-y-2 text-right">
              <div className="space-y-1">
                <h2 className="text-[15px] sm:text-[17.5px] font-black text-white leading-snug">
                  {selectedFrame.title_fa}
                </h2>
                <p className="text-[10.5px] font-semibold text-sky-300 leading-snug">
                  {selectedFrame.subtitle_fa}
                </p>
                <p className="text-[10px] text-slate-300/90 leading-relaxed line-clamp-2">
                  {selectedFrame.story_fa}
                </p>
              </div>

              <div className="pt-1 border-t border-white/[0.08] flex flex-col items-start gap-2">
                <span className="text-[11px] font-extrabold text-amber-300 leading-snug">
                  {selectedFrame.bonus_fa}
                </span>

                {isFrameEquipped ? (
                  <div className="inline-flex items-center gap-1.5 text-emerald-300 text-[12.5px] font-extrabold">
                    <CheckSvgIcon className="w-4 h-4 text-emerald-400" />
                    <span>فریم فعال پروفایل</span>
                  </div>
                ) : isFrameUnlocked ? (
                  <button
                    type="button"
                    data-testid="equip-frame-btn"
                    onClick={() => handleEquipOrGetFrame(selectedFrame)}
                    className="w-full py-2 px-3 rounded-xl bg-[#2584F4] hover:bg-[#1B72DA] text-white font-black text-[12px] shadow-md active:scale-95 transition text-center"
                  >
                    انتخاب فریم پروفایل
                  </button>
                ) : (
                  <div className="w-full space-y-1.5">
                    <div className="text-[10px] font-bold text-sky-300">
                      فقط از طریق جعبه شانس قابل دریافت است
                    </div>
                    <button
                      type="button"
                      data-testid="go-to-lucky-box-from-frames-btn"
                      onClick={() => handleEquipOrGetFrame(selectedFrame)}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#EA580C] text-white font-black text-[11.5px] shadow-md active:scale-95 transition flex items-center justify-center gap-1"
                    >
                      <span>امتحان شانس در جعبه شانس 🎁</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3 CATEGORY TABS FOR FRAMES: بیسیک | پریمیوم | حماسی */}
        <div
          dir="rtl"
          className="grid grid-cols-3 border-b border-white/[0.08] bg-[#19253D] px-4 pt-2.5"
        >
          {(
            [
              { id: 'basic', label: 'بیسیک' },
              { id: 'premium', label: 'پریمیوم' },
              { id: 'epic', label: 'حماسی' },
            ] as const
          ).map((tab) => {
            const active = frameTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`frame-tab-${tab.id}`}
                onClick={() => {
                  setFrameTab(tab.id);
                  const firstInTab = AVATAR_FRAMES_CATALOG.find((f) => f.tier === tab.id);
                  if (firstInTab) setSelectedFrame(firstInTab);
                }}
                className={`pb-2.5 text-[15px] font-black transition relative ${
                  active ? 'text-white' : 'text-[#8FA3C4] hover:text-white/85'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-[3px] bg-white rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* 3-COLUMN GRID OF 30 ORNATE PROFILE FRAMES */}
        <div className="p-3.5 grid grid-cols-3 gap-2.5">
          {filteredFrames.map((frame) => {
            const isSelected = selectedFrame.id === frame.id;
            const isCurrentEquipped = equippedFrame === frame.id;
            const unlocked = isFrameOwnedOrUnlocked(frame);

            return (
              <button
                key={frame.id}
                type="button"
                data-testid={`frame-card-${frame.id}`}
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setSelectedFrame(frame);
                }}
                className={`relative rounded-[18px] p-2.5 bg-[#2B3954] border transition-all active:scale-95 flex flex-col items-center justify-between gap-2 ${
                  isSelected
                    ? 'border-white ring-2 ring-white/40 shadow-[0_6px_16px_rgba(0,0,0,0.45)]'
                    : 'border-white/[0.08] hover:border-white/25'
                }`}
              >
                <FramedAvatarBox
                  avatarSrc={activeEquippedAvatarSpec.imageUrl}
                  alt={frame.title_fa}
                  frameId={frame.id}
                  sizeClass="w-18 h-18 mt-1"
                />

                <div className="w-full text-center space-y-0.5">
                  <div className="text-[10.5px] font-extrabold text-white truncate">
                    {frame.title_fa}
                  </div>
                  <div className="flex items-center justify-center gap-1 text-[9.5px] font-black">
                    {isCurrentEquipped ? (
                      <span className="text-emerald-400 inline-flex items-center gap-0.5">
                        <CheckSvgIcon className="w-3 h-3" />
                        <span>فعال</span>
                      </span>
                    ) : unlocked ? (
                      <span className="text-sky-300">باز شده ✓</span>
                    ) : (
                      <span className="text-amber-300">🎁 جعبه شانس</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setSubView('hub')}
          aria-label="بازگشت به فروشگاه ویژه"
          data-testid="frames-back-btn"
          className="fixed bottom-20 left-0 z-40 w-11 h-11 rounded-r-xl bg-[#2B3954]/95 hover:bg-[#364768] border border-l-0 border-white/15 flex items-center justify-center text-white shadow-lg active:scale-95 transition"
        >
          <span className="text-xl font-black">›</span>
        </button>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 4: SPECIAL STORE CARDS (فروشگاه ویژه — Offline Boosts | دوستان تدی | سپر ضد باخت)
  // Exact 100/100 Minimal Layout Matching image_3b36d973.png & image_364eddde.png
  // ===========================================================================
  return (
    <div
      dir="rtl"
      data-testid="premium-store-cards"
      className="min-h-[calc(100dvh-68px)] bg-[#19253D] text-white px-4 pt-[72px] pb-28 select-none relative overflow-x-hidden"
    >
      {renderStoreTopTabs()}

      {/* Clean Minimal Centered Title (Matches "فروشگاه ویژه" in image_3b36d973.png) */}
      <h1 className="text-[26px] sm:text-[28px] font-black text-white text-center mt-2 mb-5 tracking-tight">
        {isFa ? 'فروشگاه ویژه' : 'Special Store'}
      </h1>

      {/* Sectioned Vertical Stack of Horizontal Split Cards */}
      <div className="max-w-md mx-auto space-y-6">
        {STORE_CARD_SECTIONS.map((sec) => {
          const sectionProducts = STORE_CARD_PRODUCTS.filter((p) => p.section === sec.id);

          return (
            <section key={sec.id} className="space-y-3">
              {/* Section Header Row with Right Title + (?) Icon & Subtle Live Status on Left */}
              <div className="flex items-center justify-between px-0.5">
                <button
                  type="button"
                  onClick={() => {
                    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                    addToast(sec.helpToastTitleFa, sec.helpToastBodyFa, 'stars');
                  }}
                  className="inline-flex items-center gap-1.5 text-[#8FA3C4] hover:text-white transition"
                >
                  <span
                    dir="ltr"
                    className="text-[15px] font-bold tracking-tight text-[#9DB0CE]"
                  >
                    {sec.titleFa}
                  </span>
                  <span className="w-[18px] h-[18px] rounded-full border border-[#8FA3C4]/80 flex items-center justify-center text-[11px] font-bold text-[#8FA3C4]">
                    ?
                  </span>
                </button>

                {sec.id === 'offline_boosts' && (
                  <span
                    data-testid="store-offline-cap-badge"
                    className="text-[11px] font-bold text-[#8FA3C4] font-mono-num"
                  >
                    {autoBotExpiresAt > Date.now()
                      ? `فعال: ${Math.max(12, autoBotMaxHours || 12)} ساعت`
                      : 'پایه: ۳ ساعت رایگان'}
                  </span>
                )}

                {sec.id === 'teddy_friends' && (
                  <span className="text-[11px] font-bold text-[#8FA3C4] font-mono-num">
                    دوستان شما: {referralsCount || 0}
                  </span>
                )}

                {sec.id === 'special_arsenal' && (
                  <span
                    data-testid="store-active-pvp-shields-badge"
                    className="text-[11px] font-bold text-[#8FA3C4] font-mono-num"
                  >
                    سپر فعال: {pvpLossShields || 0}
                  </span>
                )}
              </div>

              {/* Horizontal Split Cards List */}
              <div className="space-y-3">
                {sectionProducts.map((product) => (
                  <div
                    key={product.id}
                    data-testid={`store-card-product-${product.id}`}
                    className="rounded-[16px] bg-[#2B3B59] overflow-hidden flex flex-row items-stretch h-[142px] sm:h-[148px] shadow-[0_8px_22px_rgba(0,0,0,0.28)]"
                  >
                    {/* Right Pane in RTL: Full-Bleed Square 3D Studio Render */}
                    <div className="w-[142px] sm:w-[148px] h-full shrink-0 overflow-hidden">
                      <StoreProductArtwork3D productId={product.id} />
                    </div>

                    {/* Left Pane in RTL: Title, 2-Line Description & Golden Pill CTA */}
                    <div className="flex-1 px-3.5 py-3 flex flex-col justify-between text-right min-w-0">
                      <div className="space-y-1">
                        <h3 className="text-[15.5px] sm:text-[16.5px] font-black text-white leading-snug truncate">
                          {product.titleFa}
                        </h3>
                        <p className="text-[11.5px] sm:text-[12px] font-medium text-[#9DB0CE] leading-[1.45] line-clamp-2">
                          {product.subtitleFa}
                        </p>
                      </div>

                      <button
                        type="button"
                        data-testid={`buy-store-card-stars-${product.id}`}
                        onClick={() => handleBuyStoreCardProduct(product, false)}
                        className="w-full h-[36px] rounded-full bg-gradient-to-b from-[#FFBD3C] to-[#F4901A] hover:brightness-105 active:scale-[0.98] transition text-white font-black text-[13px] shadow-[0_3px_0_#B86207,0_4px_12px_rgba(244,144,26,0.3)] flex items-center justify-center gap-1"
                      >
                        <span>بخر</span>
                        <span dir="ltr" className="font-mono-num">
                          {product.starsPrice.toLocaleString('en-US')}
                        </span>
                        <StarSvgIcon className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <button
        onClick={() => setSubView('hub')}
        aria-label="بازگشت به فروشگاه ویژه"
        data-testid="cards-back-btn"
        className="fixed bottom-20 left-0 z-40 w-11 h-11 rounded-r-xl bg-[#2B3954]/95 hover:bg-[#364768] border border-l-0 border-white/15 flex items-center justify-center text-white shadow-lg active:scale-95 transition"
      >
        <span className="text-xl font-black">›</span>
      </button>
    </div>
  );
};

