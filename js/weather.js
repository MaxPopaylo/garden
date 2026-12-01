// ============================================================================
// Погодний та астрономічний рушій (Open-Meteo API + фолбек на Львів)
// ============================================================================

import { DEFAULT_COORDS, STORAGE_KEYS, getSeasonFromDate } from './config.js';

// Haversine відстань у км (щоб розпізнати, чи координати у межах Львова)
function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Розрахунок фази Місяця (0 = молодик, 0.5 = повня, 1 = знову молодик)
export function getMoonPhase(date = new Date()) {
  const synodicMonth = 29.53058867;
  // Відомий молодик: 2000-01-06 18:14 UTC
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (date.getTime() - knownNewMoon) / 86400000;
  const phase = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth / synodicMonth;

  let label = 'Молодий Місяць';
  if (phase < 0.05 || phase > 0.95) label = 'Молодик';
  else if (phase < 0.22) label = 'Молодий серп';
  else if (phase < 0.28) label = 'Перша чверть';
  else if (phase < 0.46) label = 'Прибуваючий Місяць';
  else if (phase <= 0.54) label = 'Повня';
  else if (phase < 0.72) label = 'Спадаючий Місяць';
  else if (phase < 0.78) label = 'Остання чверть';
  else label = 'Старий серп';

  return { phase, label };
}

// Інтерпретація WMO weather_code з Open-Meteo
export function mapWeatherCode(code) {
  if (code === 0) return { condition: 'clear', label: 'Ясне небо', icon: '✨' };
  if (code === 1 || code === 2) return { condition: 'cloudy', label: 'Легкі хмари', icon: '⛅' };
  if (code === 3) return { condition: 'cloudy', label: 'Хмарно й затишно', icon: '☁️' };
  if (code === 45 || code === 48) return { condition: 'fog', label: 'М’який туман', icon: '🌫️' };
  if (code >= 51 && code <= 57) return { condition: 'rain', label: 'Тиха мряка', icon: '🌦️' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { condition: 'rain', label: 'Теплий дощ за вікном', icon: '🌧️' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { condition: 'snow', label: 'Тихий снігопад', icon: '🌨️' };
  }
  if (code >= 95) return { condition: 'storm', label: 'Грозове небо', icon: '⛈️' };
  return { condition: 'clear', label: 'Спокійне небо', icon: '🌿' };
}

// Розрахунок пори доби за точним часом сходу та заходу сонця
export function computeTimeOfDay(now = new Date(), sunriseIso = null, sunsetIso = null) {
  const mins = now.getHours() * 60 + now.getMinutes();
  let srMins = 7 * 60 + 30;
  let ssMins = 16 * 60 + 30;

  if (sunriseIso && sunsetIso) {
    const sr = new Date(sunriseIso);
    const ss = new Date(sunsetIso);
    if (!Number.isNaN(sr.getTime()) && !Number.isNaN(ss.getTime())) {
      srMins = sr.getHours() * 60 + sr.getMinutes();
      ssMins = ss.getHours() * 60 + ss.getMinutes();
    }
  }

  // Плавні переходи: світанок (-45..+40 хв від сходу), захід (-50..+15 хв), сутінки (+15..+65 хв)
  if (mins >= srMins - 45 && mins < srMins + 40) {
    return { period: 'dawn', label: 'Світанок' };
  }
  if (mins >= srMins + 40 && mins < ssMins - 50) {
    return { period: 'day', label: 'День' };
  }
  if (mins >= ssMins - 50 && mins < ssMins + 15) {
    return { period: 'sunset', label: 'Золотий захід' };
  }
  if (mins >= ssMins + 15 && mins < ssMins + 65) {
    return { period: 'dusk', label: 'Вечірні сутінки' };
  }
  return { period: 'night', label: 'Зоряна ніч' };
}

export class EnvironmentEngine {
  constructor(onChange) {
    this.onChange = onChange;
    this.coords = {
      lat: DEFAULT_COORDS.lat,
      lon: DEFAULT_COORDS.lon,
      city: DEFAULT_COORDS.city,
      isFallback: true
    };

    this.liveWeather = {
      temperature: 1,
      windSpeed: 8,
      cloudCover: 45,
      weatherCode: 71,
      condition: 'snow',
      weatherLabel: 'Зимове повітря',
      sunrise: null,
      sunset: null
    };

    // Опціональні ручні перемикачі для перегляду різних пір року/погоди
    this.overrides = {
      season: null,       // 'winter' | 'spring' | 'summer' | 'autumn' | null
      timeOfDay: null,    // 'dawn' | 'day' | 'sunset' | 'dusk' | 'night' | null
      condition: null     // 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | null
    };

    this._loadCached();
  }

  _loadCached() {
    try {
      const savedCoords = JSON.parse(localStorage.getItem(STORAGE_KEYS.COORDS) || 'null');
      if (savedCoords && typeof savedCoords.lat === 'number') {
        this.coords = savedCoords;
      }
      const savedWeather = JSON.parse(localStorage.getItem(STORAGE_KEYS.WEATHER) || 'null');
      if (savedWeather && savedWeather.data) {
        this.liveWeather = { ...this.liveWeather, ...savedWeather.data };
      }
    } catch (_) {
      // Ігноруємо помилки читання localStorage
    }
  }

  async init(customDefaultCoords = null) {
    if (customDefaultCoords?.lat && customDefaultCoords?.lon && this.coords.isFallback) {
      this.coords.lat = Number(customDefaultCoords.lat);
      this.coords.lon = Number(customDefaultCoords.lon);
    }

    // Спочатку одразу тягнемо погоду для поточних (або львівських) координат, щоб не чекати геолокації
    this.fetchWeather();

    // Делікатно пробуємо отримати геолокацію браузера; при відмові тихо залишаємо Львів
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lon = Number(pos.coords.longitude.toFixed(4));
          const nearLviv = distanceKm(lat, lon, DEFAULT_COORDS.lat, DEFAULT_COORDS.lon) < 28;
          this.coords = {
            lat,
            lon,
            city: nearLviv ? 'Львів' : 'Твоє небо',
            isFallback: false
          };
          try {
            localStorage.setItem(STORAGE_KEYS.COORDS, JSON.stringify(this.coords));
          } catch (_) {}
          this.fetchWeather();
        },
        () => {
          // Відмовлено або таймаут — тихий фолбек на Львів без жодних сповіщень
          this.coords = {
            lat: customDefaultCoords?.lat || DEFAULT_COORDS.lat,
            lon: customDefaultCoords?.lon || DEFAULT_COORDS.lon,
            city: DEFAULT_COORDS.city,
            isFallback: true
          };
          this._emit();
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 30 * 60 * 1000 }
      );
    }

    // Фонове оновлення кожні 30 хвилин
    this._timer = setInterval(() => this.fetchWeather(), 30 * 60 * 1000);
  }

  async fetchWeather() {
    const { lat, lon } = this.coords;
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,weather_code,wind_speed_10m,cloud_cover,is_day` +
      `&daily=sunrise,sunset&timezone=auto&forecast_days=1`;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Open-Meteo HTTP ' + res.status);
      const json = await res.json();
      const cur = json.current || {};
      const mapped = mapWeatherCode(cur.weather_code ?? 0);

      this.liveWeather = {
        temperature: Math.round(cur.temperature_2m ?? 2),
        windSpeed: cur.wind_speed_10m ?? 6,
        cloudCover: cur.cloud_cover ?? 30,
        weatherCode: cur.weather_code ?? 0,
        condition: mapped.condition,
        weatherLabel: mapped.label,
        weatherIcon: mapped.icon,
        sunrise: json.daily?.sunrise?.[0] || null,
        sunset: json.daily?.sunset?.[0] || null
      };

      try {
        localStorage.setItem(
          STORAGE_KEYS.WEATHER,
          JSON.stringify({ ts: Date.now(), data: this.liveWeather })
        );
      } catch (_) {}

      this._emit();
    } catch (_) {
      // Якщо офлайн — працюємо на закешованій або дефолтній погоді
      this._emit();
    }
  }

  setOverrides(partial) {
    this.overrides = { ...this.overrides, ...partial };
    this._emit();
  }

  resetOverrides() {
    this.overrides = { season: null, timeOfDay: null, condition: null };
    this._emit();
  }

  hasOverrides() {
    return Boolean(this.overrides.season || this.overrides.timeOfDay || this.overrides.condition);
  }

  getSnapshot(now = new Date()) {
    const liveTime = computeTimeOfDay(now, this.liveWeather.sunrise, this.liveWeather.sunset);
    const liveSeason = getSeasonFromDate(now);
    const moon = getMoonPhase(now);

    const season = this.overrides.season || liveSeason;
    const timeOfDay = this.overrides.timeOfDay || liveTime.period;
    const condition = this.overrides.condition || this.liveWeather.condition;

    const timeLabels = {
      dawn: 'Світанок',
      day: 'День',
      sunset: 'Золотий захід',
      dusk: 'Сутінки',
      night: 'Зоряна ніч'
    };

    const condLabels = {
      clear: 'Ясно',
      cloudy: 'Похмуро',
      fog: 'Туман',
      rain: 'Дощ',
      snow: 'Снігопад',
      storm: 'Гроза'
    };

    return {
      city: this.coords.city,
      isFallback: this.coords.isFallback,
      temperature: this.liveWeather.temperature,
      windSpeed: this.liveWeather.windSpeed,
      cloudCover: this.liveWeather.cloudCover,
      season,
      timeOfDay,
      timeLabel: timeLabels[timeOfDay] || liveTime.label,
      condition,
      weatherLabel: this.overrides.condition
        ? condLabels[condition]
        : this.liveWeather.weatherLabel,
      moonPhase: moon.phase,
      moonLabel: moon.label,
      isOverridden: this.hasOverrides()
    };
  }

  _emit() {
    if (typeof this.onChange === 'function') {
      this.onChange(this.getSnapshot());
    }
  }
}
