import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  TRADER_AVATARS_CATALOG,
  TRADER_BACKGROUNDS_CATALOG,
  buildTraderAvatarSvgString,
  buildTraderBackgroundSvgString,
} from './traderAvatarsCatalog';
import { LEVEL_SPECS, SKINS_CATALOG } from './gameData';

test('TRADER_AVATARS_CATALOG contains 113 unique 3D CGI fur-rendered Mouse characters across basic, premium, and epic tiers', () => {
  assert.equal(TRADER_AVATARS_CATALOG.length, 113);

  const basic = TRADER_AVATARS_CATALOG.filter((a) => a.tier === 'basic');
  const premium = TRADER_AVATARS_CATALOG.filter((a) => a.tier === 'premium');
  const epic = TRADER_AVATARS_CATALOG.filter((a) => a.tier === 'epic');

  assert.ok(basic.length >= 25);
  assert.ok(premium.length >= 30);
  assert.ok(epic.length >= 30);

  const ids = new Set<string>();
  const images = new Set<string>();

  for (const av of TRADER_AVATARS_CATALOG) {
    assert.ok(!ids.has(av.id), `Duplicate avatar id: ${av.id}`);
    assert.ok(!images.has(av.imageUrl), `Duplicate avatar imageUrl: ${av.imageUrl}`);
    ids.add(av.id);
    images.add(av.imageUrl);
    assert.ok(av.title_fa.includes('موش'), `Expected ${av.id} title_fa to include 'موش'`);
    assert.ok(av.imageUrl.startsWith('/assets/mice/') && av.imageUrl.endsWith('.png'));
  }
});

test('TRADER_BACKGROUNDS_CATALOG contains 60 unique grounded photographic room/location backgrounds and all files exist on disk', () => {
  assert.equal(TRADER_BACKGROUNDS_CATALOG.length, 60);

  const basicBg = TRADER_BACKGROUNDS_CATALOG.filter((b) => b.tier === 'basic');
  const premBg = TRADER_BACKGROUNDS_CATALOG.filter((b) => b.tier === 'premium');
  const epicBg = TRADER_BACKGROUNDS_CATALOG.filter((b) => b.tier === 'epic');

  assert.ok(basicBg.length >= 16);
  assert.ok(premBg.length >= 22);
  assert.ok(epicBg.length >= 22);

  const ids = new Set<string>();
  const images = new Set<string>();

  for (const bg of TRADER_BACKGROUNDS_CATALOG) {
    assert.ok(!ids.has(bg.id), `Duplicate background id: ${bg.id}`);
    assert.ok(!images.has(bg.imageUrl), `Duplicate background imageUrl: ${bg.imageUrl}`);
    ids.add(bg.id);
    images.add(bg.imageUrl);
    const bgUri = buildTraderBackgroundSvgString(bg);
    assert.ok(bgUri.startsWith('/assets/backgrounds/') && bgUri.endsWith('.jpg'));

    const diskPath = path.join(process.cwd(), 'public', bgUri);
    assert.ok(fs.existsSync(diskPath), `Missing background file on disk: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 50000, `Background file too small (${stat.size} bytes): ${diskPath}`);
  }
});

test('buildTraderAvatarSvgString resolves 3D CGI Mouse PNGs and real room backgrounds in all 3 modes', () => {
  for (const av of TRADER_AVATARS_CATALOG) {
    const portraitUri = buildTraderAvatarSvgString(av, 'portrait');
    const fullbodyUri = buildTraderAvatarSvgString(av, 'fullbody');
    const bgUri = buildTraderAvatarSvgString(av, 'stage_bg');

    assert.ok(portraitUri.startsWith('/assets/mice/') && portraitUri.endsWith('.png'));
    assert.ok(fullbodyUri.startsWith('/assets/mice/') && fullbodyUri.endsWith('.png'));
    assert.ok(bgUri.startsWith('/assets/backgrounds/') && bgUri.endsWith('.jpg'));
  }
});

test('LEVEL_SPECS tells the authentic 0-to-100 real-world trader journey in the persona of a 3D Mouse', () => {
  assert.equal(LEVEL_SPECS.length, 10);
  assert.equal(SKINS_CATALOG.length, 113);
  assert.ok(LEVEL_SPECS[0].title_fa.includes('صفر مطلق'));
  assert.ok(LEVEL_SPECS[9].title_fa.includes('۱۰۰ مطلق'));

  for (const lvl of LEVEL_SPECS) {
    assert.ok(lvl.title_fa.includes('موش'));
    assert.ok(lvl.ratImage.startsWith('/assets/mice/') && lvl.ratImage.endsWith('.png'));
    assert.ok(lvl.bgImage.startsWith('/assets/backgrounds/') && lvl.bgImage.endsWith('.jpg'));
  }
});
