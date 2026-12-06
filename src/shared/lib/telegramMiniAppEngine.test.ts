import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyTelegramChromeColors,
  initializeTelegramMiniAppFeatures,
  resolveTelegramChromeColors,
  shareEmpireToTelegramStory,
  syncSnapshotToTelegramCloudStorage,
  TelegramWebAppClient,
  triggerTelegramSelectionHaptic,
} from './telegramMiniAppEngine';

test('resolveTelegramChromeColors returns dynamic top header and bottom bar colors per tab, district, Morse mode, and splash', () => {
  const splashColors = resolveTelegramChromeColors({
    activeTab: 'mining',
    isSplashVisible: true,
  });
  assert.equal(splashColors.headerColor, '#070B12');
  assert.equal(splashColors.bottomBarColor, '#070B12');

  const miningNormal = resolveTelegramChromeColors({
    activeTab: 'mining',
    characterLevel: 1,
    morseModeActive: false,
  });
  assert.equal(miningNormal.headerColor, '#090F16');
  assert.equal(miningNormal.bottomBarColor, '#111A2E');

  const miningMorse = resolveTelegramChromeColors({
    activeTab: 'mining',
    characterLevel: 1,
    morseModeActive: true,
  });
  assert.equal(miningMorse.headerColor, '#2A0A12');
  assert.equal(miningMorse.backgroundColor, '#19060B');

  const cityHub = resolveTelegramChromeColors({
    activeTab: 'city',
    citySubScreen: 'hub',
  });
  assert.equal(cityHub.headerColor, '#0D1B2A');

  const cityPvp = resolveTelegramChromeColors({
    activeTab: 'city',
    citySubScreen: 'pvp',
  });
  assert.equal(cityPvp.headerColor, '#24121E');

  const airdrop = resolveTelegramChromeColors({
    activeTab: 'airdrop',
  });
  assert.equal(airdrop.headerColor, '#181E36');
});

test('applyTelegramChromeColors calls setHeaderColor, setBackgroundColor, and setBottomBarColor on compatible Telegram clients', () => {
  const calls: string[] = [];
  const mockTg: TelegramWebAppClient = {
    isVersionAtLeast: () => true,
    setHeaderColor: (c) => calls.push(`header:${c}`),
    setBackgroundColor: (c) => calls.push(`bg:${c}`),
    setBottomBarColor: (c) => calls.push(`bottom:${c}`),
  };

  applyTelegramChromeColors(
    {
      headerColor: '#2A0A12',
      backgroundColor: '#19060B',
      bottomBarColor: '#111A2E',
    },
    mockTg
  );

  assert.deepEqual(calls, ['header:#2A0A12', 'bg:#19060B', 'bottom:#111A2E']);
});

test('initializeTelegramMiniAppFeatures enables vertical swipe lock and closing confirmation', () => {
  const actions: string[] = [];
  const mockTg: TelegramWebAppClient = {
    isVersionAtLeast: () => true,
    ready: () => actions.push('ready'),
    expand: () => actions.push('expand'),
    disableVerticalSwipes: () => actions.push('disableVerticalSwipes'),
    enableClosingConfirmation: () => actions.push('enableClosingConfirmation'),
  };

  initializeTelegramMiniAppFeatures(mockTg);
  assert.deepEqual(actions, [
    'ready',
    'expand',
    'disableVerticalSwipes',
    'enableClosingConfirmation',
  ]);
});

test('triggerTelegramSelectionHaptic and syncSnapshotToTelegramCloudStorage and shareEmpireToTelegramStory invoke native APIs', () => {
  let selectionFired = false;
  let storedKey = '';
  let storySharedUrl = '';

  const mockTg: TelegramWebAppClient = {
    isVersionAtLeast: () => true,
    HapticFeedback: {
      selectionChanged: () => {
        selectionFired = true;
      },
    },
    CloudStorage: {
      setItem: (k) => {
        storedKey = k;
      },
    },
    shareToStory: (url) => {
      storySharedUrl = url;
    },
  };

  triggerTelegramSelectionHaptic(true, mockTg);
  assert.equal(selectionFired, true);

  const synced = syncSnapshotToTelegramCloudStorage(
    {
      telegramId: 102030405,
      characterLevel: 5,
      balanceCheese: 120000,
      profitPerHour: 8500,
      walletAddress: null,
      updatedAt: 1700000000000,
    },
    mockTg
  );
  assert.equal(synced, true);
  assert.equal(storedKey, 'ratsrace_backup_v1');

  const mode = shareEmpireToTelegramStory({
    telegramId: 102030405,
    characterLevel: 5,
    profitPerHour: 8500,
    tgClient: mockTg,
  });
  assert.equal(mode, 'story');
  assert.ok(storySharedUrl.includes('/assets/mice/mouse_lvl5.png'));
});
