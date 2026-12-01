// ============================================================================
// Шар даних, режимів (Demo / Me / Kitty) та синхронізації з Google Таблицею
// ============================================================================

import { STORAGE_KEYS, createDemoDataset, canUserBlowFlower } from './config.js';

export const DEFAULT_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzMmjm0Y8ZKYRneqVYPQFcUN2T4--irES58jJ8WYUChq9iChZc93yeeXUWWQ7-otyA/exec';

function uid(prefix = 'g') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// Розпізнає параметр режиму з URL (?mode=Demo | ?mode=Me | ?mode=Kitty або ?Demo | ?Me | ?Kitty або #mode=...)
function parseModeFromLocation() {
  const checkVal = (raw) => {
    if (!raw) return null;
    const v = raw.trim().toLowerCase();
    if (v === 'demo') return 'demo';
    if (v === 'me' || v === 'max') return 'me';
    if (v === 'kitty' || v === 'her') return 'kitty';
    return null;
  };

  const searchParams = new URLSearchParams(window.location.search);
  const fromQuery = checkVal(searchParams.get('mode') || searchParams.get('role') || searchParams.get('who'));
  if (fromQuery) return fromQuery;

  // Підтримка короткого запису ?Demo, ?Me, ?Kitty
  for (const [k] of searchParams.entries()) {
    const bare = checkVal(k);
    if (bare) return bare;
  }

  if (window.location.hash && window.location.hash.length > 1) {
    const hashStr = window.location.hash.slice(1);
    const bareHash = checkVal(hashStr);
    if (bareHash) return bareHash;

    const hashParams = new URLSearchParams(hashStr);
    const fromHash = checkVal(hashParams.get('mode') || hashParams.get('author') || hashParams.get('who'));
    if (fromHash) return fromHash;
  }

  return null;
}

export class GardenStore {
  constructor(onUpdate) {
    this.onUpdate = onUpdate;
    this.auth = {
      apiUrl: DEFAULT_APPS_SCRIPT_URL || '',
      gardenKey: '',
      mode: 'demo',         // 'demo' | 'me' | 'kitty'
      demoTestAuthor: 'her' // У режимі Demo можна перемикати, за кого зараз тестуєш дії!
    };
    this.state = {
      isDemo: true,
      syncing: false,
      lastError: null,
      syncedAt: null,
      config: {
        gardenTitle: 'Наш Живий Сад',
        nameMax: 'Макс',
        nameHer: 'Киця',
        defaultLat: 49.8397,
        defaultLon: 24.0297
      },
      items: [],
      stars: []
    };

    this._initFromStorageAndUrl();
  }

  _initFromStorageAndUrl() {
    try {
      const savedAuth = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUTH) || 'null');
      if (savedAuth) {
        this.auth = {
          apiUrl: savedAuth.apiUrl || DEFAULT_APPS_SCRIPT_URL || '',
          gardenKey: savedAuth.gardenKey || '',
          mode: savedAuth.mode || 'demo',
          demoTestAuthor: savedAuth.demoTestAuthor || 'her'
        };
      }
    } catch (_) {}

    // 1. Зчитуємо секретні параметри api / key із #hash (і ховаємо #hash з адресного рядка)
    if (window.location.hash && window.location.hash.length > 1) {
      const hashParams = new URLSearchParams(window.location.hash.slice(1));
      let hashChanged = false;
      if (hashParams.get('api')) {
        this.auth.apiUrl = hashParams.get('api').trim();
        hashChanged = true;
      }
      if (hashParams.get('key')) {
        this.auth.gardenKey = hashParams.get('key').trim();
        hashChanged = true;
      }
      if (hashChanged && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }

    // 2. Визначаємо режим (Demo / Me / Kitty) з URL
    const urlMode = parseModeFromLocation();
    if (urlMode) {
      this.auth.mode = urlMode;
    }
    this._saveAuth();

    // 3. Якщо режим Demo — ЗАВЖДИ даємо повну пісочницю з демо-даними для тестів!
    if (this.isDemoMode()) {
      let loadedDemo = false;
      try {
        const cached = JSON.parse(localStorage.getItem(STORAGE_KEYS.CACHE + '_demo') || 'null');
        if (cached && Array.isArray(cached.items) && cached.items.length > 0) {
          this.state.isDemo = true;
          this.state.config = { ...this.state.config, ...(cached.config || {}) };
          this.state.items = cached.items;
          this.state.stars = cached.stars || [];
          loadedDemo = true;
        }
      } catch (_) {}

      if (!loadedDemo) {
        const demo = createDemoDataset();
        this.state.isDemo = true;
        this.state.config = demo.config;
        this.state.items = demo.items;
        this.state.stars = demo.stars;
        this._saveCache();
      }
      return;
    }

    // 4. Режими Me або Kitty: завантажуємо живий кеш таблиці (або демо, якщо таблицю ще не прив'язали)
    let loadedLive = false;
    try {
      const cached = JSON.parse(localStorage.getItem(STORAGE_KEYS.CACHE + '_live') || 'null');
      if (cached && Array.isArray(cached.items)) {
        this.state.isDemo = false;
        this.state.syncedAt = cached.syncedAt || null;
        this.state.config = { ...this.state.config, ...(cached.config || {}) };
        this.state.items = cached.items;
        this.state.stars = cached.stars || [];
        loadedLive = true;
      }
    } catch (_) {}

    if (!loadedLive) {
      if (this.isConnected()) {
        this.state.isDemo = false;
        this.state.items = [];
        this.state.stars = [];
      } else {
        const demo = createDemoDataset();
        this.state.isDemo = true;
        this.state.config = demo.config;
        this.state.items = demo.items;
        this.state.stars = demo.stars;
      }
    }
  }

  getMode() {
    return this.auth.mode || 'demo';
  }

  isDemoMode() {
    return this.getMode() === 'demo';
  }

  isConnected() {
    return Boolean(this.auth.apiUrl && this.auth.gardenKey);
  }

  // Повертає активного автора ('max' для Me, 'her' для Kitty, а в Demo — за кого зараз тестуєш!)
  getAuthor() {
    const mode = this.getMode();
    if (mode === 'me') return 'max';
    if (mode === 'kitty') return 'her';
    return this.auth.demoTestAuthor || 'her';
  }

  setDemoTestAuthor(author) {
    if (author === 'max' || author === 'her') {
      this.auth.demoTestAuthor = author;
      this._saveAuth();
      this._emit();
    }
  }

  getAuthorDisplayName(authorCode) {
    const code = authorCode || this.getAuthor();
    return code === 'max'
      ? (this.state.config.nameMax || 'Макс')
      : (this.state.config.nameHer || 'Киця');
  }

  setConnection({ apiUrl, gardenKey }) {
    if (typeof apiUrl === 'string') this.auth.apiUrl = apiUrl.trim();
    if (typeof gardenKey === 'string') this.auth.gardenKey = gardenKey.trim();
    this._saveAuth();
    this._emit();
    if (this.isConnected() && !this.isDemoMode()) {
      return this.sync();
    }
    return Promise.resolve();
  }

  resetDemoFresh() {
    const demo = createDemoDataset();
    this.state.isDemo = true;
    this.state.config = demo.config;
    this.state.items = demo.items;
    this.state.stars = demo.stars;
    this._saveCache();
    this._emit();
  }

  // Генерація 3 готових посилань: Demo, Me та Kitty!
  buildPersonalLinks() {
    const base = window.location.origin + window.location.pathname;
    const includeApi = !DEFAULT_APPS_SCRIPT_URL && this.auth.apiUrl;

    const makeLink = (modeParam) => {
      const url = `${base}?mode=${modeParam}`;
      if (modeParam === 'Demo') return url;
      const hash = new URLSearchParams();
      if (includeApi) hash.set('api', this.auth.apiUrl);
      if (this.auth.gardenKey) hash.set('key', this.auth.gardenKey);
      const hStr = hash.toString();
      return hStr ? `${url}#${hStr}` : url;
    };

    return {
      demoLink: makeLink('Demo'),
      meLink: makeLink('Me'),
      kittyLink: makeLink('Kitty')
    };
  }

  // Ручна або автоматична синхронізація з Google Таблицею
  async sync() {
    if (!this.isConnected()) {
      this._emit();
      return { ok: false, reason: 'not_connected' };
    }

    this.state.syncing = true;
    this.state.lastError = null;
    this._emit();

    try {
      const url = new URL(this.auth.apiUrl);
      url.searchParams.set('action', 'sync');
      url.searchParams.set('key', this.auth.gardenKey);
      url.searchParams.set('_t', String(Date.now()));

      const res = await fetch(url.toString(), { method: 'GET', redirect: 'follow' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (!data.ok) {
        throw new Error(data.error || 'Невірний ключ саду або помилка скрипта');
      }

      if (!this.isDemoMode()) {
        this.state.isDemo = false;
        this.state.syncedAt = new Date().toISOString();
        this.state.config = { ...this.state.config, ...(data.config || {}) };
        this.state.items = Array.isArray(data.items) ? data.items : [];
        this.state.stars = Array.isArray(data.stars) ? data.stars : [];
        this._saveCache();
      }
      return { ok: true };
    } catch (err) {
      this.state.lastError = err.message || 'Не вдалося з’єднатися з таблицею';
      return { ok: false, error: this.state.lastError };
    } finally {
      this.state.syncing = false;
      this._emit();
    }
  }

  async _postAction(action, payload) {
    // У режимі Demo ніколи не засмічуємо реальну Google Таблицю тестовими кліками!
    if (this.isDemoMode() || !this.isConnected()) return { ok: true, demo: true };
    try {
      const res = await fetch(this.auth.apiUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          key: this.auth.gardenKey,
          action,
          ...payload
        })
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || 'Помилка запису');
      return json;
    } catch (err) {
      this.state.lastError = err.message;
      this._emit();
      return { ok: false, error: err.message };
    }
  }

  async addItem({ type, subtype, title = '', message = '', eventDate = '', imageUrl = '', authorOverride = null }) {
    const nowIso = new Date().toISOString();
    const author = this.isDemoMode() && authorOverride ? authorOverride : this.getAuthor();
    const item = {
      id: uid(type),
      type,
      subtype: subtype || 'white_lily',
      author,
      title: title.trim(),
      message: message.trim(),
      createdAt: nowIso,
      unlockAt: '',
      eventDate: type === 'memory' ? (eventDate || nowIso.slice(0, 10)) : '',
      imageUrl: imageUrl ? imageUrl.trim() : '',
      status: 'active',
      readAt: type === 'memory' ? nowIso : '',
      touchedAt: ''
    };

    this.state.items.unshift(item);
    this._saveCache();
    this._emit();

    await this._postAction('addItem', { item });
    return item;
  }

  async addStar({ title, date, description = '', authorOverride = null }) {
    const count = this.state.stars.length;
    const skyX = Number((0.12 + ((count * 0.19 + Math.random() * 0.06) % 0.76)).toFixed(3));
    const skyY = Number((0.10 + ((count * 0.11 + Math.random() * 0.05) % 0.24)).toFixed(3));
    const author = this.isDemoMode() && authorOverride ? authorOverride : this.getAuthor();

    const star = {
      id: uid('star'),
      title: title.trim(),
      date: date || new Date().toISOString().slice(0, 10),
      description: description.trim(),
      author,
      skyX,
      skyY
    };

    this.state.stars.push(star);
    this._saveCache();
    this._emit();

    await this._postAction('addStar', { star });
    return star;
  }

  async markRead(itemId) {
    const item = this.state.items.find((x) => x.id === itemId);
    if (!item || item.readAt) return;
    item.readAt = new Date().toISOString();
    this._saveCache();
    this._emit();
    await this._postAction('updateItem', { id: itemId, fields: { readAt: item.readAt } });
  }

  async blowFlowerPetals(itemId) {
    const item = this.state.items.find((x) => x.id === itemId);
    if (!item) return { ok: false, reason: 'not_found' };
    if (!canUserBlowFlower(item, this.getAuthor())) {
      return { ok: false, reason: 'own_flower' };
    }

    const nowIso = new Date().toISOString();
    if (!item.readAt) item.readAt = nowIso;
    item.touchedAt = nowIso;
    item.status = 'puffed';
    this._saveCache();
    this._emit();

    await this._postAction('updateItem', {
      id: itemId,
      fields: { status: 'puffed', readAt: item.readAt, touchedAt: item.touchedAt }
    });
    return { ok: true, item };
  }

  async updateNames({ gardenTitle, nameMax, nameHer }) {
    if (gardenTitle) this.state.config.gardenTitle = gardenTitle.trim();
    if (nameMax) this.state.config.nameMax = nameMax.trim();
    if (nameHer) this.state.config.nameHer = nameHer.trim();
    this._saveCache();
    this._emit();
    await this._postAction('updateConfig', {
      config: {
        gardenTitle: this.state.config.gardenTitle,
        nameMax: this.state.config.nameMax,
        nameHer: this.state.config.nameHer
      }
    });
  }

  _saveAuth() {
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(this.auth));
    } catch (_) {}
  }

  _saveCache() {
    try {
      const suffix = this.isDemoMode() ? '_demo' : '_live';
      localStorage.setItem(
        STORAGE_KEYS.CACHE + suffix,
        JSON.stringify({
          isDemo: this.state.isDemo,
          syncedAt: this.state.syncedAt,
          config: this.state.config,
          items: this.state.items,
          stars: this.state.stars
        })
      );
    } catch (_) {}
  }

  _emit() {
    if (typeof this.onUpdate === 'function') {
      this.onUpdate(this.state);
    }
  }
}
