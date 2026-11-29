import React from 'react';

export type StoreCardProductId =
  | 'teddy_friend_1'
  | 'teddy_friend_5'
  | 'card_pvp_shield_arsenal'
  | 'bot_ai_scalper_12h'
  | 'bot_quantum_miner_24h'
  | 'bot_imperial_citadel_72h'
  | 'card_bloomberg_terminal_pph'
  | 'card_sovereign_black_vip'
  | 'card_academy_master_pass';

export type StoreCardCategoryId =
  | 'all'
  | 'auto_miner'
  | 'tactical_airdrop'
  | 'permanent_boost';

export type StoreCardSectionId = 'offline_boosts' | 'teddy_friends' | 'special_arsenal';

export interface StoreCardProductSpec {
  id: StoreCardProductId;
  category: Exclude<StoreCardCategoryId, 'all'>;
  section: StoreCardSectionId;
  badgeFa: string;
  badgeColor: 'amber' | 'emerald' | 'purple' | 'rose' | 'sky';
  titleFa: string;
  subtitleFa: string;
  perksFa: string[];
  starsPrice: number;
  coinPrice: number;
  imageUrl: string;
}

export const STORE_CARD_SECTIONS: {
  id: StoreCardSectionId;
  titleFa: string;
  helpToastTitleFa: string;
  helpToastBodyFa: string;
}[] = [
  {
    id: 'offline_boosts',
    titleFa: 'Offline Boosts',
    helpToastTitleFa: 'استخراج آفلاین (Offline Boosts)',
    helpToastBodyFa:
      '۳ ساعت اول استخراج آفلاین برای همه رایگان است. با خرید این بسته‌ها سقف استخراج آفلاین شما به ۱۲، ۲۴ یا ۷۲ ساعت افزایش می‌یابد.',
  },
  {
    id: 'teddy_friends',
    titleFa: 'دوستان تدی',
    helpToastTitleFa: 'دوستان تدی (Teddy Friends)',
    helpToastBodyFa:
      'هر دوست تدی یک زیرمجموعه دائمی به حساب شما اضافه می‌کند تا کارت‌ها، ماموریت‌ها و شرط دعوت دوستان در ایردراپ تکمیل شود.',
  },
  {
    id: 'special_arsenal',
    titleFa: 'سپر و بوست ویژه',
    helpToastTitleFa: 'سپر ضد باخت و بوست دائمی',
    helpToastBodyFa:
      'سپر ضد باخت مانع کسر سکه در نبردهای PvP می‌شود و کارت بوست ویژه سود ساعتی (PPH) شما را برای همیشه ۵۰٪ افزایش می‌دهد.',
  },
];

export const STORE_CARD_PRODUCTS: StoreCardProductSpec[] = [
  // SECTION 1: OFFLINE BOOSTS (Exact match with image_3b36d973.png)
  {
    id: 'bot_ai_scalper_12h',
    category: 'auto_miner',
    section: 'offline_boosts',
    badgeFa: '۱۲ ساعت آفلاین',
    badgeColor: 'sky',
    titleFa: 'Offline Boost ۱۲ ساعت',
    subtitleFa: 'دریافت پاداش آفلاین برای ۱۲ ساعت آینده. فقط یک‌بار قابل استفاده است.',
    perksFa: ['۱۲ ساعت استخراج آفلاین', '+۱۲ ساعت سود فوری'],
    starsPrice: 100,
    coinPrice: 0,
    imageUrl: '/assets/store_cards/rocket_12h_white.jpg',
  },
  {
    id: 'bot_quantum_miner_24h',
    category: 'auto_miner',
    section: 'offline_boosts',
    badgeFa: '۲۴ ساعت آفلاین',
    badgeColor: 'emerald',
    titleFa: 'Offline Boost ۲۴ ساعت',
    subtitleFa: 'جمع پاداش آفلاین برای ۲۴ ساعت آینده. یک‌بار قابل استفاده است.',
    perksFa: ['۲۴ ساعت استخراج خودکار', '+۲۴ ساعت سود آنی'],
    starsPrice: 250,
    coinPrice: 0,
    imageUrl: '/assets/store_cards/rocket_24h_teal.jpg',
  },
  {
    id: 'bot_imperial_citadel_72h',
    category: 'auto_miner',
    section: 'offline_boosts',
    badgeFa: '۷۲ ساعت آفلاین',
    badgeColor: 'amber',
    titleFa: 'Offline Boost ۷۲ ساعت',
    subtitleFa: 'دریافت جایزه آفلاین برای ۷۲ ساعت آینده. یک‌بار کار می‌کند.',
    perksFa: ['۷۲ ساعت استخراج بی‌وقفه', '+۴۸ ساعت سود فوری'],
    starsPrice: 500,
    coinPrice: 0,
    imageUrl: '/assets/store_cards/rocket_72h_gold.jpg',
  },

  // SECTION 2: TEDDY FRIENDS (Exact match with image_364eddde.png)
  {
    id: 'teddy_friend_1',
    category: 'tactical_airdrop',
    section: 'teddy_friends',
    badgeFa: '+۱ دوست',
    badgeColor: 'amber',
    titleFa: '۱ دوست تدی',
    subtitleFa: 'کمک می‌کند کارت‌ها و ماموریت‌هایی که به دوستان نیاز دارند را بهبود ببخشید.',
    perksFa: ['+۱ دوست فعال 🧸', '+۱۰۰,۰۰۰ سکه'],
    starsPrice: 100,
    coinPrice: 0,
    imageUrl: '/assets/store_cards/teddy_friend_one.jpg',
  },
  {
    id: 'teddy_friend_5',
    category: 'tactical_airdrop',
    section: 'teddy_friends',
    badgeFa: '+۵ دوست',
    badgeColor: 'emerald',
    titleFa: '۵ دوست عروسکی',
    subtitleFa: 'کمک می‌کند کارت‌ها و ماموریت‌هایی که به دوستان نیاز دارند را بهبود ببخشید.',
    perksFa: ['+۵ دوست فعال 🧸', '+۵۰۰,۰۰۰ سکه'],
    starsPrice: 250,
    coinPrice: 0,
    imageUrl: '/assets/store_cards/teddy_friends_five.jpg',
  },

  // SECTION 3: ANTI-LOSS SHIELD & VIP PPH BOOST
  {
    id: 'card_pvp_shield_arsenal',
    category: 'tactical_airdrop',
    section: 'special_arsenal',
    badgeFa: '۵ سپر ضد باخت',
    badgeColor: 'sky',
    titleFa: 'سپر ضد باخت (۵ عدد)',
    subtitleFa: 'در صورت باخت در نبرد مذاکره، هیچ سکه‌ای از موجودی شما کم نمی‌شود.',
    perksFa: ['+۵ سپر ضد باخت 🛡️', '+۵ توربو و شارژ ⚡'],
    starsPrice: 100,
    coinPrice: 0,
    imageUrl: '/assets/store_cards/pvp_shield_studio.jpg',
  },
  {
    id: 'card_sovereign_black_vip',
    category: 'permanent_boost',
    section: 'special_arsenal',
    badgeFa: '+۵۰٪ سود ساعتی',
    badgeColor: 'amber',
    titleFa: 'بوست +۵۰٪ سود ساعتی',
    subtitleFa: 'افزایش دائمی ۵۰٪ سود در ساعت (PPH) و تقویت مستقیم امتیاز ایردراپ.',
    perksFa: ['+۵۰٪ PPH دائمی', '+۲,۵۰۰ باتری ⚡'],
    starsPrice: 500,
    coinPrice: 0,
    imageUrl: '/assets/store_cards/pph_boost_card_vip.jpg',
  },
];

/**
 * Clean 3D Studio Cover Artwork for the "کارت‌ها" Feature Card on the Premium Store Hub
 * (`data-testid="store-open-cards-btn"`)
 */
export const StoreCardsHubCover3D: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <img
        src="/assets/store_cards/store_cards_hub_cover.jpg"
        alt="کارت‌ها و بوسترهای ویژه"
        loading="eager"
        decoding="sync"
        className="w-full h-full object-cover object-center scale-[1.03] group-hover:scale-105 transition-transform duration-300"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-transparent to-transparent" />
    </div>
  );
};

/**
 * Clean Full-Bleed 3D Studio Artwork for each Store Card Product
 */
export const StoreProductArtwork3D: React.FC<{ productId: StoreCardProductId }> = ({
  productId,
}) => {
  const found = STORE_CARD_PRODUCTS.find((p) => p.id === productId);
  const src = found?.imageUrl || '/assets/store_cards/rocket_12h_white.jpg';

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#1E2B45]">
      <img
        src={src}
        alt={found?.titleFa || 'Store Product'}
        loading="eager"
        decoding="sync"
        className="w-full h-full object-cover object-center select-none"
      />
    </div>
  );
};
