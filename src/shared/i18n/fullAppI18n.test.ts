import test from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORTED_TELEGRAM_LANGUAGES } from './dictionaries';
import { getLocalizedAcademyCard } from './academyCardsI18n';
import {
  getFullAppPack,
  getLocalizedDailyRiddle,
  getLocalizedLuckyBoxTitle,
  getLocalizedMorseQuestion,
} from './fullAppI18n';
import { ACADEMY_CARDS } from '../config/academyCurriculum';
import { LUCKY_BOXES_CATALOG, FREE_DAILY_24H_LUCKY_BOX } from '../lib/luckyBoxEngine';

test('All 15 supported languages cover all 57 Academy Cards, 17 Sections, 11 Lucky Boxes, Riddles, and Morse Clues', () => {
  assert.equal(SUPPORTED_TELEGRAM_LANGUAGES.length, 15);

  for (const langSpec of SUPPORTED_TELEGRAM_LANGUAGES) {
    const lang = langSpec.code;
    const pack = getFullAppPack(lang);
    assert.ok(pack.soundEffectsLabel.length > 0, `Missing soundEffectsLabel for ${lang}`);
    assert.ok(pack.questsHeroTitle.length > 0, `Missing questsHeroTitle for ${lang}`);
    assert.ok(pack.luckyBoxHeader.length > 0, `Missing luckyBoxHeader for ${lang}`);

    for (const card of ACADEMY_CARDS) {
      const loc = getLocalizedAcademyCard(card, lang);
      assert.ok(loc.title.length > 0, `Empty Academy card title ${card.id} for ${lang}`);
      assert.ok(loc.sectionTitle.length > 0, `Empty Academy section title ${card.id} for ${lang}`);
      assert.ok(loc.lesson.length > 10, `Short Academy card lesson ${card.id} for ${lang}`);
      assert.equal(loc.options.length, 4, `Card ${card.id} must have 4 quiz options for ${lang}`);
    }

    const allBoxes = [FREE_DAILY_24H_LUCKY_BOX, ...LUCKY_BOXES_CATALOG];
    for (const box of allBoxes) {
      const boxTitle = getLocalizedLuckyBoxTitle(box.id, lang);
      assert.ok(boxTitle.length > 0, `Empty Lucky Box title ${box.id} for ${lang}`);
    }

    const riddle = getLocalizedDailyRiddle(
      0,
      {
        questionFa: 'حد ضرر در ترید چه کاربردی دارد؟',
        options: ['محافظت از سرمایه', 'حذف کارمزد', 'افزایش اهرم', 'قفل حساب'],
        correctIndex: 0,
        explanationFa: 'حد ضرر اصل سرمایه شما را حفظ می‌کند.',
      },
      lang
    );
    assert.ok(riddle.question.length > 10, `Short riddle question for ${lang}`);
    assert.equal(riddle.options.length, 4, `Riddle must have 4 options for ${lang}`);

    const morseClue = getLocalizedMorseQuestion(
      'BTC',
      'پادشاه غیرمتمرکز ارزهای دیجیتال چیست؟',
      'Digital gold peer-to-peer network',
      lang
    );
    assert.ok(morseClue.length > 8, `Short Morse clue for ${lang}`);
    assert.ok(!morseClue.toUpperCase().includes('BTC'), `Morse clue leaked answer BTC in ${lang}`);
  }
});
