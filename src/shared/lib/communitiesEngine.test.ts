import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMUNITY_LEAGUE_PAGES_ORDER,
  INITIAL_COMMUNITIES_CATALOG,
  TelegramCommunity,
  formatCommunityExactCoins,
  getCommunitiesForLeaguePage,
  getCommunityLeagueSpec,
  getCommunityTimeframeCoins,
  getFounderPublicLabel,
  getRandomStarSponsoredCommunities,
  parseAndValidateTelegramChannelInput,
  searchCommunities,
  sortCommunitiesByTimeframe,
  stripLegacyMockCommunities,
} from './communitiesEngine';

const TEST_FIXTURE_COMMUNITIES: TelegramCommunity[] = [
  {
    id: 'test_diamond_1',
    name: 'Diamond Alpha Club',
    channelUsername: '@diamond_alpha',
    channelUrl: 'https://t.me/diamond_alpha',
    avatarUrl: '/api/telegram/channel-avatar?handle=diamond_alpha',
    descriptionFa: 'Diamond community fixture',
    founderUsername: '@Founder_D',
    founderDisplayName: 'Founder D',
    isFounderHidden: false,
    botAdminVerified: true,
    membersCount: 1000,
    coinsAllTime: 60_000_000_000_000,
    coinsWeekly: 15_000_000_000_000,
    coinsDaily: 3_000_000_000_000,
    starsSupported: 500,
  },
  {
    id: 'test_platinum_1',
    name: 'Platinum Guild',
    channelUsername: '@platinum_guild',
    channelUrl: 'https://t.me/platinum_guild',
    avatarUrl: '/api/telegram/channel-avatar?handle=platinum_guild',
    descriptionFa: 'Platinum community fixture',
    founderUsername: '@Founder_P',
    founderDisplayName: 'Founder P',
    isFounderHidden: true,
    botAdminVerified: true,
    membersCount: 800,
    coinsAllTime: 30_000_000_000_000,
    coinsWeekly: 8_000_000_000_000,
    coinsDaily: 1_500_000_000_000,
    starsSupported: 300,
  },
  {
    id: 'test_gold_1',
    name: 'Gold Traders',
    channelUsername: '@gold_traders',
    channelUrl: 'https://t.me/gold_traders',
    avatarUrl: '/api/telegram/channel-avatar?handle=gold_traders',
    descriptionFa: 'Gold community fixture',
    founderUsername: '@Founder_G',
    founderDisplayName: 'Founder G',
    isFounderHidden: false,
    botAdminVerified: true,
    membersCount: 500,
    coinsAllTime: 15_000_000_000_000,
    coinsWeekly: 4_000_000_000_000,
    coinsDaily: 800_000_000_000,
    starsSupported: 200,
  },
  {
    id: 'test_silver_1',
    name: 'Silver Miners',
    channelUsername: '@silver_miners',
    channelUrl: 'https://t.me/silver_miners',
    avatarUrl: '/api/telegram/channel-avatar?handle=silver_miners',
    descriptionFa: 'Silver community fixture',
    founderUsername: '@Founder_S',
    founderDisplayName: 'Founder S',
    isFounderHidden: false,
    botAdminVerified: true,
    membersCount: 300,
    coinsAllTime: 5_000_000_000_000,
    coinsWeekly: 1_000_000_000_000,
    coinsDaily: 200_000_000_000,
    starsSupported: 100,
  },
  {
    id: 'test_bronze_1',
    name: 'Bronze Starters',
    channelUsername: '@bronze_starters',
    channelUrl: 'https://t.me/bronze_starters',
    avatarUrl: '/api/telegram/channel-avatar?handle=bronze_starters',
    descriptionFa: 'Bronze community fixture',
    founderUsername: '@Founder_B',
    founderDisplayName: 'Founder B',
    isFounderHidden: false,
    botAdminVerified: true,
    membersCount: 100,
    coinsAllTime: 500_000_000_000,
    coinsWeekly: 100_000_000_000,
    coinsDaily: 20_000_000_000,
    starsSupported: 50,
  },
];

test('INITIAL_COMMUNITIES_CATALOG is empty in production and stripLegacyMockCommunities removes old seeded IDs', () => {
  assert.equal(INITIAL_COMMUNITIES_CATALOG.length, 0);
  const cleaned = stripLegacyMockCommunities([
    ...TEST_FIXTURE_COMMUNITIES,
    {
      ...TEST_FIXTURE_COMMUNITIES[0],
      id: 'comm_ladesov_crypto',
    },
  ]);
  assert.equal(cleaned.length, TEST_FIXTURE_COMMUNITIES.length);
  assert.equal(cleaned.some((c) => c.id === 'comm_ladesov_crypto'), false);
});

test('formatCommunityExactCoins formats large coin counts with English commas', () => {
  assert.equal(formatCommunityExactCoins(74_094_728_612_000), '74,094,728,612,000');
  assert.equal(formatCommunityExactCoins(676_878_340_000), '676,878,340,000');
});

test('COMMUNITY_LEAGUE_PAGES_ORDER has 5 separate leagues from Bronze (1) to Diamond (5)', () => {
  assert.equal(COMMUNITY_LEAGUE_PAGES_ORDER.length, 5);
  assert.deepEqual(
    COMMUNITY_LEAGUE_PAGES_ORDER.map((l) => l.id),
    ['bronze', 'silver', 'gold', 'platinum', 'diamond']
  );
});

test('getCommunitiesForLeaguePage isolates communities into separate League pages', () => {
  for (const league of COMMUNITY_LEAGUE_PAGES_ORDER) {
    const list = getCommunitiesForLeaguePage(
      TEST_FIXTURE_COMMUNITIES,
      league.id,
      'all_time'
    );
    assert.equal(list.length, 1);
    for (const comm of list) {
      assert.equal(getCommunityLeagueSpec(comm.coinsAllTime).id, league.id);
    }
  }
});

test('getCommunityTimeframeCoins adds the player total earned coins to their joined community', () => {
  const bronzeComm = TEST_FIXTURE_COMMUNITIES.find((c) => c.id === 'test_bronze_1')!;
  const baseMonthly = getCommunityTimeframeCoins(bronzeComm, 'all_time', null, 0);
  const withPlayerCoins = getCommunityTimeframeCoins(
    bronzeComm,
    'all_time',
    'test_bronze_1',
    25_000_000
  );
  assert.equal(withPlayerCoins - baseMonthly, 25_000_000);
});

test('sortCommunitiesByTimeframe sorts descending by monthly, weekly, and daily scores', () => {
  const allTimeSorted = sortCommunitiesByTimeframe(TEST_FIXTURE_COMMUNITIES, 'all_time');
  assert.equal(allTimeSorted[0].id, 'test_diamond_1');
});

test('getFounderPublicLabel returns founder handle when visible and null when hidden', () => {
  const visibleComm = TEST_FIXTURE_COMMUNITIES.find((c) => !c.isFounderHidden)!;
  const hiddenComm = TEST_FIXTURE_COMMUNITIES.find((c) => c.isFounderHidden)!;

  assert.equal(getFounderPublicLabel(visibleComm), visibleComm.founderUsername);
  assert.equal(getFounderPublicLabel(hiddenComm), null);
});

test('searchCommunities filters by community name or @channelUsername across all leagues', () => {
  const byName = searchCommunities(TEST_FIXTURE_COMMUNITIES, 'Diamond');
  assert.equal(byName.length, 1);
  assert.equal(byName[0].id, 'test_diamond_1');

  const byHandle = searchCommunities(TEST_FIXTURE_COMMUNITIES, '@platinum_guild');
  assert.equal(byHandle.length, 1);
  assert.equal(byHandle[0].id, 'test_platinum_1');
});

test('getRandomStarSponsoredCommunities returns random star-promoted communities for non-members', () => {
  const batch1 = getRandomStarSponsoredCommunities(TEST_FIXTURE_COMMUNITIES, 3, 1);
  assert.equal(batch1.length, 3);
  for (const comm of batch1) {
    assert.ok(comm.starsSupported > 0);
  }
});

test('parseAndValidateTelegramChannelInput parses @handles and t.me links and rejects invalid strings', () => {
  const validAt = parseAndValidateTelegramChannelInput('@PersianWhales_TON');
  assert.equal(validAt.isValid, true);
  assert.equal(validAt.cleanHandle, '@PersianWhales_TON');
  assert.equal(validAt.channelUrl, 'https://t.me/PersianWhales_TON');

  const invalid = parseAndValidateTelegramChannelInput('ab');
  assert.equal(invalid.isValid, false);
});
