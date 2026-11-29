import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DICTIONARIES,
  LanguageCode,
  SUPPORTED_TELEGRAM_LANGUAGES,
  getLanguageMeta,
  getTranslation,
  isRtlLanguage,
  isSupportedLanguageCode,
  normalizeLanguageCode,
} from './dictionaries';
import {
  SUBPAGE_TRANSLATIONS,
  getSubPageTranslation,
} from './pageTranslations';

const EXPECTED_15_CODES: LanguageCode[] = [
  'fa',
  'en',
  'ru',
  'ar',
  'tr',
  'es',
  'pt',
  'de',
  'fr',
  'hi',
  'uz',
  'uk',
  'id',
  'zh',
  'ko',
];

test('15-Language i18n Engine: supports all 15 top Telegram languages', () => {
  assert.equal(SUPPORTED_TELEGRAM_LANGUAGES.length, 15);
  const actualCodes = SUPPORTED_TELEGRAM_LANGUAGES.map((l) => l.code);
  assert.deepEqual(actualCodes, EXPECTED_15_CODES);
});

test('15-Language i18n Engine: every language has non-empty strings for all schema keys', () => {
  const referenceKeys = Object.keys(DICTIONARIES.fa) as Array<keyof typeof DICTIONARIES.fa>;
  assert.ok(referenceKeys.length >= 55, 'Expected at least 55 translation keys');

  for (const langCode of EXPECTED_15_CODES) {
    const dict = getTranslation(langCode);
    assert.ok(dict, `Missing dictionary for ${langCode}`);

    for (const key of referenceKeys) {
      const value = dict[key];
      assert.equal(
        typeof value,
        'string',
        `Key "${String(key)}" in language "${langCode}" is not a string`
      );
      assert.ok(
        value.trim().length > 0,
        `Key "${String(key)}" in language "${langCode}" must not be empty`
      );
    }
  }
});

test('15-Language SubPage Translations: every language has non-empty strings for all sub-page keys', () => {
  const subKeys = Object.keys(
    SUBPAGE_TRANSLATIONS.fa
  ) as Array<keyof typeof SUBPAGE_TRANSLATIONS.fa>;
  assert.ok(subKeys.length >= 55, 'Expected at least 55 sub-page translation keys');

  for (const langCode of EXPECTED_15_CODES) {
    const subDict = getSubPageTranslation(langCode);
    assert.ok(subDict, `Missing sub-page dictionary for ${langCode}`);
    for (const key of subKeys) {
      const value = subDict[key];
      assert.equal(
        typeof value,
        'string',
        `SubPage key "${String(key)}" in "${langCode}" is not a string`
      );
      assert.ok(
        value.trim().length > 0,
        `SubPage key "${String(key)}" in "${langCode}" must not be empty`
      );
    }
  }
});

test('15-Language i18n Engine: RTL vs LTR classification is exact', () => {
  assert.equal(isRtlLanguage('fa'), true);
  assert.equal(isRtlLanguage('ar'), true);
  assert.equal(isRtlLanguage('fa-IR'), true);
  assert.equal(isRtlLanguage('ar-SA'), true);

  const ltrCodes: LanguageCode[] = [
    'en',
    'ru',
    'tr',
    'es',
    'pt',
    'de',
    'fr',
    'hi',
    'uz',
    'uk',
    'id',
    'zh',
    'ko',
  ];
  for (const code of ltrCodes) {
    assert.equal(isRtlLanguage(code), false, `Expected ${code} to be LTR`);
  }
});

test('15-Language i18n Engine: normalizeLanguageCode handles regional locales and fallbacks', () => {
  assert.equal(normalizeLanguageCode('en-US'), 'en');
  assert.equal(normalizeLanguageCode('pt-BR'), 'pt');
  assert.equal(normalizeLanguageCode('zh-Hans'), 'zh');
  assert.equal(normalizeLanguageCode('ko-KR'), 'ko');
  assert.equal(normalizeLanguageCode('tr-TR'), 'tr');
  assert.equal(normalizeLanguageCode('unknown-locale', 'fa'), 'fa');
  assert.equal(normalizeLanguageCode(null, 'en'), 'en');
  assert.equal(isSupportedLanguageCode('uz'), true);
  assert.equal(isSupportedLanguageCode('xx'), false);
});

test('15-Language i18n Engine: getLanguageMeta returns accurate native names', () => {
  assert.equal(getLanguageMeta('fa').nativeName, 'فارسی');
  assert.equal(getLanguageMeta('en').nativeName, 'English');
  assert.equal(getLanguageMeta('ru').nativeName, 'Русский');
  assert.equal(getLanguageMeta('tr').nativeName, 'Türkçe');
  assert.equal(getLanguageMeta('zh').nativeName, '中文');
  assert.equal(getLanguageMeta('ko').nativeName, '한국어');
});
