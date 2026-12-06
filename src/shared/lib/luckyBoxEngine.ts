import {
  TRADER_AVATARS_CATALOG,
  TRADER_BACKGROUNDS_CATALOG,
  TraderAvatarSpec,
  TraderBackgroundSpec,
} from '../config/traderAvatarsCatalog';
import { AVATAR_FRAMES_CATALOG, AvatarFrameSpec } from '../config/avatarFramesCatalog';
import {
  LEVEL_HOURLY_BENCHMARKS,
  UserActivitySnapshot,
  calculateUserActivityMultiplier,
  roundCleanEconomyAmount,
} from './economyEngine';

export type LuckyBoxId =
  | 'free_daily'
  | 'daily'
  | 'mixed'
  | 'empires'
  | 'heroes'
  | 'avatars'
  | 'villains'
  | 'cyber'
  | 'tycoons'
  | 'legends'
  | 'special_avatars';

export type LuckyBoxCardTheme = 'blue' | 'gold';

export type LootItemRarity = 'mythic' | 'epic' | 'rare' | 'uncommon';

export type LootRewardType =
  | 'avatar'
  | 'background'
  | 'frame'
  | 'teddy_friend'
  | 'offline_boost'
  | 'cheese'
  | 'keys'
  | 'battle_shield'
  | 'pph_boost'
  | 'energy_pack';

export type AvatarTierCategory = 'epic' | 'premium' | 'basic';

export interface LuckyBoxLootItem {
  id: string;
  titleFa: string;
  subtitleFa: string;
  shortBadgeFa?: string;
  rarity: LootItemRarity;
  rewardType: LootRewardType;
  /** Avatar or frame tier when rewardType === 'avatar' | 'frame' */
  avatarTier?: AvatarTierCategory;
  /** Weight in percentage (sums to 100 across a box's loot table) */
  dropChancePct: number;
  /** Formatted label shown on card & reveal badge, e.g. "0.3%", "2.5%", "14%" */
  dropBadgeText: string;
  /** Skin ID from TRADER_AVATARS_CATALOG if rewardType === 'avatar' */
  skinId?: string;
  /** Background ID from TRADER_BACKGROUNDS_CATALOG if rewardType === 'background' */
  backgroundId?: string;
  /** Frame ID from AVATAR_FRAMES_CATALOG if rewardType === 'frame' */
  frameId?: string;
  /** Direct image URL for character, background, or 3D treasure icon */
  imageUrl: string;
  /** Numeric amount for cheese, keys, battle_shield, pph_boost, energy_pack, teddy_friend, offline_boost (hours) */
  amount: number;
}

export interface LuckyBoxSpec {
  id: LuckyBoxId;
  titleFa: string;
  subtitleFa: string;
  theme: LuckyBoxCardTheme;
  starPrice: number;
  cheesePrice: number;
  initialFreeCount: number;
  /** Dedicated 3D rendered box cover artwork */
  heroImageUrl: string;
  /** 5 character image URLs used as fallback/accents */
  coverCharacters: string[];
  chestAccentColor: string;
  lootTable: LuckyBoxLootItem[];
}

export interface BoxCategoryOddsSummary {
  epicAvatarPct: number;
  premiumAvatarPct: number;
  basicAvatarPct: number;
  totalAvatarPct: number;
  backgroundPct: number;
  framePct: number;
  teddyFriendPct: number;
  offlineBoostPct: number;
  coinsAndItemsPct: number;
}

export const DEFAULT_LUCKY_BOX_INVENTORY: Record<LuckyBoxId, number> = {
  free_daily: 1,
  daily: 0,
  mixed: 0,
  empires: 0,
  heroes: 0,
  avatars: 0,
  villains: 0,
  cyber: 0,
  tycoons: 0,
  legends: 0,
  special_avatars: 0,
};

function formatDropPctBadge(pct: number): string {
  const rounded = Math.round(pct * 100) / 100;
  return `${rounded}%`;
}

function getAvatarById(id: string): TraderAvatarSpec {
  const found = TRADER_AVATARS_CATALOG.find((a) => a.id === id);
  if (!found) {
    throw new Error(`Avatar ID not found in TRADER_AVATARS_CATALOG: ${id}`);
  }
  return found;
}

function getBackgroundById(id: string): TraderBackgroundSpec {
  const found = TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === id);
  if (!found) {
    throw new Error(`Background ID not found in TRADER_BACKGROUNDS_CATALOG: ${id}`);
  }
  return found;
}

function getFrameById(id: string): AvatarFrameSpec {
  const found = AVATAR_FRAMES_CATALOG.find((f) => f.id === id);
  if (!found) {
    throw new Error(`Frame ID not found in AVATAR_FRAMES_CATALOG: ${id}`);
  }
  return found;
}

interface ThemedBoxBlueprint {
  id: LuckyBoxId;
  titleFa: string;
  subtitleFa: string;
  theme: LuckyBoxCardTheme;
  starPrice: number;
  cheesePrice: number;
  initialFreeCount: number;
  heroImageUrl: string;
  chestAccentColor: string;
  epicAvatarIds: string[];
  premiumAvatarIds: string[];
  basicAvatarIds: string[];
  backgroundIds: string[];
  frameIds: string[]; // Dynamic list of Epic, Premium, and Basic frames summing cleanly to 9.0%
  teddyPack: { smallCount: number; bigCount: number };
  offlineHours: { primaryHours: number; eliteHours: number };
  pphBoostAmount: number;
  energyPackAmount: number;
  shieldCount: number;
  keysCount: number;
  coinsSmall: number;
  coinsJackpot: number;
}

/**
 * Complete 10-Crate Blueprint covering:
 * - All 113 Characters (44 Epic + 41 Premium + 28 Basic)
 * - All 60 Stage Backgrounds (22 Epic + 22 Premium + 16 Basic)
 * - All 30 Profile Avatar Frames (10 Epic + 10 Premium + 10 Basic)
 * - All 7 Tactical & Economy Reward Types (Teddy Friends, Offline Boost, PPH Boost, Energy Pack, Battle Shield, Golden Keys, Gold Coins)
 */
const BOX_BLUEPRINTS: ThemedBoxBlueprint[] = [
  // ===========================================================================
  // 1. جعبه تدارکات روزانه (Daily Supply Crate) — 25 Stars
  // ===========================================================================
  {
    id: 'daily',
    titleFa: 'جعبه تدارکات روزانه',
    subtitleFa: 'کاراکترهای تریدر، پس‌زمینه‌های استخراج، فریم پروفایل، دوست تدی، انرژی و سکه',
    theme: 'blue',
    starPrice: 25,
    cheesePrice: 250_000,
    initialFreeCount: 2,
    heroImageUrl: '/assets/luckybox/box_daily.jpg',
    chestAccentColor: '#38BDF8',
    epicAvatarIds: [
      'hero_dark_knight',
      'xemp_wizard_mage',
      'epic_gold_titan',
      'epic_astro_commander',
    ],
    premiumAvatarIds: [
      'prem_wallstreet_wolf',
      'xemp_bodybuilder_flex',
      'prem_fighty_boxer',
      'prem_marta_vc',
    ],
    basicAvatarIds: [
      'default_rat',
      'basic_ninja_scalper',
      'basic_female_analyst',
    ],
    backgroundIds: [
      'bg_lvl1_bronze_vault',
      'bg_lvl2_silver_desk',
      'bg_basic_coffee_chart',
      'bg_prem_dubai_burj',
      'bg_prem_miami_sunset',
      'bg_epic_moon_base',
    ],
    frameIds: [
      'frame_epic_archangel_seraph',
      'frame_prem_royal_laurel',
      'frame_basic_starter_bronze',
      'frame_basic_amber_honeycomb',
    ],
    teddyPack: { smallCount: 1, bigCount: 3 },
    offlineHours: { primaryHours: 6, eliteHours: 12 },
    pphBoostAmount: 5_000,
    energyPackAmount: 1_000,
    shieldCount: 2,
    keysCount: 2,
    coinsSmall: 100_000,
    coinsJackpot: 350_000,
  },

  // ===========================================================================
  // 2. جعبه ترکیبی وال‌استریت (Wall Street Mixed Crate) — 35 Stars
  // ===========================================================================
  {
    id: 'mixed',
    titleFa: 'جعبه ترکیبی وال‌استریت',
    subtitleFa: 'ترکیب متوازن کاراکترهای وال‌استریت، فریم، پس‌زمینه، راکت آفلاین و موتور سود',
    theme: 'gold',
    starPrice: 35,
    cheesePrice: 450_000,
    initialFreeCount: 1,
    heroImageUrl: '/assets/luckybox/box_mixed.jpg',
    chestAccentColor: '#F59E0B',
    epicAvatarIds: [
      'xemp_hulk_titan',
      'villain_joker_chaos',
      'xemp_mma_champion',
      'epic_gram_emperor',
    ],
    premiumAvatarIds: [
      'cult_viking_ragnar',
      'xemp_firefighter_hero',
      'xemp_witch_sorceress',
      'prem_london_lord',
    ],
    basicAvatarIds: [
      'basic_tuxedo_banker',
      'basic_blonde_vc',
      'basic_fomo_survivor',
    ],
    backgroundIds: [
      'bg_lvl3_gold_lounge',
      'bg_lvl4_platinum_floor',
      'bg_basic_tokyo_capsule',
      'bg_prem_monaco_yacht',
      'bg_prem_london_clock',
      'bg_epic_gram_temple',
    ],
    frameIds: [
      'frame_epic_valhalla_thor',
      'frame_prem_phoenix_wings',
      'frame_prem_eclipse_solar',
      'frame_basic_gold_ring',
      'frame_basic_carbon_stealth',
    ],
    teddyPack: { smallCount: 1, bigCount: 4 },
    offlineHours: { primaryHours: 8, eliteHours: 16 },
    pphBoostAmount: 8_500,
    energyPackAmount: 1_500,
    shieldCount: 2,
    keysCount: 3,
    coinsSmall: 250_000,
    coinsJackpot: 700_000,
  },

  // ===========================================================================
  // 3. جعبه تمدن‌ها و امپراتوری‌ها (Ancient Empires Crate) — 45 Stars
  // ===========================================================================
  {
    id: 'empires',
    titleFa: 'جعبه تمدن‌ها و امپراتوری‌ها',
    subtitleFa: 'پادشاهان باستان، فرعون، کوروش، سامورایی، سزار + کاخ‌ها و فریم‌های امپراتوری',
    theme: 'gold',
    starPrice: 45,
    cheesePrice: 700_000,
    initialFreeCount: 1,
    heroImageUrl: '/assets/luckybox/box_empires.jpg',
    chestAccentColor: '#D97706',
    epicAvatarIds: [
      'cult_egypt_pharaoh',
      'cult_japan_shogun',
      'cult_persia_cyrus',
      'cult_china_dragon',
    ],
    premiumAvatarIds: [
      'cult_arabia_emir',
      'cult_russia_oligarch',
      'cult_rome_caesar',
      'cult_sparta_leonidas',
      'cult_ottoman_sultan',
    ],
    basicAvatarIds: [
      'cult_texas_oil_baron',
      'cult_mexico_mariachi',
      'cult_brazil_carnival',
    ],
    backgroundIds: [
      'bg_cult_egypt_pyramid',
      'bg_cult_persepolis_hall',
      'bg_cult_arabia_palace',
      'bg_cult_moscow_kremlin',
      'bg_cult_kyoto_shogun',
      'bg_cult_rome_colosseum',
    ],
    frameIds: [
      'frame_epic_persepolis_wings',
      'frame_epic_chronos_clockwork',
      'frame_prem_samurai_crest',
      'frame_prem_celestial_astrolabe',
      'frame_basic_emerald_pulse',
      'frame_basic_sakura_petal',
    ],
    teddyPack: { smallCount: 1, bigCount: 5 },
    offlineHours: { primaryHours: 12, eliteHours: 24 },
    pphBoostAmount: 12_000,
    energyPackAmount: 2_000,
    shieldCount: 3,
    keysCount: 4,
    coinsSmall: 400_000,
    coinsJackpot: 1_100_000,
  },

  // ===========================================================================
  // 4. جعبه قهرمانان و ابرقدرت‌ها (Superheroes Crate) — 50 Stars
  // ===========================================================================
  {
    id: 'heroes',
    titleFa: 'جعبه قهرمانان و ابرقدرت‌ها',
    subtitleFa: 'آیرون‌من، اسپایدرمن، سوپرمن، ثور، گوکو، کریتوس، ولورین و دکتر استرنج',
    theme: 'blue',
    starPrice: 50,
    cheesePrice: 950_000,
    initialFreeCount: 1,
    heroImageUrl: '/assets/luckybox/box_heroes.jpg',
    chestAccentColor: '#3B82F6',
    epicAvatarIds: [
      'hero_spider_mouse',
      'hero_deadpool_merc',
      'hero_iron_stark',
      'hero_super_krypton',
      'hero_wakanda_panther',
    ],
    premiumAvatarIds: [
      'hero_wolverine_logan',
      'hero_strange_sorcerer',
      'hero_subzero_ninja',
      'hero_scorpion_ninja',
    ],
    basicAvatarIds: [
      'basic_redhead_quant',
      'basic_area51_visionary',
      'xemp_gym_athlete',
    ],
    backgroundIds: [
      'bg_hero_gotham_rooftop',
      'bg_hero_stark_tower',
      'bg_hero_wakanda_throne',
      'bg_epic_asgard_bifrost',
      'bg_lvl5_diamond_office',
      'bg_lvl6_epic_boardroom',
    ],
    frameIds: [
      'frame_epic_infinity_gems',
      'frame_epic_phoenix_inferno',
      'frame_prem_poseidon_trident',
      'frame_prem_thunder_volt',
      'frame_basic_sapphire_orbit',
      'frame_basic_frost_crystal',
    ],
    teddyPack: { smallCount: 2, bigCount: 5 },
    offlineHours: { primaryHours: 12, eliteHours: 24 },
    pphBoostAmount: 16_000,
    energyPackAmount: 2_500,
    shieldCount: 3,
    keysCount: 5,
    coinsSmall: 550_000,
    coinsJackpot: 1_500_000,
  },

  // ===========================================================================
  // 5. جعبه نخبه کاراکترها (Elite Avatars Crate) — 60 Stars
  // ===========================================================================
  {
    id: 'avatars',
    titleFa: 'جعبه نخبه کاراکترها',
    subtitleFa: 'ملکه امپراتوری، رئیس قبیله، ثور، گوکو، کریتوس، نهنگ دبی و اسطوره بسکتبال',
    theme: 'blue',
    starPrice: 60,
    cheesePrice: 1_200_000,
    initialFreeCount: 2,
    heroImageUrl: '/assets/luckybox/box_avatars.jpg',
    chestAccentColor: '#2563EB',
    epicAvatarIds: [
      'xemp_royal_queen',
      'xemp_native_chief',
      'hero_thor_thunder',
      'hero_goku_saiyan',
      'hero_kratos_spartan',
    ],
    premiumAvatarIds: [
      'xemp_grandma_cookies',
      'xemp_basketball_goat',
      'prem_dubai_whale',
      'cult_india_maharaja',
    ],
    basicAvatarIds: [
      'basic_hodl_veteran',
      'xemp_tennis_champion',
      'xemp_hipster_beanie',
    ],
    backgroundIds: [
      'bg_prem_zurich_vault',
      'bg_prem_paris_louvre',
      'bg_epic_dragon_treasury',
      'bg_epic_atlantis_palace',
      'bg_basic_cowork_hub',
      'bg_basic_chart_gallery',
    ],
    frameIds: [
      'frame_epic_dragon_sovereign',
      'frame_epic_prism_hologram',
      'frame_prem_diamond_halo',
      'frame_prem_emerald_serpent',
      'frame_basic_silver_crest',
      'frame_basic_retro_arcade',
    ],
    teddyPack: { smallCount: 2, bigCount: 5 },
    offlineHours: { primaryHours: 12, eliteHours: 24 },
    pphBoostAmount: 22_000,
    energyPackAmount: 3_000,
    shieldCount: 4,
    keysCount: 5,
    coinsSmall: 750_000,
    coinsJackpot: 2_000_000,
  },

  // ===========================================================================
  // 6. جعبه مافیا و اربابان سایه (Syndicate & Villains Crate) — 65 Stars
  // ===========================================================================
  {
    id: 'villains',
    titleFa: 'جعبه مافیا و اربابان سایه',
    subtitleFa: 'پدرخوانده، توماس شلبی، هایزنبرگ، تونی مونتانا، تانوس، دارث لرد و ونوم',
    theme: 'blue',
    starPrice: 65,
    cheesePrice: 1_500_000,
    initialFreeCount: 1,
    heroImageUrl: '/assets/luckybox/box_villains.jpg',
    chestAccentColor: '#6366F1',
    epicAvatarIds: [
      'villain_thanos_titan',
      'villain_darth_sith',
      'villain_venom_symbiote',
      'villain_godfather_don',
      'hero_homelander_apex',
    ],
    premiumAvatarIds: [
      'villain_thomas_shelby',
      'villain_heisenberg_cook',
      'villain_scarface_tony',
      'villain_squid_frontman',
    ],
    basicAvatarIds: [
      'villain_pirate_blackbeard',
      'villain_al_capone',
    ],
    backgroundIds: [
      'bg_villain_chaos_vault',
      'bg_villain_sith_star',
      'bg_villain_mafia_study',
      'bg_prem_vegas_bellagio',
      'bg_prem_istanbul_bosphorus',
      'bg_lvl7_legendary_ceo',
    ],
    frameIds: [
      'frame_epic_blackhole_singularity',
      'frame_epic_obsidian_crown',
      'frame_prem_viper_fangs',
      'frame_prem_crimson_katana',
      'frame_basic_obsidian_edge',
    ],
    teddyPack: { smallCount: 2, bigCount: 6 },
    offlineHours: { primaryHours: 12, eliteHours: 24 },
    pphBoostAmount: 28_000,
    energyPackAmount: 3_500,
    shieldCount: 4,
    keysCount: 6,
    coinsSmall: 950_000,
    coinsJackpot: 2_600_000,
  },

  // ===========================================================================
  // 7. جعبه کوانتوم و ساتوشی (Cyber & Satoshi Crate) — 70 Stars
  // ===========================================================================
  {
    id: 'cyber',
    titleFa: 'جعبه کوانتوم و ساتوشی',
    subtitleFa: 'معمار ساتوشی، اوراکل کوانتومی، نئو ماتریکس، ترمیناتور، پاول دورف و ویتالیک',
    theme: 'blue',
    starPrice: 70,
    cheesePrice: 1_800_000,
    initialFreeCount: 1,
    heroImageUrl: '/assets/luckybox/box_cyber.jpg',
    chestAccentColor: '#06B6D4',
    epicAvatarIds: [
      'epic_satoshi_architect',
      'epic_quantum_oracle',
      'tycoon_anonymous_hacker',
      'legend_neo_matrix',
      'legend_terminator_t800',
    ],
    premiumAvatarIds: [
      'prem_tokyo_samurai',
      'prem_onchain_sleuth',
      'prem_defi_wizard',
      'tycoon_jensen_gpu',
    ],
    basicAvatarIds: [
      'basic_bigbrain_ai',
      'basic_night_owl_coder',
      'tycoon_mark_metaverse',
    ],
    backgroundIds: [
      'bg_epic_satoshi_genesis',
      'bg_epic_quantum_core',
      'bg_epic_cyberpunk_2099',
      'bg_epic_metaverse_nexus',
      'bg_tycoon_anonymous_bunker',
      'bg_basic_hacker_dorm',
    ],
    frameIds: [
      'frame_epic_cyber_overlord',
      'frame_epic_aurora_borealis',
      'frame_prem_neon_glitch',
      'frame_basic_cyber_hex',
    ],
    teddyPack: { smallCount: 2, bigCount: 6 },
    offlineHours: { primaryHours: 16, eliteHours: 36 },
    pphBoostAmount: 35_000,
    energyPackAmount: 4_000,
    shieldCount: 5,
    keysCount: 7,
    coinsSmall: 1_250_000,
    coinsJackpot: 3_200_000,
  },

  // ===========================================================================
  // 8. جعبه غول‌های وال‌استریت (Billionaire Tycoons Crate) — 75 Stars
  // ===========================================================================
  {
    id: 'tycoons',
    titleFa: 'جعبه غول‌های وال‌استریت',
    subtitleFa: 'ایلان ماسک، ترامپ، پاول دورف، ویتالیک، وارن بافت، سی‌زد، مایکل سیلور و بزوس',
    theme: 'gold',
    starPrice: 75,
    cheesePrice: 2_100_000,
    initialFreeCount: 1,
    heroImageUrl: '/assets/luckybox/box_tycoons.jpg',
    chestAccentColor: '#10B981',
    epicAvatarIds: [
      'tycoon_elon_mars',
      'tycoon_donald_trump',
      'tycoon_pavel_durov',
      'tycoon_vitalik_eth',
    ],
    premiumAvatarIds: [
      'tycoon_cz_binance',
      'tycoon_warren_buffett',
      'tycoon_michael_saylor',
      'tycoon_jeff_orbital',
    ],
    basicAvatarIds: [
      'tycoon_steve_visionary',
      'basic_prop_auditor',
      'basic_macro_economist',
    ],
    backgroundIds: [
      'bg_tycoon_spacex_starbase',
      'bg_tycoon_whitehouse_oval',
      'bg_prem_telegram_ton_hq',
      'bg_prem_swiss_alps',
      'bg_prem_hongkong_peak',
      'bg_basic_mining_garage',
    ],
    frameIds: [
      'frame_epic_satoshi_genesis',
      'frame_prem_bull_horns',
      'frame_basic_titanium_gear',
    ],
    teddyPack: { smallCount: 3, bigCount: 7 },
    offlineHours: { primaryHours: 18, eliteHours: 36 },
    pphBoostAmount: 45_000,
    energyPackAmount: 4_500,
    shieldCount: 5,
    keysCount: 8,
    coinsSmall: 1_600_000,
    coinsJackpot: 4_200_000,
  },

  // ===========================================================================
  // 9. جعبه اسطوره‌های جهان (Global Legends Crate) — 80 Stars
  // ===========================================================================
  {
    id: 'legends',
    titleFa: 'جعبه اسطوره‌های جهان',
    subtitleFa: 'رونالدو CR7، مسی GOAT، جان ویک، مایکل جکسون، انیشتین، جیمز باند و شرلوک',
    theme: 'gold',
    starPrice: 80,
    cheesePrice: 2_300_000,
    initialFreeCount: 1,
    heroImageUrl: '/assets/luckybox/box_legends.jpg',
    chestAccentColor: '#EF4444',
    epicAvatarIds: [
      'legend_ronaldo_cr7',
      'legend_messi_goat',
      'legend_john_wick',
      'tycoon_blackrock_larry',
    ],
    premiumAvatarIds: [
      'legend_mj_moonwalk',
      'legend_albert_einstein',
      'legend_james_bond_007',
      'prem_f1_scalper',
    ],
    basicAvatarIds: [
      'legend_sherlock_holmes',
      'legend_salvador_dali',
      'basic_fitness_runner',
    ],
    backgroundIds: [
      'bg_legend_worldcup_stadium',
      'bg_prem_madrid_bernabeu',
      'bg_prem_bugatti_showroom',
      'bg_prem_f1_paddock',
      'bg_prem_tokyo_neon',
      'bg_lvl8_master_vault',
    ],
    frameIds: [
      'frame_epic_pharaoh_nemes',
      'frame_prem_amethyst_crown',
      'frame_basic_ruby_flare',
    ],
    teddyPack: { smallCount: 3, bigCount: 8 },
    offlineHours: { primaryHours: 24, eliteHours: 48 },
    pphBoostAmount: 55_000,
    energyPackAmount: 5_000,
    shieldCount: 6,
    keysCount: 9,
    coinsSmall: 2_000_000,
    coinsJackpot: 5_000_000,
  },

  // ===========================================================================
  // 10. جعبه سلطنتی اسطوره‌ها (Sovereign Olympus Crate) — 85 Stars
  // ===========================================================================
  {
    id: 'special_avatars',
    titleFa: 'جعبه سلطنتی اسطوره‌ها',
    subtitleFa: 'بارون روچیلد، خالق کلان‌شهر، رئیس فدرال رزرو، گاو جاودانه + فریم و پس‌زمینه سلطنتی',
    theme: 'gold',
    starPrice: 85,
    cheesePrice: 2_500_000,
    initialFreeCount: 1,
    heroImageUrl: '/assets/luckybox/box_special.jpg',
    chestAccentColor: '#F59E0B',
    epicAvatarIds: [
      'tycoon_rothschild_baron',
      'epic_creator_supreme',
      'epic_fed_chairman',
      'epic_bull_immortal',
    ],
    premiumAvatarIds: [
      'prem_monaco_captain',
      'villain_supreme_general',
      'villain_dracula_count',
      'villain_napoleon_emperor',
    ],
    basicAvatarIds: [
      'basic_hippie_hodler',
      'basic_rockstar_trader',
    ],
    backgroundIds: [
      'bg_epic_creator_cosmos',
      'bg_epic_eldorado_gold',
      'bg_epic_bitcoin_citadel',
      'bg_epic_blackhole_station',
      'bg_lvl9_grandmaster_fed',
      'bg_lvl10_lord_citadel',
    ],
    frameIds: [
      'frame_epic_king_of_rats',
      'frame_prem_rose_gold_lace',
      'frame_basic_mint_aurora',
    ],
    teddyPack: { smallCount: 3, bigCount: 10 },
    offlineHours: { primaryHours: 24, eliteHours: 48 },
    pphBoostAmount: 75_000,
    energyPackAmount: 6_000,
    shieldCount: 8,
    keysCount: 10,
    coinsSmall: 2_500_000,
    coinsJackpot: 6_000_000,
  },
];

/**
 * Builds a complete, probability-verified LuckyBoxSpec from a blueprint.
 * Category distribution per box sums to exactly 100.0%:
 * - Epic Avatars: 1.5%
 * - Premium Avatars: 4.5%
 * - Basic Avatars: 9.0%
 * - Stage Backgrounds: 9.0% (6 backgrounds * 1.5%)
 * - Profile Avatar Frames: 9.0% (Epic 1.5% + Premium 3.0% + Basic 4.5%)
 * - Teddy Friends: 8.0% (5.5% + 2.5%)
 * - Offline Mining Boosters: 15.0% (9.5% + 5.5%)
 * - Coins, Keys, Shields, PPH & Energy Packs: 44.0% (4% + 4% + 5% + 6% + 14% + 11%)
 */
function buildLuckyBoxFromBlueprint(bp: ThemedBoxBlueprint): LuckyBoxSpec {
  const lootTable: LuckyBoxLootItem[] = [];

  // 1. EPIC AVATARS (Total: 1.5%)
  const epicWeightEach = Number((1.5 / bp.epicAvatarIds.length).toFixed(4));
  bp.epicAvatarIds.forEach((skinId, idx) => {
    const av = getAvatarById(skinId);
    const weight =
      idx === bp.epicAvatarIds.length - 1
        ? Number((1.5 - epicWeightEach * (bp.epicAvatarIds.length - 1)).toFixed(4))
        : epicWeightEach;
    lootTable.push({
      id: `${bp.id}_epic_${av.id}`,
      titleFa: av.title_fa,
      subtitleFa: av.bonus_fa,
      shortBadgeFa: 'حماسی 🔥',
      rarity: 'mythic',
      rewardType: 'avatar',
      avatarTier: 'epic',
      skinId: av.id,
      dropChancePct: weight,
      dropBadgeText: formatDropPctBadge(weight),
      imageUrl: av.imageUrl,
      amount: 1,
    });
  });

  // 2. PREMIUM AVATARS (Total: 4.5%)
  const premWeightEach = Number((4.5 / bp.premiumAvatarIds.length).toFixed(4));
  bp.premiumAvatarIds.forEach((skinId, idx) => {
    const av = getAvatarById(skinId);
    const weight =
      idx === bp.premiumAvatarIds.length - 1
        ? Number((4.5 - premWeightEach * (bp.premiumAvatarIds.length - 1)).toFixed(4))
        : premWeightEach;
    lootTable.push({
      id: `${bp.id}_prem_${av.id}`,
      titleFa: av.title_fa,
      subtitleFa: av.bonus_fa,
      shortBadgeFa: 'پریمیوم ⭐',
      rarity: 'epic',
      rewardType: 'avatar',
      avatarTier: 'premium',
      skinId: av.id,
      dropChancePct: weight,
      dropBadgeText: formatDropPctBadge(weight),
      imageUrl: av.imageUrl,
      amount: 1,
    });
  });

  // 3. BASIC AVATARS (Total: 9.0%)
  const basicWeightEach = Number((9.0 / bp.basicAvatarIds.length).toFixed(4));
  bp.basicAvatarIds.forEach((skinId, idx) => {
    const av = getAvatarById(skinId);
    const weight =
      idx === bp.basicAvatarIds.length - 1
        ? Number((9.0 - basicWeightEach * (bp.basicAvatarIds.length - 1)).toFixed(4))
        : basicWeightEach;
    lootTable.push({
      id: `${bp.id}_basic_${av.id}`,
      titleFa: av.title_fa,
      subtitleFa: av.bonus_fa,
      shortBadgeFa: 'بیسیک 💎',
      rarity: 'rare',
      rewardType: 'avatar',
      avatarTier: 'basic',
      skinId: av.id,
      dropChancePct: weight,
      dropBadgeText: formatDropPctBadge(weight),
      imageUrl: av.imageUrl,
      amount: 1,
    });
  });

  // 4. STAGE BACKGROUNDS (Total: 9.0% across 6 backgrounds = 1.5% each)
  const bgWeightEach = Number((9.0 / bp.backgroundIds.length).toFixed(4));
  bp.backgroundIds.forEach((bgId, idx) => {
    const bg = getBackgroundById(bgId);
    const weight =
      idx === bp.backgroundIds.length - 1
        ? Number((9.0 - bgWeightEach * (bp.backgroundIds.length - 1)).toFixed(4))
        : bgWeightEach;
    lootTable.push({
      id: `${bp.id}_bg_${bg.id}`,
      titleFa: `پس‌زمینه ${bg.title_fa}`,
      subtitleFa: bg.bonus_fa,
      shortBadgeFa: 'پس‌زمینه 🏙️',
      rarity: bg.tier === 'epic' ? 'mythic' : bg.tier === 'premium' ? 'epic' : 'rare',
      rewardType: 'background',
      backgroundId: bg.id,
      dropChancePct: weight,
      dropBadgeText: formatDropPctBadge(weight),
      imageUrl: bg.imageUrl,
      amount: 1,
    });
  });

  // 5. PROFILE AVATAR FRAMES (Total: exactly 9.0% distributed proportionally by tier: Epic 1.5%, Premium 3.0%, Basic 4.5%)
  const resolvedFrames = bp.frameIds.map((frameId) => getFrameById(frameId));
  const epicFrames = resolvedFrames.filter((f) => f.tier === 'epic');
  const premFrames = resolvedFrames.filter((f) => f.tier === 'premium');
  const basicFrames = resolvedFrames.filter((f) => f.tier === 'basic');
  const sampleAvatarByTier: Record<AvatarTierCategory, string> = {
    epic: getAvatarById(bp.epicAvatarIds[0]).imageUrl,
    premium: getAvatarById(bp.premiumAvatarIds[0]).imageUrl,
    basic: getAvatarById(bp.basicAvatarIds[0]).imageUrl,
  };

  const pushTierFrames = (frames: AvatarFrameSpec[], tierBudgetPct: number) => {
    if (frames.length === 0) return;
    const each = Number((tierBudgetPct / frames.length).toFixed(4));
    frames.forEach((frame, idx) => {
      const weight =
        idx === frames.length - 1
          ? Number((tierBudgetPct - each * (frames.length - 1)).toFixed(4))
          : each;
      lootTable.push({
        id: `${bp.id}_frame_${frame.id}`,
        titleFa: `فریم ${frame.title_fa}`,
        subtitleFa: `${frame.bonus_fa} + نمایش در پروفایل و جدول امتیازات`,
        shortBadgeFa:
          frame.tier === 'epic'
            ? 'فریم حماسی 🔥'
            : frame.tier === 'premium'
            ? 'فریم پریمیوم 👑'
            : 'فریم بیسیک ✨',
        rarity: frame.tier === 'epic' ? 'mythic' : frame.tier === 'premium' ? 'epic' : 'rare',
        rewardType: 'frame',
        avatarTier: frame.tier,
        frameId: frame.id,
        dropChancePct: weight,
        dropBadgeText: formatDropPctBadge(weight),
        imageUrl: sampleAvatarByTier[frame.tier],
        amount: 1,
      });
    });
  };

  pushTierFrames(epicFrames, 1.5);
  pushTierFrames(premFrames, 3.0);
  pushTierFrames(basicFrames, 4.5);

  // 6. TEDDY FRIENDS (Total: 8.0% -> 5.5% + 2.5%)
  lootTable.push(
    {
      id: `${bp.id}_teddy_small`,
      titleFa: `+${bp.teddyPack.smallCount} دوست تدی (بازگشایی کارت‌های دعوت)`,
      subtitleFa: `+${bp.teddyPack.smallCount} زیرمجموعه دائمی + ${(
        bp.teddyPack.smallCount * 50_000
      ).toLocaleString('en-US')} سکه پاداش`,
      shortBadgeFa: `+${bp.teddyPack.smallCount} دوست تدی 🧸`,
      rarity: 'rare',
      rewardType: 'teddy_friend',
      dropChancePct: 5.5,
      dropBadgeText: '5.5%',
      imageUrl: '/assets/luckybox/loot_profit_engine.jpg',
      amount: bp.teddyPack.smallCount,
    },
    {
      id: `${bp.id}_teddy_big`,
      titleFa: `خانواده +${bp.teddyPack.bigCount} دوست تدی (بازگشایی کامل کارت‌ها)`,
      subtitleFa: `+${bp.teddyPack.bigCount} زیرمجموعه دائمی + ${(
        bp.teddyPack.bigCount * 50_000
      ).toLocaleString('en-US')} سکه پاداش`,
      shortBadgeFa: `+${bp.teddyPack.bigCount} دوست تدی 🧸`,
      rarity: 'epic',
      rewardType: 'teddy_friend',
      dropChancePct: 2.5,
      dropBadgeText: '2.5%',
      imageUrl: '/assets/luckybox/loot_profit_engine.jpg',
      amount: bp.teddyPack.bigCount,
    }
  );

  // 7. OFFLINE MINING BOOSTERS (Total: 15.0% -> 9.5% + 5.5%)
  lootTable.push(
    {
      id: `${bp.id}_offline_primary`,
      titleFa: `راکت استخراج آفلاین ${bp.offlineHours.primaryHours} ساعته`,
      subtitleFa: `${bp.offlineHours.primaryHours} ساعت استخراج خودکار + پاداش آنی سکه`,
      shortBadgeFa: `${bp.offlineHours.primaryHours}h آفلاین 🚀`,
      rarity: 'rare',
      rewardType: 'offline_boost',
      dropChancePct: 9.5,
      dropBadgeText: '9.5%',
      imageUrl: '/assets/luckybox/loot_profit_engine.jpg',
      amount: bp.offlineHours.primaryHours,
    },
    {
      id: `${bp.id}_offline_elite`,
      titleFa: `راکت طلایی استخراج آفلاین ${bp.offlineHours.eliteHours} ساعته`,
      subtitleFa: `${bp.offlineHours.eliteHours} ساعت کامل استخراج خودکار + پاداش آنی سکه`,
      shortBadgeFa: `${bp.offlineHours.eliteHours}h آفلاین 🚀`,
      rarity: 'epic',
      rewardType: 'offline_boost',
      dropChancePct: 5.5,
      dropBadgeText: '5.5%',
      imageUrl: '/assets/luckybox/loot_profit_engine.jpg',
      amount: bp.offlineHours.eliteHours,
    }
  );

  // 8. TACTICAL BOOSTERS, SHIELDS, KEYS & COINS (Total: 44.0% -> 4% + 4% + 5% + 6% + 14% + 11%)
  lootTable.push(
    {
      id: `${bp.id}_pph_boost`,
      titleFa: `موتور تقویت سود ساعتی (+${bp.pphBoostAmount.toLocaleString('en-US')}/h)`,
      subtitleFa: `افزایش دائمی سود ساعتی استخراج به میزان +${bp.pphBoostAmount.toLocaleString('en-US')}`,
      shortBadgeFa: `+${Math.round(bp.pphBoostAmount / 1000)}K/h سود ⚡`,
      rarity: 'epic',
      rewardType: 'pph_boost',
      dropChancePct: 4.0,
      dropBadgeText: '4%',
      imageUrl: '/assets/luckybox/loot_profit_engine.jpg',
      amount: bp.pphBoostAmount,
    },
    {
      id: `${bp.id}_energy_pack`,
      titleFa: `راکتور افزایش ظرفیت انرژی (+${bp.energyPackAmount.toLocaleString('en-US')})`,
      subtitleFa: `+${bp.energyPackAmount.toLocaleString('en-US')} ظرفیت انرژی دائمی + شارژ کامل فوری`,
      shortBadgeFa: `+${bp.energyPackAmount} انرژی 🔋`,
      rarity: 'rare',
      rewardType: 'energy_pack',
      dropChancePct: 4.0,
      dropBadgeText: '4%',
      imageUrl: '/assets/luckybox/loot_profit_engine.jpg',
      amount: bp.energyPackAmount,
    },
    {
      id: `${bp.id}_shield`,
      titleFa: `${bp.shieldCount} عدد سپر محافظ نبرد PvP`,
      subtitleFa: 'جلوگیری کامل از کسر سکه در باخت نبردهای مذاکره',
      shortBadgeFa: `+${bp.shieldCount} سپر 🛡️`,
      rarity: 'uncommon',
      rewardType: 'battle_shield',
      dropChancePct: 5.0,
      dropBadgeText: '5%',
      imageUrl: '/assets/luckybox/loot_battle_shield.jpg',
      amount: bp.shieldCount,
    },
    {
      id: `${bp.id}_keys`,
      titleFa: `${bp.keysCount} عدد کلید طلایی خزانه`,
      subtitleFa: 'افزایش مستقیم ضریب و امتیاز ایردراپ فصلی',
      shortBadgeFa: `+${bp.keysCount} کلید 🔑`,
      rarity: 'uncommon',
      rewardType: 'keys',
      dropChancePct: 6.0,
      dropBadgeText: '6%',
      imageUrl: '/assets/luckybox/loot_golden_keys.jpg',
      amount: bp.keysCount,
    },
    {
      id: `${bp.id}_coins_small`,
      titleFa: `بسته ${bp.coinsSmall.toLocaleString('en-US')} سکه طلا`,
      subtitleFa: `+${bp.coinsSmall.toLocaleString('en-US')} سکه نقدی فوری`,
      shortBadgeFa: 'سکه طلا 🪙',
      rarity: 'uncommon',
      rewardType: 'cheese',
      dropChancePct: 14.0,
      dropBadgeText: '14%',
      imageUrl: '/assets/luckybox/loot_gold_jackpot.jpg',
      amount: bp.coinsSmall,
    },
    {
      id: `${bp.id}_coins_jackpot`,
      titleFa: `خزانه ${bp.coinsJackpot.toLocaleString('en-US')} سکه طلا`,
      subtitleFa: `+${bp.coinsJackpot.toLocaleString('en-US')} سکه نقدی فوری`,
      shortBadgeFa: 'خزانه طلا 🪙',
      rarity: 'uncommon',
      rewardType: 'cheese',
      dropChancePct: 11.0,
      dropBadgeText: '11%',
      imageUrl: '/assets/luckybox/loot_gold_jackpot.jpg',
      amount: bp.coinsJackpot,
    }
  );

  const coverCharacters = [
    ...bp.epicAvatarIds.slice(0, 3).map((id) => getAvatarById(id).imageUrl),
    ...bp.premiumAvatarIds.slice(0, 2).map((id) => getAvatarById(id).imageUrl),
  ];

  return {
    id: bp.id,
    titleFa: bp.titleFa,
    subtitleFa: bp.subtitleFa,
    theme: bp.theme,
    starPrice: bp.starPrice,
    cheesePrice: bp.cheesePrice,
    initialFreeCount: bp.id === 'free_daily' ? 1 : 0,
    heroImageUrl: bp.heroImageUrl,
    coverCharacters: coverCharacters.map((u) =>
      u.startsWith('/assets/mice/') && !u.includes('?') ? `${u}?v=75` : u
    ),
    chestAccentColor: bp.chestAccentColor,
    lootTable: lootTable.map((lt) => ({
      ...lt,
      imageUrl:
        lt.imageUrl.startsWith('/assets/mice/') && !lt.imageUrl.includes('?')
          ? `${lt.imageUrl}?v=75`
          : lt.imageUrl,
    })),
  };
}

export const FREE_DAILY_24H_LUCKY_BOX: LuckyBoxSpec = buildLuckyBoxFromBlueprint({
  id: 'free_daily',
  titleFa: 'جعبه شانس رایگان (۲۴ ساعته)',
  subtitleFa:
    'هر ۲۴ ساعت یک‌بار رایگان شانست را امتحان کن! شامل کاراکترهای پایه، فریم، پس‌زمینه، انرژی و سکه',
  theme: 'blue',
  starPrice: 0,
  cheesePrice: 0,
  initialFreeCount: 1,
  heroImageUrl: '/assets/luckybox/box_daily.jpg',
  chestAccentColor: '#10B981',
  epicAvatarIds: ['hero_dark_knight'],
  premiumAvatarIds: ['prem_marta_vc', 'prem_fighty_boxer'],
  basicAvatarIds: [
    'default_rat',
    'basic_ninja_scalper',
    'basic_female_analyst',
  ],
  backgroundIds: [
    'bg_lvl1_bronze_vault',
    'bg_lvl2_silver_desk',
    'bg_basic_coffee_chart',
  ],
  frameIds: [
    'frame_epic_archangel_seraph',
    'frame_prem_royal_laurel',
    'frame_basic_starter_bronze',
  ],
  teddyPack: { smallCount: 1, bigCount: 2 },
  offlineHours: { primaryHours: 2, eliteHours: 4 },
  pphBoostAmount: 180,
  energyPackAmount: 250,
  shieldCount: 1,
  keysCount: 1,
  coinsSmall: 2_500,
  coinsJackpot: 7_500,
});

export const LUCKY_BOXES_CATALOG: LuckyBoxSpec[] = BOX_BLUEPRINTS.map(buildLuckyBoxFromBlueprint);

export const ALL_LUCKY_BOXES_WITH_FREE_DAILY: LuckyBoxSpec[] = [
  FREE_DAILY_24H_LUCKY_BOX,
  ...LUCKY_BOXES_CATALOG,
];

export function getLuckyBoxById(boxId: LuckyBoxId): LuckyBoxSpec {
  if (boxId === 'free_daily') return FREE_DAILY_24H_LUCKY_BOX;
  return LUCKY_BOXES_CATALOG.find((b) => b.id === boxId) || LUCKY_BOXES_CATALOG[0];
}

/**
 * Finds all Lucky Boxes containing a specific store avatar, background, or profile frame.
 * Enables direct "Available in: <Crate Name>" badges & 1-click navigation from the Store!
 */
export function findLuckyBoxesContainingItem(query: {
  skinId?: string;
  backgroundId?: string;
  frameId?: string;
}): LuckyBoxSpec[] {
  return ALL_LUCKY_BOXES_WITH_FREE_DAILY.filter((box) =>
    box.lootTable.some(
      (item) =>
        (query.skinId && item.rewardType === 'avatar' && item.skinId === query.skinId) ||
        (query.backgroundId &&
          item.rewardType === 'background' &&
          item.backgroundId === query.backgroundId) ||
        (query.frameId && item.rewardType === 'frame' && item.frameId === query.frameId)
    )
  );
}

/**
 * Calculates the multi-pack Star cost with bundle discounts:
 * - 1x pack: 100% unit price
 * - 5x pack: ~5% bundle discount
 * - 10x pack: ~10% bundle discount
 */
export function calculatePackStarCost(boxId: LuckyBoxId, packQuantity: 1 | 5 | 10): number {
  const box = getLuckyBoxById(boxId);
  if (packQuantity === 1) return box.starPrice;
  if (packQuantity === 5) return Math.round(box.starPrice * 5 * 0.95);
  return Math.round(box.starPrice * 10 * 0.9);
}

export function formatStarPrice(amount: number): string {
  return Math.floor(amount).toLocaleString('en-US');
}

/**
 * Returns the aggregated drop probability summary for a crate.
 */
export function getBoxCategoryOddsSummary(boxId: LuckyBoxId): BoxCategoryOddsSummary {
  const box = getLuckyBoxById(boxId);
  let epicAvatarPct = 0;
  let premiumAvatarPct = 0;
  let basicAvatarPct = 0;
  let backgroundPct = 0;
  let framePct = 0;
  let teddyFriendPct = 0;
  let offlineBoostPct = 0;
  let coinsAndItemsPct = 0;

  for (const item of box.lootTable) {
    if (item.rewardType === 'avatar') {
      if (item.avatarTier === 'epic') epicAvatarPct += item.dropChancePct;
      else if (item.avatarTier === 'premium') premiumAvatarPct += item.dropChancePct;
      else basicAvatarPct += item.dropChancePct;
    } else if (item.rewardType === 'background') {
      backgroundPct += item.dropChancePct;
    } else if (item.rewardType === 'frame') {
      framePct += item.dropChancePct;
    } else if (item.rewardType === 'teddy_friend') {
      teddyFriendPct += item.dropChancePct;
    } else if (item.rewardType === 'offline_boost') {
      offlineBoostPct += item.dropChancePct;
    } else {
      coinsAndItemsPct += item.dropChancePct;
    }
  }

  const round1 = (n: number) => Math.round(n * 10) / 10;

  return {
    epicAvatarPct: round1(epicAvatarPct),
    premiumAvatarPct: round1(premiumAvatarPct),
    basicAvatarPct: round1(basicAvatarPct),
    totalAvatarPct: round1(epicAvatarPct + premiumAvatarPct + basicAvatarPct),
    backgroundPct: round1(backgroundPct),
    framePct: round1(framePct),
    teddyFriendPct: round1(teddyFriendPct),
    offlineBoostPct: round1(offlineBoostPct),
    coinsAndItemsPct: round1(coinsAndItemsPct),
  };
}

export interface LuckyBoxUserEconomyContext {
  characterLevel: number;
  profitPerHour: number;
  activitySnapshot?: UserActivitySnapshot;
}

/**
 * Scales a Lucky Box loot item dynamically based on the player's Character Level,
 * Profit Per Hour (PPH), Crate Star Tier, and cumulative Bot Activity Multiplier (X Empire formula).
 * - Coin packs ('cheese') scale with Level, PPH, Crate tier, and Activity Multiplier.
 * - PPH boosters ('pph_boost') scale with Level benchmark / PPH and Activity Multiplier.
 * - Preserves exact drop probabilities and visual metadata.
 */
export function scaleLuckyBoxLootItemForUser(
  item: LuckyBoxLootItem,
  boxStarPrice: number = 100,
  ctx?: LuckyBoxUserEconomyContext
): LuckyBoxLootItem {
  if (!ctx) return item;

  const clampedIdx = Math.min(
    LEVEL_HOURLY_BENCHMARKS.length - 1,
    Math.max(0, Math.floor(ctx.characterLevel || 1) - 1)
  );
  const levelHourly = LEVEL_HOURLY_BENCHMARKS[clampedIdx];
  const { activityMultiplier } = calculateUserActivityMultiplier(ctx.activitySnapshot);
  const crateTierFactor = Math.max(1, boxStarPrice / 100);
  const effectiveHourly = Math.max(levelHourly, Math.max(0, ctx.profitPerHour));

  if (item.rewardType === 'cheese') {
    const isJackpotVault = item.id.endsWith('_coins_jackpot') || item.titleFa.includes('خزانه');
    const hoursEquivalent = isJackpotVault ? 5.5 : 2.2;
    const dynamicCoins = roundCleanEconomyAmount(
      effectiveHourly * hoursEquivalent * crateTierFactor * activityMultiplier,
      item.amount
    );
    const finalCoins = Math.max(item.amount, dynamicCoins);
    const formatted = finalCoins.toLocaleString('en-US');
    return {
      ...item,
      amount: finalCoins,
      titleFa: isJackpotVault ? `خزانه ${formatted} سکه طلا` : `بسته ${formatted} سکه طلا`,
      subtitleFa: `+${formatted} سکه نقدی فوری (متناسب با سطح ${ctx.characterLevel})`,
    };
  }

  if (item.rewardType === 'pph_boost') {
    const dynamicPphBoost = roundCleanEconomyAmount(
      effectiveHourly * 0.22 * crateTierFactor * activityMultiplier,
      item.amount
    );
    const finalPph = Math.max(item.amount, dynamicPphBoost);
    const formatted = finalPph.toLocaleString('en-US');
    return {
      ...item,
      amount: finalPph,
      titleFa: `تقویت‌کننده +${formatted} سود ساعتی`,
      subtitleFa: `افزایش دائمی +${formatted} سکه بر ساعت (PPH)`,
    };
  }

  return item;
}

/**
 * Returns a LuckyBoxSpec with its lootTable dynamically scaled to the user's current Level, PPH, and Bot Activity.
 */
export function getScaledLuckyBoxById(
  boxId: LuckyBoxId,
  ctx?: LuckyBoxUserEconomyContext
): LuckyBoxSpec {
  const baseBox = getLuckyBoxById(boxId);
  if (!ctx) return baseBox;
  return {
    ...baseBox,
    lootTable: baseBox.lootTable.map((item) =>
      scaleLuckyBoxLootItemForUser(item, baseBox.starPrice, ctx)
    ),
  };
}

/**
 * Pure weighted random selector for a box's loot table.
 * Accepts an optional randomValue in [0, 1) for deterministic testing and optional user economy context for dynamic scaling.
 */
export function rollLuckyBoxItem(
  boxId: LuckyBoxId,
  randomValue: number = Math.random(),
  ctx?: LuckyBoxUserEconomyContext
): LuckyBoxLootItem {
  const box = getScaledLuckyBoxById(boxId, ctx);
  const items = box.lootTable;
  const totalWeight = items.reduce((acc, item) => acc + item.dropChancePct, 0);
  const clampedRand = Math.max(0, Math.min(0.999999, randomValue));
  let threshold = clampedRand * totalWeight;

  for (const item of items) {
    if (threshold < item.dropChancePct) {
      return item;
    }
    threshold -= item.dropChancePct;
  }

  return items[items.length - 1];
}

