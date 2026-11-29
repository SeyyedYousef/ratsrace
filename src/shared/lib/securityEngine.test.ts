import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SlidingWindowRateLimiter,
  createSignedTelegramInitData,
  escapeXmlEntities,
  hashPasswordScrypt,
  inspectImageDataUrlBinary,
  isSafeTelegramCdnUrl,
  issueSignedAdminToken,
  sanitizeAvatarPath,
  sanitizeUserText,
  stripDangerousKeysDeep,
  verifyPasswordScrypt,
  verifySignedAdminToken,
  verifyTelegramWebAppInitDataBinary,
} from './securityEngine.ts';

test('verifyTelegramWebAppInitDataBinary validates genuine binary HMAC-SHA256 Telegram signatures and rejects tampered or expired payloads', () => {
  const botToken = '7123456789:AAH_test_secret_bot_token_for_hmac_2026';
  const nowSec = 1794048000;
  const validInitData = createSignedTelegramInitData(
    {
      auth_date: String(nowSec - 120),
      query_id: 'AAHdF6IQAAAAAN0XohDhrOrc',
      user: JSON.stringify({
        id: 918273645,
        first_name: 'Godrat',
        username: 'GodratTrader',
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
  assert.equal(result.user?.id, 918273645);
  assert.equal(result.user?.username, 'GodratTrader');

  // Tamper with user id inside initData (privilege escalation attempt)
  const tamperedInitData = validInitData.replace('918273645', '111111111');
  const tamperedResult = verifyTelegramWebAppInitDataBinary(tamperedInitData, botToken, {
    nowUnixSec: nowSec,
  });
  assert.equal(tamperedResult.valid, false);
  assert.equal(tamperedResult.reason, 'signature_mismatch');

  // Replay attack after 48 hours
  const expiredResult = verifyTelegramWebAppInitDataBinary(validInitData, botToken, {
    nowUnixSec: nowSec + 48 * 3600,
  });
  assert.equal(expiredResult.valid, false);
  assert.equal(expiredResult.reason, 'expired_init_data');
});

test('hashPasswordScrypt and verifyPasswordScrypt enforce salted scrypt key derivation and constant-time comparison', () => {
  const hash = hashPasswordScrypt('mta@88');
  assert.ok(hash.startsWith('scrypt$'));
  assert.equal(verifyPasswordScrypt('mta@88', hash), true);
  assert.equal(verifyPasswordScrypt('mta@89', hash), false);
  assert.equal(verifyPasswordScrypt('', hash), false);
  assert.equal(verifyPasswordScrypt('mta@88', 'invalid$hash'), false);
});

test('issueSignedAdminToken and verifySignedAdminToken validate HMAC-signed session tokens', () => {
  const token = issueSignedAdminToken(300);
  assert.equal(verifySignedAdminToken(token), true);
  assert.equal(verifySignedAdminToken(`${token}a`), false);
  assert.equal(verifySignedAdminToken( issueSignedAdminToken(-10) ), false);
});

test('inspectImageDataUrlBinary validates binary PNG/JPEG/WEBP magic headers and blocks SVG/XSS polyglots', () => {
  // 1x1 valid PNG binary header + IHDR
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

  // Spoofed MIME (declared image/png, but binary is HTML/script XSS)
  const xssPayload = Buffer.from('<script>alert(document.cookie)</script>xxxx', 'utf8');
  const spoofedDataUrl = `data:image/png;base64,${xssPayload.toString('base64')}`;
  const xssCheck = inspectImageDataUrlBinary(spoofedDataUrl);
  assert.equal(xssCheck.valid, false);
  assert.equal(xssCheck.reason, 'polyglot_xss_signature_detected');

  // Disallowed SVG data URL
  const svgDataUrl = `data:image/svg+xml;base64,${Buffer.from('<svg onload=alert(1)>').toString('base64')}`;
  assert.equal(inspectImageDataUrlBinary(svgDataUrl).valid, false);
});

test('isSafeTelegramCdnUrl prevents SSRF against internal IPs and untrusted domains', () => {
  assert.equal(isSafeTelegramCdnUrl('https://cdn4.telesco.pe/file/abc123.jpg'), true);
  assert.equal(isSafeTelegramCdnUrl('https://t.me/durov'), true);
  assert.equal(isSafeTelegramCdnUrl('http://cdn4.telesco.pe/file/abc.jpg'), false); // non-https
  assert.equal(isSafeTelegramCdnUrl('https://attacker.com/?q=telesco.pe'), false); // query bypass attempt
  assert.equal(isSafeTelegramCdnUrl('https://169.254.169.254/latest/meta-data'), false); // cloud metadata SSRF
  assert.equal(isSafeTelegramCdnUrl('https://127.0.0.1:3000/api/owner/status'), false); // loopback SSRF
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

test('SlidingWindowRateLimiter enforces request caps and calculates retryAfterSec', () => {
  const limiter = new SlidingWindowRateLimiter({ windowMs: 10_000, maxRequests: 3 });
  const t0 = 1_000_000;
  assert.equal(limiter.check('1.2.3.4', t0).allowed, true);
  assert.equal(limiter.check('1.2.3.4', t0 + 100).allowed, true);
  assert.equal(limiter.check('1.2.3.4', t0 + 200).allowed, true);
  const blocked = limiter.check('1.2.3.4', t0 + 300);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterSec >= 9);

  // After window expires, requests are allowed again
  assert.equal(limiter.check('1.2.3.4', t0 + 10_050).allowed, true);
});
