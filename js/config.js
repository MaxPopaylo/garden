// ============================================================================
// Конфігурація світу «Живий Сад на двох»
// Підтримка 3 режимів через URL-параметр (?mode=Demo | ?mode=Me | ?mode=Kitty):
//   - Demo  : повна пісочниця (можна тестити за обох, усі пори року, дерева, квіти, налаштування)
//   - Me    : інтерфейс і всі дії від Нього
//   - Kitty : інтерфейс і всі дії від Неї
// ============================================================================

export const DEFAULT_COORDS = {
  lat: 49.8397,
  lon: 24.0297,
  city: 'Львів'
};

export const STORAGE_KEYS = {
  AUTH: 'garden_auth_v3',           // { apiUrl, gardenKey, mode }
  CACHE: 'garden_data_cache_v3',    // { items, stars, config, syncedAt }
  COORDS: 'garden_coords_v1',
  WEATHER: 'garden_weather_v1',
  PREFS: 'garden_prefs_v2'          // { theme }
};

export const FLOWER_TYPES = {
  white_lily: {
    id: 'white_lily',
    name: 'Біла лілія',
    emoji: '🤍',
    mood: 'Чиста ніжність і захват',
    primary: '#fdfbf7',
    secondary: '#e6eef8',
    core: '#f5b841',
    biolum: '#b8f2e6',
    petalShape: 'lily'
  },
  pink_lily: {
    id: 'pink_lily',
    name: 'Рожева лілія',
    emoji: '🌸',
    primary: '#eb5e8d',
    secondary: '#ffc8dd',
    core: '#ffd166',
    biolum: '#ff66b3',
    petalShape: 'lily'
  },
  tiger_lily: {
    id: 'tiger_lily',
    name: 'Тигрова лілія',
    emoji: '🧡',
    primary: '#f3722c',
    secondary: '#f9c74f',
    core: '#5c2a18',
    biolum: '#ff9f1c',
    petalShape: 'lily'
  },
  water_lily: {
    id: 'water_lily',
    name: 'Водяна лілія',
    emoji: '🪷',
    primary: '#a8dadc',
    secondary: '#f1faee',
    core: '#ffe169',
    biolum: '#64dfdf',
    petalShape: 'water_lily'
  },
  peony: {
    id: 'peony',
    name: 'Півонія',
    emoji: '🌺',
    mood: 'Міцні обійми й романтика',
    primary: '#f2789f',
    secondary: '#ffd1dc',
    core: '#ffe89e',
    biolum: '#ff5d9e',
    petalShape: 'round'
  },
  lavender: {
    id: 'lavender',
    name: 'Лаванда',
    emoji: '🪻',
    mood: 'Вечірній затишок і турбота',
    primary: '#9b7ede',
    secondary: '#d4c4fb',
    core: '#efe7ff',
    biolum: '#b388ff',
    petalShape: 'tiny'
  },
  sunflower: {
    id: 'sunflower',
    name: 'Соняшник',
    emoji: '🌻',
    mood: 'Усмішка, світло й підтримка',
    primary: '#f6b93b',
    secondary: '#ffeaa7',
    core: '#5c3c1e',
    biolum: '#ffd166',
    petalShape: 'ray'
  },
  snowdrop: {
    id: 'snowdrop',
    name: 'Підсніжник',
    emoji: '❄️',
    mood: 'Зимове диво серед снігу',
    primary: '#f4f9fc',
    secondary: '#cfe5f7',
    core: '#8fd694',
    biolum: '#90f1ef',
    petalShape: 'drop'
  },
  dandelion: {
    id: 'dandelion',
    name: 'Кульбабка',
    emoji: '🌼',
    primary: '#ffffff',
    secondary: '#e8f4ff',
    core: '#ffe599',
    biolum: '#e0fbfc',
    petalShape: 'pappus'
  }
};

export const MEMORY_TYPES = {
  lantern: {
    id: 'lantern',
    name: 'Ліхтарик на дереві',
    emoji: '🏮',
    color: '#ffb347',
    biolum: '#ff9e64'
  },
  firefly: {
    id: 'firefly',
    name: 'Світлячок у траві',
    emoji: '✨',
    color: '#ffe66d',
    biolum: '#80ffdb'
  },
  pebble: {
    id: 'pebble',
    name: 'Квітка біля річки',
    emoji: '🪨',
    color: '#8ecae6',
    biolum: '#64dfdf'
  }
};

export const SEASONS = {
  winter: { id: 'winter', name: 'Зима', emoji: '❄️', months: [11, 0, 1] },
  spring: { id: 'spring', name: 'Весна', emoji: '🌱', months: [2, 3, 4] },
  summer: { id: 'summer', name: 'Літо', emoji: '☀️', months: [5, 6, 7] },
  autumn: { id: 'autumn', name: 'Осінь', emoji: '🍂', months: [8, 9, 10] }
};

export function getSeasonFromDate(date = new Date()) {
  const m = date.getMonth();
  if (m === 11 || m === 0 || m === 1) return 'winter';
  if (m >= 2 && m <= 4) return 'spring';
  if (m >= 5 && m <= 7) return 'summer';
  return 'autumn';
}

export function getSeasonArchiveLabel(isoStr) {
  const d = isoStr ? new Date(isoStr) : new Date();
  if (Number.isNaN(d.getTime())) return 'Поза часом';
  const m = d.getMonth();
  const y = d.getFullYear();
  if (m === 11) return `Зима ${y}/${String(y + 1).slice(-2)}`;
  if (m === 0 || m === 1) return `Зима ${y - 1}/${String(y).slice(-2)}`;
  if (m >= 2 && m <= 4) return `Весна ${y}`;
  if (m >= 5 && m <= 7) return `Літо ${y}`;
  return `Осінь ${y}`;
}

export function getFlowerSpec(item) {
  if (!item) return FLOWER_TYPES.white_lily;
  if (item.type === 'dandelion' || item.subtype === 'dandelion') return FLOWER_TYPES.dandelion;
  if (item.subtype === 'lotus') return FLOWER_TYPES.water_lily;
  return FLOWER_TYPES[item.subtype] || FLOWER_TYPES.white_lily;
}

export function isPlantItem(item) {
  return item && (item.type === 'flower' || item.type === 'dandelion');
}

// Роздути пелюстки квітки може ЛИШЕ отримувач (той, хто НЕ писав її!)
export function canUserBlowFlower(item, currentAuthor) {
  if (!isPlantItem(item)) return false;
  if (item.status !== 'active') return false;
  return item.author !== currentAuthor;
}

export function getTreeStageInfo(memoryCount, forcedStage = null) {
  let n = Math.max(0, memoryCount || 0);
  if (forcedStage === 'sapling') n = 1;
  else if (forcedStage === 'medium') n = 5;
  else if (forcedStage === 'grand') n = 14;

  const scaleFactor = Math.min(1.44, 0.68 + Math.sqrt(n) * 0.195);
  let label = 'Молодий пагін';
  if (n >= 12) label = 'Величне Дерево спогадів';
  else if (n >= 7) label = 'Розлоге квітуче Дерево';
  else if (n >= 3) label = 'Міцне молоде Дерево';
  return { count: memoryCount || 0, effectiveCount: n, scaleFactor, label };
}

export function hashUnit(str, salt = 0) {
  const s = `${str || 'seed'}:${salt}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

export function createDemoDataset() {
  const now = Date.now();
  const daysAgo = (d) => new Date(now - d * 86400000).toISOString();

  return {
    isDemo: true,
    config: {
      gardenTitle: 'Наш Живий Сад',
      nameMax: 'Макс',
      nameHer: 'Киця',
      defaultLat: DEFAULT_COORDS.lat,
      defaultLon: DEFAULT_COORDS.lon
    },
    items: [
      {
        id: 'demo-fl-white-lily',
        type: 'flower',
        subtype: 'white_lily',
        author: 'max',
        title: 'Біла лілія серед зими',
        message: 'Хотів, щоб у тебе було затишне місце, де навіть грудневий сніг тане від теплих слів. Проведи пальчиком по цій лілії на галявині — і її пелюстки полетять у небо, а сама квітка назавжди ляже у нашу Книгу-Гербарій 🤍',
        createdAt: daysAgo(0.1),
        status: 'active',
        readAt: ''
      },
      {
        id: 'demo-fl-pink-lily',
        type: 'flower',
        subtype: 'pink_lily',
        author: 'max',
        title: 'Ти — мій спокій і натхнення',
        message: 'Обожнюю те, як поруч із тобою навіть звичайний похід за кавою стає маленькою пригодою, яку хочеться запам’ятати.',
        createdAt: daysAgo(0.35),
        status: 'active',
        readAt: ''
      },
      {
        id: 'demo-fl-water-lily',
        type: 'flower',
        subtype: 'water_lily',
        author: 'her',
        title: 'Для тебе на теплий вечір',
        message: 'Нехай сьогоднішній день буде легким для тебе. Дякую, що завжди відчуваєш мій настрій навіть без слів 🪷',
        createdAt: daysAgo(0.5),
        status: 'active',
        readAt: ''
      },
      {
        id: 'demo-fl-tiger-lily',
        type: 'flower',
        subtype: 'tiger_lily',
        author: 'max',
        title: 'Трішки вогню в холодний день',
        message: 'Твоя усмішка реально гріє сильніше за будь-яке лате. Іди обійму при зустрічі міцно-міцно!',
        createdAt: daysAgo(0.8),
        status: 'active',
        readAt: ''
      },
      {
        id: 'demo-fl-peony',
        type: 'flower',
        subtype: 'peony',
        author: 'her',
        title: 'Маленьке зізнання',
        message: 'Зловила себе сьогодні на думці, що посміхаюся просто посеред вулиці, згадавши наш вчорашній вечір.',
        createdAt: daysAgo(1.2),
        status: 'active',
        readAt: daysAgo(1.0)
      },
      {
        id: 'demo-fl-dandelion',
        type: 'flower',
        subtype: 'dandelion',
        author: 'max',
        title: 'На щастя сьогодні',
        message: 'Загадай маленьке бажання і здуй цю кульбабку пальчиком угору до зірок ✨',
        createdAt: daysAgo(1.5),
        status: 'active',
        readAt: ''
      },
      {
        id: 'demo-fl-lavender',
        type: 'flower',
        subtype: 'lavender',
        author: 'max',
        title: 'Солодких снів, коли читатимеш уночі',
        message: 'Відкладай усі тривоги до завтра. Тут тихо, безпечно й тебе дуже сильно люблять.',
        createdAt: daysAgo(2.0),
        status: 'active',
        readAt: ''
      },

      // Вже засушені квіти у Книзі-Гербарії
      {
        id: 'demo-herb-1',
        type: 'flower',
        subtype: 'snowdrop',
        author: 'max',
        title: 'Перший сніг і теплі долоні',
        message: 'Пам’ятаєш, як почав падати перший сніг, а в тебе були крижані пальці, і я грів їх у своїй кишені?',
        createdAt: '2026-11-26T19:20:00.000Z',
        status: 'puffed',
        readAt: '2026-11-26T20:10:00.000Z'
      },
      {
        id: 'demo-herb-2',
        type: 'flower',
        subtype: 'sunflower',
        author: 'her',
        title: 'Промінчик посеред осені',
        message: 'Коли за вікном сірий львівський дощ, ти примудряєшся принести сонце просто одною смішною голосовою.',
        createdAt: '2026-10-18T11:15:00.000Z',
        status: 'puffed',
        readAt: '2026-10-18T12:00:00.000Z'
      },
      {
        id: 'demo-herb-3',
        type: 'flower',
        subtype: 'white_lily',
        author: 'max',
        title: 'Ранкова думка',
        message: 'Прокинувся раніше і подумав, як мені з тобою пощастило. Просто хотів, щоб це лишилося на сторінках нашої книги.',
        createdAt: '2026-09-29T08:05:00.000Z',
        status: 'puffed',
        readAt: '2026-09-29T09:30:00.000Z'
      },
      {
        id: 'demo-herb-4',
        type: 'flower',
        subtype: 'pink_lily',
        author: 'her',
        title: 'Літній вечірній вітер',
        message: 'Якби можна було зберегти запах того теплого серпневого вечора у пляшечці — він був би саме тут.',
        createdAt: '2026-08-21T21:40:00.000Z',
        status: 'puffed',
        readAt: '2026-08-21T22:00:00.000Z'
      },

      // Спогади Дерева
      {
        id: 'demo-mem-1',
        type: 'memory',
        subtype: 'lantern',
        author: 'max',
        title: 'Матча в понеділок',
        message: 'Матча в понеділок була просто розйоб — і те, як ми потім ще пів години сміялися дорогою по холоду, обговорюючи все на світі.',
        createdAt: '2026-11-30T17:30:00.000Z',
        eventDate: '2026-11-30',
        status: 'active',
        readAt: '2026-11-30T17:30:00.000Z'
      },
      {
        id: 'demo-mem-2',
        type: 'memory',
        subtype: 'firefly',
        author: 'her',
        title: 'Нічний сміх до сліз о 01:20',
        message: 'Коли ми домовилися лягти спати вчасно, але один дурний жарт запустив таку істерику, що боліли щоки.',
        createdAt: '2026-11-24T23:45:00.000Z',
        eventDate: '2026-11-24',
        status: 'active',
        readAt: '2026-11-24T23:45:00.000Z'
      },
      {
        id: 'demo-mem-3',
        type: 'memory',
        subtype: 'pebble',
        author: 'max',
        title: 'Туманний вечір у Стрийському парку',
        message: 'Густий львівський туман у світлі ліхтарів, шурхіт листя, гаряче какао і жодної людини навколо — ніби ми у фільмі Міядзакі.',
        createdAt: '2026-11-15T19:00:00.000Z',
        eventDate: '2026-11-15',
        status: 'active',
        readAt: '2026-11-15T19:00:00.000Z'
      },
      {
        id: 'demo-mem-4',
        type: 'memory',
        subtype: 'lantern',
        author: 'her',
        title: 'Секретна кав’ярня у дворику',
        message: 'Зайшли сховатися від мряки на 10 хвилин, а просиділи три години біля запітнілого вікна з сирником.',
        createdAt: '2026-11-08T16:20:00.000Z',
        eventDate: '2026-11-08',
        status: 'active',
        readAt: '2026-11-08T16:20:00.000Z'
      },
      {
        id: 'demo-mem-5',
        type: 'memory',
        subtype: 'firefly',
        author: 'max',
        title: 'Кулінарний експеримент на двох',
        message: 'Кухня вся в борошні, музика на повну, соус вийшов гострішим удвічі, але це була найсмачніша вечеря року.',
        createdAt: '2026-10-29T20:40:00.000Z',
        eventDate: '2026-10-29',
        status: 'active',
        readAt: '2026-10-29T20:40:00.000Z'
      },
      {
        id: 'demo-mem-6',
        type: 'memory',
        subtype: 'pebble',
        author: 'her',
        title: 'Захід сонця над дахами Львова',
        message: 'Небо стало рожево-золотим буквально на сім хвилин, і вітер плутав волосся, поки ми дивилися на місто згори.',
        createdAt: '2026-10-14T18:15:00.000Z',
        eventDate: '2026-10-14',
        status: 'active',
        readAt: '2026-10-14T18:15:00.000Z'
      },
      {
        id: 'demo-mem-7',
        type: 'memory',
        subtype: 'lantern',
        author: 'max',
        title: 'Нічний перекус о 23:40',
        message: 'Коли обидва прикидалися, що не голодні, а за 15 хвилин вже їхали за гарячою їжею під улюблений плейлист.',
        createdAt: '2026-10-03T23:50:00.000Z',
        eventDate: '2026-10-03',
        status: 'active',
        readAt: '2026-10-03T23:50:00.000Z'
      },
      {
        id: 'demo-mem-8',
        type: 'memory',
        subtype: 'firefly',
        author: 'her',
        title: 'Кіно, сюжет якого ми так і не згадали',
        message: 'Бо перешіптувалися й сміялися з першої реклами до фінальних титрів на останньому ряду.',
        createdAt: '2026-09-19T21:30:00.000Z',
        eventDate: '2026-09-19',
        status: 'active',
        readAt: '2026-09-19T21:30:00.000Z'
      },
      {
        id: 'demo-mem-9',
        type: 'memory',
        subtype: 'pebble',
        author: 'max',
        title: 'Спонтанна поїздка в гори',
        message: 'Ранковий потяг, сонна ти на моєму плечі, запах смерек після дощу і повне перезавантаження.',
        createdAt: '2026-08-28T14:00:00.000Z',
        eventDate: '2026-08-28',
        status: 'active',
        readAt: '2026-08-28T14:00:00.000Z'
      },
      {
        id: 'demo-mem-10',
        type: 'memory',
        subtype: 'lantern',
        author: 'her',
        title: 'Злива як з відра під однією парасолькою',
        message: 'Парасолька не врятувала взагалі — кросівки мокрі наскрізь, але ми бігли по калюжах як діти.',
        createdAt: '2026-08-09T19:10:00.000Z',
        eventDate: '2026-08-09',
        status: 'active',
        readAt: '2026-08-09T19:10:00.000Z'
      },
      {
        id: 'demo-mem-11',
        type: 'memory',
        subtype: 'firefly',
        author: 'max',
        title: 'Твій фірмовий погляд «я ж казала»',
        message: 'Коли я був на 100% впевнений, що знаю коротку дорогу без карти, і ми вийшли рівно туди, звідки стартували 😂',
        createdAt: '2026-07-22T18:45:00.000Z',
        eventDate: '2026-07-22',
        status: 'active',
        readAt: '2026-07-22T18:45:00.000Z'
      },
      {
        id: 'demo-mem-12',
        type: 'memory',
        subtype: 'pebble',
        author: 'her',
        title: 'Морозиво о півночі на лавці',
        message: 'Тепла літня ніч, порожня бруківка і розмова про те, якими ми будемо через п’ять років.',
        createdAt: '2026-07-04T23:55:00.000Z',
        eventDate: '2026-07-04',
        status: 'active',
        readAt: '2026-07-04T23:55:00.000Z'
      },
      {
        id: 'demo-mem-13',
        type: 'memory',
        subtype: 'lantern',
        author: 'max',
        title: 'Перша спільна ранкова кава',
        message: 'Сонце крізь фіранку, скуйовджене волосся і тихе відчуття абсолютного дому поруч із тобою.',
        createdAt: '2026-06-15T09:15:00.000Z',
        eventDate: '2026-06-15',
        status: 'active',
        readAt: '2026-06-15T09:15:00.000Z'
      }
    ],
    stars: [
      {
        id: 'demo-star-1',
        title: 'День, коли ми познайомилися',
        date: '2026-04-18',
        description: 'Випадкова зустріч, з якої почався цілий окремий всесвіт для нас двох.',
        author: 'max',
        skyX: 0.14,
        skyY: 0.24
      },
      {
        id: 'demo-star-2',
        title: 'Перше справжнє побачення',
        date: '2026-04-26',
        description: 'Хвилювання перші п’ять хвилин, а потім п’ять годин пролетіли як одна мить.',
        author: 'her',
        skyX: 0.23,
        skyY: 0.16
      },
      {
        id: 'demo-star-3',
        title: 'Перша нічна прогулянка до світанку',
        date: '2026-05-09',
        description: 'Коли місто вже заснуло, а нам усе ще було мало часу наговоритися.',
        author: 'max',
        skyX: 0.33,
        skyY: 0.22
      },
      {
        id: 'demo-star-4',
        title: 'Перший поцілунок',
        date: '2026-05-14',
        description: 'Секунда, коли все навколо перестало існувати й серце забилося вдвічі швидше.',
        author: 'max',
        skyX: 0.42,
        skyY: 0.12
      },
      {
        id: 'demo-star-5',
        title: 'Перше тихе «Я тебе кохаю»',
        date: '2026-06-21',
        description: 'Слова, які сказали вголос те, що очі вже давно не вміли ховати.',
        author: 'her',
        skyX: 0.51,
        skyY: 0.19
      },
      {
        id: 'demo-star-6',
        title: 'Наша перша спільна подорож',
        date: '2026-08-28',
        description: 'Два рюкзаки, одна пара навушників на двох і нові горизонти за вікном потяга.',
        author: 'max',
        skyX: 0.60,
        skyY: 0.11
      },
      {
        id: 'demo-star-7',
        title: 'Твій День народження',
        date: '2026-09-12',
        description: 'Найкращий день у календарі, бо колись цього дня у світі з’явилася ти.',
        author: 'max',
        skyX: 0.68,
        skyY: 0.23
      },
      {
        id: 'demo-star-8',
        title: 'Пів року нашої історії',
        date: '2026-10-18',
        description: 'Шість місяців тепла, жартів, підтримки та відчуття свого плеча поруч.',
        author: 'her',
        skyX: 0.76,
        skyY: 0.15
      },
      {
        id: 'demo-star-9',
        title: 'Перший сніг нашої зими',
        date: '2026-11-26',
        description: 'Білі сніжинки у світлі вечірніх ліхтарів і гарячі обійми на морозі.',
        author: 'her',
        skyX: 0.85,
        skyY: 0.25
      },
      {
        id: 'demo-star-10',
        title: 'Народження Нашого Живого Саду',
        date: '2026-12-01',
        description: 'Зірка, яка запалилася сьогодні — у цей день щороку над садом падають зорі.',
        author: 'max',
        skyX: 0.48,
        skyY: 0.29
      },
      {
        id: 'demo-star-11',
        title: 'Усі наші майбутні «вперше»',
        date: '2027-01-01',
        description: 'Дороговказна зірка для всього прекрасного, що чекає на нас попереду.',
        author: 'max',
        skyX: 0.28,
        skyY: 0.31
      }
    ]
  };
}
