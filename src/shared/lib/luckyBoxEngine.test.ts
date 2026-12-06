import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LUCKY_BOX_INVENTORY,
  LUCKY_BOXES_CATALOG,
  calculatePackStarCost,
  findLuckyBoxesContainingItem,
  getBoxCategoryOddsSummary,
  rollLuckyBoxItem,
} from './luckyBoxEngine';
import {
  TRADER_AVATARS_CATALOG,
  TRADER_BACKGROUNDS_CATALOG,
} from '../config/traderAvatarsCatalog';
import { AVATAR_FRAMES_CATALOG } from '../config/avatarFramesCatalog';

test('All 10 Lucky Boxes have dropChancePct summing to exactly 100.0%', () => {
  assert.equal(LUCKY_BOXES_CATALOG.length, 10);
  for (const box of LUCKY_BOXES_CATALOG) {
    const sum = box.lootTable.reduce((acc, item) => acc + item.dropChancePct, 0);
    assert.equal(
      Math.round(sum * 100) / 100,
      100,
      `Box ${box.id} dropChancePct sum should be 100, got ${sum}`
    );
  }
});

test('Every single one of the 113 Characters, 45 Frames, and 60 Backgrounds is present in LUCKY_BOXES_CATALOG', () => {
  assert.equal(AVATAR_FRAMES_CATALOG.length, 45);
  const skinIdsInBoxes = new Set<string>();
  const bgIdsInBoxes = new Set<string>();
  const frameIdsInBoxes = new Set<string>();

  for (const box of LUCKY_BOXES_CATALOG) {
    for (const item of box.lootTable) {
      if (item.rewardType === 'avatar' && item.skinId) skinIdsInBoxes.add(item.skinId);
      if (item.rewardType === 'background' && item.backgroundId) bgIdsInBoxes.add(item.backgroundId);
      if (item.rewardType === 'frame' && item.frameId) frameIdsInBoxes.add(item.frameId);
    }
  }

  for (const avatar of TRADER_AVATARS_CATALOG) {
    assert.ok(
      skinIdsInBoxes.has(avatar.id),
      `Expected character ${avatar.id} (${avatar.title_fa}) to be in Lucky Boxes`
    );
  }
  assert.equal(skinIdsInBoxes.size, TRADER_AVATARS_CATALOG.length);

  for (const bg of TRADER_BACKGROUNDS_CATALOG) {
    assert.ok(
      bgIdsInBoxes.has(bg.id),
      `Expected background ${bg.id} (${bg.title_fa}) to be in Lucky Boxes`
    );
  }
  assert.equal(bgIdsInBoxes.size, TRADER_BACKGROUNDS_CATALOG.length);

  for (const frame of AVATAR_FRAMES_CATALOG) {
    assert.ok(
      frameIdsInBoxes.has(frame.id),
      `Expected frame ${frame.id} (${frame.title_fa}) to be in Lucky Boxes`
    );
    const matchingBoxes = findLuckyBoxesContainingItem({ frameId: frame.id });
    assert.ok(
      matchingBoxes.length >= 1,
      `findLuckyBoxesContainingItem should resolve box for frame ${frame.id}`
    );
  }
  assert.equal(frameIdsInBoxes.size, AVATAR_FRAMES_CATALOG.length);
});

test('Every Lucky Box contains Epic, Premium, and Basic avatars plus Background, Avatar Frame, Teddy Friend, Offline Boost, PPH Boost, Energy Pack, Shield, Keys, and Coins', () => {
  for (const box of LUCKY_BOXES_CATALOG) {
    const odds = getBoxCategoryOddsSummary(box.id);

    assert.ok(odds.epicAvatarPct >= 0.8 && odds.epicAvatarPct <= 2.5, `${box.id} epicAvatarPct=${odds.epicAvatarPct}`);
    assert.ok(odds.premiumAvatarPct >= 3.0 && odds.premiumAvatarPct <= 6.5, `${box.id} premiumAvatarPct=${odds.premiumAvatarPct}`);
    assert.ok(odds.basicAvatarPct >= 8.0 && odds.basicAvatarPct <= 12.5, `${box.id} basicAvatarPct=${odds.basicAvatarPct}`);
    assert.ok(odds.backgroundPct >= 6.0 && odds.backgroundPct <= 11.0, `${box.id} backgroundPct=${odds.backgroundPct}`);
    assert.ok(odds.framePct >= 7.0 && odds.framePct <= 11.0, `${box.id} framePct=${odds.framePct}`);
    assert.ok(odds.teddyFriendPct >= 6.0 && odds.teddyFriendPct <= 11.0, `${box.id} teddyFriendPct=${odds.teddyFriendPct}`);
    assert.ok(odds.offlineBoostPct >= 12.0 && odds.offlineBoostPct <= 20.0, `${box.id} offlineBoostPct=${odds.offlineBoostPct}`);
    assert.ok(odds.coinsAndItemsPct >= 35.0 && odds.coinsAndItemsPct <= 55.0, `${box.id} coinsAndItemsPct=${odds.coinsAndItemsPct}`);
  }
});

test('rollLuckyBoxItem deterministically selects items across probability thresholds', () => {
  const first = rollLuckyBoxItem('daily', 0.001);
  assert.equal(first.rewardType, 'avatar');
  assert.equal(first.avatarTier, 'epic');

  const last = rollLuckyBoxItem('daily', 0.99);
  assert.equal(last.rewardType, 'cheese');
});

test('All 10 Paid Lucky Boxes start with 0 free inventory by default (only free_daily = 1)', () => {
  assert.equal(DEFAULT_LUCKY_BOX_INVENTORY.free_daily, 1);
  for (const box of LUCKY_BOXES_CATALOG) {
    assert.equal(box.initialFreeCount, 0, `Paid box ${box.id} must have 0 initialFreeCount`);
    assert.equal(
      DEFAULT_LUCKY_BOX_INVENTORY[box.id],
      0,
      `Paid box ${box.id} must have 0 in DEFAULT_LUCKY_BOX_INVENTORY`
    );
  }
});

test('calculatePackStarCost applies bundle discounts on 5x and 10x packs', () => {
  const cost1 = calculatePackStarCost('daily', 1);
  const cost5 = calculatePackStarCost('daily', 5);
  const cost10 = calculatePackStarCost('daily', 10);
  assert.equal(cost1, 25);
  assert.ok(cost5 < cost1 * 5);
  assert.ok(cost10 < cost1 * 10);
});
