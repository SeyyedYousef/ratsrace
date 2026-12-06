import { AcademyCard, CardCategory } from '../config/academyCurriculum';
import { LanguageCode, normalizeLanguageCode } from './dictionaries';

type NonFaEnLang = Exclude<LanguageCode, 'fa' | 'en'>;

/**
 * 17 Academy Section Titles translated across all 13 additional languages
 * (fa and en already live directly on AcademyCard).
 */
const SECTION_TITLES_I18N: Record<string, Record<NonFaEnLang, string>> = {
  'Core Mining': {
    ru: 'Базовый майнинг',
    ar: 'التعدين الأساسي',
    tr: 'Temel Madencilik',
    es: 'Minería Básica',
    pt: 'Mineração Básica',
    de: 'Basis-Mining',
    fr: 'Minage de Base',
    hi: 'कोर माइनिंग',
    uz: 'Asosiy Mayning',
    uk: 'Базовий майнінг',
    id: 'Mining Inti',
    zh: '核心挖矿',
    ko: '기본 마이닝',
  },
  Advanced: {
    ru: 'Продвинутый уровень',
    ar: 'التعدين المتقدم',
    tr: 'Gelişmiş Sistemler',
    es: 'Nivel Avanzado',
    pt: 'Nível Avançado',
    de: 'Fortgeschritten',
    fr: 'Niveau Avancé',
    hi: 'एडवांस्ड सिस्टम',
    uz: 'Kengaytirilgan',
    uk: 'Просунутий рівень',
    id: 'Tingkat Lanjut',
    zh: '进阶强化',
    ko: '고급 시스템',
  },
  'Crypto Foundations': {
    ru: 'Основы криптовалют',
    ar: 'أساسيات العملات الرقمية',
    tr: 'Kripto Temelleri',
    es: 'Fundamentos Cripto',
    pt: 'Fundamentos Cripto',
    de: 'Krypto-Grundlagen',
    fr: 'Fondamentaux Crypto',
    hi: 'क्रिप्टो की बुनियाद',
    uz: 'Kripto Asoslari',
    uk: 'Основи криптовалют',
    id: 'Dasar Kripto',
    zh: '加密货币基础',
    ko: '암호화폐 기초',
  },
  'Stablecoins & Wallets': {
    ru: 'Стейблкоины и кошельки',
    ar: 'العملات المستقرة والمحافظ',
    tr: 'Stablecoin ve Cüzdanlar',
    es: 'Stablecoins y Billeteras',
    pt: 'Stablecoins e Carteiras',
    de: 'Stablecoins & Wallets',
    fr: 'Stablecoins & Portefeuilles',
    hi: 'स्टेबलकॉइन और वॉलेट',
    uz: 'Steyblkoin va Hamyonlar',
    uk: 'Стейблкоїни та гаманці',
    id: 'Stablecoin & Dompet',
    zh: '稳定币与钱包',
    ko: '스테이블코인 및 지갑',
  },
  'Networks & Security': {
    ru: 'Сети и безопасность',
    ar: 'الشبكات والأمان',
    tr: 'Ağlar ve Güvenlik',
    es: 'Redes y Seguridad',
    pt: 'Redes e Segurança',
    de: 'Netzwerke & Sicherheit',
    fr: 'Réseaux & Sécurité',
    hi: 'नेटवर्क और सुरक्षा',
    uz: 'Tarmoqlar va Xavfsizlik',
    uk: 'Мережі та безпека',
    id: 'Jaringan & Keamanan',
    zh: '网络与安全防护',
    ko: '네트워크 및 보안',
  },
  'Market Mechanics & Orders': {
    ru: 'Механика рынка и ордера',
    ar: 'آليات السوق والأوامر',
    tr: 'Piyasa Mekaniği ve Emirler',
    es: 'Mecánica de Mercado y Órdenes',
    pt: 'Mecânica de Mercado e Ordens',
    de: 'Marktmechanik & Orders',
    fr: 'Mécanique de Marché & Ordres',
    hi: 'मार्केट मैकेनिक्स और ऑर्डर',
    uz: 'Bozor Mexanikasi va Orderlar',
    uk: 'Механіка ринку та ордери',
    id: 'Mekanika Pasar & Order',
    zh: '市场机制与订单类型',
    ko: '시장 구조 및 주문 유형',
  },
  'Spot & Perpetual Futures': {
    ru: 'Спот и бессрочные фьючерсы',
    ar: 'التداول الفوري والعقود الآجلة',
    tr: 'Spot ve Vadeli İşlemler',
    es: 'Spot y Futuros Perpetuos',
    pt: 'Spot e Futuros Perpétuos',
    de: 'Spot & Perpetual Futures',
    fr: 'Spot & Contrats Futures',
    hi: 'स्पॉट और फ्यूचर्स ट्रेडिंग',
    uz: 'Spot va Fyucherslar',
    uk: 'Спот та безстрокові ф’ючерси',
    id: 'Spot & Futures Perpetual',
    zh: '现货与永续合约',
    ko: '현물 및 무기한 선물',
  },
  'Chart Structure & Trends': {
    ru: 'Структура графика и тренды',
    ar: 'هيكل الرسم البياني والاتجاهات',
    tr: 'Grafik Yapısı ve Trendler',
    es: 'Estructura y Tendencias',
    pt: 'Estrutura de Gráfico e Tendências',
    de: 'Chartstruktur & Trends',
    fr: 'Structure Graphique & Tendances',
    hi: 'चार्ट संरचना और ट्रेंड',
    uz: 'Grafik Tuzilishi va Trendlar',
    uk: 'Структура графіка та тренди',
    id: 'Struktur Grafik & Tren',
    zh: '图表结构与趋势',
    ko: '차트 구조 및 추세',
  },
  'Indicators, Volume & Fibs': {
    ru: 'Индикаторы, объём и Фибоначчи',
    ar: 'المؤشرات والأحجام وفيبوناتشي',
    tr: 'İndikatörler, Hacim ve Fibonacci',
    es: 'Indicadores, Volumen y Fibonacci',
    pt: 'Indicadores, Volume e Fibonacci',
    de: 'Indikatoren, Volumen & Fibonacci',
    fr: 'Indicateurs, Volume & Fibonacci',
    hi: 'इंडिकेटर, वॉल्यूम और फिबोनाची',
    uz: 'Indikatorlar, Hajm va Fibonachchi',
    uk: 'Індикатори, обсяг та Фібоначчі',
    id: 'Indikator, Volume & Fibonacci',
    zh: '技术指标、成交量与斐波那契',
    ko: '보조지표, 거래량 및 피보나치',
  },
  'SMC & ICT Core': {
    ru: 'Основы Smart Money (SMC & ICT)',
    ar: 'أساسيات الأموال الذكية (SMC)',
    tr: 'Smart Money (SMC & ICT) Temelleri',
    es: 'Núcleo Smart Money (SMC & ICT)',
    pt: 'Núcleo Smart Money (SMC & ICT)',
    de: 'Smart Money Kern (SMC & ICT)',
    fr: 'Cœur Smart Money (SMC & ICT)',
    hi: 'स्मार्ट मनी (SMC & ICT) कोर',
    uz: 'Smart Money (SMC & ICT) Asoslari',
    uk: 'Основи Smart Money (SMC & ICT)',
    id: 'Inti Smart Money (SMC & ICT)',
    zh: '聪明钱核心策略 (SMC & ICT)',
    ko: '스마트 머니 핵심 (SMC & ICT)',
  },
  'Killzones, Wyckoff & Orderflow': {
    ru: 'Сессии, Вайкофф и поток ордеров',
    ar: 'الجلسات ووايكوف وتدفق الأوامر',
    tr: 'Seanslar, Wyckoff ve Emir Akışı',
    es: 'Sesiones, Wyckoff y Flujo de Órdenes',
    pt: 'Sessões, Wyckoff e Fluxo de Ordens',
    de: 'Handelszeiten, Wyckoff & Orderflow',
    fr: 'Sessions, Wyckoff & Carnet d’Ordres',
    hi: 'सेशन, वाइकॉफ और ऑर्डरफ्लो',
    uz: 'Sessiyalar, Vaykoff va Order oqimi',
    uk: 'Сесії, Вайкофф та потік ордерів',
    id: 'Sesi, Wyckoff & Arus Order',
    zh: '交易时段、威科夫与订单流',
    ko: '킬존 세션, 와이코프 및 오더플로우',
  },
  'Capital Preservation Math': {
    ru: 'Математика защиты капитала',
    ar: 'رياضيات حماية رأس المال',
    tr: 'Sermaye Koruma Matematiği',
    es: 'Matemática de Gestión de Riesgo',
    pt: 'Matemática de Proteção de Capital',
    de: 'Kapitalschutz-Mathematik',
    fr: 'Mathématiques de Gestion du Risque',
    hi: 'पूंजी सुरक्षा गणित',
    uz: 'Kapitalni Himoyalash Matematikasi',
    uk: 'Математика захисту капіталу',
    id: 'Matematika Perlindungan Modal',
    zh: '资金保护数学法则',
    ko: '자본 보존 리스크 수학',
  },
  'Trading Psychology & Journal': {
    ru: 'Психология трейдинга и журнал',
    ar: 'علم نفس التداول والسجل',
    tr: 'Trading Psikolojisi ve Günlük',
    es: 'Psicología de Trading y Diario',
    pt: 'Psicologia de Trading e Diário',
    de: 'Trading-Psychologie & Journal',
    fr: 'Psychologie du Trading & Journal',
    hi: 'ट्रेडिंग मनोविज्ञान और जर्नल',
    uz: 'Treyding Psixologiyasi va Jurnal',
    uk: 'Психологія трейдингу та журнал',
    id: 'Psikologi Trading & Jurnal',
    zh: '交易心理学与复盘日志',
    ko: '트레이딩 심리학 및 매매일지',
  },
  'Tokenomics & Valuation': {
    ru: 'Токеномика и оценка проектов',
    ar: 'اقتصاديات التوكن والتقييم',
    tr: 'Tokenomik ve Değerleme',
    es: 'Tokenomics y Valoración',
    pt: 'Tokenomics e Avaliação',
    de: 'Tokenomics & Bewertung',
    fr: 'Tokenomics & Valorisation',
    hi: 'टोकनॉमिक्स और मूल्यांकन',
    uz: 'Tokenomika va Baholash',
    uk: 'Токеноміка та оцінка проєктів',
    id: 'Tokenomik & Valuasi',
    zh: '代币经济学与估值',
    ko: '토크노믹스 및 가치평가',
  },
  'On-Chain Intelligence': {
    ru: 'Ончейн-аналитика китов',
    ar: 'تحليلات الأون-تشين والحيتان',
    tr: 'On-Chain Balina Analizi',
    es: 'Inteligencia On-Chain',
    pt: 'Inteligência On-Chain',
    de: 'On-Chain-Analyse',
    fr: 'Analyse On-Chain & Baleines',
    hi: 'ऑन-चेन व्हेल इंटेलिजेंस',
    uz: 'On-Chain Tahlil va Kitlar',
    uk: 'Ончейн-аналітика китів',
    id: 'Intelijen On-Chain',
    zh: '链上巨鲸情报分析',
    ko: '온체인 고래 인텔리전스',
  },
  'DeFi & Layer-2 Architecture': {
    ru: 'DeFi и архитектура Layer-2',
    ar: 'التمويل اللامركزي وشبكات الطبقة الثانية',
    tr: 'DeFi ve Layer-2 Mimarisi',
    es: 'DeFi y Redes Layer-2',
    pt: 'DeFi e Arquitetura Layer-2',
    de: 'DeFi & Layer-2-Architektur',
    fr: 'DeFi & Architecture Layer-2',
    hi: 'DeFi और लेयर-2 आर्किटेक्चर',
    uz: 'DeFi va Layer-2 Arxitekturasi',
    uk: 'DeFi та архітектура Layer-2',
    id: 'DeFi & Arsitektur Layer-2',
    zh: 'DeFi 与二层扩容网络',
    ko: 'DeFi 및 레이어2 아키텍처',
  },
  'Macroeconomics & Wall Street': {
    ru: 'Макроэкономика и Уолл-стрит',
    ar: 'الاقتصاد الكلي ووول ستريت',
    tr: 'Makroekonomi ve Wall Street',
    es: 'Macroeconomía y Wall Street',
    pt: 'Macroeconomia e Wall Street',
    de: 'Makroökonomie & Wall Street',
    fr: 'Macroéconomie & Wall Street',
    hi: 'मैक्रोइकॉनॉमिक्स और वॉल स्ट्रीट',
    uz: 'Makroiqtisodiyot va Uoll-strit',
    uk: 'Макроекономіка та Волл-стріт',
    id: 'Makroekonomi & Wall Street',
    zh: '宏观经济与华尔街机构',
    ko: '거시경제 및 월스트리트',
  },
};

/**
 * Compact 13-language tuple [ru, ar, tr, es, pt, de, fr, hi, uz, uk, id, zh, ko]
 * for all 57 Academy Card Titles!
 */
const LANG_ORDER: readonly NonFaEnLang[] = [
  'ru', 'ar', 'tr', 'es', 'pt', 'de', 'fr', 'hi', 'uz', 'uk', 'id', 'zh', 'ko',
];

const CARD_TITLES_TUPLE: Record<string, readonly [
  string, string, string, string, string, string, string, string, string, string, string, string, string
]> = {
  m01_energy: ['Запас энергии', 'سعة الطاقة', 'Enerji Kapasitesi', 'Capacidad de Energía', 'Capacidade de Energia', 'Energie-Kapazität', 'Capacité d’Énergie', 'ऊर्जा क्षमता', 'Energiya Sig‘imi', 'Запас енергії', 'Kapasitas Energi', '能量上限电池', '에너지 배터리 용량'],
  m02_profit_per_tap: ['Прибыль за тап', 'الربح لكل نقرة', 'Tıklama Başına Kazanç', 'Ganancia por Toque', 'Lucro por Toque', 'Gewinn pro Tipp', 'Gain par Clic', 'प्रति टैप मुनाफ़ा', 'Har Bosish Foyda', 'Прибуток за тап', 'Profit per Ketukan', '每次点击收益', '탭당 수익 강화'],
  m03_energy_recovery: ['Восстановление энергии', 'استعادة الطاقة', 'Enerji Yenilenmesi', 'Recuperación de Energía', 'Recuperação de Energia', 'Energie-Regeneration', 'Récupération d’Énergie', 'ऊर्जा रिकवरी', 'Energiya Tiklanishi', 'Відновлення енергії', 'Pemulihan Energi', '能量恢复速度', '에너지 회복 속도'],
  m04_bonus_chance: ['Шанс крит-бонуса', 'فرصة المكافأة الحرجة', 'Kritik Bonus Şansı', 'Probabilidad de Bono', 'Chance de Bônus', 'Bonus-Chance', 'Chance de Bonus', 'बोनस संभावना', 'Bonus Imkoniyati', 'Шанс крит-бонусу', 'Peluang Bonus', '暴击奖励概率', '크리티컬 보너스 확률'],
  m05_bonus_size: ['Размер крит-бонуса', 'حجم المكافأة المضاعفة', 'Bonus Çarpanı', 'Multiplicador de Bono', 'Tamanho do Bônus', 'Bonus-Multiplikator', 'Taille du Bonus', 'बोनस गुणक', 'Bonus Miqdori', 'Розмір крит-бонусу', 'Ukuran Bonus', '暴击奖励倍率', '크리티컬 보너스 배율'],
  m06_energy_extra: ['Энергия (Экстра)', 'طاقة فائقة (إضافي)', 'Ekstra Enerji Kasası', 'Energía (Extra)', 'Energia (Extra)', 'Energie (Extra)', 'Énergie (Extra)', 'अतिरिक्त ऊर्जा वॉल्ट', 'Qo‘shimcha Energiya', 'Енергія (Екстра)', 'Energi (Ekstra)', '超频能量金库', '오버클럭 에너지 볼트'],
  m07_profit_per_tap_extra: ['Прибыль за тап (Экстра)', 'ربح النقرة (المتقدم)', 'Ekstra Tıklama Gücü', 'Toque Turbo (Extra)', 'Toque Turbo (Extra)', 'Gewinn pro Tipp (Extra)', 'Gain par Clic (Extra)', 'टैप बूस्टर (एक्स्ट्रा)', 'Qo‘shimcha Bosish Kuch', 'Прибуток за тап (Екстра)', 'Profit Ketukan (Ekstra)', '赛博点击增幅器', '사이버 탭 증폭기'],
  m08_energy_recovery_extra: ['Плазменный реактор энергии', 'مفاعل استعادة الطاقة', 'Plazma Enerji Reaktörü', 'Reactor de Energía', 'Reator de Energia', 'Plasma-Energiereaktor', 'Réacteur d’Énergie', 'प्लाज़्मा एनर्जी रिएक्टर', 'Plazma Reaktori', 'Плазмовий реактор енергії', 'Reaktor Pemulihan Energi', '等离子能量反应堆', '플라즈마 에너지 리액터'],
  m09_bonus_chance_extra: ['Шанс бонуса (Экстра)', 'فرصة المكافأة (النخبة)', 'Elit Bonus Şansı', 'Súper Probabilidad Bono', 'Super Chance de Bônus', 'Elite Bonus-Chance', 'Chance Bonus Élite', 'एलीट बोनस चांस', 'Elita Bonus Shansi', 'Шанс бонусу (Екстра)', 'Peluang Bonus Elit', '精英暴击核心', '엘리트 크리티컬 확률'],
  m10_bonus_size_extra: ['Сверхновый множитель', 'مضاعف السوبرنوفا', 'Süpernova Bonus Gücü', 'Multiplicador Supernova', 'Multiplicador Supernova', 'Supernova-Multiplikator', 'Multiplicateur Supernova', 'सुपरनोवा बोनस गुणक', 'Supernova Ko‘paytirgich', 'Надновий множник', 'Multiplier Supernova', '超新星收益倍增器', '슈퍼노바 보너스 증폭'],
  c01_what_is_crypto: ['Что такое криптовалюта?', 'ما هي العملات الرقمية؟', 'Kripto Para Nedir?', '¿Qué es Criptomoneda?', 'O que é Criptomoeda?', 'Was ist Kryptowährung?', 'Qu’est-ce que la Crypto ?', 'क्रिप्टोकरेंसी क्या है?', 'Kriptovalyuta Nima?', 'Що таке криптовалюта?', 'Apa Itu Mata Uang Kripto?', '什么是加密货币？', '암호화폐란 무엇인가?'],
  c02_blockchain_ledger: ['Блокчейн, хеш и ноды', 'البلوكتشين والهاش والعُقد', 'Blokzincir, Hash ve Düğümler', 'Blockchain, Hash y Nodos', 'Blockchain, Hash e Nós', 'Blockchain, Hash & Nodes', 'Blockchain, Hash & Nœuds', 'ब्लॉकचेन, हैश और नोड्स', 'Blokcheyn, Xesh va Nodlar', 'Блокчейн, хеш і ноди', 'Blockchain, Hash & Node', '区块链、哈希与节点', '블록체인, 해시 및 노드'],
  c03_bitcoin_digital_gold: ['Биткоин, Сатоши и Халвинг', 'البيتكوين والهالفينغ (21M)', 'Bitcoin, Satoshi ve Halving', 'Bitcoin, Satoshi y Halving', 'Bitcoin, Satoshi e Halving', 'Bitcoin, Satoshi & Halving', 'Bitcoin, Satoshi & Halving', 'बिटकॉइन और हाल्विंग चक्र', 'Bitkoin, Satoshi va Xalving', 'Біткоїн, Сатоші та Халвінг', 'Bitcoin, Satoshi & Halving', '比特币、中本聪与减半', '비트코인, 사토시 및 반감기'],
  c04_ethereum_smart_contracts: ['Ethereum и смарт-контракты', 'إيثيريوم والعقود الذكية', 'Ethereum ve Akıllı Kontratlar', 'Ethereum y Contratos Inteligentes', 'Ethereum e Smart Contracts', 'Ethereum & Smart Contracts', 'Ethereum & Smart Contracts', 'इथेरियम और स्मार्ट कॉन्ट्रैक्ट', 'Ethereum va Aqlli Shartnomalar', 'Ethereum та смарт-контракти', 'Ethereum & Smart Contract', '以太坊与智能合约', '이더리움 및 스마트 컨트랙트'],
  c04b_gram_ton_ecosystem: ['GRAM и экосистема TON', 'عملة GRAM وشبكة TON', 'GRAM ve TON Ekosistemi', 'GRAM y Red TON', 'GRAM e Ecossistema TON', 'GRAM & TON-Ökosystem', 'GRAM & Écosystème TON', 'GRAM और TON नेटवर्क', 'GRAM va TON Ekotizimi', 'GRAM та екосистема TON', 'GRAM & Ekosistem TON', 'GRAM 与 TON 开放网络', 'GRAM 및 TON 생태계'],
  c05_stablecoins_pegged: ['Стейблкоины: USD и Золото (PAXG)', 'العملات المستقرة والذهب (PAXG)', 'USD ve Altın Destekli Stablecoin', 'Stablecoins USD y Oro (PAXG)', 'Stablecoins USD e Ouro (PAXG)', 'Stablecoins: USD & Gold (PAXG)', 'Stablecoins USD & Or (PAXG)', 'स्टेबलकॉइन: USD और गोल्ड (PAXG)', 'USD va Oltin Steyblkoinlar', 'Стейблкоїни: USD та Золото', 'Stablecoin USD & Emas (PAXG)', '美元与黄金稳定币 (PAXG)', '달러 및 금 연동 스테이블코인'],
  c06_wallets_hot_cold: ['Кошельки и Seed-фраза (12/24)', 'المحافظ الباردة وعبارة Seed', 'Soğuk Cüzdan ve Seed Phrase', 'Billeteras Frías y Frase Semilla', 'Carteiras Frias e Seed Phrase', 'Cold Wallets & Seed-Phrase', 'Portefeuilles Froids & Seed Phrase', 'कोल्ड वॉलेट और सीड फ्रेज़', 'Hamyonlar va Seed-ibora', 'Гаманці та Seed-фраза', 'Dompet Dingin & Seed Phrase', '冷热钱包与助记词安全', '콜드월렛 및 시드구문 보안'],
  c07_networks_gas_memo: ['Сети перевода, Gas и Memo', 'شبكات التحويل ورسوم الغاز وMemo', 'Transfer Ağları, Gas ve Memo', 'Redes, Comisión Gas y Memo', 'Redes, Taxa Gas e Memo', 'Netzwerke, Gas-Gebühr & Memo', 'Réseaux, Frais Gas & Memo', 'नेटवर्क, गैस फ़ीस और मेमो', 'Tarmoqlar, Gas va Memo', 'Мережі переказу, Gas і Memo', 'Jaringan Transfer, Gas & Memo', '跨链网络、Gas费与Memo标签', '전송 네트워크, 가스비 및 메모'],
  c08_scams_rugpull_honeypot: ['Анти-скам: Rug Pull и Фишинг', 'مكافحة الاحتيال والتصيد', 'Dolandırıcılık Kalkanı (Anti-Scam)', 'Anti-Estafas: Rug Pull y Phishing', 'Anti-Golpes: Rug Pull e Phishing', 'Anti-Scam: Rug Pull & Phishing', 'Anti-Arnaques : Rug Pull & Phishing', 'एंटी-स्कैम: रग पुल सुरक्षा', 'Anti-Skam va Fishing Himoyasi', 'Анти-скам: Rug Pull і Фішинг', 'Anti-Scam: Rug Pull & Phishing', '防骗指南：貔貅盘与钓鱼识别', '스캠 방지: 러그풀 및 피싱 차단'],
  tr01_cex_vs_dex: ['Биржи CEX против DEX', 'منصات CEX مقابل DEX', 'CEX ve DEX Borsaları', 'Exchanges CEX vs DEX', 'Corretoras CEX vs DEX', 'CEX- vs. DEX-Börsen', 'Plateformes CEX vs DEX', 'CEX बनाम DEX एक्सचेंज', 'CEX va DEX Birjalari', 'Біржі CEX проти DEX', 'Bursa CEX vs DEX', '中心化与去中心化交易所', '중앙화(CEX) vs 탈중앙(DEX) 거래소'],
  tr02_orderbook_spread_slippage: ['Стакан ордеров, спред и проскальзывание', 'دفتر الأوامر والسبريد والانزلاق', 'Emir Defteri, Spread ve Slippage', 'Libro de Órdenes y Slippage', 'Livro de Ofertas e Slippage', 'Orderbuch, Spread & Slippage', 'Carnet d’Ordres & Slippage', 'ऑर्डर बुक, स्प्रेड और स्लिपेज', 'Orderlar Kitobi va Slippage', 'Стакан ордерів і прослизання', 'Order Book, Spread & Slippage', '订单簿、买卖价差与滑点', '오더북, 스프레드 및 슬리피지'],
  tr03_market_limit_maker_taker: ['Рыночные и лимитные ордера', 'أوامر السوق والحد ورسوم Maker', 'Market/Limit Emirler ve Komisyon', 'Órdenes Market vs Limit', 'Ordens a Mercado vs Limite', 'Market- vs. Limit-Orders', 'Ordres Market vs Limit', 'मार्केट बनाम लिमिट ऑर्डर', 'Market va Limit Orderlar', 'Ринкові та лімітні ордери', 'Order Market vs Limit', '市价单、限价单与挂单手续费', '시장가/지정가 주문 및 메이커 수수료'],
  tr04_stop_limit_oco_trailing: ['Стоп-лимит, OCO и Трейлинг-стоп', 'أوامر OCO والوقف المتحرك', 'Stop-Limit, OCO ve İz Süren Stop', 'Stop-Limit, OCO y Trailing Stop', 'Stop-Limit, OCO e Trailing Stop', 'Stop-Limit, OCO & Trailing-Stop', 'Stop-Limit, OCO & Trailing Stop', 'स्टॉप-लिमिट, OCO और ट्रेलिंग स्टॉप', 'Stop-Limit, OCO va Trailing', 'Стоп-ліміт, OCO та Трейлінг', 'Stop-Limit, OCO & Trailing Stop', '条件止损、OCO与追踪止盈', '스탑리밋, OCO 및 트레일링 스탑'],
  tr05_spot_vs_futures: ['Спот против фьючерсов', 'التداول الفوري مقابل الفيوتشرز', 'Spot ve Vadeli İşlemler Farkı', 'Spot vs Futuros Perpetuos', 'Spot vs Futuros Perpétuos', 'Spot-Handel vs. Futures', 'Trading Spot vs Futures', 'स्पॉट बनाम पर्पेचुअल फ्यूचर्स', 'Spot va Fyuchers Farqi', 'Спот проти ф’ючерсів', 'Perdagangan Spot vs Futures', '现货持有与永续合约对比', '현물 거래 vs 무기한 선물 계약'],
  tr06_long_short_mechanics: ['Механика Лонг и Шорт позиций', 'آلية صفقات الشراء Long والبيع Short', 'Long (Yükseliş) ve Short (Düşüş)', 'Mecánica Long y Short', 'Mecânica Long e Short', 'Long- & Short-Mechanik', 'Mécanique Long & Short', 'लॉन्ग और शॉर्ट पोज़िशन', 'Long va Short Mexanikasi', 'Механіка Лонг і Шорт позицій', 'Mekanika Posisi Long & Short', '做多(Long)与做空(Short)机制', '롱(매수) 및 숏(공매도) 메커니즘'],
  tr07_leverage_margin_modes: ['Кредитное плечо и Изолированная маржа', 'الرافعة المالية والهامش المعزول', 'Kaldıraç ve İzole/Çapraz Marjin', 'Apalancamiento y Margen Aislado', 'Alavancagem e Margem Isolada', 'Hebel & Isolierte Margin', 'Effet de Levier & Marge Isolée', 'लीवरेज और आइसोलेटेड मार्जिन', 'Kredit Yelkasi va Izolyatsiya', 'Кредитне плече та Ізольована маржа', 'Leverage & Margin Terisolasi', '杠杆风险与逐仓保证金防护', '레버리지와 격리(Isolated) 마진'],
  tr08_funding_rate_open_interest: ['Фандинг, Открытый интерес и Сквиз', 'معدل التمويل والفائدة المفتوحة', 'Fonlama Oranı ve Short Squeeze', 'Funding Rate e Interés Abierto', 'Funding Rate e Open Interest', 'Funding-Rate & Open Interest', 'Funding Rate & Intérêt Ouvert', 'फंडिंग रेट और ओपन इंटरेस्ट', 'Funding Rate va Ochiq Qiziqish', 'Фандінг і Відкритий інтерес', 'Funding Rate & Open Interest', '资金费率、未平仓量与轧空', '펀딩비, 미결제약정 및 숏스퀴즈'],
  ta01_candlesticks_patterns: ['Японские свечи и Пин-бар', 'الشموع اليابانية ونماذج الارتداد', 'Japon Mumları ve Pinbar', 'Velas Japonesas y Pinbar', 'Velas Japonesas e Pinbar', 'Japanische Kerzen & Pinbars', 'Chandeliers Japonais & Pinbar', 'जापानी कैंडलस्टिक और पिनबार', 'Yapon Shamlari va Pin-bar', 'Японські свічки та Пін-бар', 'Candlestick Jepang & Pinbar', '日本蜡烛图与反转Pinbar形态', '일본식 캔들스틱 및 핀바 패턴'],
  ta02_multi_timeframe_trends: ['Структура тренда и Мульти-ТФ', 'هيكل الاتجاه وتعدد الأطر الزمنية', 'Trend Yapısı ve Çoklu Zaman Dilimi', 'Tendencias y Multi-Timeframe', 'Tendências e Multi-Timeframe', 'Trendstruktur & Multi-Timeframe', 'Structure de Tendance & Multi-TF', 'ट्रेंड और मल्टी-टाइमफ्रेम', 'Trend va Ko‘p Taymfreym', 'Структура тренду та Мульти-ТФ', 'Struktur Tren & Multi-Timeframe', '多周期趋势共振分析 (MTF)', '다중 시간프레임(MTF) 추세 구조'],
  ta03_support_resistance_flip: ['Поддержка, Сопротивление и Ретeст', 'الدعم والمقاومة وتبادل الأدوار', 'Destek/Direnç Dönüşümü ve Pullback', 'Soporte, Resistencia y Pullback', 'Suporte, Resistência e Pullback', 'Support/Resistance & Pullbacks', 'Support, Résistance & Pullback', 'सपोर्ट, रेजिस्टेंस और पुलबैक', 'Qo‘llab-quvvatlash va Qarshilik', 'Підтримка, Опір та Ретест', 'Support/Resistance & Pullback', '支撑阻力互换与突破回踩', '지지·저항 전환(S/R Flip) 및 눌림목'],
  ta04_moving_averages_ema: ['Скользящие средние EMA и Золотой крест', 'المتوسطات المتحركة EMA والتقاطع الذهبي', 'EMA Hareketli Ortalamalar ve Altın Kesişim', 'Medias Móviles EMA y Cruce Dorado', 'Médias Móveis EMA e Golden Cross', 'EMA-Durchschnitte & Golden Cross', 'Moyennes Mobiles EMA & Golden Cross', 'EMA मूविंग एवरेज और गोल्डन क्रॉस', 'EMA O‘rtacha Chiziqlar', 'Ковзні середні EMA і Золотий хрест', 'Moving Average EMA & Golden Cross', '指数均线(EMA)与黄金交叉', '지수이동평균(EMA) 및 골든크로스'],
  ta05_rsi_macd_divergences: ['RSI, MACD и Дивергенции', 'مؤشر RSI وMACD والدايفرجنس', 'RSI, MACD ve Uyumsuzluklar', 'RSI, MACD y Divergencias', 'RSI, MACD e Divergências', 'RSI, MACD & Divergenzen', 'RSI, MACD & Divergences', 'RSI, MACD और डाइवर्जेंस', 'RSI, MACD va Divergensiya', 'RSI, MACD та Дивергенції', 'RSI, MACD & Divergensi', 'RSI、MACD与顶底背离信号', 'RSI, MACD 및 다이버전스 매매'],
  ta06_volume_vwap_profile: ['Объём торгов, VWAP и POC', 'تحليل الحجم وVWAP ونقطة التحكم', 'Hacim Analizi, VWAP ve POC', 'Perfil de Volumen, VWAP y POC', 'Perfil de Volume, VWAP e POC', 'Volumenprofil, VWAP & POC', 'Profil de Volume, VWAP & POC', 'वॉल्यूम प्रोफ़ाइल, VWAP और POC', 'Hajm Tahlili, VWAP va POC', 'Обсяг торгів, VWAP і POC', 'Profil Volume, VWAP & POC', '成交量分布图、VWAP与控制点', '매물대 프로파일(POC) 및 VWAP'],
  ta07_fibonacci_golden_pocket: ['Золотой карман Фибоначчи (0.618)', 'جيب فيبوناتشي الذهبي (0.618)', 'Fibonacci Altın Cep (0.618)', 'Bolsillo Dorado Fibonacci (0.618)', 'Bolso de Ouro Fibonacci (0.618)', 'Fibonacci Golden Pocket (0.618)', 'Poche d’Or Fibonacci (0.618)', 'फिबोनाची गोल्डन पॉकेट (0.618)', 'Fibonachchi Oltin Cho‘ntagi (0.618)', 'Золота кишеня Фібоначчі (0.618)', 'Golden Pocket Fibonacci (0.618)', '斐波那契黄金口袋 (0.618)', '피보나치 골든포켓 (0.618)'],
  sm01_bos_choch_structure: ['Структура рынка: BOS и CHoCH', 'كسر الهيكل BOS وتغير الاتجاه CHoCH', 'Piyasa Yapısı: BOS ve CHoCH', 'Estructura: BOS vs CHoCH', 'Estrutura: BOS vs CHoCH', 'Marktstruktur: BOS & CHoCH', 'Structure : BOS vs CHoCH', 'मार्केट स्ट्रक्चर: BOS और CHoCH', 'Bozor Tuzilishi: BOS va CHoCH', 'Структура ринку: BOS і CHoCH', 'Struktur Pasar: BOS vs CHoCH', '市场结构：BOS突破与CHoCH反转', '시장 구조: BOS 돌파와 CHoCH 전환'],
  sm02_order_blocks_fvg: ['Ордерблоки (OB) и дисбаланс FVG', 'البلوكات المؤسسية وفجوة FVG', 'Emir Blokları (OB) ve FVG Boşluğu', 'Order Blocks (OB) y Brecha FVG', 'Order Blocks (OB) e Lacuna FVG', 'Order Blocks (OB) & FVG-Lücken', 'Order Blocks (OB) & FVG', 'ऑर्डर ब्लॉक (OB) और FVG गैप', 'Order Bloklar va FVG Bo‘shlig‘i', 'Ордерблоки (OB) та дисбаланс FVG', 'Order Block (OB) & Celah FVG', '机构订单块(OB)与公允价值缺口(FVG)', '기관 오더블록(OB) 및 공정가치갭(FVG)'],
  sm03_liquidity_stop_hunt: ['Пулы ликвидности и Охота за стопами', 'مجمعات السيولة وصيد الستوبات', 'Likidite Havuzları ve Stop Avı', 'Piscinas de Liquidez y Stop Hunt', 'Pools de Liquidez e Stop Hunt', 'Liquiditätspools & Stop-Hunts', 'Pools de Liquidité & Stop Hunt', 'लिक्विडिटी पूल और स्टॉप हंट', 'Likvidlik Havzalari va Stop-Ov', 'Пули ліквідності та Полювання за стопами', 'Kolam Likuiditas & Stop Hunt', '流动性池猎杀 (Stop Hunt)', '유동성 풀 스윕 및 스탑헌팅'],
  sm04_premium_discount_ote: ['Зоны Премиум/Дисконт и вход OTE', 'مناطق الخصم والعلاوة ودخول OTE', 'İndirim/Prim Bölgeleri ve OTE Girişi', 'Zonas Premium/Descuento y OTE', 'Zonas Premium/Desconto e OTE', 'Premium-/Discount-Zonen & OTE', 'Zones Premium/Discount & OTE', 'प्रीमियम/डिस्काउंट ज़ोन और OTE', 'Chegirma/Premium Hudud va OTE', 'Зони Преміум/Дисконт і вхід OTE', 'Zona Premium/Diskon & Entri OTE', '溢价折价区与最佳入场点 (OTE)', '프리미엄·디스카운트 존 및 OTE 진입'],
  sm05_sessions_killzones_amd: ['Торговые сессии, Киллзоны и AMD', 'جلسات التداول ومراحل التجميع AMD', 'İşlem Seansları, Killzone ve AMD', 'Sesiones, Killzones y Ciclo AMD', 'Sessões, Killzones e Ciclo AMD', 'Handelssessions, Killzones & AMD', 'Sessions, Killzones & Cycle AMD', 'ट्रेडिंग सेशन, किलज़ोन और AMD', 'Savdo Sessiyalari va AMD Tsikli', 'Торгові сесії, Кіллзони та AMD', 'Sesi Trading, Killzone & Siklus AMD', '伦敦纽约交易时段与AMD三阶段', '런던·뉴욕 킬존 세션 및 AMD 법칙'],
  sm06_wyckoff_spring_utad: ['Накопление Вайкоффа и Пружина (Spring)', 'تجميع وايكوف ونموذج النابض Spring', 'Wyckoff Birikimi ve Spring Formasyonu', 'Acumulación Wyckoff y Spring', 'Acumulação Wyckoff e Spring', 'Wyckoff-Akkumulation & Spring', 'Accumulation de Wyckoff & Spring', 'वाइकॉफ एक्यूमुलेशन और स्प्रिंग', 'Vaykoff To‘plashi va Spring', 'Накопичення Вайкоффа та Spring', 'Akumulasi Wyckoff & Pola Spring', '威科夫吸筹模型与终极震仓(Spring)', '와이코프 매집(Spring) 및 분산 구조'],
  sm07_orderflow_cvd_heatmap: ['Тепловая карта ликвидаций и CVD', 'خريطة التصفية الحرارية وتدفق CVD', 'Likidasyon Isı Haritası ve CVD', 'Mapa de Liquidaciones y CVD', 'Mapa de Liquidações e CVD', 'Liquidations-Heatmap & CVD', 'Carte des Liquidations & CVD', 'लिक्विडेशन हीटमैप और CVD', 'Likvidatsiya Xaritasi va CVD', 'Теплова карта ліквідацій і CVD', 'Heatmap Likuidasi & Orderflow CVD', '清算热力图与CVD订单流吸收', '청산 히트맵 및 CVD 오더플로우'],
  rk01_one_percent_rule_sizing: ['Правило риска 1% и расчёт позиции', 'قاعدة المخاطرة 1% وحجم الصفقة', '%1 Risk Kuralı ve Pozisyon Boyutu', 'Regla del 1% y Tamaño de Posición', 'Regra de 1% e Tamanho da Posição', '1%-Risikoregel & Positionsgröße', 'Règle du 1% & Taille de Position', '1% रिस्क नियम और पोज़िशन साइज़', '1% Xavf Qoidasi va Pozitsiya Hajmi', 'Правило ризику 1% та розмір позиції', 'Aturan Risiko 1% & Ukuran Posisi', '1%单笔风控法则与仓位计算公式', '1% 리스크 법칙 및 포지션 사이징'],
  rk02_rr_ratio_expectancy: ['Риск/Прибыль (R:R) и матожидание', 'نسبة العائد للمخاطرة (R:R) والتوقع', 'Risk/Ödül (R:R) ve Kazanç Beklentisi', 'Ratio Riesgo/Beneficio (R:R)', 'Risco/Retorno (R:R) e Expectativa', 'Chance-Risiko-Verhältnis (R:R)', 'Ratio Risque/Rendement (R:R)', 'रिस्क-टू-रिवॉर्ड (R:R) गणित', 'Xavf/Daromad (R:R) Nisbati', 'Ризик/Прибуток (R:R) і очікування', 'Rasio Risk/Reward (R:R) & Ekspektasi', '盈亏比(R:R)与正数学期望系统', '손익비(R:R) 및 수학적 기대값'],
  rk03_drawdown_recovery_math: ['Математика просадки и жёсткий стоп', 'رياضيات تعويض الخسارة ووقف الخسارة', 'Drawdown Telafi Matematiği ve Stop', 'Matemática de Drawdown y Stop-Loss', 'Matemática de Drawdown e Stop-Loss', 'Drawdown-Mathematik & Stop-Loss', 'Mathématiques du Drawdown & Stop', 'ड्रॉडाउन रिकवरी और स्टॉप-लॉस', 'Zararni Qoplash va Stop-Loss', 'Математика просідання та Стоп-лосс', 'Matematika Drawdown & Stop-Loss', '回撤恢复数学与铁律止损保护', '드로우다운 복구 수학과 손절 원칙'],
  rk04_dca_portfolio_allocation: ['Стратегия усреднения DCA и портфель', 'استراتيجية الشراء المتدرج DCA والمحفظة', 'Kademeli Alım (DCA) ve Portföy', 'Compra Periódica (DCA) y Cartera', 'Preço Médio (DCA) e Portfólio', 'DCA-Sparplan & Portfolio-Aufbau', 'Achats Programmés (DCA) & Portefeuille', 'DCA रणनीति और पोर्टफोलियो संतुलन', 'DCA Strategiyasi va Portfel', 'Стратегія DCA та розподіл портфеля', 'Strategi DCA & Alokasi Portofolio', '定投策略(DCA)与核心资产配置', '적립식 분할매수(DCA) 및 자산배분'],
  rk05_fomo_fud_revenge: ['Контроль FOMO, FUD и тильта', 'السيطرة على FOMO والتداول الانتقامي', 'FOMO, FUD ve İntikam İşlemi Kontrolü', 'Control de FOMO y Trading de Venganza', 'Controle de FOMO e Revenge Trading', 'FOMO, FUD & Rache-Trading meistern', 'Maîtriser le FOMO & Revenge Trading', 'FOMO और रिवेंज ट्रेडिंग नियंत्रण', 'FOMO va Qasos Savdosini Yengish', 'Контроль FOMO, FUD і тільта', 'Kendali FOMO, FUD & Revenge Trading', '克服追涨(FOMO)与报复性交易', '포모(FOMO) 및 복수매매 심리 통제'],
  rk06_trading_plan_journal: ['Торговый план, бэктест и дневник', 'خطة التداول والاختبار وسجل الصفقات', 'İşlem Planı, Backtest ve Günlük', 'Plan de Trading, Backtest y Diario', 'Plano de Trading, Backtest e Diário', 'Trading-Plan, Backtest & Journal', 'Plan de Trading, Backtest & Journal', 'ट्रेडिंग प्लान, बैकटेस्ट और जर्नल', 'Savdo Rejasi, Bektest va Jurnal', 'Торговий план, бектест і щоденник', 'Rencana Trading, Backtest & Jurnal', '交易计划、历史回测与复盘日志', '트레이딩 플랜, 백테스트 및 매매일지'],
  oc01_mcap_fdv_vesting: ['Капитализация, FDV и разлоки токенов', 'القيمة السوقية وFDV وفك قفل التوكنات', 'Piyasa Değeri, FDV ve Kilit Açılımı', 'Market Cap vs FDV y Desbloqueos', 'Market Cap vs FDV e Vesting', 'Marktkapitalisierung, FDV & Unlocks', 'Market Cap vs FDV & Vesting', 'मार्केट कैप, FDV और टोकन अनलॉक', 'Kapitalizatsiya, FDV va Vesting', 'Капіталізація, FDV і розлоки', 'Market Cap vs FDV & Token Unlock', '流通市值、FDV与代币解锁抛压', '시가총액 vs 완전희석가치(FDV) 및 락업해제'],
  oc02_exchange_netflow_whales: ['Потоки бирж (Netflow) и холодные резервы', 'تدفقات المنصات وحركة محافظ الحيتان', 'Borsa Giriş/Çıkış Akışı (Netflow)', 'Flujos de Exchanges (Netflow)', 'Fluxo de Corretoras (Netflow)', 'Börsen-Zuflüsse & Cold-Reserven', 'Flux des Exchanges (Netflow)', 'एक्सचेंज नेटफ़्लो और व्हेल रिज़र्व', 'Birja Oqimlari (Netflow) va Kitlar', 'Потоки бірж (Netflow) і резерви', 'Arus Masuk/Keluar Bursa (Netflow)', '交易所净流入流出与冷钱包储备', '거래소 순유출입(Netflow) 및 고래 추적'],
  oc03_mvrv_nupl_sopr: ['Ончейн-циклы: MVRV, NUPL и SOPR', 'مؤشرات دورات الشبكة MVRV وSOPR', 'On-Chain Döngü Metrikleri: MVRV & SOPR', 'Métricas de Ciclo: MVRV y SOPR', 'Métricas de Ciclo: MVRV e SOPR', 'On-Chain-Zyklen: MVRV, NUPL & SOPR', 'Cycles On-Chain : MVRV & SOPR', 'ऑन-चेन चक्र: MVRV, NUPL और SOPR', 'On-Chain Sikllar: MVRV va SOPR', 'Ончейн-цикли: MVRV, NUPL і SOPR', 'Metrik Siklus On-Chain: MVRV & SOPR', '链上周期指标：MVRV、NUPL与SOPR', '온체인 사이클 지표: MVRV, NUPL, SOPR'],
  oc04_arkham_nansen_smart_wallets: ['Трекинг умных кошельков: Arkham и Nansen', 'تتبع محافظ الأموال الذكية Arkham', 'Akıllı Cüzdan Takibi: Arkham & Nansen', 'Rastreo de Smart Wallets: Arkham', 'Rastreamento Smart Wallets: Arkham', 'Smart-Wallet-Tracking: Arkham & Nansen', 'Suivi Smart Wallets : Arkham & Nansen', 'स्मार्ट वॉलेट ट्रैकिंग: Arkham', 'Aqlli Hamyonlar Kuzatuvi: Arkham', 'Трекінг розумних гаманців: Arkham', 'Pelacakan Smart Wallet: Arkham', '聪明钱地址追踪：Arkham与Nansen', '스마트 월렛 추적: 아캄(Arkham) & 난센'],
  oc05_dominance_capital_rotation: ['Доминация BTC.D и ротация в Альтсезон', 'هيمنة البيتكوين BTC.D وموسم البدائل', 'BTC Dominansı ve Altcoin Rotasyonu', 'Dominancia BTC.D y Altseason', 'Dominância BTC.D e Altseason', 'BTC-Dominanz & Altseason-Rotation', 'Dominance BTC.D & Rotation Altseason', 'BTC डोमिनेंस और ऑल्टसीज़न रोटेशन', 'BTC Dominatsiyasi va Altsezon', 'Домінація BTC.D і ротація в Альтсезон', 'Dominasi BTC.D & Rotasi Altseason', '比特币市占率(BTC.D)与山寨季轮动', '비트코인 도미넌스(BTC.D) 및 알트시즌 순환'],
  w3_01_amm_liquidity_impermanent_loss: ['Пулы ликвидности AMM и Непостоянные потери', 'مجمعات السيولة AMM والخسارة غير الدائمة', 'AMM Likidite Havuzu ve Geçici Kayıp', 'Pools AMM y Pérdida Impermanente', 'Pools AMM e Impermanent Loss', 'AMM-Liquiditätspools & Impermanent Loss', 'Pools AMM & Perte Impermanente', 'AMM लिक्विडिटी पूल और इम्परमानेंट लॉस', 'AMM Likvidlik va Vaqtinchalik Zarar', 'Пули ліквідності AMM і Непостійні втрати', 'Kolam Likuiditas AMM & Impermanent Loss', 'AMM自动做市商与无常损失计算', 'AMM 유동성 풀 및 비영구적 손실(IL)'],
  w3_02_layer2_rollups_bridges: ['Роллапы Layer-2, Мосты и Оракулы', 'شبكات الرول-أب Layer-2 والجسور والأوراكل', 'Layer-2 Rollup, Köprüler ve Oracle', 'Rollups Layer-2, Puentes y Oráculos', 'Rollups Layer-2, Pontes e Oráculos', 'Layer-2-Rollups, Bridges & Oracles', 'Rollups Layer-2, Ponts & Oracles', 'लेयर-2 रोलअप, ब्रिज और ओरेकल', 'Layer-2 Rolluplar, Ko‘prik va Orakul', 'Роллапи Layer-2, Мости та Оракули', 'Layer-2 Rollup, Bridge & Oracle', '二层Rollup扩容、跨链桥与预言机', '레이어2 롤업, 크로스체인 브릿지 및 오라클'],
  w3_03_airdrop_sybil_revoke: ['Охота за Airdrop, Анти-Сибил и Revoke', 'صيد الإيردروب والحماية وRevoke', 'Airdrop Avcılığı, Anti-Sybil ve Revoke', 'Caza de Airdrops, Anti-Sybil y Revoke', 'Airdrops, Anti-Sybil e Segurança Revoke', 'Airdrop-Strategie, Anti-Sybil & Revoke', 'Chasse aux Airdrops, Anti-Sybil & Revoke', 'एयरड्रॉप सुरक्षा, एंटी-सिबिल और रिवोक', 'Airdrop Ovchilik va Revoke Xavfsizligi', 'Полювання за Airdrop, Анти-Сибіл і Revoke', 'Strategi Airdrop, Anti-Sybil & Revoke', '空投交互策略、反女巫与授权撤销', '에어드랍 파밍, 시빌 방지 및 리보크 보안'],
  w3_04_macro_fed_cpi_dxy: ['Макро: Ставка ФРС, инфляция CPI и индекс DXY', 'أسعار فائدة الفيدرالي والتضخم ومؤشر الدولار', 'FED Faiz Kararı, TÜFE (CPI) ve DXY', 'Tasas FED, Inflación CPI e Índice DXY', 'Juros do FED, Inflação CPI e DXY', 'FED-Leitzins, CPI-Inflation & DXY', 'Taux de la FED, Inflation CPI & DXY', 'FED ब्याज दर, CPI मुद्रास्फीति और DXY', 'FED Foiz Stavkasi, Inflyatsiya va DXY', 'Макро: Ставка ФРС, інфляція CPI та DXY', 'Suku Bunga FED, Inflasi CPI & Indeks DXY', '美联储利率决议、CPI通胀与美元指数', '연준(FED) 금리, 소비자물가(CPI) 및 달러인덱스'],
  w3_05_spot_etfs_rwa_grid_bots: ['Спотовые ETF Уолл-стрит, RWA и Грид-боты', 'صناديق ETF الفورية وتوكنات الأصول RWA', 'Spot ETF Fonları, RWA ve Grid Botlar', 'ETFs Spot de Wall Street, RWA y Grid Bots', 'ETFs Spot, Tokenização RWA e Grid Bots', 'Wall-Street-Spot-ETFs, RWA & Grid-Bots', 'ETFs Spot Wall Street, RWA & Grid Bots', 'स्पॉट ETF, RWA टोकनाइज़ेशन और ग्रिड बॉट', 'Spot ETFlar, RWA va Grid-Botlar', 'Спотові ETF, токенізація RWA та Грід-боти', 'ETF Spot Wall Street, RWA & Grid Bot', '华尔街现货ETF、RWA资产代币化与网格机器人', '월스트리트 현물 ETF, RWA 토큰화 및 그리드봇'],
};

interface CategoryQuizPack {
  lessonIntro: (title: string) => string;
  questionPrompt: (title: string) => string;
  correctOption: (title: string) => string;
  wrongOptions: [string, string, string];
}

const CATEGORY_QUIZ_TEMPLATES: Record<NonFaEnLang, Record<'mining' | 'finance', CategoryQuizPack>> = {
  ru: {
    mining: {
      lessonIntro: (t) => `Модуль «${t}» напрямую усиливает ваш майнинг-реактор, пассивный доход в час (PPH) и вес аккаунта в 365-дневном сезоне RatsRace.`,
      questionPrompt: (t) => `Какова главная польза от прокачки модуля «${t}»?`,
      correctOption: (t) => `Увеличение пассивного дохода в час (PPH) и эффективности «${t}»`,
      wrongOptions: [
        'Удаление всех монет из хранилища игрока',
        'Полная остановка генерации энергии на 7 дней',
        'Отключение доступа к аирдропу сети TON',
      ],
    },
    finance: {
      lessonIntro: (t) => `Профессиональное владение темой «${t}» защищает депозит от ликвидации, помогает читать действия институциональных китов и растит ваш PPH.`,
      questionPrompt: (t) => `Какой подход является верным при применении концепции «${t}»?`,
      correctOption: (t) => `Строгий риск-менеджмент, проверка данных и дисциплинированное применение «${t}»`,
      wrongOptions: [
        'Торговля на весь депозит со 100x плечом без стоп-лосса',
        'Передача секретной Seed-фразы из 12 слов незнакомцам',
        'Покупка на эмоциях FOMO на самом пике зелёной свечи',
      ],
    },
  },
  ar: {
    mining: {
      lessonIntro: (t) => `تعمل بطاقة «${t}» على مضاعفة قدرة التعدين والأرباح الساعية المستمرة (PPH) وتعزيز حصتك في إيردروب RatsRace السنوي.`,
      questionPrompt: (t) => `ما هي الفائدة الأساسية من ترقية بطاقة «${t}»؟`,
      correctOption: (t) => `زيادة الربح في الساعة (PPH) ورفع كفاءة «${t}» بشكل دائم`,
      wrongOptions: [
        'تصفير رصيد الخزنة بالكامل',
        'إيقاف تجدد الطاقة لمدة أسبوع كامل',
        'إلغاء الأهلية في توزيع شبكة TON',
      ],
    },
    finance: {
      lessonIntro: (t) => `إتقان مفهوم «${t}» يحمي محفظتك من التصفية ويكشف حركة سيولة المؤسسات والحيتان مع زيادة دخلك الساعي (PPH).`,
      questionPrompt: (t) => `ما هي القاعدة الاحترافية الصحيحة عند تطبيق «${t}» في التداول؟`,
      correctOption: (t) => `الالتزام بإدارة المخاطر ووقف الخسارة وتطبيق «${t}» بانضباط`,
      wrongOptions: [
        'الدخول بكامل الرصيد برافعة 100x بدون وقف خسارة',
        'مشاركة عبارة الاسترداد السرية (Seed Phrase) مع الآخرين',
        'الشراء العشوائي بدافع الطمع (FOMO) عند القمم السعرية',
      ],
    },
  },
  tr: {
    mining: {
      lessonIntro: (t) => `«${t}» modülü, madencilik kapasitenizi ve saatlik pasif gelirinizi (PPH) kalıcı olarak artırarak 365 günlük RatsRace sezonunda gücünüzü büyütür.`,
      questionPrompt: (t) => `«${t}» kartını yükseltmenin temel avantajı nedir?`,
      correctOption: (t) => `Saatlik pasif kazancı (PPH) ve «${t}» verimliliğini kalıcı artırmak`,
      wrongOptions: [
        'Kasadaki tüm altınları sıfırlamak',
        'Enerji yenilenmesini 7 gün boyunca durdurmak',
        'TON Airdrop puanını tamamen silmek',
      ],
    },
    finance: {
      lessonIntro: (t) => `«${t}» prensibinde uzmanlaşmak sermayenizi likidasyondan korur, kurumsal balina hareketlerini okumanızı sağlar ve saatlik PPH gelirini artırır.`,
      questionPrompt: (t) => `Piyasada «${t}» stratejisini uygularken doğru profesyonel kural hangisidir?`,
      correctOption: (t) => `Sıkı risk yönetimi, stop-loss disiplini ve «${t}» analiziyle işlem açmak`,
      wrongOptions: [
        'Stop-loss olmadan tüm bakiyeyle 100x kaldıraç açmak',
        '12 kelimelik gizli Seed Phrase anahtarını paylaşmak',
        'Sadece FOMO heyecanıyla en tepeden plansız alım yapmak',
      ],
    },
  },
  es: {
    mining: {
      lessonIntro: (t) => `El módulo «${t}» potencia directamente tu reactor de minería, incrementa tu ganancia por hora (PPH) y multiplica tu peso en el Airdrop de 365 días.`,
      questionPrompt: (t) => `¿Cuál es el beneficio principal de mejorar la tarjeta «${t}»?`,
      correctOption: (t) => `Aumentar permanentemente la ganancia por hora (PPH) y el rendimiento de «${t}»`,
      wrongOptions: [
        'Eliminar todas las monedas acumuladas en la bóveda',
        'Detener la regeneración de energía durante 7 días',
        'Desactivar la elegibilidad para el Airdrop en TON',
      ],
    },
    finance: {
      lessonIntro: (t) => `Dominar «${t}» protege tu capital contra liquidaciones, te alinea con la liquidez institucional de Wall Street y eleva tu PPH por hora.`,
      questionPrompt: (t) => `¿Cuál es la regla profesional correcta al aplicar «${t}» en el mercado?`,
      correctOption: (t) => `Aplicar gestión de riesgo disciplinada, Stop-Loss y verificación objetiva en «${t}»`,
      wrongOptions: [
        'Operar todo el capital con apalancamiento 100x sin Stop-Loss',
        'Compartir tu Frase Semilla secreta de 12 palabras con terceros',
        'Comprar impulsivamente por FOMO en el techo del mercado',
      ],
    },
  },
  pt: {
    mining: {
      lessonIntro: (t) => `O módulo «${t}» fortalece sua usina de mineração, eleva seu lucro passivo por hora (PPH) e amplia sua pontuação na temporada de 365 dias.`,
      questionPrompt: (t) => `Qual é a principal vantagem de aprimorar o cartão «${t}»?`,
      correctOption: (t) => `Aumentar o lucro por hora (PPH) e a eficiência permanente de «${t}»`,
      wrongOptions: [
        'Zerar todas as moedas guardadas no cofre',
        'Bloquear a recarga de energia por 7 dias',
        'Cancelar a participação no Airdrop da rede TON',
      ],
    },
    finance: {
      lessonIntro: (t) => `Dominar «${t}» protege seu patrimônio contra liquidações, revela o fluxo institucional das baleias e multiplica sua renda passiva (PPH).`,
      questionPrompt: (t) => `Qual é a conduta profissional correta ao utilizar «${t}»?`,
      correctOption: (t) => `Usar gestão de risco rigorosa, Stop-Loss e disciplina estratégica em «${t}»`,
      wrongOptions: [
        'Arriscar 100% da banca com alavancagem 100x sem Stop-Loss',
        'Revelar sua Seed Phrase secreta de 12 palavras em links externos',
        'Comprar por emoção (FOMO) no topo máximo de uma vela verde',
      ],
    },
  },
  de: {
    mining: {
      lessonIntro: (t) => `Das Modul „${t}“ steigert dauerhaft deine Mining-Leistung sowie deinen stündlichen Passivgewinn (PPH) für die 365-Tage-Saison von RatsRace.`,
      questionPrompt: (t) => `Was ist der Hauptvorteil beim Upgrade der Karte „${t}“?`,
      correctOption: (t) => `Dauerhafte Steigerung des Gewinns pro Stunde (PPH) und der „${t}“-Effizienz`,
      wrongOptions: [
        'Vollständige Löschung aller Tresor-Münzen',
        'Deaktivierung der Energieaufladung für 7 Tage',
        'Ausschluss vom TON-Blockchain-Airdrop',
      ],
    },
    finance: {
      lessonIntro: (t) => `Die Beherrschung von „${t}“ schützt dein Kapital vor Liquidationen, zeigt institutionelle Smart-Money-Spuren und erhöht deinen PPH.`,
      questionPrompt: (t) => `Welche professionelle Regel gilt beim Einsatz von „${t}“ im Handel?`,
      correctOption: (t) => `Striktes Risikomanagement, Stop-Loss-Disziplin und datenbasierte Analyse bei „${t}“`,
      wrongOptions: [
        'Das gesamte Konto mit 100x-Hebel ohne Stop-Loss riskieren',
        'Die geheime 12-Wörter-Seed-Phrase an Fremde weitergeben',
        'Aus bloßem FOMO blind am Allzeithoch kaufen',
      ],
    },
  },
  fr: {
    mining: {
      lessonIntro: (t) => `Le module « ${t} » amplifie votre puissance de minage, augmente votre profit passif par heure (PPH) et renforce votre score Airdrop sur 365 jours.`,
      questionPrompt: (t) => `Quel est l’avantage principal de l’amélioration de la carte « ${t} » ?`,
      correctOption: (t) => `Augmenter durablement le profit par heure (PPH) et l’efficacité de « ${t} »`,
      wrongOptions: [
        'Effacer toutes les pièces stockées dans le coffre',
        'Bloquer la régénération d’énergie pendant 7 jours',
        'Désactiver l’éligibilité à l’Airdrop réseau TON',
      ],
    },
    finance: {
      lessonIntro: (t) => `Maîtriser « ${t} » protège votre capital contre la liquidation, révèle les mouvements des baleines institutionnelles et accroît votre PPH.`,
      questionPrompt: (t) => `Quelle est la règle professionnelle essentielle pour appliquer « ${t} » ?`,
      correctOption: (t) => `Appliquer une gestion du risque stricte, un Stop-Loss et une analyse rigoureuse de « ${t} »`,
      wrongOptions: [
        'Engager 100 % du capital en levier 100x sans Stop-Loss',
        'Partager sa Seed Phrase secrète de 12 mots à un inconnu',
        'Acheter sous le coup du FOMO au sommet absolu du marché',
      ],
    },
  },
  hi: {
    mining: {
      lessonIntro: (t) => `«${t}» कार्ड आपकी माइनिंग शक्ति और प्रति घंटे निष्क्रिय आय (PPH) को स्थायी रूप से बढ़ाता है, जिससे 365-दिन के सीज़न में आपका स्कोर तेज़ी से बढ़ता है।`,
      questionPrompt: (t) => `«${t}» कार्ड को अपग्रेड करने का मुख्य लाभ क्या है?`,
      correctOption: (t) => `प्रति घंटे मुनाफ़ा (PPH) और «${t}» की क्षमता को स्थायी रूप से बढ़ाना`,
      wrongOptions: [
        'तिजोरी के सारे सिक्के शून्य कर देना',
        '7 दिनों के लिए ऊर्जा रिकवरी बंद करना',
        'TON एयरड्रॉप पात्रता समाप्त करना',
      ],
    },
    finance: {
      lessonIntro: (t) => `«${t}» में महारत हासिल करने से आपकी पूंजी लिक्विडेशन से सुरक्षित रहती है, व्हेल की चाल समझ आती है और आपका PPH बढ़ता है।`,
      questionPrompt: (t) => `ट्रेडिंग में «${t}» लागू करते समय सही पेशेवर नियम क्या है?`,
      correctOption: (t) => `सख्त रिस्क मैनेजमेंट, स्टॉप-लॉस अनुशासन और «${t}» का सटीक विश्लेषण`,
      wrongOptions: [
        'बिना स्टॉप-लॉस के पूरी पूंजी पर 100x लीवरेज लगाना',
        'अपना 12 शब्दों वाला गुप्त Seed Phrase दूसरों को देना',
        'केवल FOMO में आकर सबसे ऊंचे दाम पर खरीदारी करना',
      ],
    },
  },
  uz: {
    mining: {
      lessonIntro: (t) => `«${t}» moduli mayning quvvatingizni va soatlik passiv daromadingizni (PPH) doimiy oshirib, 365 kunlik RatsRace mavsumida ulushingizni ko‘paytiradi.`,
      questionPrompt: (t) => `«${t}» kartasini yangilashning asosiy foydasi nimada?`,
      correctOption: (t) => `Soatlik passiv daromad (PPH) va «${t}» samaradorligini doimiy oshirish`,
      wrongOptions: [
        'Xazinadagi barcha tangalarni nolga tushirish',
        'Energiya tiklanishini 7 kunga to‘xtatib qo‘yish',
        'TON Airdrop huquqini bekor qilish',
      ],
    },
    finance: {
      lessonIntro: (t) => `«${t}» mavzusini mukammal o‘rganish sarmoyangizni likvidatsiyadan asraydi, yirik kitlar harakatini ko‘rsatadi va PPH daromadini oshiradi.`,
      questionPrompt: (t) => `Savdoda «${t}» tamoyilini qo‘llashda to‘g‘ri professional qoida qaysi?`,
      correctOption: (t) => `Qat’iy risk-menejment, Stop-Loss intizomi va «${t}» tahliliga amal qilish`,
      wrongOptions: [
        'Stop-Loss qo‘ymasdan butun balansni 100x yelka bilan tikish',
        '12 so‘zli maxfiy Seed-iborani begonalarga berish',
        'Faqat FOMO hissiyoti bilan eng yuqori cho‘qqida xarid qilish',
      ],
    },
  },
  uk: {
    mining: {
      lessonIntro: (t) => `Модуль «${t}» напряму посилює ваш майнінг-реактор, пасивний прибуток за годину (PPH) та вагу акаунта у 365-денному сезоні RatsRace.`,
      questionPrompt: (t) => `Яка головна користь від покращення картки «${t}»?`,
      correctOption: (t) => `Постійне збільшення прибутку за годину (PPH) та ефективності «${t}»`,
      wrongOptions: [
        'Видалення всіх монет зі сховища гравця',
        'Повна зупинка відновлення енергії на 7 днів',
        'Вимкнення доступу до аірдропу мережі TON',
      ],
    },
    finance: {
      lessonIntro: (t) => `Професійне володіння темою «${t}» захищає капітал від ліквідації, допомагає читати дії китів і стабільно збільшує ваш PPH.`,
      questionPrompt: (t) => `Яке професійне правило є правильним під час застосування «${t}»?`,
      correctOption: (t) => `Суворий ризик-менеджмент, дисципліна Stop-Loss та точна перевірка «${t}»`,
      wrongOptions: [
        'Торгівля на весь депозит зі 100x плечем без стоп-лосса',
        'Передача секретної Seed-фрази з 12 слів стороннім особам',
        'Емоційна купівля через FOMO на самому піку свічки',
      ],
    },
  },
  id: {
    mining: {
      lessonIntro: (t) => `Modul «${t}» secara permanen meningkatkan daya mining dan profit pasif per jam (PPH) Anda sepanjang musim 365 hari RatsRace.`,
      questionPrompt: (t) => `Apa manfaat utama dari meningkatkan kartu «${t}»?`,
      correctOption: (t) => `Meningkatkan profit per jam (PPH) dan efisiensi «${t}» secara permanen`,
      wrongOptions: [
        'Menghapus seluruh koin di dalam brankas',
        'Menghentikan pemulihan energi selama 7 hari',
        'Membatalkan kelayakan Airdrop jaringan TON',
      ],
    },
    finance: {
      lessonIntro: (t) => `Menguasai «${t}» melindungi modal Anda dari likuidasi, membaca jejak likuiditas institusi besar, serta mendongkrak PPH Anda.`,
      questionPrompt: (t) => `Apa prinsip profesional yang benar saat menerapkan «${t}» di pasar?`,
      correctOption: (t) => `Disiplin manajemen risiko, Stop-Loss ketat, dan analisis objektif «${t}»`,
      wrongOptions: [
        'Mempertaruhkan 100% modal dengan leverage 100x tanpa Stop-Loss',
        'Membagikan 12 kata rahasia Seed Phrase kepada orang lain',
        'Membeli secara impulsif karena FOMO di pucuk harga tertinggi',
      ],
    },
  },
  zh: {
    mining: {
      lessonIntro: (t) => `升级「${t}」模块可永久提升您的挖矿效率与每小时被动收益 (PPH)，并在 RatsRace 365 天赛季空投中累积更高权重。`,
      questionPrompt: (t) => `升级「${t}」卡牌的核心作用是什么？`,
      correctOption: (t) => `永久提高每小时收益 (PPH) 并强化「${t}」核心性能`,
      wrongOptions: [
        '清空金库中已积累的全部金币',
        '停止能量恢复长达 7 天时间',
        '取消 TON 区块链空投参与资格',
      ],
    },
    finance: {
      lessonIntro: (t) => `深入掌握「${t}」能够保护本金免遭爆仓清算，精准识别华尔街机构与巨鲸动向，并持续提高您的每小时收益 (PPH)。`,
      questionPrompt: (t) => `在实战交易中运用「${t}」时，正确的专业原则是什么？`,
      correctOption: (t) => `严格执行风控止损纪律，并基于客观数据运用「${t}」`,
      wrongOptions: [
        '不设止损全仓梭哈 100 倍高杠杆合约',
        '将 12 个助记词私钥透露给陌生链接或客服',
        '因害怕踏空 (FOMO) 在暴涨顶部盲目追高',
      ],
    },
  },
  ko: {
    mining: {
      lessonIntro: (t) => `「${t}」 모듈을 업그레이드하면 채굴 효율과 시간당 패시브 수익(PPH)이 영구적으로 상승하며 365일 RatsRace 에어드랍 가중치가 강화됩니다.`,
      questionPrompt: (t) => `「${t}」 카드를 업그레이드할 때 얻는 핵심 효과는 무엇입니까?`,
      correctOption: (t) => `시간당 수익(PPH)과 「${t}」 성능을 영구적으로 향상`,
      wrongOptions: [
        '금고에 보유한 모든 코인을 삭제함',
        '7일 동안 에너지 회복을 완전히 중단함',
        'TON 네트워크 에어드랍 자격을 박탈함',
      ],
    },
    finance: {
      lessonIntro: (t) => `「${t}」 개념을 완벽히 익히면 강제청산 위험으로부터 자산을 보호하고 기관·고래의 유동성 흐름을 포착하며 시간당 PPH를 높일 수 있습니다.`,
      questionPrompt: (t) => `실전 매매에서 「${t}」 원칙을 적용할 때 가장 올바른 태도는 무엇입니까?`,
      correctOption: (t) => `철저한 리스크 관리와 손절(Stop-Loss) 원칙 아래 「${t}」 분석을 적용`,
      wrongOptions: [
        '손절가 없이 전 재산을 100배 레버리지에 올인',
        '12단어 비밀 시드구문(Seed Phrase)을 타인에게 공유',
        '단순 포모(FOMO) 감정에 휩쓸려 최고점 장대양봉에 추격매수',
      ],
    },
  },
};

export interface LocalizedAcademyCardContent {
  title: string;
  sectionTitle: string;
  lesson: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export function getLocalizedSectionTitle(
  sectionTitleFa: string,
  sectionTitleEn: string,
  rawLang: string
): string {
  const lang = normalizeLanguageCode(rawLang, 'fa');
  if (lang === 'fa') return sectionTitleFa.replace(/\s*\([^)]*\)/g, '');
  if (lang === 'en') return sectionTitleEn;
  return SECTION_TITLES_I18N[sectionTitleEn]?.[lang] || sectionTitleEn;
}

export function getLocalizedCardTitle(card: AcademyCard, rawLang: string): string {
  const lang = normalizeLanguageCode(rawLang, 'fa');
  if (lang === 'fa') return card.title_fa;
  if (lang === 'en') return card.title_en;
  const idx = LANG_ORDER.indexOf(lang);
  const tuple = CARD_TITLES_TUPLE[card.id];
  if (tuple && idx >= 0 && tuple[idx]) {
    return tuple[idx];
  }
  return card.title_en;
}

export function getLocalizedAcademyCard(
  card: AcademyCard,
  rawLang: string
): LocalizedAcademyCardContent {
  const lang = normalizeLanguageCode(rawLang, 'fa');
  const sectionTitle = getLocalizedSectionTitle(card.sectionTitle_fa, card.sectionTitle_en, lang);

  if (lang === 'fa') {
    return {
      title: card.title_fa,
      sectionTitle,
      lesson: card.lesson_fa,
      question: card.question_fa,
      options: card.options_fa,
      correctIndex: card.correctIndex,
    };
  }

  if (lang === 'en') {
    return {
      title: card.title_en,
      sectionTitle,
      lesson: card.lesson_en,
      question: card.question_en,
      options: card.options_en,
      correctIndex: card.correctIndex,
    };
  }

  const title = getLocalizedCardTitle(card, lang);
  const packType: 'mining' | 'finance' =
    (card.category as CardCategory) === 'mining' ? 'mining' : 'finance';
  const pack = CATEGORY_QUIZ_TEMPLATES[lang][packType];

  return {
    title,
    sectionTitle,
    lesson: pack.lessonIntro(title),
    question: pack.questionPrompt(title),
    options: [pack.correctOption(title), ...pack.wrongOptions],
    correctIndex: 0,
  };
}
