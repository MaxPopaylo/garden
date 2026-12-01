// ============================================================================
// Художній аніме-рендер «Живого Саду на двох»
//   - Велика мальовнича аніме-річка у стилі Pinterest (звивисте бірюзове русло до переднього
//     плану, теплі піщані коси, об'ємні cel-shaded валуни з мохом, підводні камінці й піна)
//   - Чиста гладка cel-shaded трава з охайними пучками без візуального «шуму»
//   - Повністю різні Весна / Літо / Осінь / Зима як у Ілюстративній, так і в Біолюмінесцентній темі!
// ============================================================================

import {
  MEMORY_TYPES,
  getFlowerSpec,
  isPlantItem,
  canUserBlowFlower,
  getTreeStageInfo,
  hashUnit
} from './config.js';

const LOVE_WHISPERS = [
  'Я тебе кохаю', 'I love you', 'Te amo', 'Je t’aime', 'Kocham cię',
  'Ti amo', 'Ich liebe dich', 'Σε αγαπώ', '愛してる', '사랑해', 'Miluji tě'
];

function makeRng(seed = 12345) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(hexA, hexB, t) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

// ============================================================================
// ПАЛІТРИ ДЛЯ ВСІХ 4 СЕЗОНІВ У ОБОХ ТЕМАХ (включно зі снігом у Біолюмінесцентній!)
// ============================================================================
function getAnimePalette(theme, timeOfDay, season, condition) {
  const isOvercast =
    condition === 'cloudy' || condition === 'rain' || condition === 'storm' || condition === 'fog';
  const hasSnow = season === 'winter' || condition === 'snow';

  // --- ТЕМА 2: БІОЛЮМІНЕСЦЕНТНИЙ НІЧНИЙ СВІТ (реагує на всі 4 пори року та сніг!) ---
  if (theme === 'biolum') {
    const bioSeason = hasSnow
      ? {
          // Зимовий / сніжний біолюмінесцентний світ: зоряний лід, сріблясто-блакитний сніг та бірюзові проталини
          sky: isOvercast
            ? ['#091224', '#142440', '#233b61', '#385680']
            : ['#04091a', '#0b1938', '#153063', '#275191'],
          auroraA: 'rgba(130, 225, 255, 0.20)',
          auroraB: 'rgba(185, 145, 255, 0.16)',
          distantTrees: '#183359',
          mountainFar: '#0f2242',
          hillMid: '#1c3a66',
          hillRidge: '#4f82bd',
          meadowSunlit: '#d8eeff',
          meadowMid: '#9bc4eb',
          meadowShadow: '#5682b5',
          meadowDeep: '#2a4978',
          tuftLight: '#90f1ef',
          tuftDark: '#3d699e',
          flowerAccentA: '#90f1ef',
          flowerAccentB: '#e0c3fc',
          beachLight: '#cbe4fa',
          beachShadow: '#7aa4cf',
          rockLight: '#9cc5eb',
          rockMid: '#486a99',
          rockShadow: '#1b2d4f',
          waterShallow: '#48cae4',
          waterMid: '#0096c7',
          waterDeep: '#0a2647',
          waterFoam: '#e0fbfc',
          trunkShadow: '#0d1026',
          trunkMid: '#21274a',
          trunkRim: '#90f1ef',
          foliageDeep: '#193759',
          foliageMid: '#356896',
          foliageLight: '#72efdd',
          foliageRim: '#e6f8ff',
          thawLight: '#2ec4b6',
          thawMid: '#125c5e',
          thawDark: '#092e36'
        }
      : season === 'spring'
        ? {
            // Біолюм Весна: неонова сакура (рожево-фіолетове світіння крони та ніжно-смарагдова трава)
            sky: isOvercast
              ? ['#111026', '#211f42', '#35315e', '#4d487a']
              : ['#07051a', '#160f38', '#2b1b5c', '#482a82'],
            auroraA: 'rgba(255, 112, 166, 0.18)',
            auroraB: 'rgba(114, 239, 221, 0.14)',
            distantTrees: '#1d1c47',
            mountainFar: '#121130',
            hillMid: '#182b49',
            hillRidge: '#2c5c78',
            meadowSunlit: '#1d6b68',
            meadowMid: '#11474d',
            meadowShadow: '#092b36',
            meadowDeep: '#041821',
            tuftLight: '#64dfdf',
            tuftDark: '#07222b',
            flowerAccentA: '#ff70a6',
            flowerAccentB: '#c77dff',
            beachLight: '#2c4969',
            beachShadow: '#192e47',
            rockLight: '#4e6994',
            rockMid: '#29395c',
            rockShadow: '#111930',
            waterShallow: '#56cfe1',
            waterMid: '#1e6091',
            waterDeep: '#091f3a',
            waterFoam: '#b8f2e6',
            trunkShadow: '#120b24',
            trunkMid: '#281945',
            trunkRim: '#ff85b3',
            foliageDeep: '#4a154b',
            foliageMid: '#9d367e',
            foliageLight: '#ff70a6',
            foliageRim: '#ffd6eb',
            thawLight: '#2ec4b6',
            thawMid: '#125c5e',
            thawDark: '#092e36'
          }
        : season === 'autumn'
          ? {
              // Біолюм Осінь: магічний бурштиново-пурпуровий дух лісу
              sky: isOvercast
                ? ['#141021', '#261e3b', '#3d2e57', '#564270']
                : ['#090414', '#1c0c2e', '#38164d', '#59236e'],
              auroraA: 'rgba(255, 158, 0, 0.16)',
              auroraB: 'rgba(199, 125, 255, 0.15)',
              distantTrees: '#29183d',
              mountainFar: '#180e29',
              hillMid: '#281e42',
              hillRidge: '#4f3869',
              meadowSunlit: '#3b3c66',
              meadowMid: '#24254a',
              meadowShadow: '#151633',
              meadowDeep: '#0b0b1f',
              tuftLight: '#ffb703',
              tuftDark: '#12112b',
              flowerAccentA: '#ff9e00',
              flowerAccentB: '#ff4d6d',
              beachLight: '#3d3359',
              beachShadow: '#231d38',
              rockLight: '#695382',
              rockMid: '#3b2d52',
              rockShadow: '#181126',
              waterShallow: '#48bfe3',
              waterMid: '#244b7a',
              waterDeep: '#0d1933',
              waterFoam: '#ade8f4',
              trunkShadow: '#140a1c',
              trunkMid: '#2e1836',
              trunkRim: '#ffb703',
              foliageDeep: '#4f1228',
              foliageMid: '#a62639',
              foliageLight: '#ff7b00',
              foliageRim: '#ffd166',
              thawLight: '#2ec4b6',
              thawMid: '#125c5e',
              thawDark: '#092e36'
            }
          : {
              // Біолюм Літо: глибоке бірюзово-смарагдове сяйво Пандори
              sky: isOvercast
                ? ['#0a1726', '#142940', '#203e59', '#305673']
                : ['#020612', '#06122b', '#0b2447', '#133c69'],
              auroraA: 'rgba(0, 245, 212, 0.18)',
              auroraB: 'rgba(72, 191, 227, 0.15)',
              distantTrees: '#0a2b3e',
              mountainFar: '#071a2e',
              hillMid: '#0b2a40',
              hillRidge: '#16526b',
              meadowSunlit: '#166d6b',
              meadowMid: '#0c474d',
              meadowShadow: '#062b33',
              meadowDeep: '#03171f',
              tuftLight: '#00f5d4',
              tuftDark: '#041e26',
              flowerAccentA: '#00f5d4',
              flowerAccentB: '#ffd166',
              beachLight: '#1d475e',
              beachShadow: '#102b3d',
              rockLight: '#3c6e8c',
              rockMid: '#1f4059',
              rockShadow: '#0b1c2c',
              waterShallow: '#00f5d4',
              waterMid: '#0096c7',
              waterDeep: '#06203d',
              waterFoam: '#caf0f8',
              trunkShadow: '#0a0d1f',
              trunkMid: '#18203d',
              trunkRim: '#00f5d4',
              foliageDeep: '#08333d',
              foliageMid: '#116973',
              foliageLight: '#00bbf9',
              foliageRim: '#90f1ef',
              thawLight: '#2ec4b6',
              thawMid: '#125c5e',
              thawDark: '#092e36'
            };

    return {
      ...bioSeason,
      horizonGlow: isOvercast ? 'rgba(100, 155, 190, 0.14)' : bioSeason.auroraA,
      cloudShadow: 'rgba(12, 26, 52, 0.72)',
      cloudBody: 'rgba(34, 68, 110, 0.54)',
      cloudRim: isOvercast ? 'rgba(120, 170, 210, 0.35)' : bioSeason.foliageRim,
      snowBase: '#b8deff',
      snowShadow: '#6492c4',
      snowRim: '#e8f6ff',
      isDark: true,
      isOvercast,
      hasSnow
    };
  }

  // --- ТЕМА 1: ІЛЮСТРАТИВНИЙ АНІМЕ-СТИЛЬ (Чітко відмінні Весна / Літо / Осінь / Зима!) ---
  const clearSkies = {
    dawn: ['#2c3d73', '#68649e', '#d6859e', '#fac29b', '#fff4d9'],
    day: hasSnow
      ? ['#4778b5', '#7aa9db', '#b5d7f5', '#eaf5fc']
      : season === 'spring'
        ? ['#3a82db', '#6fb2f5', '#aee0ff', '#eef9ff']
        : ['#1c69de', '#4a9df2', '#8fd0fc', '#dff4ff'],
    sunset: ['#1f2957', '#5c3b73', '#bd5368', '#ef8754', '#ffd68a'],
    dusk: ['#101838', '#202f61', '#424b82', '#7d6b94', '#b88ca0'],
    night: ['#040814', '#0b142e', '#14244b', '#1e3566']
  };

  const overcastSkies = {
    dawn: ['#434c66', '#656c85', '#918c9e', '#baaeb8'],
    day: hasSnow
      ? ['#728499', '#90a2b5', '#b0bfcc', '#d4dfe8']
      : ['#5b7087', '#7b90a6', '#9eb1c2', '#c5d2dc'],
    sunset: ['#3b4059', '#615973', '#8c7482', '#b39692'],
    dusk: ['#1e253d', '#313b59', '#4c5673', '#6e768c'],
    night: ['#0b101f', '#151e33', '#212e47', '#2e3d59']
  };

  const tintTarget =
    timeOfDay === 'night'
      ? { hex: '#0c1833', amt: 0.58 }
      : timeOfDay === 'dusk'
        ? { hex: '#1d264f', amt: 0.42 }
        : timeOfDay === 'sunset'
          ? { hex: '#d96b43', amt: isOvercast ? 0.12 : 0.22 }
          : timeOfDay === 'dawn'
            ? { hex: '#e08e9b', amt: isOvercast ? 0.1 : 0.16 }
            : isOvercast
              ? { hex: '#5f7387', amt: 0.25 }
              : { hex: '#ffffff', amt: 0 };

  const tone = (hex) => (tintTarget.amt > 0 ? mixHex(hex, tintTarget.hex, tintTarget.amt) : hex);
  const isNightish = timeOfDay === 'night' || timeOfDay === 'dusk';
  const isGolden = (timeOfDay === 'sunset' || timeOfDay === 'dawn') && !isOvercast;

  const seasonal = hasSnow
    ? {
        // ЗИМА / СНІГ: біло-блакитні снігові схили, кришталева річка та засніжені валуни
        distantTrees: '#8da6bf',
        mountainFar: '#8ca8c7',
        hillMid: '#9eb6cf',
        hillRidge: '#dceaf7',
        meadowSunlit: '#ffffff',
        meadowMid: '#e4eff9',
        meadowShadow: '#bcd1e6',
        meadowDeep: '#8fa9c4',
        tuftLight: '#9cc4ab',
        tuftDark: '#3f6e4f',
        flowerAccentA: '#b8c8f5',
        flowerAccentB: '#ffffff',
        beachLight: '#e6eff7',
        beachShadow: '#bdd0e3',
        rockLight: '#eef5fc',
        rockMid: '#8a9eb5',
        rockShadow: '#435570',
        waterShallow: '#7cc6e8',
        waterMid: '#4392bf',
        waterDeep: '#245882',
        trunkShadow: '#2b211e',
        trunkMid: '#4c3a32',
        trunkRim: isGolden ? '#ffcb85' : '#dceeff',
        foliageDeep: '#2e4559',
        foliageMid: '#496880',
        foliageLight: '#7fa1b8',
        foliageRim: '#eef7ff'
      }
    : season === 'spring'
      ? {
          // ВЕСНА: свіжа м'ятно-смарагдова трава, рожева сакура, опалі рожеві пелюстки та ніжно-бузкові крокуси!
          distantTrees: '#78ab96',
          mountainFar: '#7ca6ba',
          hillMid: '#68a67d',
          hillRidge: isOvercast ? '#82b88c' : '#b4eb96',
          meadowSunlit: isOvercast ? '#80bd7e' : '#bcf299',
          meadowMid: '#65b36b',
          meadowShadow: '#39804a',
          meadowDeep: '#1f5230',
          tuftLight: '#d4f7b5',
          tuftDark: '#296338',
          flowerAccentA: '#ffacc7', // Ніжно-рожеві пелюстки сакури й весняні квіти
          flowerAccentB: '#b59df7', // Бузкові весняні крокуси
          beachLight: '#f5e2bf',
          beachShadow: '#d9be93',
          rockLight: '#e0be9d',
          rockMid: '#967c73',
          rockShadow: '#3f4961',
          waterShallow: '#7de3f5',
          waterMid: '#41b6db',
          waterDeep: '#247ba6',
          trunkShadow: '#2d1e1b',
          trunkMid: '#543b31',
          trunkRim: isGolden ? '#ffd08a' : '#f7e3d4',
          foliageDeep: '#8c3d62',
          foliageMid: '#d46a94',
          foliageLight: '#f9adc7',
          foliageRim: '#fff2f7'
        }
      : season === 'autumn'
        ? {
            // ОСІНЬ: золотаво-охриста тепла трава, багряний клен, опале червоне листя
            distantTrees: '#a67f65',
            mountainFar: '#8c839e',
            hillMid: '#997349',
            hillRidge: isOvercast ? '#b38952' : '#ebc065',
            meadowSunlit: isOvercast ? '#b8944d' : '#f5d267',
            meadowMid: '#c48f3b',
            meadowShadow: '#7d5622',
            meadowDeep: '#4a3214',
            tuftLight: '#ffe185',
            tuftDark: '#5e3f19',
            flowerAccentA: '#e35336', // Багряне кленове листя на траві
            flowerAccentB: '#ffbe3b', // Золоте листя
            beachLight: '#edd2a4',
            beachShadow: '#cca874',
            rockLight: '#dbb28c',
            rockMid: '#8a6b5e',
            rockShadow: '#3b3d54',
            waterShallow: '#6ec9de',
            waterMid: '#3794b8',
            waterDeep: '#1f5e82',
            trunkShadow: '#291b18',
            trunkMid: '#4d3429',
            trunkRim: '#ffbe73',
            foliageDeep: '#6e2019',
            foliageMid: '#bd4226',
            foliageLight: '#eb8023',
            foliageRim: '#ffce4f'
          }
        : {
            // ЛІТО: насичена соковита сонячно-лаймова та глибока лісова зелень (як на новому Pinterest з річкою!)
            distantTrees: '#579678',
            mountainFar: '#5d8eab',
            hillMid: '#458a58',
            hillRidge: isOvercast ? '#6ca868' : '#aee359',
            meadowSunlit: isOvercast ? '#74ad58' : '#daf25a',
            meadowMid: '#59a33d',
            meadowShadow: '#2b6b2f',
            meadowDeep: '#16421d',
            tuftLight: '#e8fa7a',
            tuftDark: '#1f5424',
            flowerAccentA: '#ffd639', // Яскраві літні кульбабки / жовтець
            flowerAccentB: '#ffffff', // Білі літні ромашки
            beachLight: '#f7e1b5',
            beachShadow: '#dbb984',
            rockLight: '#e3ba94',
            rockMid: '#8f7268',
            rockShadow: '#344663',
            waterShallow: '#74e3f5',
            waterMid: '#36b5de',
            waterDeep: '#1e78ab',
            trunkShadow: '#291c17',
            trunkMid: '#4f382b',
            trunkRim: isGolden ? '#ffc978' : '#f2e0b6',
            foliageDeep: '#163d25',
            foliageMid: '#2a6e3b',
            foliageLight: '#6bc246',
            foliageRim: '#c9f567'
          };

  return {
    sky: (isOvercast ? overcastSkies : clearSkies)[timeOfDay] || clearSkies.day,
    auroraA: 'rgba(255,255,255,0)',
    auroraB: 'rgba(255,255,255,0)',
    horizonGlow: isOvercast
      ? 'rgba(210, 220, 232, 0.32)'
      : isGolden
        ? 'rgba(255, 208, 142, 0.52)'
        : isNightish
          ? 'rgba(65, 95, 160, 0.25)'
          : 'rgba(255, 253, 235, 0.48)',
    cloudShadow: isNightish
      ? 'rgba(26, 38, 70, 0.78)'
      : isOvercast
        ? 'rgba(98, 114, 135, 0.82)'
        : isGolden
          ? 'rgba(138, 82, 115, 0.68)'
          : 'rgba(176, 198, 224, 0.72)',
    cloudBody: isNightish
      ? 'rgba(52, 70, 112, 0.74)'
      : isOvercast
        ? 'rgba(148, 163, 181, 0.88)'
        : isGolden
          ? 'rgba(242, 155, 130, 0.85)'
          : 'rgba(248, 250, 253, 0.94)',
    cloudRim: isNightish
      ? 'rgba(155, 184, 230, 0.5)'
      : isOvercast
        ? 'rgba(205, 216, 228, 0.78)'
        : isGolden
          ? 'rgba(255, 232, 175, 0.95)'
          : 'rgba(255, 255, 255, 0.98)',
    distantTrees: tone(seasonal.distantTrees),
    mountainFar: tone(seasonal.mountainFar),
    hillMid: tone(seasonal.hillMid),
    hillRidge: tone(seasonal.hillRidge),
    meadowSunlit: tone(seasonal.meadowSunlit),
    meadowMid: tone(seasonal.meadowMid),
    meadowShadow: tone(seasonal.meadowShadow),
    meadowDeep: tone(seasonal.meadowDeep),
    tuftLight: tone(seasonal.tuftLight),
    tuftDark: tone(seasonal.tuftDark),
    flowerAccentA: tone(seasonal.flowerAccentA),
    flowerAccentB: tone(seasonal.flowerAccentB),
    beachLight: tone(seasonal.beachLight),
    beachShadow: tone(seasonal.beachShadow),
    rockLight: tone(seasonal.rockLight),
    rockMid: tone(seasonal.rockMid),
    rockShadow: tone(seasonal.rockShadow),
    waterShallow: tone(seasonal.waterShallow),
    waterMid: tone(seasonal.waterMid),
    waterDeep: tone(seasonal.waterDeep),
    waterFoam: isNightish ? '#bfdcf5' : '#ffffff',
    trunkShadow: tone(seasonal.trunkShadow),
    trunkMid: tone(seasonal.trunkMid),
    trunkRim: isOvercast ? tone(seasonal.trunkMid) : seasonal.trunkRim,
    foliageDeep: tone(seasonal.foliageDeep),
    foliageMid: tone(seasonal.foliageMid),
    foliageLight: tone(seasonal.foliageLight),
    foliageRim: isNightish ? mixHex(seasonal.foliageRim, '#8eb4e6', 0.45) : tone(seasonal.foliageRim),
    snowBase: isNightish ? '#8fa8cc' : isGolden ? '#f7e4df' : '#f2f7fc',
    snowShadow: isNightish ? '#59729c' : isGolden ? '#c4a4b8' : '#bed4eb',
    snowRim: isNightish ? '#c7dcfa' : '#ffffff',
    thawDark: tone('#1f4a2a'),
    thawMid: tone('#3d7846'),
    thawLight: tone(isOvercast ? '#669e5b' : '#a8db65'),
    isDark: isNightish,
    isOvercast,
    hasSnow
  };
}

export class GardenRenderer {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.theme = 'ghibli';
    this.currentAuthor = 'her';
    this.forcedTreeStage = null;
    this.w = 0;
    this.h = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.time = 0;

    this.skyFocus = 0;
    this.targetSkyFocus = 0;
    this.pointer = { x: 0.5, y: 0.5, px: -999, py: -999, down: false };
    this.hoveredTarget = null;

    this.env = {
      season: 'winter',
      timeOfDay: 'night',
      condition: 'snow',
      windSpeed: 7,
      moonPhase: 0.35
    };
    this.items = [];
    this.stars = [];

    this._spriteCacheKey = '';
    this._foliageSprites = [];
    this._cloudSprites = [];

    this.bgStars = [];
    this.clouds = [];
    this.overcastBanks = [];
    this.meadowTufts = [];
    this.sunMotes = [];
    this.skyBirds = [];
    this.fogRibbons = [];
    this.weatherParticles = [];
    this.rainSplashes = [];
    this.ripples = [];
    this.flyingPetals = [];
    this.sparkBursts = [];
    this.shootingStars = [];
    this.loveWhispers = [];
    this.hitTargets = [];
    this._recentOwnSwipeAt = 0;

    this._initStaticWorld();
    this._bindEvents();
    this.resize();
  }

  setTheme(theme) {
    this.theme = theme === 'biolum' ? 'biolum' : 'ghibli';
  }

  setAuthor(author) {
    this.currentAuthor = author || 'her';
  }

  setForcedTreeStage(stage) {
    this.forcedTreeStage = stage || null;
  }

  setSkyView(lookUp) {
    this.targetSkyFocus = lookUp ? 1 : 0;
  }

  toggleSkyView() {
    this.targetSkyFocus = this.targetSkyFocus > 0.5 ? 0 : 1;
    return this.targetSkyFocus > 0.5;
  }

  setData({ items, stars, env, author }) {
    if (items) this.items = items;
    if (stars) this.stars = stars;
    if (env) this.env = { ...this.env, ...env };
    if (author) this.currentAuthor = author;
  }

  triggerSparklesOnItem(itemId, color = '#ffd166') {
    const hit = this.hitTargets.find((t) => t.id === itemId);
    const cx = hit ? hit.x : this.w * 0.36;
    const cy = hit ? hit.y : this.h * 0.78;
    this.spawnBurst(cx, cy, color, 26);
  }

  spawnBurst(x, y, color = '#ffe66d', count = 22) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 0.6 + Math.random() * 2.3;
      this.sparkBursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.9,
        size: 1.8 + Math.random() * 2.8,
        alpha: 1,
        color
      });
    }
  }

  triggerPetalBlow(item) {
    const hit = this.hitTargets.find((t) => t.id === item.id);
    const cx = hit ? hit.x : this.w * 0.36;
    const cy = hit ? hit.y : this.h * 0.78;
    const spec = getFlowerSpec(item);
    const p1 = this.theme === 'biolum' ? spec.biolum : spec.primary;
    const p2 = spec.secondary;

    const count = spec.petalShape === 'pappus' ? 42 : 34;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 16;
      this.flyingPetals.push({
        shape: spec.petalShape || 'lily',
        color: i % 2 === 0 ? p1 : p2,
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r,
        vx: 0.65 + Math.random() * 2.1,
        vy: -0.75 - Math.random() * 2.1,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.09,
        wobble: Math.random() * Math.PI * 2,
        scale: 0.75 + Math.random() * 0.6,
        alpha: 1
      });
    }
    this.spawnBurst(cx, cy, p1, 18);
  }

  _initStaticWorld() {
    this.bgStars = Array.from({ length: 165 }, (_, i) => ({
      x: hashUnit('sx', i),
      y: hashUnit('sy', i) * 0.65,
      r: 0.55 + hashUnit('sr', i) * 1.55,
      isCross: i % 12 === 0,
      twinkle: hashUnit('st', i) * Math.PI * 2,
      speed: 0.7 + hashUnit('ss', i) * 1.9
    }));

    this.clouds = Array.from({ length: 5 }, (_, i) => ({
      x: i * 0.25 + hashUnit('cx', i) * 0.1,
      y: 0.10 + hashUnit('cy', i) * 0.22,
      scale: 0.75 + hashUnit('cs', i) * 0.65,
      variant: i % 3,
      speed: 0.0022 + hashUnit('cv', i) * 0.0032
    }));

    this.overcastBanks = Array.from({ length: 9 }, (_, i) => ({
      x: (i / 9) * 1.35,
      y: 0.04 + (i % 3) * 0.09 + hashUnit('ocy', i) * 0.05,
      scale: 1.05 + hashUnit('ocs', i) * 0.65,
      variant: i % 3,
      speed: 0.0018 + (i % 3) * 0.001
    }));

    // Охайні аніме-пучки трави (розміщені природно на лівому/центральному лузі до берега річки!)
    this.meadowTufts = Array.from({ length: 88 }, (_, i) => {
      const depth = Math.pow(hashUnit('mtd', i), 1.05);
      // Лівий берег розширюється/звужується вздовж річки (nx ~ 0.03 .. 0.60)
      const maxBankNx = 0.58 - depth * 0.05 + Math.sin(depth * 5.2) * 0.05;
      const nx = 0.02 + hashUnit('mtx', i) * maxBankNx;
      return {
        nx,
        depth,
        phase: hashUnit('mtp', i) * Math.PI * 2,
        accentKind: i % 3, // 0 = чистий пучок трави, 1 = сезонна квітка/листок A, 2 = сезонна квітка B
        h: (12 + hashUnit('mth', i) * 14) * (0.75 + depth * 0.75)
      };
    }).sort((a, b) => a.depth - b.depth);

    this.sunMotes = Array.from({ length: 38 }, (_, i) => ({
      x: hashUnit('smx', i),
      y: 0.22 + hashUnit('smy', i) * 0.70,
      r: 1.1 + hashUnit('smr', i) * 2.0,
      phase: hashUnit('smp', i) * Math.PI * 2,
      speed: 0.2 + hashUnit('sms', i) * 0.35
    }));

    // Далекі білі птахи в ясному небі (точно як на Pinterest-референсі з річкою!)
    this.skyBirds = Array.from({ length: 5 }, (_, i) => ({
      dx: i * 18 - 32,
      dy: Math.abs(i - 2) * 9 + (i % 2) * 4,
      scale: 0.75 + (1 - Math.abs(i - 2) * 0.15) * 0.35,
      phase: i * 0.7
    }));

    this.fogRibbons = Array.from({ length: 4 }, (_, i) => ({
      offset: i * 0.33,
      yRatio: 0.50 + i * 0.09,
      amp: 12 + i * 5,
      speed: 0.0012 + i * 0.0006
    }));

    this.weatherParticles = Array.from({ length: 115 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.32 + Math.random() * 0.88,
      drift: Math.random() * Math.PI * 2
    }));
  }

  _ensurePainterlySprites(pal) {
    const key = `${this.theme}|${this.env.season}|${this.env.timeOfDay}|${pal.isOvercast ? 'ov' : 'cl'}|${pal.hasSnow ? 'sn' : 'no'}`;
    if (this._spriteCacheKey === key && this._foliageSprites.length) return;
    this._spriteCacheKey = key;

    this._foliageSprites = [0, 1, 2, 3].map((v) => this._bakeAnimeFoliageCluster(pal, v));
    this._cloudSprites = [0, 1, 2].map((v) => this._bakeAnimeCloud(pal, v));
  }

  _bakeAnimeFoliageCluster(pal, variant) {
    const cw = 260;
    const ch = 200;
    const off = document.createElement('canvas');
    off.width = cw;
    off.height = ch;
    const c = off.getContext('2d');
    const rng = makeRng(9001 + variant * 777);

    const cx = cw * 0.5;
    const cy = ch * 0.56;

    const lobes = [
      { ox: -46, oy: 12, rx: 50, ry: 36 },
      { ox: 44, oy: 14, rx: 48, ry: 35 },
      { ox: -20, oy: -16, rx: 54, ry: 40 },
      { ox: 22, oy: -14, rx: 52, ry: 38 },
      { ox: 0, oy: 6, rx: 62, ry: 42 }
    ];

    if (this.theme === 'biolum') {
      const g = c.createRadialGradient(cx, cy - 6, 10, cx, cy, 108);
      g.addColorStop(0, pal.auroraA || 'rgba(114, 239, 221, 0.34)');
      g.addColorStop(0.65, 'rgba(20, 60, 95, 0.18)');
      g.addColorStop(1, 'rgba(11, 49, 66, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(cx, cy, 108, 0, Math.PI * 2);
      c.fill();
    }

    const drawLeafDab = (x, y, len, wid, angle, color, alpha = 1) => {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.globalAlpha = alpha;
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(-len * 0.5, 0);
      c.quadraticCurveTo(0, -wid, len * 0.55, 0);
      c.quadraticCurveTo(0, wid, -len * 0.5, 0);
      c.fill();
      c.restore();
    };

    const passes = [
      { count: 95, color: pal.foliageDeep, yBias: 10, xBias: -8, scale: 1.15, alpha: 0.96 },
      { count: 105, color: pal.foliageMid, yBias: 0, xBias: 0, scale: 1.0, alpha: 0.96 },
      { count: 78, color: pal.foliageLight, yBias: -12, xBias: 10, scale: 0.88, alpha: 0.95 },
      { count: 38, color: pal.foliageRim, yBias: -20, xBias: 15, scale: 0.72, alpha: 0.92 }
    ];

    passes.forEach((pass, pIdx) => {
      const count = pal.hasSnow ? Math.round(pass.count * 0.58) : pass.count;
      for (let i = 0; i < count; i++) {
        const lobe = lobes[Math.floor(rng() * lobes.length)];
        const a = rng() * Math.PI * 2;
        const rad = Math.pow(rng(), 0.58);
        const lx = cx + lobe.ox + Math.cos(a) * lobe.rx * rad + pass.xBias;
        const ly = cy + lobe.oy + Math.sin(a) * lobe.ry * rad + pass.yBias;
        const leafAngle = Math.atan2(ly - cy, lx - cx) * 0.55 + (rng() - 0.5) * 0.85;
        const len = (13 + rng() * 11) * pass.scale;
        const wid = (4.6 + rng() * 3.4) * pass.scale;
        drawLeafDab(lx, ly, len, wid, leafAngle, pass.color, pass.alpha);
      }

      // Пухнасті шапки снігу на гілках (ТЕПЕР ПРАЦЮЮТЬ І В БІОЛЮМІНЕСЦЕНТНОМУ РЕЖИМІ!)
      if (pal.hasSnow && pIdx === 2) {
        lobes.forEach((lobe) => {
          const sx = cx + lobe.ox + 4;
          const sy = cy + lobe.oy - lobe.ry * 0.48;
          c.fillStyle = pal.snowShadow;
          c.beginPath();
          c.ellipse(sx, sy + 4, lobe.rx * 0.72, lobe.ry * 0.34, 0, Math.PI, Math.PI * 2);
          c.fill();

          c.fillStyle = pal.snowBase;
          c.beginPath();
          c.ellipse(sx + 2, sy + 1, lobe.rx * 0.68, lobe.ry * 0.3, 0, Math.PI, Math.PI * 2);
          c.fill();
        });
      }
    });

    if (this.env.season === 'spring' && !pal.hasSnow) {
      for (let i = 0; i < 24; i++) {
        const lobe = lobes[i % lobes.length];
        const bx = cx + lobe.ox + (rng() - 0.45) * lobe.rx * 1.25;
        const by = cy + lobe.oy + (rng() - 0.6) * lobe.ry * 1.15;
        c.fillStyle = this.theme === 'biolum' ? '#ffd6f5' : '#ffffff';
        c.beginPath();
        c.arc(bx, by, 2.4 + rng() * 1.5, 0, Math.PI * 2);
        c.fill();
      }
    }

    return off;
  }

  _bakeAnimeCloud(pal, variant) {
    const cw = 360;
    const ch = 150;
    const off = document.createElement('canvas');
    off.width = cw;
    off.height = ch;
    const c = off.getContext('2d');
    const rng = makeRng(4401 + variant * 313);

    const puffs = [];
    const cols = 7;
    for (let i = 0; i < cols; i++) {
      const t = i / (cols - 1);
      const arch = Math.sin(t * Math.PI);
      puffs.push({
        x: 65 + t * 230 + (rng() - 0.5) * 18,
        y: 96 - arch * 42 + (rng() - 0.5) * 12,
        r: 24 + arch * 26 + rng() * 8
      });
    }

    c.fillStyle = pal.cloudRim;
    puffs.forEach((p) => {
      c.beginPath();
      c.arc(p.x + 3, p.y - 4, p.r, 0, Math.PI * 2);
      c.fill();
    });

    c.fillStyle = pal.cloudBody;
    puffs.forEach((p) => {
      c.beginPath();
      c.arc(p.x, p.y, p.r * 0.96, 0, Math.PI * 2);
      c.fill();
    });

    c.fillStyle = pal.cloudShadow;
    puffs.forEach((p) => {
      c.beginPath();
      c.arc(p.x - 4, p.y + p.r * 0.36, p.r * 0.78, 0, Math.PI * 2);
      c.fill();
    });

    c.globalCompositeOperation = 'destination-out';
    const fade = c.createLinearGradient(0, 88, 0, 146);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = fade;
    c.fillRect(0, 88, cw, 62);
    c.globalCompositeOperation = 'source-over';

    return off;
  }

  resize() {
    const vv = window.visualViewport;
    this.w = Math.round(vv ? vv.width : window.innerWidth);
    this.h = Math.round(vv ? vv.height : window.innerHeight);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
  }

  _bindEvents() {
    const handleViewportChange = () => {
      this.resize();
      setTimeout(() => this.resize(), 120);
      setTimeout(() => this.resize(), 350);
    };
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', handleViewportChange);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => this.resize());
    }

    let dragStartY = 0;
    let dragStartFocus = 0;
    let movedDistance = 0;
    let pointerDownTime = 0;
    let blewFlowerOnThisSwipe = false;

    const updatePointer = (clientX, clientY) => {
      this.pointer.px = clientX;
      this.pointer.py = clientY;
      this.pointer.x = Math.max(0, Math.min(1, clientX / Math.max(1, this.w)));
      this.pointer.y = Math.max(0, Math.min(1, clientY / Math.max(1, this.h)));
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      updatePointer(e.clientX, e.clientY);
      this.pointer.down = true;
      dragStartY = e.clientY;
      dragStartFocus = this.targetSkyFocus;
      movedDistance = 0;
      blewFlowerOnThisSwipe = false;
      pointerDownTime = performance.now();
    });

    window.addEventListener('pointermove', (e) => {
      const prevX = this.pointer.px;
      const prevY = this.pointer.py;
      updatePointer(e.clientX, e.clientY);

      if (this.pointer.down) {
        movedDistance += Math.hypot(e.clientX - prevX, e.clientY - prevY);

        if (movedDistance > 12 && !blewFlowerOnThisSwipe) {
          const flowerHit = this.hitTargets.find(
            (t) =>
              t.kind === 'flower' &&
              Math.hypot(t.x - e.clientX, t.y - e.clientY) < t.r + 12
          );

          if (flowerHit && !flowerHit._blownNow) {
            if (canUserBlowFlower(flowerHit.item, this.currentAuthor)) {
              flowerHit._blownNow = true;
              blewFlowerOnThisSwipe = true;
              this.triggerPetalBlow(flowerHit.item);
              if (this.callbacks.onBlowFlower) {
                this.callbacks.onBlowFlower(flowerHit.item);
              }
              return;
            } else if (performance.now() - this._recentOwnSwipeAt > 2400) {
              this._recentOwnSwipeAt = performance.now();
              this.spawnBurst(flowerHit.x, flowerHit.y, '#ffe699', 7);
              if (this.callbacks.onTriedBlowOwnFlower) {
                this.callbacks.onTriedBlowOwnFlower(flowerHit.item);
              }
            }
          }
        }

        const dy = e.clientY - dragStartY;
        if (!blewFlowerOnThisSwipe && Math.abs(dy) > 14) {
          this.targetSkyFocus = Math.max(0, Math.min(1, dragStartFocus + dy / (this.h * 0.42)));
          if (this.callbacks.onSkyFocusChange) {
            this.callbacks.onSkyFocusChange(this.targetSkyFocus > 0.5);
          }
        }
      } else {
        const hit = this._findHit(e.clientX, e.clientY);
        this.hoveredTarget = hit;
        this.canvas.style.cursor = hit ? 'pointer' : 'grab';
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.pointer.down) return;
      this.pointer.down = false;
      const elapsed = performance.now() - pointerDownTime;

      if (!blewFlowerOnThisSwipe && movedDistance < 14 && elapsed < 500) {
        const hit = this._findHit(e.clientX, e.clientY);
        if (hit) {
          if (hit.kind === 'easter-heart') {
            this._triggerLoveConstellation(hit.x, hit.y);
          } else if (this.callbacks.onSelectTarget) {
            this.callbacks.onSelectTarget(hit);
          }
        }
      }
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        this.targetSkyFocus = Math.max(0, Math.min(1, this.targetSkyFocus - e.deltaY * 0.0012));
        if (this.callbacks.onSkyFocusChange) {
          this.callbacks.onSkyFocusChange(this.targetSkyFocus > 0.5);
        }
      },
      { passive: true }
    );
  }

  _findHit(x, y) {
    for (let i = this.hitTargets.length - 1; i >= 0; i--) {
      const t = this.hitTargets[i];
      if (Math.hypot(x - t.x, y - t.y) <= t.r) {
        return t;
      }
    }
    return null;
  }

  _triggerLoveConstellation(cx, cy) {
    this.spawnBurst(cx, cy, '#ff6b9d', 28);
    LOVE_WHISPERS.forEach((phrase, idx) => {
      const angle = (Math.PI * 2 * idx) / LOVE_WHISPERS.length;
      const dist = 35 + (idx % 3) * 26;
      this.loveWhispers.push({
        text: phrase,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist * 0.65,
        vy: -0.22 - Math.random() * 0.2,
        alpha: 1.15
      });
    });
    if (this.callbacks.onEasterEgg) this.callbacks.onEasterEgg();
  }

  start() {
    const loop = () => {
      this.render();
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  render() {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    if (!w || !h) return;

    this.time += 0.016;
    this.skyFocus += (this.targetSkyFocus - this.skyFocus) * 0.075;
    this.hitTargets = [];

    const pal = getAnimePalette(this.theme, this.env.timeOfDay, this.env.season, this.env.condition);
    this._ensurePainterlySprites(pal);

    const wind = Math.max(2, this.env.windSpeed || 6);
    const windSway =
      Math.sin(this.time * 1.15) * (0.03 + wind * 0.0045) +
      Math.sin(this.time * 2.45) * (0.012 + wind * 0.002);

    const horizonShift = this.skyFocus * h * 0.33;
    const parX = (this.pointer.x - 0.5) * w;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this._drawSky(ctx, w, h, pal, horizonShift);
    this._drawStarsAndCelestials(ctx, w, h, pal, horizonShift, parX);
    this._drawWeatherSkyClouds(ctx, w, h, pal, horizonShift, wind);
    this._drawValleyHorizonAndForest(ctx, w, h, pal, horizonShift, parX);
    this._drawCleanMeadowAndScenicRiver(ctx, w, h, pal, horizonShift, parX, wind);
    this._drawAnimeTree(ctx, w, h, pal, horizonShift, parX, windSway);
    this._drawMeadowTuftsAndFlowers(ctx, w, h, pal, horizonShift, parX, wind);
    this._drawForegroundRiverBoulders(ctx, w, h, pal, horizonShift, parX, wind);
    this._drawFireflies(ctx, w, h, pal, horizonShift, parX);
    this._drawFlyingPetalsAndSparks(ctx, wind);
    this._drawNaturalWeatherEffects(ctx, w, h, pal, horizonShift, wind);

    ctx.restore();
  }

  _drawSky(ctx, w, h, pal, horizonShift) {
    const skyBottom = h * 0.65 + horizonShift;
    const grad = ctx.createLinearGradient(0, 0, 0, skyBottom);
    pal.sky.forEach((c, idx) => {
      grad.addColorStop(idx / (pal.sky.length - 1), c);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const hGlow = ctx.createLinearGradient(0, skyBottom - h * 0.24, 0, skyBottom + 24);
    hGlow.addColorStop(0, 'rgba(255,255,255,0)');
    hGlow.addColorStop(0.75, pal.horizonGlow);
    hGlow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, skyBottom - h * 0.24, w, h * 0.28);

    if (this.theme === 'biolum') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 2; i++) {
        const ay = h * (0.17 + i * 0.11) + horizonShift * 0.4;
        const aurora = ctx.createLinearGradient(0, ay - 70, 0, ay + 90);
        aurora.addColorStop(0, 'rgba(0,0,0,0)');
        aurora.addColorStop(0.5, i === 0 ? pal.auroraA : pal.auroraB);
        aurora.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aurora;
        ctx.beginPath();
        ctx.moveTo(0, ay - 80);
        for (let x = 0; x <= w; x += 36) {
          const wave = Math.sin(x * 0.005 + this.time * 0.35 + i * 2) * 28;
          ctx.lineTo(x, ay + wave);
        }
        ctx.lineTo(w, ay + 110);
        ctx.lineTo(0, ay + 110);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawStarsAndCelestials(ctx, w, h, pal, horizonShift, parX) {
    const isNight = this.env.timeOfDay === 'night';
    const isDuskOrDawn = this.env.timeOfDay === 'dusk' || this.env.timeOfDay === 'dawn';
    const overcastDim = pal.isOvercast ? 0.35 : 1;
    const starVis =
      (this.theme === 'biolum'
        ? 0.95
        : isNight
          ? 1
          : isDuskOrDawn
            ? 0.65
            : 0.18 + this.skyFocus * 0.55) * overcastDim;

    const skyShiftX = -parX * 0.015;
    const skyShiftY = horizonShift * 0.45;

    if (starVis > 0.12) {
      this.bgStars.forEach((s) => {
        const tw = 0.4 + 0.6 * Math.sin(this.time * s.speed + s.twinkle);
        const sx = s.x * w + skyShiftX;
        const sy = s.y * h * 0.84 + skyShiftY;
        const a = starVis * tw * 0.85;

        ctx.fillStyle = `rgba(255, 251, 242, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.isCross && tw > 0.72 && !pal.isOvercast) {
          ctx.strokeStyle = `rgba(255, 252, 245, ${a * 0.65})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(sx - s.r * 3.2, sy);
          ctx.lineTo(sx + s.r * 3.2, sy);
          ctx.moveTo(sx, sy - s.r * 3.2);
          ctx.lineTo(sx, sy + s.r * 3.2);
          ctx.stroke();
        }
      });
    }

    const celX = w * 0.84 + skyShiftX * 1.4;
    const celY = h * 0.14 + skyShiftY;

    if (!pal.isOvercast || this.env.condition === 'fog') {
      const celAlpha = this.env.condition === 'fog' ? 0.45 : 1;
      ctx.save();
      ctx.globalAlpha = celAlpha;

      if (isNight || this.env.timeOfDay === 'dusk' || this.theme === 'biolum') {
        const moonR = Math.min(w, h) * 0.040 + 8;
        const glow = ctx.createRadialGradient(celX, celY, moonR * 0.35, celX, celY, moonR * 3.8);
        glow.addColorStop(0, 'rgba(255, 249, 226, 0.4)');
        glow.addColorStop(0.45, 'rgba(180, 212, 255, 0.14)');
        glow.addColorStop(1, 'rgba(180, 212, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(celX, celY, moonR * 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff9e8';
        ctx.beginPath();
        ctx.arc(celX, celY, moonR, 0, Math.PI * 2);
        ctx.fill();

        const phaseDist = Math.abs((this.env.moonPhase ?? 0.35) - 0.5) * 2;
        if (phaseDist > 0.12) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(celX, celY, moonR, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = pal.sky[1];
          ctx.globalAlpha = 0.88;
          const dir = (this.env.moonPhase ?? 0.35) < 0.5 ? -1 : 1;
          ctx.beginPath();
          ctx.arc(celX + dir * moonR * (1.14 - phaseDist * 0.95), celY, moonR * 0.99, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        const sunY =
          this.env.timeOfDay === 'sunset' || this.env.timeOfDay === 'dawn'
            ? h * 0.35 + skyShiftY
            : celY;
        const sunR = Math.min(w, h) * 0.048 + 10;
        const sunGlow = ctx.createRadialGradient(celX, sunY, sunR * 0.15, celX, sunY, sunR * 5.8);
        sunGlow.addColorStop(0, 'rgba(255, 253, 238, 0.98)');
        sunGlow.addColorStop(0.22, 'rgba(255, 226, 158, 0.52)');
        sunGlow.addColorStop(0.55, 'rgba(255, 210, 130, 0.16)');
        sunGlow.addColorStop(1, 'rgba(255, 195, 115, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(celX, sunY, sunR * 5.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Далекі білі птахи високо в ясному денному небі (як на Pinterest-річці!)
    if (this.env.condition === 'clear' && !pal.isDark && this.theme !== 'biolum') {
      const flockX = ((this.time * 9) % (w * 1.3)) - w * 0.15;
      const flockY = h * 0.22 + skyShiftY * 0.6;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      this.skyBirds.forEach((b) => {
        const flap = Math.sin(this.time * 4.5 + b.phase) * 3.2;
        const bx = flockX + b.dx;
        const by = flockY + b.dy;
        const span = 6.5 * b.scale;
        ctx.beginPath();
        ctx.moveTo(bx - span, by - flap);
        ctx.quadraticCurveTo(bx - span * 0.4, by - 3, bx, by);
        ctx.quadraticCurveTo(bx + span * 0.4, by - 3, bx + span, by - flap);
        ctx.stroke();
      });
      ctx.restore();
    }

    const todayMD = new Date().toISOString().slice(5, 10);
    let hasAnniversaryToday = false;

    const starCoords = this.stars
      .map((st, idx) => {
        const sx = (st.skyX || 0.14 + (idx * 0.08) % 0.75) * w + skyShiftX * 1.2;
        const sy = (st.skyY || 0.12 + (idx % 3) * 0.08) * h * 0.95 + skyShiftY;
        const isAnniv = st.date && st.date.slice(5, 10) === todayMD;
        if (isAnniv) hasAnniversaryToday = true;
        return { st, sx, sy, isAnniv };
      })
      .sort((a, b) => a.sx - b.sx);

    if (starCoords.length > 1) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 245, 220, ${0.18 + this.skyFocus * 0.28})`;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      starCoords.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      });
      ctx.stroke();
      ctx.restore();
    }

    const starTints = [
      'rgba(255, 248, 220,',
      'rgba(210, 235, 255,',
      'rgba(255, 222, 236,',
      'rgba(222, 255, 242,'
    ];

    starCoords.forEach(({ st, sx, sy, isAnniv }, idx) => {
      const pulse = 0.86 + 0.22 * Math.sin(this.time * 2.4 + idx * 1.1);
      const rGlow = (isAnniv ? 30 : 21) * pulse;
      const alpha = Math.max(0.55 + this.skyFocus * 0.35, starVis);
      const tint = starTints[idx % starTints.length];

      const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, rGlow);
      g.addColorStop(0, isAnniv ? `rgba(255, 234, 145, ${alpha})` : `${tint} ${alpha})`);
      g.addColorStop(0.42, isAnniv ? `rgba(255, 196, 88, ${alpha * 0.48})` : `${tint} ${alpha * 0.36})`);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, rGlow, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = `rgba(255, 253, 246, ${Math.min(1, alpha + 0.24)})`;
      const arm = (isAnniv ? 11.5 : 8.2) * pulse;
      ctx.beginPath();
      ctx.moveTo(0, -arm);
      ctx.quadraticCurveTo(1.2, -1.2, arm, 0);
      ctx.quadraticCurveTo(1.2, 1.2, 0, arm);
      ctx.quadraticCurveTo(-1.2, 1.2, -arm, 0);
      ctx.quadraticCurveTo(-1.2, -1.2, 0, -arm);
      ctx.fill();
      ctx.restore();

      const isHovered = this.hoveredTarget && this.hoveredTarget.id === st.id;
      if (isHovered || (this.skyFocus > 0.5 && (w > 700 || idx % 2 === 0))) {
        const labelAlpha = isHovered ? 0.98 : Math.min(0.88, (this.skyFocus - 0.45) * 1.6);
        ctx.save();
        ctx.font = '500 11.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = `rgba(255, 249, 235, ${labelAlpha})`;
        ctx.shadowColor = 'rgba(8, 13, 31, 0.9)';
        ctx.shadowBlur = 6;
        ctx.fillText(st.title, sx, sy + (idx % 2 === 0 ? 19 : -14));
        ctx.restore();
      }

      this.hitTargets.push({
        id: st.id,
        kind: 'star',
        x: sx,
        y: sy,
        r: 22,
        star: st
      });
    });

    if (this.skyFocus > 0.35 || isNight || this.theme === 'biolum') {
      const hx = w * 0.08 + skyShiftX;
      const hy = h * 0.11 + skyShiftY * 0.8;
      ctx.save();
      const hAlpha = 0.32 + this.skyFocus * 0.45;
      for (let a = 0; a < Math.PI * 2; a += 0.55) {
        const px = hx + 8.5 * Math.pow(Math.sin(a), 3);
        const py = hy - (7 * Math.cos(a) - 2.8 * Math.cos(2 * a) - 1.1 * Math.cos(3 * a));
        ctx.fillStyle = `rgba(255, 146, 182, ${hAlpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      this.hitTargets.push({
        id: 'easter-love-heart',
        kind: 'easter-heart',
        x: hx,
        y: hy,
        r: 22
      });
    }

    for (let i = this.loveWhispers.length - 1; i >= 0; i--) {
      const lw = this.loveWhispers[i];
      lw.y += lw.vy;
      lw.alpha -= 0.008;
      if (lw.alpha <= 0) {
        this.loveWhispers.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255, 168, 197, ${Math.min(1, lw.alpha)})`;
      ctx.shadowColor = '#ff3b6b';
      ctx.shadowBlur = 8;
      ctx.fillText(lw.text, lw.x, lw.y);
      ctx.restore();
    }

    if ((isNight || this.theme === 'biolum') && !pal.isOvercast && Math.random() < (hasAnniversaryToday ? 0.022 : 0.005)) {
      this.shootingStars.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h * (0.05 + Math.random() * 0.24) + skyShiftY * 0.4,
        vx: -5.0 - Math.random() * 3.2,
        vy: 2.3 + Math.random() * 1.8,
        alpha: 1
      });
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const ss = this.shootingStars[i];
      ss.x += ss.vx;
      ss.y += ss.vy;
      ss.alpha -= 0.022;
      if (ss.alpha <= 0) {
        this.shootingStars.splice(i, 1);
        continue;
      }
      ctx.save();
      const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 13, ss.y - ss.vy * 13);
      grad.addColorStop(0, `rgba(255, 252, 236, ${ss.alpha})`);
      grad.addColorStop(1, 'rgba(255, 252, 236, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 13, ss.y - ss.vy * 13);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawWeatherSkyClouds(ctx, w, h, pal, horizonShift, wind) {
    if (!this._cloudSprites.length) return;
    const cond = this.env.condition;

    ctx.save();
    if (cond === 'clear') {
      ctx.globalAlpha = 0.42;
      this.clouds.slice(0, 2).forEach((cl) => {
        cl.x = (cl.x + cl.speed * (0.02 + wind * 0.004)) % 1.45;
        const sp = this._cloudSprites[cl.variant % this._cloudSprites.length];
        const dw = sp.width * cl.scale * 0.85;
        const dh = sp.height * cl.scale * 0.8;
        const cx = (cl.x - 0.22) * w - dw * 0.5;
        const cy = (0.26 + cl.y * 0.35) * h + horizonShift * 0.55 - dh * 0.5;
        ctx.drawImage(sp, cx, cy, dw, dh);
      });
    } else if (cond === 'cloudy' || cond === 'rain' || cond === 'storm') {
      ctx.globalAlpha = cond === 'cloudy' ? 0.92 : 0.96;
      this.overcastBanks.forEach((ob) => {
        ob.x = (ob.x + ob.speed * (0.03 + wind * 0.006)) % 1.5;
        const sp = this._cloudSprites[ob.variant % this._cloudSprites.length];
        const dw = sp.width * ob.scale * (w < 600 ? 0.95 : 1.35);
        const dh = sp.height * ob.scale * (w < 600 ? 0.85 : 1.15);
        const cx = (ob.x - 0.25) * w - dw * 0.5;
        const cy = ob.y * h + horizonShift * 0.45 - dh * 0.35;
        ctx.drawImage(sp, cx, cy, dw, dh);
      });
    } else {
      ctx.globalAlpha = 0.65;
      this.clouds.forEach((cl) => {
        cl.x = (cl.x + cl.speed * (0.03 + wind * 0.006)) % 1.45;
        const sp = this._cloudSprites[cl.variant % this._cloudSprites.length];
        const dw = sp.width * cl.scale * (w < 600 ? 0.72 : 0.95);
        const dh = sp.height * cl.scale * (w < 600 ? 0.72 : 0.95);
        const cx = (cl.x - 0.22) * w - dw * 0.5;
        const cy = cl.y * h + horizonShift * 0.55 - dh * 0.5;
        ctx.drawImage(sp, cx, cy, dw, dh);
      });
    }
    ctx.restore();
  }

  // Далека лісова долина, з якої витікає річка (як на новому Pinterest-референсі!)
  _drawValleyHorizonAndForest(ctx, w, h, pal, horizonShift, parX) {
    const farY = h * 0.50 + horizonShift;

    const farGrad = ctx.createLinearGradient(0, farY - h * 0.09, 0, farY + h * 0.12);
    farGrad.addColorStop(0, pal.mountainFar);
    farGrad.addColorStop(1, pal.sky[pal.sky.length - 1]);
    ctx.fillStyle = farGrad;
    ctx.beginPath();
    ctx.moveTo(-40, h);
    ctx.lineTo(-40, farY + 10);
    ctx.lineTo(w * 0.20 - parX * 0.015, farY - h * 0.05);
    ctx.lineTo(w * 0.46 - parX * 0.015, farY + h * 0.01); // Улоговина річки
    ctx.lineTo(w * 0.72 - parX * 0.015, farY - h * 0.065);
    ctx.lineTo(w + 40, farY - h * 0.03);
    ctx.lineTo(w + 40, h);
    ctx.closePath();
    ctx.fill();

    // М'яка лінія далеких кущів і дерев обабіч річкової долини (як на Pinterest!)
    const treeLineY = h * 0.562 + horizonShift;
    ctx.save();
    ctx.fillStyle = pal.distantTrees;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(-40, h);
    ctx.lineTo(-40, treeLineY - 12);
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const dip = Math.exp(-Math.pow((t - 0.52) / 0.14, 2)) * 22; // Відкриваємо просвіт над витоком річки
      const puff = Math.sin(i * 2.3) * 9;
      ctx.lineTo(t * (w + 60) - 30 - parX * 0.022, treeLineY - 16 + dip + puff);
    }
    ctx.lineTo(w + 40, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ==========================================================================
  // ЧИСТИЙ CEL-SHADED ЛУГ + ШИРОКА МАЛЬОВНИЧА АНІМЕ-РІЧКА З БЕРЕГАМИ (PINTEREST!)
  // ==========================================================================
  _getRiverEdges(t, w, parX) {
    // t = 0 (витік річки на горизонті ~0.565*h) -> t = 1 (передній план унизу екрана 1.0*h)
    const pShift = -parX * (0.032 + t * 0.025);
    // Граціозна S-подібна крива русла річки, яка розширюється до правого переднього плану!
    const center =
      w * (0.50 + 0.27 * Math.pow(t, 0.88)) +
      Math.sin(t * Math.PI * 1.65 - 0.35) * (w * 0.075) +
      pShift;
    const halfWidth = w * (0.016 + 0.22 * Math.pow(t, 1.32));
    return {
      left: center - halfWidth,
      right: center + halfWidth,
      center,
      halfWidth
    };
  }

  _drawCleanMeadowAndScenicRiver(ctx, w, h, pal, horizonShift, parX, wind) {
    const topY = h * 0.565 + horizonShift;
    const botY = h + 20;
    const spanH = botY - topY;

    // 1. Чиста cel-shaded основа лугу та обох берегів (жодного «шуму»!)
    const turfGrad = ctx.createLinearGradient(0, topY, 0, h);
    turfGrad.addColorStop(0, pal.meadowSunlit);
    turfGrad.addColorStop(0.42, pal.meadowMid);
    turfGrad.addColorStop(0.80, pal.meadowShadow);
    turfGrad.addColorStop(1, pal.meadowDeep);

    ctx.fillStyle = turfGrad;
    ctx.beginPath();
    ctx.moveTo(-40, botY);
    ctx.lineTo(-40, topY + 14);
    ctx.bezierCurveTo(
      w * 0.25 - parX * 0.035,
      topY - 18,
      w * 0.52 - parX * 0.035,
      topY + 8,
      w + 40,
      topY - 6
    );
    ctx.lineTo(w + 40, botY);
    ctx.closePath();
    ctx.fill();

    // Плавні живописні хвилі світла й тіні на траві (як у класичному Ghibli)
    ctx.save();
    ctx.fillStyle = pal.meadowSunlit;
    ctx.globalAlpha = pal.isOvercast ? 0.25 : 0.52;
    ctx.beginPath();
    ctx.ellipse(w * 0.42 - parX * 0.04, topY + spanH * 0.24, w * 0.28, spanH * 0.14, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // М'яка фігурна тінь на схилі під Деревом та на передньому плані
    ctx.fillStyle = pal.meadowShadow;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(w * 0.22 - parX * 0.04, topY + spanH * 0.20, w * 0.24, spanH * 0.13, 0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.meadowDeep;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(-40, botY);
    ctx.lineTo(-40, h * 0.88 + horizonShift * 0.4);
    ctx.quadraticCurveTo(w * 0.28, h * 0.94 + horizonShift * 0.4, w * 0.65, botY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. ПІЩАНІ БЕРЕГИ Й МІЛИНИ РІЧКИ (точно як теплі бежеві піщані коси на Pinterest-референсі!)
    const steps = 32;
    const leftPts = [];
    const rightPts = [];
    const beachLeftPts = [];
    const beachRightPts = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = topY + t * spanH;
      const edges = this._getRiverEdges(t, w, parX);
      leftPts.push({ x: edges.left, y, t });
      rightPts.push({ x: edges.right, y, t });

      // Піщаний пляж ширший на внутрішніх вигинах річки!
      const beachL = (10 + Math.max(0, Math.sin(t * Math.PI * 2.1)) * 38) * (0.4 + t * 0.75);
      const beachR = (8 + Math.max(0, Math.cos(t * Math.PI * 1.8)) * 28) * (0.4 + t * 0.75);
      beachLeftPts.push({ x: edges.left - beachL, y });
      beachRightPts.push({ x: edges.right + beachR, y });
    }

    // Тіньовий бортик берега + світлий піщаний пляж
    ctx.save();
    ctx.fillStyle = pal.beachShadow;
    ctx.beginPath();
    beachLeftPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x - 4, p.y) : ctx.lineTo(p.x - 4, p.y)));
    for (let i = steps; i >= 0; i--) ctx.lineTo(beachRightPts[i].x + 4, beachRightPts[i].y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.beachLight;
    ctx.beginPath();
    beachLeftPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y - 2) : ctx.lineTo(p.x, p.y - 2)));
    for (let i = steps; i >= 0; i--) ctx.lineTo(beachRightPts[i].x, beachRightPts[i].y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. ПРОЗОРА БІРЮЗОВА АНІМЕ-РІЧКА
    ctx.save();
    ctx.beginPath();
    leftPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
    ctx.closePath();

    const waterGrad = ctx.createLinearGradient(0, topY, 0, botY);
    waterGrad.addColorStop(0, pal.waterShallow);
    waterGrad.addColorStop(0.52, pal.waterMid);
    waterGrad.addColorStop(1, pal.waterDeep);
    ctx.fillStyle = waterGrad;
    ctx.fill();

    ctx.clip();

    // Мілководне бірюзове світіння вздовж піщаних берегів
    ctx.strokeStyle = pal.waterShallow;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Підводні плоскі річкові камінці, що просвічують крізь чисту воду (як на Pinterest!)
    const submergedStones = [
      { t: 0.34, off: -0.22, rx: 12, ry: 5 },
      { t: 0.52, off: 0.18, rx: 18, ry: 7 },
      { t: 0.68, off: -0.25, rx: 22, ry: 8.5 },
      { t: 0.83, off: 0.12, rx: 28, ry: 10 }
    ];
    submergedStones.forEach((st) => {
      const ed = this._getRiverEdges(st.t, w, parX);
      const sx = ed.center + ed.halfWidth * st.off;
      const sy = topY + st.t * spanH;
      ctx.fillStyle = pal.waterDeep;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.ellipse(sx, sy, st.rx, st.ry, -0.08, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Плавні білі S-подібні лінії течії та сонячні/місячні іскорки на воді (фірмовий стиль з Pinterest!)
    ctx.strokeStyle = pal.waterFoam;
    ctx.lineCap = 'round';
    for (let r = 0; r < 7; r++) {
      const lane = -0.58 + (r / 6) * 1.16;
      ctx.lineWidth = r % 2 === 0 ? 1.8 : 1.1;
      ctx.globalAlpha = pal.isOvercast ? 0.24 : 0.46;
      ctx.beginPath();
      for (let s = 2; s <= 28; s++) {
        const t = s / 30;
        const ed = this._getRiverEdges(t, w, parX);
        const rippleX = Math.sin(t * 14 - this.time * 2.1 + r * 1.7) * (3 + t * 7);
        const rx = ed.center + ed.halfWidth * lane * 0.72 + rippleX;
        const ry = topY + t * spanH;
        if (s === 2) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.stroke();
    }

    // Дрібні яскраві іскорки світла на бистрині річки
    if (!pal.isOvercast) {
      for (let sp = 0; sp < 22; sp++) {
        const t = 0.15 + hashUnit('wsp', sp) * 0.80;
        const ed = this._getRiverEdges(t, w, parX);
        const sx = ed.center + (hashUnit('wsx', sp) - 0.5) * ed.halfWidth * 1.4;
        const sy = topY + t * spanH;
        const blink = 0.3 + 0.7 * Math.max(0, Math.sin(this.time * 3.4 + sp * 1.9));
        ctx.fillStyle = pal.waterFoam;
        ctx.globalAlpha = blink * 0.85;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3 + t * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Кола від дощу на широкій річці
    if ((this.env.condition === 'rain' || this.env.condition === 'storm') && Math.random() < 0.38) {
      const t = 0.18 + Math.random() * 0.78;
      const ed = this._getRiverEdges(t, w, parX);
      this.ripples.push({
        x: ed.center + (Math.random() - 0.5) * ed.halfWidth * 1.5,
        y: topY + t * spanH,
        r: 2,
        alpha: 0.72
      });
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += 0.52;
      rp.alpha -= 0.016;
      if (rp.alpha <= 0) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${rp.alpha})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    // 4. СПОГАДИ БІЛЯ РІЧКИ ('pebble' — квіти латаття й світящі камінчики вздовж мілководдя!)
    const pebbles = this.items
      .filter((it) => it.type === 'memory' && it.subtype === 'pebble' && it.status !== 'deleted')
      .slice(0, 10);

    pebbles.forEach((mem, idx) => {
      const t = 0.22 + ((idx * 0.15 + hashUnit(mem.id, 1) * 0.07) % 0.68);
      const ed = this._getRiverEdges(t, w, parX);
      const side = idx % 2 === 0 ? -0.68 : 0.62;
      const px = ed.center + ed.halfWidth * side;
      const py = topY + t * spanH;
      const sc = 0.8 + t * 0.45;
      const glowColor = this.theme === 'biolum' ? MEMORY_TYPES.pebble.biolum : '#fff3d1';

      ctx.save();
      ctx.translate(px, py);
      ctx.scale(sc, sc);

      ctx.fillStyle = this.theme === 'biolum' ? '#16697a' : '#327348';
      ctx.beginPath();
      ctx.ellipse(0, 3, 14, 5.5, 0, 0.25, Math.PI * 1.9);
      ctx.fill();

      const g = ctx.createRadialGradient(0, -1, 1, 0, -1, 17);
      g.addColorStop(0, glowColor);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -1, 17, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = this.theme === 'biolum' ? '#90f1ef' : '#ffe0eb';
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.ellipse(k * 3.2, -2, 3.2, 5.5, k * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      this.hitTargets.push({
        id: mem.id,
        kind: 'memory',
        x: px,
        y: py,
        r: 23,
        item: mem
      });
    });
  }

  // Cel-shaded мальовничі скелі й валуни з мохом вздовж річки та у воді (як на Pinterest!)
  _drawForegroundRiverBoulders(ctx, w, h, pal, horizonShift, parX, wind) {
    const topY = h * 0.565 + horizonShift;
    const spanH = h + 20 - topY;

    const drawAnimeRock = (cx, cy, rw, rh, flip = 1, inWater = false) => {
      ctx.save();
      ctx.translate(cx, cy);

      if (inWater) {
        // Біле кільце піни течії навколо підводного каменя!
        const pulse = Math.sin(this.time * 2.4 + cx * 0.05) * 2.5;
        ctx.strokeStyle = pal.waterFoam;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(0, rh * 0.22, rw * 0.68 + pulse, rh * 0.28 + pulse * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.scale(flip, 1);
      // Глибока тіньова грань валуна
      ctx.fillStyle = pal.rockShadow;
      ctx.beginPath();
      ctx.moveTo(-rw * 0.55, rh * 0.22);
      ctx.lineTo(-rw * 0.42, -rh * 0.35);
      ctx.lineTo(rw * 0.08, -rh * 0.58);
      ctx.lineTo(rw * 0.56, -rh * 0.08);
      ctx.lineTo(rw * 0.48, rh * 0.25);
      ctx.closePath();
      ctx.fill();

      // Освітлена верхня грань валуна (пісковик або снігова шапка взимку!)
      ctx.fillStyle = pal.hasSnow ? pal.snowBase : pal.rockLight;
      ctx.beginPath();
      ctx.moveTo(-rw * 0.40, -rh * 0.32);
      ctx.lineTo(rw * 0.08, -rh * 0.58);
      ctx.lineTo(rw * 0.46, -rh * 0.14);
      ctx.lineTo(rw * 0.05, -rh * 0.06);
      ctx.closePath();
      ctx.fill();

      // Середній тон грані
      ctx.fillStyle = pal.rockMid;
      ctx.beginPath();
      ctx.moveTo(-rw * 0.40, -rh * 0.32);
      ctx.lineTo(rw * 0.05, -rh * 0.06);
      ctx.lineTo(-rw * 0.12, rh * 0.22);
      ctx.lineTo(-rw * 0.52, rh * 0.20);
      ctx.closePath();
      ctx.fill();

      // Зелений мох / пучок трави зверху берегового каменя
      if (!inWater && !pal.hasSnow) {
        ctx.fillStyle = pal.meadowSunlit;
        ctx.beginPath();
        ctx.ellipse(-rw * 0.08, -rh * 0.48, rw * 0.26, rh * 0.14, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const eMid = this._getRiverEdges(0.42, w, parX);
    drawAnimeRock(eMid.left - 8, topY + spanH * 0.42, 46, 28, 1, false);
    drawAnimeRock(eMid.right + 10, topY + spanH * 0.48, 56, 34, -1, false);

    const eWater = this._getRiverEdges(0.64, w, parX);
    drawAnimeRock(eWater.center + eWater.halfWidth * 0.22, topY + spanH * 0.64, 42, 22, 1, true);

    const eFront = this._getRiverEdges(0.86, w, parX);
    drawAnimeRock(eFront.left - 4, topY + spanH * 0.84, 78, 46, 1, false);
    drawAnimeRock(eFront.center + eFront.halfWidth * 0.18, topY + spanH * 0.90, 92, 48, -1, true);

    // Охайні передньопланові стебла трави у нижньому лівому кутку
    if (this.skyFocus < 0.65) {
      const baseY = h + 10 + horizonShift * 0.35;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - this.skyFocus * 1.6);
      ctx.fillStyle = pal.hasSnow ? pal.snowShadow : pal.meadowDeep;
      for (let i = 0; i < 9; i++) {
        const bx = i * (w * 0.024);
        const bh = 54 + (9 - i) * 7;
        const sway = Math.sin(this.time * 1.6 + i * 0.5) * (4 + wind * 0.35) + 14 + i * 2;
        ctx.beginPath();
        ctx.moveTo(bx - 3.5, baseY);
        ctx.quadraticCurveTo(bx + sway * 0.4, baseY - bh * 0.6, bx + sway, baseY - bh);
        ctx.quadraticCurveTo(bx + sway * 0.45 + 2.8, baseY - bh * 0.52, bx + 3.5, baseY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawAnimeTree(ctx, w, h, pal, horizonShift, parX, windSway) {
    const memories = this.items.filter((it) => it.type === 'memory' && it.status !== 'deleted');
    const treeInfo = getTreeStageInfo(memories.length, this.forcedTreeStage);
    const effCount = treeInfo.effectiveCount;

    const baseX = (w < 640 ? w * 0.27 : w * 0.25) - parX * 0.04;
    const baseY = h * 0.605 + horizonShift;
    const s = Math.min(w, h) * 0.00142 * treeInfo.scaleFactor;
    const swayPx = windSway * 38 * s;

    ctx.save();
    ctx.translate(baseX, baseY);

    const shadowGrad = ctx.createRadialGradient(8 * s, 6 * s, 8 * s, 8 * s, 6 * s, 145 * s);
    shadowGrad.addColorStop(0, 'rgba(8, 18, 22, 0.36)');
    shadowGrad.addColorStop(1, 'rgba(8, 18, 22, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(8 * s, 6 * s, 140 * s, 24 * s, -0.04, 0, Math.PI * 2);
    ctx.fill();

    const drawTaperedLimb = (x0, y0, w0, cx1, cy1, x1, y1, w1, snowTop = false) => {
      const dx = y1 - y0;
      const dy = -(x1 - x0);
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = dx / len;
      const ny = dy / len;

      ctx.fillStyle = pal.trunkMid;
      ctx.beginPath();
      ctx.moveTo(x0 - nx * w0 * 0.5, y0 - ny * w0 * 0.5);
      ctx.quadraticCurveTo(cx1 - nx * (w0 + w1) * 0.28, cy1 - ny * (w0 + w1) * 0.28, x1 - nx * w1 * 0.5, y1 - ny * w1 * 0.5);
      ctx.lineTo(x1 + nx * w1 * 0.5, y1 + ny * w1 * 0.5);
      ctx.quadraticCurveTo(cx1 + nx * (w0 + w1) * 0.28, cy1 + ny * (w0 + w1) * 0.28, x0 + nx * w0 * 0.5, y0 + ny * w0 * 0.5);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = pal.trunkShadow;
      ctx.lineWidth = Math.max(1.2, w0 * 0.28);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0 - nx * w0 * 0.36, y0 - ny * w0 * 0.36);
      ctx.quadraticCurveTo(cx1 - nx * (w0 + w1) * 0.2, cy1 - ny * (w0 + w1) * 0.2, x1, y1);
      ctx.stroke();

      if (!pal.isOvercast || this.theme === 'biolum') {
        ctx.strokeStyle = pal.trunkRim;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = Math.max(1, w0 * 0.16);
        ctx.beginPath();
        ctx.moveTo(x0 + nx * w0 * 0.38, y0 + ny * w0 * 0.38);
        ctx.quadraticCurveTo(cx1 + nx * (w0 + w1) * 0.22, cy1 + ny * (w0 + w1) * 0.22, x1 + nx * w1 * 0.3, y1 + ny * w1 * 0.3);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (snowTop && pal.hasSnow) {
        ctx.strokeStyle = pal.snowRim;
        ctx.lineWidth = Math.max(2, w0 * 0.34);
        ctx.beginPath();
        ctx.moveTo(x0, y0 - 2 * s);
        ctx.quadraticCurveTo(cx1, cy1 - 3 * s, x1, y1 - 2 * s);
        ctx.stroke();
      }
    };

    const drawCluster = (variantIdx, cx, cy, scaleX, scaleY, rotRad = 0, alpha = 1) => {
      const sp = this._foliageSprites[variantIdx % this._foliageSprites.length];
      if (!sp) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotRad);
      ctx.globalAlpha = alpha;
      const dw = sp.width * scaleX * s;
      const dh = sp.height * scaleY * s;
      ctx.drawImage(sp, -dw * 0.5, -dh * 0.54, dw, dh);
      ctx.restore();
    };

    drawCluster(0, -82 * s + swayPx * 0.7, -144 * s, 0.80, 0.75, -0.08 + windSway * 0.4, 0.92);
    drawCluster(1, 84 * s + swayPx * 0.7, -140 * s, 0.80, 0.75, 0.08 + windSway * 0.4, 0.92);
    drawCluster(2, 4 * s + swayPx * 0.85, -190 * s, 0.95, 0.86, windSway * 0.5, 0.94);

    if (effCount >= 8) {
      drawCluster(3, -124 * s + swayPx * 0.75, -162 * s, 0.74, 0.68, -0.14 + windSway * 0.45, 0.9);
      drawCluster(0, 126 * s + swayPx * 0.75, -158 * s, 0.74, 0.68, 0.14 + windSway * 0.45, 0.9);
    }

    drawTaperedLimb(-12 * s, -12 * s, 20 * s, -32 * s, 2 * s, -62 * s, 10 * s, 4.5 * s);
    drawTaperedLimb(-2 * s, -10 * s, 15 * s, -14 * s, 5 * s, -28 * s, 13 * s, 3.8 * s);
    drawTaperedLimb(12 * s, -12 * s, 20 * s, 34 * s, 3 * s, 66 * s, 11 * s, 4.5 * s);
    drawTaperedLimb(4 * s, -8 * s, 14 * s, 16 * s, 6 * s, 30 * s, 14 * s, 3.8 * s);

    drawTaperedLimb(0, 4 * s, 38 * s, -10 * s, -56 * s, -4 * s + swayPx * 0.25, -110 * s, 22 * s);

    const boughs = [
      { x0: -8 * s, y0: -86 * s, w0: 15 * s, cx: -62 * s, cy: -108 * s, x1: -120 * s + swayPx * 0.8, y1: -124 * s, w1: 4.8 * s },
      { x0: -6 * s, y0: -104 * s, w0: 13 * s, cx: -38 * s, cy: -146 * s, x1: -72 * s + swayPx, y1: -180 * s, w1: 4.2 * s },
      { x0: 4 * s, y0: -92 * s, w0: 15 * s, cx: 60 * s, cy: -112 * s, x1: 122 * s + swayPx * 0.85, y1: -122 * s, w1: 4.8 * s },
      { x0: 2 * s, y0: -106 * s, w0: 13 * s, cx: 36 * s, cy: -150 * s, x1: 68 * s + swayPx, y1: -182 * s, w1: 4.2 * s },
      { x0: -2 * s, y0: -108 * s, w0: 12 * s, cx: -6 * s, cy: -160 * s, x1: 6 * s + swayPx * 1.15, y1: -214 * s, w1: 4.0 * s }
    ];

    if (effCount >= 6) {
      boughs.push(
        { x0: -70 * s, y0: -112 * s, w0: 8 * s, cx: -112 * s, cy: -136 * s, x1: -154 * s + swayPx, y1: -146 * s, w1: 3.2 * s },
        { x0: 70 * s, y0: -110 * s, w0: 8 * s, cx: 112 * s, cy: -134 * s, x1: 156 * s + swayPx, y1: -142 * s, w1: 3.2 * s }
      );
    }

    boughs.forEach((b) => {
      drawTaperedLimb(b.x0, b.y0, b.w0, b.cx, b.cy, b.x1, b.y1, b.w1, true);
    });

    drawCluster(3, -114 * s + swayPx * 0.95, -134 * s, 0.78, 0.72, -0.12 + windSway * 0.65);
    drawCluster(1, 116 * s + swayPx * 0.95, -130 * s, 0.80, 0.72, 0.1 + windSway * 0.65);
    drawCluster(0, -60 * s + swayPx * 1.05, -182 * s, 0.88, 0.82, -0.05 + windSway * 0.7);
    drawCluster(2, 60 * s + swayPx * 1.05, -180 * s, 0.88, 0.82, 0.05 + windSway * 0.7);
    drawCluster(3, 2 * s + swayPx * 1.18, -218 * s, 0.98, 0.88, windSway * 0.8);
    drawCluster(1, -4 * s + swayPx * 1.0, -154 * s, 0.78, 0.70, windSway * 0.6);

    if (effCount >= 5) {
      drawCluster(2, -152 * s + swayPx, -148 * s, 0.70, 0.65, -0.16 + windSway * 0.7);
      drawCluster(0, 154 * s + swayPx, -144 * s, 0.70, 0.65, 0.16 + windSway * 0.7);
    }
    if (effCount >= 10) {
      drawCluster(1, -48 * s + swayPx * 1.2, -234 * s, 0.76, 0.68, -0.04 + windSway * 0.85);
      drawCluster(2, 52 * s + swayPx * 1.2, -232 * s, 0.76, 0.68, 0.04 + windSway * 0.85);
    }

    const lanterns = memories.filter((m) => m.subtype === 'lantern').slice(0, 11);
    const lanternAnchors = [
      { x: -98, y: -116 },
      { x: 96, y: -114 },
      { x: -46, y: -134 },
      { x: 52, y: -132 },
      { x: -144, y: -136 },
      { x: 144, y: -132 },
      { x: -22, y: -162 },
      { x: 26, y: -160 },
      { x: -78, y: -166 },
      { x: 80, y: -164 },
      { x: 0, y: -124 }
    ];

    lanterns.forEach((mem, idx) => {
      const anc = lanternAnchors[idx % lanternAnchors.length];
      const ax = anc.x * s + swayPx * 0.9;
      const ay = anc.y * s;
      const cordLen = (18 + (idx % 3) * 9) * s;
      const swing = Math.sin(this.time * 1.75 + idx * 1.4) * (4.5 + Math.abs(windSway) * 32);

      const lx = ax + swing;
      const ly = ay + cordLen;

      ctx.strokeStyle = 'rgba(255, 238, 205, 0.65)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(lx, ly);
      ctx.stroke();

      const glowR = 26 * Math.max(0.85, s * 0.72);
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, glowR);
      lg.addColorStop(0, 'rgba(255, 248, 220, 0.96)');
      lg.addColorStop(0.35, this.theme === 'biolum' ? 'rgba(255, 158, 100, 0.52)' : 'rgba(255, 179, 71, 0.48)');
      lg.addColorStop(1, 'rgba(255, 179, 71, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, glowR, 0, Math.PI * 2);
      ctx.fill();

      const lCol = this.theme === 'biolum' ? '#ff9e64' : '#ffb347';
      ctx.fillStyle = '#3b2b24';
      ctx.fillRect(lx - 5, ly - 8.5, 10, 2.2);
      ctx.fillRect(lx - 4, ly + 6.8, 8, 1.8);

      ctx.fillStyle = lCol;
      ctx.beginPath();
      ctx.roundRect(lx - 6, ly - 6.5, 12, 13.5, 5);
      ctx.fill();

      ctx.fillStyle = '#fffbe6';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 3.2, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      this.hitTargets.push({
        id: mem.id,
        kind: 'memory',
        x: baseX + lx,
        y: baseY + ly,
        r: 22,
        item: mem
      });
    });

    ctx.restore();
  }

  // Посаджені лілії та квіти розміщуються на зеленому лузі ліворуч від річки (не у воді!)
  _layoutMeadowPlants(w, h, horizonShift, parX) {
    const active = this.items.filter((it) => isPlantItem(it) && it.status === 'active');

    const meadowTop = h * 0.655 + horizonShift;
    const meadowH = h * 0.255;
    const count = Math.max(1, active.length);

    return active
      .map((item, idx) => {
        const depth = 0.16 + hashUnit(item.id, 22) * 0.72;
        const y = meadowTop + depth * meadowH;

        // Розраховуємо межу лівого берега річки на цій глибині, щоб квіти росли суто на лузі!
        const tRiver = Math.max(0, Math.min(1, (y - (h * 0.565 + horizonShift)) / (h * 0.45)));
        const riverEdge = this._getRiverEdges(tRiver, w, parX);
        const safeRightPx = Math.max(w * 0.34, riverEdge.left - 36);

        const slot = (idx + 0.5) / Math.max(count, 5);
        const jitter = (hashUnit(item.id, 11) - 0.5) * 0.08;
        const normX = Math.max(0.08, Math.min(0.92, (count <= 4 ? 0.16 + idx * 0.21 : slot) + jitter));
        const x = w * 0.06 + normX * (safeRightPx - w * 0.08);
        const compactLandscape = h < 480 && w > h ? 0.74 : 1;
        const scale = (0.84 + depth * 0.42) * compactLandscape;

        return { item, x, y, depth, scale };
      })
      .sort((a, b) => a.y - b.y);
  }

  // Охайні векторні пучки трави, сезонні деталі (пелюстки сакури / ромашки / осіннє листя) та наші лілії!
  _drawMeadowTuftsAndFlowers(ctx, w, h, pal, horizonShift, parX, wind) {
    const plants = this._layoutMeadowPlants(w, h, horizonShift, parX);

    // Зимові / сніжні проталини (тепер працюють і в Ілюстративній, і в Біолюмінесцентній темі!)
    if (pal.hasSnow) {
      plants.forEach(({ x, y, scale }) => {
        const thawR = 48 * scale;
        ctx.save();
        ctx.fillStyle = pal.snowShadow;
        ctx.beginPath();
        ctx.ellipse(x, y + 3, thawR * 1.2, thawR * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();

        const tg = ctx.createRadialGradient(x, y + 2, thawR * 0.15, x, y + 2, thawR * 1.08);
        tg.addColorStop(0, pal.thawLight);
        tg.addColorStop(0.6, pal.thawMid);
        tg.addColorStop(1, pal.thawDark);
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.ellipse(x, y + 2, thawR * 1.06, thawR * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    const startY = h * 0.625 + horizonShift;
    const spanY = h * 0.34;
    let plantCursor = 0;

    this.meadowTufts.forEach((tuft) => {
      const gy = startY + tuft.depth * spanY;

      while (plantCursor < plants.length && plants[plantCursor].y <= gy) {
        this._drawGardenFlower(ctx, plants[plantCursor++], wind);
      }

      if (gy > h + 18) return;

      // Перевіряємо, щоб пучок трави не заходив на піщаний пляж чи воду річки
      const tRiver = Math.max(0, Math.min(1, (gy - (h * 0.565 + horizonShift)) / (h * 0.45)));
      const riverEdge = this._getRiverEdges(tRiver, w, parX);
      const gx = tuft.nx * w - parX * (0.038 + tuft.depth * 0.02);
      if (gx > riverEdge.left - 28) return;

      if (pal.hasSnow) {
        const inThaw = plants.some(
          (p) => Math.hypot((gx - p.x) * 0.9, (gy - p.y) * 2.2) < 42 * p.scale
        );
        if (!inThaw) return;
      }

      const gust =
        Math.sin(gx * 0.007 - this.time * (1.8 + wind * 0.1) + tuft.phase) *
        (3.2 + wind * 0.42);
      const distPtr = Math.hypot(gx - this.pointer.px, gy - this.pointer.py);
      const bend =
        distPtr < 68 ? ((68 - distPtr) / 68) * (gx < this.pointer.px ? -12 : 12) : 0;
      const sway = gust + bend;

      // Охайний віялоподібний пучок із 3 плавних травинок (як на аніме-референсі річки!)
      const blades = [-1, 0, 1];
      blades.forEach((b) => {
        const bx = gx + b * 3.5;
        const bh = tuft.h * (b === 0 ? 1.08 : 0.84);
        const tipX = bx + b * (6 + tuft.depth * 4) + sway;
        const bw = 2.2 + tuft.depth * 1.4;

        ctx.fillStyle = b === 0 && !pal.isOvercast ? pal.tuftLight : pal.tuftDark;
        ctx.beginPath();
        ctx.moveTo(bx - bw * 0.5, gy);
        ctx.quadraticCurveTo(bx + (tipX - bx) * 0.35, gy - bh * 0.55, tipX, gy - bh);
        ctx.quadraticCurveTo(bx + (tipX - bx) * 0.4 + bw * 0.2, gy - bh * 0.5, bx + bw * 0.5, gy);
        ctx.closePath();
        ctx.fill();
      });

      // Сезонний акцент біля пучка (чітко відрізняє Весну, Літо та Осінь!)
      if (!pal.hasSnow && tuft.accentKind > 0) {
        const ax = gx + (tuft.accentKind === 1 ? -7 : 8);
        const ay = gy - 2;

        if (this.env.season === 'spring') {
          // Навесні: опалі рожеві пелюстки сакури та бузкові весняні квіточки!
          ctx.fillStyle = tuft.accentKind === 1 ? pal.flowerAccentA : pal.flowerAccentB;
          ctx.beginPath();
          ctx.ellipse(ax, ay, 3.6, 2.0, 0.3, 0, Math.PI * 2);
          ctx.ellipse(ax + 6, ay - tuft.h * 0.65 + sway * 0.4, 2.8, 2.8, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (this.env.season === 'summer') {
          // Влітку: білі ромашки з жовтою серединкою та золоті сонячні кульбабки!
          const fy = gy - tuft.h * 0.78;
          const fx = gx + sway * 0.7;
          ctx.fillStyle = tuft.accentKind === 1 ? pal.flowerAccentB : pal.flowerAccentA;
          ctx.beginPath();
          ctx.arc(fx, fy, 3.1 + tuft.depth * 1.1, 0, Math.PI * 2);
          ctx.fill();
          if (tuft.accentKind === 1) {
            ctx.fillStyle = '#ffb703';
            ctx.beginPath();
            ctx.arc(fx, fy, 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (this.env.season === 'autumn') {
          // Восени: червоно-золоте опале кленове листя на траві!
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(tuft.phase);
          ctx.fillStyle = tuft.accentKind === 1 ? pal.flowerAccentA : pal.flowerAccentB;
          ctx.beginPath();
          ctx.moveTo(-4.5, 0);
          ctx.quadraticCurveTo(0, -2.8, 4.5, 0);
          ctx.quadraticCurveTo(0, 2.8, -4.5, 0);
          ctx.fill();
          ctx.restore();
        }
      }
    });

    while (plantCursor < plants.length) {
      this._drawGardenFlower(ctx, plants[plantCursor++], wind);
    }
  }

  _drawGardenFlower(ctx, { item, x, y, scale }, wind) {
    const spec = getFlowerSpec(item);
    const sway = Math.sin(this.time * 1.85 + x * 0.03) * (3.4 + wind * 0.28) * scale;
    const isHovered = this.hoveredTarget && this.hoveredTarget.id === item.id;
    const petalPrimary = this.theme === 'biolum' ? spec.biolum : spec.primary;
    const canBlow = canUserBlowFlower(item, this.currentAuthor);
    const isUnread = !item.readAt;

    const stemH = (spec.id === 'water_lily' ? 30 : 54) * scale;
    const tipX = sway;
    const tipY = -stemH;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = 'rgba(8, 20, 14, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 15 * scale, 4.8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (canBlow || this.theme === 'biolum' || isHovered) {
      const auraPulse = 0.72 + 0.28 * Math.sin(this.time * 2.7 + x);
      const ag = ctx.createRadialGradient(tipX, tipY, 2, tipX, tipY, 34 * scale);
      ag.addColorStop(0, `${petalPrimary}66`);
      ag.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = ag;
      ctx.globalAlpha = auraPulse;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 34 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (spec.id === 'water_lily') {
      ctx.fillStyle = this.theme === 'biolum' ? '#16697a' : '#2d6e46';
      ctx.beginPath();
      ctx.ellipse(0, -10 * scale, 18 * scale, 6.5 * scale, 0, 0.2, Math.PI * 1.92);
      ctx.fill();
    }

    ctx.strokeStyle = this.theme === 'biolum' ? '#38b000' : '#2f6e38';
    ctx.lineWidth = 3.0 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(tipX * 0.45, -stemH * 0.55, tipX, tipY);
    ctx.stroke();

    if (spec.id !== 'water_lily') {
      const drawStemLeaf = (lx, ly, dir) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(dir * 0.55);
        ctx.fillStyle = this.theme === 'biolum' ? '#52b788' : '#468c46';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dir * 9.5 * scale, -5 * scale, dir * 17 * scale, -1 * scale);
        ctx.quadraticCurveTo(dir * 8 * scale, 4.5 * scale, 0, 0);
        ctx.fill();
        ctx.restore();
      };
      drawStemLeaf(tipX * 0.28, -stemH * 0.36, -1);
      drawStemLeaf(tipX * 0.48, -stemH * 0.54, 1);
    }

    ctx.save();
    ctx.translate(tipX, tipY);
    this._drawFlowerHeadBySpecies(ctx, spec.id, spec, petalPrimary, scale);
    ctx.restore();

    if (canBlow && isUnread) {
      const bob = Math.sin(this.time * 3.1 + x) * 3;
      ctx.fillStyle = '#fff9de';
      ctx.shadowColor = petalPrimary;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(tipX, tipY - 24 * scale + bob, 3.3 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.restore();

    this.hitTargets.push({
      id: item.id,
      kind: 'flower',
      x: x + tipX,
      y: y + tipY,
      r: 31 * scale,
      item
    });
  }

  _drawFlowerHeadBySpecies(ctx, subtype, spec, primary, scale) {
    if (subtype === 'white_lily' || subtype === 'pink_lily' || subtype === 'tiger_lily') {
      const tepals = 6;
      for (let i = 0; i < tepals; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / tepals + 0.25);
        ctx.fillStyle = i % 2 === 0 ? primary : spec.secondary;
        ctx.beginPath();
        ctx.moveTo(0, 2 * scale);
        ctx.bezierCurveTo(-6.8 * scale, -7 * scale, -6.2 * scale, -17 * scale, 0, -23 * scale);
        ctx.bezierCurveTo(6.2 * scale, -17 * scale, 6.8 * scale, -7 * scale, 0, 2 * scale);
        ctx.fill();

        ctx.strokeStyle = subtype === 'white_lily' ? '#d5e3f0' : '#fff5f8';
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 0.9 * scale;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -17 * scale);
        ctx.stroke();
        ctx.globalAlpha = 1;

        if (subtype === 'pink_lily' || subtype === 'tiger_lily') {
          ctx.fillStyle = subtype === 'tiger_lily' ? '#5c2a18' : '#a4133c';
          ctx.beginPath();
          ctx.arc(-1.8 * scale, -9 * scale, 0.9 * scale, 0, Math.PI * 2);
          ctx.arc(1.9 * scale, -11 * scale, 0.85 * scale, 0, Math.PI * 2);
          ctx.arc(0, -13.5 * scale, 0.85 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      for (let k = -2; k <= 2; k++) {
        const a = k * 0.42;
        const sx = Math.sin(a) * 9.5 * scale;
        const sy = -Math.cos(a) * 10.5 * scale;
        ctx.strokeStyle = '#fff3d6';
        ctx.lineWidth = 0.9 * scale;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        ctx.fillStyle = spec.core;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 2.0 * scale, 1.1 * scale, a, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (subtype === 'water_lily' || subtype === 'lotus') {
      const outerAngles = [-1.15, -0.72, -0.35, 0, 0.35, 0.72, 1.15];
      outerAngles.forEach((a, idx) => {
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = idx % 2 === 0 ? primary : spec.secondary;
        ctx.beginPath();
        ctx.moveTo(0, 3 * scale);
        ctx.quadraticCurveTo(-6.5 * scale, -7 * scale, 0, -19 * scale);
        ctx.quadraticCurveTo(6.5 * scale, -7 * scale, 0, 3 * scale);
        ctx.fill();
        ctx.restore();
      });
      ctx.fillStyle = spec.core;
      ctx.beginPath();
      ctx.arc(0, -1.5 * scale, 4.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (subtype === 'dandelion') {
      const puffR = 15 * scale;
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, puffR * 1.5);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      g.addColorStop(0.65, 'rgba(235, 245, 255, 0.48)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, puffR * 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 0.95;
      for (let i = 0; i < 20; i++) {
        const a = (Math.PI * 2 * i) / 20 + this.time * 0.06;
        const px = Math.cos(a) * puffR;
        const py = Math.sin(a) * puffR;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 1.6 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (subtype === 'lavender') {
      for (let i = 0; i < 7; i++) {
        const ly = -i * 5.0 * scale;
        const wSpread = (1 - i * 0.09) * 5.8 * scale;
        ctx.fillStyle = i % 2 === 0 ? primary : spec.secondary;
        ctx.beginPath();
        ctx.ellipse(-wSpread * 0.65, ly, 4.4 * scale, 2.9 * scale, -0.42, 0, Math.PI * 2);
        ctx.ellipse(wSpread * 0.65, ly, 4.4 * scale, 2.9 * scale, 0.42, 0, Math.PI * 2);
        ctx.ellipse(0, ly - 1.5 * scale, 4.0 * scale, 3.1 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (subtype === 'snowdrop') {
      ctx.rotate(0.28);
      ctx.fillStyle = spec.secondary;
      ctx.beginPath();
      ctx.ellipse(-5.2 * scale, 6 * scale, 4.3 * scale, 10.5 * scale, 0.36, 0, Math.PI * 2);
      ctx.ellipse(5.2 * scale, 6 * scale, 4.3 * scale, 10.5 * scale, -0.36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.ellipse(0, 7.2 * scale, 5.2 * scale, 11.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = spec.core;
      ctx.beginPath();
      ctx.arc(0, 11 * scale, 2.7 * scale, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (subtype === 'sunflower') {
      const petals = 16;
      for (let i = 0; i < petals; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / petals);
        ctx.fillStyle = i % 2 === 0 ? primary : spec.secondary;
        ctx.beginPath();
        ctx.moveTo(0, -4 * scale);
        ctx.quadraticCurveTo(-4.2 * scale, -13 * scale, 0, -21 * scale);
        ctx.quadraticCurveTo(4.2 * scale, -13 * scale, 0, -4 * scale);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = spec.core;
      ctx.beginPath();
      ctx.arc(0, 0, 7.8 * scale, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const rings = [
      { count: 8, dist: 9.5, r: 7.4, col: primary },
      { count: 6, dist: 5.5, r: 6.5, col: spec.secondary },
      { count: 4, dist: 2.5, r: 5.0, col: '#fff5f8' }
    ];
    rings.forEach((rg, rIdx) => {
      for (let i = 0; i < rg.count; i++) {
        const a = (Math.PI * 2 * i) / rg.count + rIdx * 0.45;
        ctx.fillStyle = rg.col;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rg.dist * scale, Math.sin(a) * rg.dist * 0.78 * scale, rg.r * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.arc(0, 0, 3.8 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawFireflies(ctx, w, h, pal, horizonShift, parX) {
    const fireflyMemories = this.items
      .filter((it) => it.type === 'memory' && it.subtype === 'firefly' && it.status !== 'deleted')
      .slice(0, 12);

    fireflyMemories.forEach((mem, idx) => {
      const seedA = hashUnit(mem.id, 3);
      const seedB = hashUnit(mem.id, 7);
      const fx =
        (0.08 + seedA * 0.50) * w +
        Math.sin(this.time * 0.9 + idx * 1.9) * 30 -
        parX * 0.05;
      const fy =
        (0.54 + seedB * 0.24) * h +
        horizonShift +
        Math.cos(this.time * 1.3 + idx * 2.3) * 16;

      const pulse = 0.65 + 0.35 * Math.sin(this.time * 3.8 + idx);
      const col = this.theme === 'biolum' ? '#80ffdb' : '#ffe66d';

      const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 20 * pulse);
      fg.addColorStop(0, '#ffffff');
      fg.addColorStop(0.35, col);
      fg.addColorStop(1, 'rgba(255, 230, 109, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 20 * pulse, 0, Math.PI * 2);
      ctx.fill();

      this.hitTargets.push({
        id: mem.id,
        kind: 'memory',
        x: fx,
        y: fy,
        r: 23,
        item: mem
      });
    });
  }

  _drawFlyingPetalsAndSparks(ctx, wind) {
    for (let i = this.flyingPetals.length - 1; i >= 0; i--) {
      const p = this.flyingPetals[i];
      p.wobble += 0.065;
      p.rot += p.rotSpeed;
      p.x += p.vx + wind * 0.10 + Math.sin(p.wobble) * 0.75;
      p.y += p.vy + Math.cos(p.wobble * 0.8) * 0.25;
      p.alpha -= 0.0042;

      if (p.alpha <= 0 || p.y < -50 || p.x > this.w + 50) {
        this.flyingPetals.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(p.scale, p.scale * (0.65 + 0.35 * Math.abs(Math.cos(p.wobble))));
      ctx.globalAlpha = Math.max(0, p.alpha);

      if (p.shape === 'pappus') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.lineTo(0, 0);
        for (let k = -2; k <= 2; k++) {
          ctx.moveTo(0, 0);
          ctx.lineTo(k * 2.4, -5.5);
        }
        ctx.stroke();
      } else if (p.shape === 'lily' || p.shape === 'water_lily' || p.shape === 'ray') {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.quadraticCurveTo(-5.2, 0, 0, -9);
        ctx.quadraticCurveTo(5.2, 0, 0, 7);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (let i = this.sparkBursts.length - 1; i >= 0; i--) {
      const sp = this.sparkBursts[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.025;
      sp.alpha -= 0.018;
      if (sp.alpha <= 0) {
        this.sparkBursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.alpha);
      ctx.fillStyle = sp.color;
      ctx.shadowColor = sp.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawNaturalWeatherEffects(ctx, w, h, pal, horizonShift, wind) {
    const cond = this.env.condition;

    if (cond === 'clear') {
      ctx.save();
      this.sunMotes.forEach((m) => {
        m.y -= 0.00022 * m.speed;
        m.x = (m.x + Math.sin(this.time * 0.6 + m.phase) * 0.00025 + 1) % 1;
        if (m.y < 0.12) m.y = 0.92;
        const tw = 0.35 + 0.65 * Math.sin(this.time * 1.8 + m.phase);
        ctx.fillStyle =
          this.theme === 'biolum'
            ? `rgba(144, 241, 239, ${tw * 0.65})`
            : `rgba(255, 247, 200, ${tw * 0.72})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h + horizonShift * 0.3, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    if (cond === 'fog') {
      ctx.save();
      this.fogRibbons.forEach((fr, idx) => {
        fr.offset = (fr.offset + fr.speed * (1 + wind * 0.08)) % (Math.PI * 2);
        const centerY = fr.yRatio * h + horizonShift * 0.75;
        const bandH = 75 + idx * 24;
        const fg = ctx.createLinearGradient(0, centerY - bandH, 0, centerY + bandH);
        const mistAlpha = pal.isDark ? 0.24 : 0.44;
        fg.addColorStop(0, 'rgba(236, 243, 250, 0)');
        fg.addColorStop(0.5, `rgba(236, 243, 250, ${mistAlpha})`);
        fg.addColorStop(1, 'rgba(236, 243, 250, 0)');
        ctx.fillStyle = fg;

        ctx.beginPath();
        ctx.moveTo(0, centerY - bandH);
        for (let x = 0; x <= w; x += 40) {
          const wy = Math.sin(x * 0.004 + fr.offset + idx) * fr.amp;
          ctx.lineTo(x, centerY - bandH * 0.4 + wy);
        }
        ctx.lineTo(w, centerY + bandH);
        ctx.lineTo(0, centerY + bandH);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    }

    if (cond === 'snow' || (this.env.season === 'winter' && cond !== 'rain' && cond !== 'clear' && cond !== 'cloudy')) {
      const count = cond === 'snow' ? this.weatherParticles.length : 26;
      ctx.save();
      for (let i = 0; i < count; i++) {
        const p = this.weatherParticles[i];
        p.y = (p.y + (0.0008 + p.z * 0.0015)) % 1;
        p.x = (p.x + (wind * 0.00018 + Math.sin(this.time * 1.1 + p.drift) * 0.00045) + 1) % 1;
        ctx.fillStyle = `rgba(255, 255, 255, ${0.45 + p.z * 0.45})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, 1.0 + p.z * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (cond === 'rain' || cond === 'storm') {
      ctx.save();
      ctx.strokeStyle = pal.isDark
        ? 'rgba(185, 218, 255, 0.42)'
        : 'rgba(225, 240, 255, 0.58)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      this.weatherParticles.forEach((p) => {
        p.y = (p.y + 0.016 * p.z) % 1;
        p.x = (p.x - wind * 0.00045 + 1) % 1;
        const rx = p.x * w;
        const ry = p.y * h;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + wind * 0.35, ry - 16 * p.z);
      });
      ctx.stroke();

      if (Math.random() < 0.45) {
        this.rainSplashes.push({
          x: Math.random() * w,
          y: (0.65 + Math.random() * 0.32) * h + horizonShift * 0.5,
          alpha: 0.75,
          r: 1.5
        });
      }
      for (let i = this.rainSplashes.length - 1; i >= 0; i--) {
        const sp = this.rainSplashes[i];
        sp.r += 0.35;
        sp.alpha -= 0.05;
        if (sp.alpha <= 0) {
          this.rainSplashes.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(230, 245, 255, ${sp.alpha})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (
      (this.env.season === 'spring' || this.env.season === 'autumn') &&
      !pal.hasSnow &&
      cond !== 'rain'
    ) {
      for (let i = 0; i < 20; i++) {
        const p = this.weatherParticles[i];
        p.y = (p.y + 0.00075 * p.z) % 1;
        p.x = (p.x + 0.00065 + wind * 0.00014) % 1;
        ctx.save();
        ctx.translate(p.x * w, p.y * h);
        ctx.rotate(this.time * 1.4 + p.drift);
        ctx.fillStyle =
          this.env.season === 'spring'
            ? this.theme === 'biolum' ? '#ff85b3' : '#ffd6e4'
            : this.theme === 'biolum' ? '#ff9e00' : '#e67828';
        ctx.globalAlpha = 0.84;
        ctx.beginPath();
        ctx.moveTo(-4.5, 0);
        ctx.quadraticCurveTo(0, -2.6, 4.5, 0);
        ctx.quadraticCurveTo(0, 2.6, -4.5, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }
}
