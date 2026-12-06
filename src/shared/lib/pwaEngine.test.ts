import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectPWAPlatform,
  evaluateIsStandaloneInstalled,
  getPWAInstallGuideSteps,
} from './pwaEngine';

test('detectPWAPlatform accurately distinguishes iOS, Android, and Desktop user agents', () => {
  assert.equal(
    detectPWAPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15'),
    'ios'
  );
  assert.equal(
    detectPWAPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/124.0'),
    'android'
  );
  assert.equal(
    detectPWAPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/124.0.0.0'),
    'desktop'
  );
});

test('evaluateIsStandaloneInstalled detects standalone display mode and iOS navigator.standalone', () => {
  assert.equal(
    evaluateIsStandaloneInstalled({ matchMediaStandalone: false, navigatorStandalone: false }),
    false
  );
  assert.equal(
    evaluateIsStandaloneInstalled({ matchMediaStandalone: true, navigatorStandalone: false }),
    true
  );
  assert.equal(
    evaluateIsStandaloneInstalled({ matchMediaStandalone: false, navigatorStandalone: true }),
    true
  );
  assert.equal(
    evaluateIsStandaloneInstalled({
      matchMediaStandalone: false,
      referrer: 'android-app://com.ratsrace.twa',
    }),
    true
  );
});

test('getPWAInstallGuideSteps returns 3 structured steps for iOS, Android, and Desktop', () => {
  const iosGuide = getPWAInstallGuideSteps('ios');
  assert.equal(iosGuide.steps.length, 3);
  assert.ok(iosGuide.steps[1].titleFa.includes('Add to Home Screen'));

  const androidGuide = getPWAInstallGuideSteps('android');
  assert.equal(androidGuide.steps.length, 3);
  assert.ok(androidGuide.steps[1].titleFa.includes('Install App'));

  const desktopGuide = getPWAInstallGuideSteps('desktop');
  assert.equal(desktopGuide.steps.length, 3);
  assert.ok(desktopGuide.steps[1].titleFa.includes('Install'));
});
