import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SlidingWindowRateLimiter,
  createSignedTelegramInitData,
  deriveTelegramWebhookSecret,
  escapeXmlEntities,
  estimateTelegramAccountAge,
  hashPasswordScrypt,
  inspectImageDataUrlBinary,
  isSafeTelegramCdnUrl,
  issueSignedAdminToken,
  issueSignedUserToken,
  rawTonAddressToFriendly,
  sanitizeAvatarPath,
  sanitizeUserText,
  stripDangerousKeysDeep,
  validateTonWalletAddress,
  verifyPasswordScrypt,
  verifySignedAdminToken,
  verifySignedUserToken,
  verifyTelegramWebAppInitDataBinary,
  verifyTelegramWebhookSecret,
} from './securityEngine.ts';

test('verifyTelegramWebAppInitDataBinary validates genuine binary HMAC-SHA256 Telegram signatures and rejects tampered or expired payloads', () => {
  const botToken = '7123456789:AAH_test_secret_bot_token_for_hmac_2026';
  const nowSec = 1794048000;
  const validInitData = createSignedTelegramInitData(
    {
      auth_date: String(nowSec - 120),
      query_id: 'AAHdF6IQAAAAAN0XohDhrOrc',
      start_param: 'ref_555666',
      user: JSON.stringify({
        id: 102030405,
        first_name: 'RatsRace',
        username: 'RatsRaceFounder',
        language_code: 'fa',
        is_premium: true,
      }),
    },
    botToken
  );

  const result = verifyTelegramWebAppInitDataBinary(validInitData, botToken, {
    nowUnixSec: nowSec,
  });
  assert.equal(result.valid, true);
  assert.equal(result.user?.id, 102030405);
  assert.equal(result.user?.username, 'RatsRaceFounder');
  assert.equal(result.startParam, 'ref_555666');

  const tamperedInitData = validInitData.replace('102030405', '111111111');
  const tamperedResult = verifyTelegramWebAppInitDataBinary(tamperedInitData, botToken, {
    nowUnixSec: nowSec,
  });
  assert.equal(tamperedResult.valid, false);
  assert.equal(tamperedResult.reason, 'signature_mismatch');

  const expiredResult = verifyTelegramWebAppInitDataBinary(validInitData, botToken, {
    nowUnixSec: nowSec + 48 * 3600,
  });
  assert.equal(expiredResult.valid, false);
  assert.equal(expiredResult.reason, 'expired_init_data');
});

test('hashPasswordScrypt and verifyPasswordScrypt enforce salted scrypt key derivation and constant-time comparison', () => {
  const hash = hashPasswordScrypt('StrongOwnerSecret!2026');
  assert.ok(hash.startsWith('scrypt$'));
  assert.equal(verifyPasswordScrypt('StrongOwnerSecret!2026', hash), true);
  assert.equal(verifyPasswordScrypt('WrongSecret', hash), false);
  assert.equal(verifyPasswordScrypt('', hash), false);
  assert.equal(verifyPasswordScrypt('StrongOwnerSecret!2026', 'invalid$hash'), false);
});

test('Admin and User session tokens are cryptographically domain-separated (zero privilege escalation)', () => {
  const adminToken = issueSignedAdminToken(300);
  const userToken = issueSignedUserToken(123456789, 300);

  assert.equal(verifySignedAdminToken(adminToken), true);
  assert.equal(verifySignedAdminToken(`${adminToken}a`), false);
  assert.equal(verifySignedAdminToken(issueSignedAdminToken(-10)), false);

  // Critical: A valid user token MUST NEVER pass verifySignedAdminToken
  assert.equal(verifySignedAdminToken(userToken), false);

  const verifiedUser = verifySignedUserToken(userToken);
  assert.equal(verifiedUser.valid, true);
  assert.equal(verifiedUser.telegramId, 123456789);
  assert.equal(verifySignedUserToken(adminToken).valid, false);
  assert.equal(verifySignedUserToken(issueSignedUserToken(123456789, -5)).valid, false);
});

test('TON wallet validator converts raw 0:hex addresses and verifies CRC16-XMODEM checksums', () => {
  const rawAddr = '0:83dfd552e63729b472fcbcc8c45ebcc6691702558b68ec7527e1ba403a0f31a8';
  const friendly = rawTonAddressToFriendly(rawAddr, false);
  assert.ok(friendly && friendly.startsWith('UQ') && friendly.length === 48);

  const checkFriendly = validateTonWalletAddress(friendly!);
  assert.equal(checkFriendly.valid, true);
  assert.equal(checkFriendly.checksumVerified, true);

  const checkRaw = validateTonWalletAddress(rawAddr);
  assert.equal(checkRaw.valid, true);
  assert.equal(checkRaw.normalizedFriendly, friendly);

  // Flip last char (corrupt CRC16 checksum) -> must be rejected!
  const corrupted =
    friendly!.slice(0, -1) + (friendly!.endsWith('A') ? 'B' : 'A');
  const checkCorrupted = validateTonWalletAddress(corrupted);
  assert.equal(checkCorrupted.valid, false);
  assert.equal(checkCorrupted.reason, 'invalid_ton_crc16_checksum');
});

test('estimateTelegramAccountAge maps real Telegram ID epochs and webhook secret verification is constant-time', () => {
  assert.equal(estimateTelegramAccountAge(42_000_000).years, 12);
  assert.equal(estimateTelegramAccountAge(42_000_000).isOg, true);
  assert.equal(estimateTelegramAccountAge(850_000_000).years, 6);
  assert.equal(estimateTelegramAccountAge(7_500_000_001).years, 1);

  const whSecret = deriveTelegramWebhookSecret('7123:AAH_token');
  assert.equal(verifyTelegramWebhookSecret(whSecret, whSecret), true);
  assert.equal(verifyTelegramWebhookSecret('forged_secret', whSecret), false);
});

test('inspectImageDataUrlBinary validates binary PNG/JPEG/WEBP magic headers and blocks SVG/XSS polyglots', () => {
  const validPngBytes = Buffer.from(
    '89504e470d0a1a0a0000000d4948445200000040000000400806000000aa6971de',
    'hex'
  );
  const validPngDataUrl = `data:image/png;base64,${validPngBytes.toString('base64')}`;
  const pngCheck = inspectImageDataUrlBinary(validPngDataUrl);
  assert.equal(pngCheck.valid, true);
  assert.equal(pngCheck.detectedMime, 'image/png');
  assert.equal(pngCheck.width, 64);
  assert.equal(pngCheck.height, 64);

  const xssPayload = Buffer.from('<script>alert(document.cookie)</script>xxxx', 'utf8');
  const spoofedDataUrl = `data:image/png;base64,${xssPayload.toString('base64')}`;
  const xssCheck = inspectImageDataUrlBinary(spoofedDataUrl);
  assert.equal(xssCheck.valid, false);
  assert.equal(xssCheck.reason, 'polyglot_xss_signature_detected');

  const svgDataUrl = `data:image/svg+xml;base64,${Buffer.from('<svg onload=alert(1)>').toString('base64')}`;
  assert.equal(inspectImageDataUrlBinary(svgDataUrl).valid, false);
});

test('isSafeTelegramCdnUrl prevents SSRF against internal IPs and untrusted domains', () => {
  assert.equal(isSafeTelegramCdnUrl('https://cdn4.telesco.pe/file/abc123.jpg'), true);
  assert.equal(isSafeTelegramCdnUrl('https://t.me/durov'), true);
  assert.equal(isSafeTelegramCdnUrl('http://cdn4.telesco.pe/file/abc.jpg'), false);
  assert.equal(isSafeTelegramCdnUrl('https://attacker.com/?q=telesco.pe'), false);
  assert.equal(isSafeTelegramCdnUrl('https://169.254.169.254/latest/meta-data'), false);
  assert.equal(isSafeTelegramCdnUrl('https://127.0.0.1:3000/api/owner/status'), false);
});

test('XSS, XML, Avatar Path, and Prototype Pollution sanitizers strip malicious payloads', () => {
  assert.equal(
    sanitizeUserText('<script>alert(1)</script>موش تریدر onclick=evil()', 50),
    'alert(1)موش تریدر evil()'
  );
  assert.equal(escapeXmlEntities('<svg>&"test\'</svg>'), '&lt;svg&gt;&amp;&quot;test&#39;&lt;/svg&gt;');
  assert.equal(sanitizeAvatarPath('javascript:alert(1)'), '/assets/mice/mouse_lvl1.png');
  assert.equal(sanitizeAvatarPath('/assets/mice/mouse_lvl3.png?v=40'), '/assets/mice/mouse_lvl3.png?v=40');

  const pollutedInput = JSON.parse('{"nameFa":"Rat","__proto__":{"isAdmin":true},"$where":"1==1"}');
  const cleaned = stripDangerousKeysDeep(pollutedInput);
  assert.equal(cleaned.nameFa, 'Rat');
  assert.equal('$where' in cleaned, false);
  assert.equal(Object.prototype.hasOwnProperty.call(cleaned, '__proto__'), false);
});

test('SlidingWindowRateLimiter enforces request caps with O(1) LRU eviction', () => {
  const limiter = new SlidingWindowRateLimiter({
    windowMs: 10_000,
    maxRequests: 3,
    maxTrackedKeys: 2,
  });
  const t0 = 1_000_000;
  assert.equal(limiter.check('1.2.3.4', t0).allowed, true);
  assert.equal(limiter.check('1.2.3.4', t0 + 100).allowed, true);
  assert.equal(limiter.check('1.2.3.4', t0 + 200).allowed, true);
  const blocked = limiter.check('1.2.3.4', t0 + 300);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterSec >= 9);

  assert.equal(limiter.check('1.2.3.4', t0 + 10_050).allowed, true);
});
