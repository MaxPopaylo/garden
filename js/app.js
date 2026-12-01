// ============================================================================
// Головний контролер «Живого Саду на двох»
//   - Режими URL: ?mode=Demo | ?mode=Me | ?mode=Kitty
//   - У Me / Kitty немає кнопки налаштувань — лише кнопка синхронізації з таблицею
//   - Звук прибрано повністю; перемикач візуального стилю — лише на кнопці зверху справа
//   - У нижньому доці рівно 2 кнопки: «Гербарій» та «Посадити»
// ============================================================================

import {
  STORAGE_KEYS,
  FLOWER_TYPES,
  MEMORY_TYPES,
  SEASONS,
  getFlowerSpec,
  isPlantItem,
  canUserBlowFlower,
  getTreeStageInfo,
  getSeasonArchiveLabel
} from './config.js';
import { EnvironmentEngine } from './weather.js';
import { GardenStore } from './api.js?v=7';
import { renderPressedFlowerSVG } from './botany.js';
import { GardenRenderer } from './renderer.js?v=7';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateNice(isoOrDate) {
  if (!isoOrDate) return '';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function formatDateShort(isoOrDate) {
  if (!isoOrDate) return '';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

let prefs = { theme: 'ghibli' };
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.PREFS) || 'null');
  if (saved?.theme) prefs = { ...prefs, ...saved };
} catch (_) {}

const canvas = document.getElementById('gardenCanvas');

let selectedPlantKind = 'flower';
let selectedFlowerSpecies = 'white_lily';
let selectedMemorySubtype = 'lantern';
let demoPlantAuthor = 'max';
let demoTreeStageOverride = null;

let currentBookTab = 'flowers';
let currentSpreadIdx = 0;
let toastTimer = null;

function showWhisper(text, duration = 3400) {
  const el = document.getElementById('whisperToast');
  el.textContent = text;
  el.classList.add('visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), duration);
}

const renderer = new GardenRenderer(canvas, {
  onSelectTarget: (target) => {
    if (target.kind === 'star') {
      openStarCard(target.star);
    } else if (target.item) {
      openItemCard(target.item.id);
    }
  },
  onBlowFlower: async (item) => {
    const res = await store.blowFlowerPetals(item.id);
    if (res.ok) {
      showWhisper('Пелюстки розлетілися за вітром, а послання збережено в Книзі-Гербарії ✨');
      setTimeout(() => openItemCard(item.id, true), 700);
    }
  },
  onTriedBlowOwnFlower: (item) => {
    const recipient = store.getAuthorDisplayName(item.author === 'max' ? 'her' : 'max');
    showWhisper(`Цю квітку посаджено тобою — роздути її пелюстки може лише ${recipient} 💛`);
  },
  onSkyFocusChange: (lookingUp) => {
    updateSkyButtonUI(lookingUp);
  },
  onEasterEgg: () => {
    showWhisper('Ти знайшла таємне сузір’я кохання 💗');
  }
});

const envEngine = new EnvironmentEngine((snapshot) => {
  renderer.setData({ env: snapshot });
  updateTopWeatherUI(snapshot);
});

const store = new GardenStore((state) => {
  renderer.setData({
    items: state.items,
    stars: state.stars,
    author: store.getAuthor()
  });
  document.title = state.config.gardenTitle || 'Наш Живий Сад';
  updateModeAndHeaderUI();
});

function applyTheme(theme, announce = false) {
  const clean = theme === 'biolum' ? 'biolum' : 'ghibli';
  prefs.theme = clean;
  document.documentElement.setAttribute('data-theme', clean);
  renderer.setTheme(clean);
  document.getElementById('metaThemeColor').setAttribute(
    'content',
    clean === 'biolum' ? '#070d21' : '#19284f'
  );

  try {
    localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(prefs));
  } catch (_) {}

  if (announce) {
    showWhisper(
      clean === 'ghibli'
        ? '🎨 Візуальний стиль: Аніме-сад'
        : '✨ Візуальний стиль: Біолюмінесцентна ніч'
    );
  }
}

function updateSkyButtonUI(lookingUp) {
  document.getElementById('skyToggleIcon').textContent = lookingUp ? '🌿' : '✨';
  document.getElementById('skyToggleText').textContent = lookingUp ? 'У сад' : 'Зорі';
}

function updateTopWeatherUI(snap) {
  const seasonMeta = SEASONS[snap.season] || SEASONS.winter;
  const tempStr =
    typeof snap.temperature === 'number'
      ? `${snap.temperature > 0 ? '+' : ''}${snap.temperature}°`
      : '';
  const modePrefix = store.isDemoMode() ? 'Demo · ' : '';
  document.getElementById('weatherSummary').textContent =
    `${seasonMeta.emoji} ${modePrefix}${snap.city} ${tempStr} · ${snap.weatherLabel}`;

  const detailsEl = document.getElementById('atmoLiveDetails');
  if (detailsEl) {
    const memCount = store.state.items.filter((it) => it.type === 'memory' && it.status !== 'deleted').length;
    const treeStage = getTreeStageInfo(memCount, demoTreeStageOverride);
    detailsEl.innerHTML =
      `<strong>${esc(snap.city)}</strong>${snap.isFallback ? ' (за замовчуванням)' : ''} · ` +
      `${esc(seasonMeta.name)} · ${esc(snap.timeLabel)}<br>` +
      `Погода: ${esc(snap.weatherLabel)}, вітер ${Math.round(snap.windSpeed)} км/год · Місяць: ${esc(snap.moonLabel)}<br>` +
      `🌳 Наше Дерево: <strong>${esc(treeStage.label)}</strong> (${memCount} спогадів · ${store.state.stars.length} зірок)`;
  }
}

function updateModeAndHeaderUI() {
  const isDemo = store.isDemoMode();
  const dot = document.getElementById('syncDot');
  const reloadSvg = document.getElementById('reloadSvgIcon');

  dot.classList.toggle('syncing', store.state.syncing);
  dot.classList.toggle('demo', isDemo && !store.state.syncing);
  if (reloadSvg) reloadSvg.classList.toggle('spinning', store.state.syncing);

  // Кнопка налаштувань (⚙️) показується ЛИШЕ в режимі Demo!
  // У режимах Me та Kitty показується чиста кнопка синхронізації (🔄)!
  document.getElementById('btnSettings').classList.toggle('hidden', !isDemo);
  document.getElementById('btnReloadSync').classList.toggle('hidden', isDemo);
  document.getElementById('demoTreeStageBlock').classList.toggle('hidden', !isDemo);
  document.getElementById('demoPlantAuthorGroup').classList.toggle('hidden', !isDemo);

  const activeAuthor = store.getAuthor();
  const nameHer = store.getAuthorDisplayName('her');
  const nameMax = store.getAuthorDisplayName('max');

  if (isDemo) {
    document.getElementById('roleBtnHer').textContent = `💛 За неї (${nameHer})`;
    document.getElementById('roleBtnMax').textContent = `🌿 За мене (${nameMax})`;
    document.getElementById('roleBtnHer').classList.toggle('active', activeAuthor === 'her');
    document.getElementById('roleBtnMax').classList.toggle('active', activeAuthor === 'max');

    document.getElementById('demoPlantMeBtn').textContent = `🌿 Від ${nameMax}`;
    document.getElementById('demoPlantKittyBtn').textContent = `💛 Від ${nameHer}`;
    document.getElementById('demoPlantMeBtn').classList.toggle('active', demoPlantAuthor === 'max');
    document.getElementById('demoPlantKittyBtn').classList.toggle('active', demoPlantAuthor === 'her');

    document.getElementById('plantAuthorBadge').textContent =
      `Режим Demo · зараз дивишся як ${store.getAuthorDisplayName(activeAuthor)}`;
  } else {
    const otherCode = activeAuthor === 'max' ? 'her' : 'max';
    document.getElementById('plantAuthorBadge').textContent =
      `Від ${store.getAuthorDisplayName(activeAuthor)} для ${store.getAuthorDisplayName(otherCode)}`;
  }
}

// ============================================================================
// Модальні вікна
// ============================================================================
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => closeModal(btn.dataset.close));
});

document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal(backdrop.id);
  });
});

// ============================================================================
// Картка читання квітки / спогаду / зірки
// ============================================================================
function openItemCard(itemId, justBlown = false) {
  const item = store.state.items.find((x) => x.id === itemId);
  if (!item) return;

  if (!item.readAt && item.author !== store.getAuthor()) {
    store.markRead(item.id);
  }

  const fromName = store.getAuthorDisplayName(item.author);
  const body = document.getElementById('readModalBody');

  let badgeText = '';
  let defaultTitle = '';

  if (isPlantItem(item)) {
    const spec = getFlowerSpec(item);
    badgeText =
      justBlown || item.status === 'puffed'
        ? `🌬️ ${spec.name} · засушена в Гербарії`
        : `${spec.emoji} ${spec.name}`;
    defaultTitle = 'Теплі слова у квітці';
  } else {
    const memSpec = MEMORY_TYPES[item.subtype] || MEMORY_TYPES.lantern;
    badgeText = `${memSpec.emoji} ${memSpec.name}`;
    defaultTitle = 'Спільний спогад';
  }

  const dateToShow =
    item.type === 'memory'
      ? formatDateNice(item.eventDate || item.createdAt)
      : formatDateNice(item.createdAt);

  const photoHtml = item.imageUrl
    ? `<img src="${esc(item.imageUrl)}" alt="Фото спогаду" class="letter-photo" loading="lazy">`
    : '';

  const canBlow = canUserBlowFlower(item, store.getAuthor());
  const isOwnActiveFlower = isPlantItem(item) && item.status === 'active' && !canBlow;

  let actionAreaHtml = '';
  if (canBlow) {
    actionAreaHtml = `
      <button type="button" class="action-btn" id="btnBlowFromCard">
        🌬️ Провести подихом і роздути пелюстки в небо
      </button>
    `;
  } else if (isOwnActiveFlower) {
    const otherName = store.getAuthorDisplayName(item.author === 'max' ? 'her' : 'max');
    actionAreaHtml = `
      <div class="own-flower-note">
        🌱 Цю квітку посаджено тобою для <strong>${esc(otherName)}</strong> — тільки отримувач може роздути її пелюстки пальчиком.
      </div>
    `;
  }

  body.innerHTML = `
    <div class="letter-badge">${esc(badgeText)}</div>
    <h3 class="letter-title">${esc(item.title || defaultTitle)}</h3>
    ${photoHtml}
    <div class="letter-message">${esc(item.message)}</div>
    <div class="letter-footer">
      <span>Від: <strong>${esc(fromName)}</strong></span>
      <span>${esc(dateToShow)}</span>
    </div>
    ${actionAreaHtml}
  `;

  if (canBlow) {
    document.getElementById('btnBlowFromCard').addEventListener('click', async () => {
      closeModal('readModal');
      renderer.triggerPetalBlow(item);
      await store.blowFlowerPetals(item.id);
      if (!document.getElementById('herbariumModal').classList.contains('hidden')) {
        renderHerbariumBook();
      }
      showWhisper('Пелюстки полетіли за вітром, а квітка збережена на сторінках Гербарію ✨');
    });
  }

  openModal('readModal');
}

function openStarCard(star) {
  const fromName = store.getAuthorDisplayName(star.author);
  const body = document.getElementById('readModalBody');
  body.innerHTML = `
    <div class="letter-badge">⭐ Незгасна Зірка важливої дати</div>
    <h3 class="letter-title">${esc(star.title)}</h3>
    <div class="letter-message">${esc(star.description || 'Важлива мить, що світить над нашим садом завжди.')}</div>
    <div class="letter-footer">
      <span>Дата події: <strong>${esc(formatDateNice(star.date))}</strong></span>
      <span>Запалив(ла): ${esc(fromName)}</span>
    </div>
  `;
  openModal('readModal');
}

// ============================================================================
// Справжня розгорнута Книга-Гербарій
// ============================================================================
function renderHerbariumBook() {
  const leftEl = document.getElementById('bookPageLeft');
  const rightEl = document.getElementById('bookPageRight');
  const indicatorEl = document.getElementById('bookSpreadIndicator');
  const prevBtn = document.getElementById('btnPrevSpread');
  const nextBtn = document.getElementById('btnNextSpread');

  document.querySelectorAll('#bookRibbons .ribbon-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.booktab === currentBookTab);
  });

  if (currentBookTab === 'flowers') {
    const flowers = store.state.items.filter(
      (it) => isPlantItem(it) && it.status !== 'deleted'
    );
    const perPage = 2;
    const perSpread = perPage * 2;
    const totalSpreads = Math.max(1, Math.ceil(flowers.length / perSpread));
    currentSpreadIdx = Math.max(0, Math.min(currentSpreadIdx, totalSpreads - 1));

    const leftSlice = flowers.slice(currentSpreadIdx * perSpread, currentSpreadIdx * perSpread + perPage);
    const rightSlice = flowers.slice(currentSpreadIdx * perSpread + perPage, (currentSpreadIdx + 1) * perSpread);

    const buildFlowerPage = (slice, pageNumber) => {
      const seasonHeading = slice[0] ? getSeasonArchiveLabel(slice[0].createdAt) : 'Ботанічний альбом';
      if (!slice.length) {
        return `
          <div class="page-header">
            <span class="page-chapter">${esc(seasonHeading)}</span>
            <span class="page-num">${pageNumber}</span>
          </div>
          <div class="book-empty-page">Чиста сторінка чекає нових засушених лілій та квітів...</div>
        `;
      }

      return `
        <div class="page-header">
          <span class="page-chapter">${esc(seasonHeading)}</span>
          <span class="page-num">${pageNumber}</span>
        </div>
        <div class="specimen-grid">
          ${slice
            .map((it) => {
              const spec = getFlowerSpec(it);
              const isBlown = it.status === 'puffed' || it.status === 'herbarium';
              const tag = isBlown ? '🌬️ пелюстки в небі' : '🌿 у саду';
              return `
                <article class="specimen-card" data-book-item="${esc(it.id)}" title="Натисни, щоб прочитати слова в цій квітці">
                  <span class="specimen-status-tag">${tag}</span>
                  ${renderPressedFlowerSVG(it)}
                  <div class="specimen-title">${esc(it.title || spec.name)}</div>
                  <div class="specimen-meta">
                    від ${esc(store.getAuthorDisplayName(it.author))} · ${esc(formatDateShort(it.createdAt))}
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;
    };

    leftEl.innerHTML = buildFlowerPage(leftSlice, currentSpreadIdx * 2 + 1);
    rightEl.innerHTML = buildFlowerPage(rightSlice, currentSpreadIdx * 2 + 2);
    indicatorEl.textContent = `Сторінки ${currentSpreadIdx * 2 + 1}–${currentSpreadIdx * 2 + 2} із ${totalSpreads * 2}`;
    prevBtn.disabled = currentSpreadIdx === 0;
    nextBtn.disabled = currentSpreadIdx >= totalSpreads - 1;
  } else if (currentBookTab === 'memories') {
    const memories = store.state.items.filter((it) => it.type === 'memory' && it.status !== 'deleted');
    const treeStage = getTreeStageInfo(memories.length);
    const perPage = 3;
    const perSpread = perPage * 2;
    const totalSpreads = Math.max(1, Math.ceil(memories.length / perSpread));
    currentSpreadIdx = Math.max(0, Math.min(currentSpreadIdx, totalSpreads - 1));

    const leftSlice = memories.slice(currentSpreadIdx * perSpread, currentSpreadIdx * perSpread + perPage);
    const rightSlice = memories.slice(currentSpreadIdx * perSpread + perPage, (currentSpreadIdx + 1) * perSpread);

    const buildMemPage = (slice, pageNumber, isFirstPage) => {
      const heading = slice[0]
        ? getSeasonArchiveLabel(slice[0].eventDate || slice[0].createdAt)
        : 'Хроніка нашого Дерева';
      const bannerHtml = isFirstPage
        ? `<div class="tree-growth-banner">
             🌳 <strong>${esc(treeStage.label)}</strong>: у корінні й гілках уже живе <strong>${memories.length}</strong> наших спогадів!
           </div>`
        : '';

      if (!slice.length) {
        return `
          <div class="page-header">
            <span class="page-chapter">${esc(heading)}</span>
            <span class="page-num">${pageNumber}</span>
          </div>
          ${bannerHtml}
          <div class="book-empty-page">Місце для наступних теплих історій...</div>
        `;
      }

      return `
        <div class="page-header">
          <span class="page-chapter">${esc(heading)}</span>
          <span class="page-num">${pageNumber}</span>
        </div>
        ${bannerHtml}
        <div class="book-notes-list">
          ${slice
            .map((it) => {
              const mSpec = MEMORY_TYPES[it.subtype] || MEMORY_TYPES.lantern;
              return `
                <article class="book-memory-card" data-book-item="${esc(it.id)}">
                  <h4>${mSpec.emoji} ${esc(it.title || 'Спогад')}</h4>
                  <p>${esc(it.message)}</p>
                  <div class="book-memory-meta">
                    <span>${esc(store.getAuthorDisplayName(it.author))}</span>
                    <span>${esc(formatDateNice(it.eventDate || it.createdAt))}</span>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;
    };

    leftEl.innerHTML = buildMemPage(leftSlice, currentSpreadIdx * 2 + 1, currentSpreadIdx === 0);
    rightEl.innerHTML = buildMemPage(rightSlice, currentSpreadIdx * 2 + 2, false);
    indicatorEl.textContent = `Сторінки ${currentSpreadIdx * 2 + 1}–${currentSpreadIdx * 2 + 2} із ${totalSpreads * 2}`;
    prevBtn.disabled = currentSpreadIdx === 0;
    nextBtn.disabled = currentSpreadIdx >= totalSpreads - 1;
  } else {
    const stars = [...store.state.stars].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const perPage = 3;
    const perSpread = perPage * 2;
    const totalSpreads = Math.max(1, Math.ceil(stars.length / perSpread));
    currentSpreadIdx = Math.max(0, Math.min(currentSpreadIdx, totalSpreads - 1));

    const leftSlice = stars.slice(currentSpreadIdx * perSpread, currentSpreadIdx * perSpread + perPage);
    const rightSlice = stars.slice(currentSpreadIdx * perSpread + perPage, (currentSpreadIdx + 1) * perSpread);

    const buildStarPage = (slice, pageNumber) => {
      if (!slice.length) {
        return `
          <div class="page-header">
            <span class="page-chapter">Зоряний атлас дат</span>
            <span class="page-num">${pageNumber}</span>
          </div>
          <div class="book-empty-page">Нові сузір’я важливих дат з’являться тут...</div>
        `;
      }

      return `
        <div class="page-header">
          <span class="page-chapter">Зоряний атлас дат</span>
          <span class="page-num">${pageNumber}</span>
        </div>
        <div class="book-notes-list">
          ${slice
            .map(
              (st) => `
            <article class="book-memory-card" data-book-star="${esc(st.id)}">
              <h4>⭐ ${esc(st.title)}</h4>
              <p>${esc(st.description)}</p>
              <div class="book-memory-meta">
                <span>Запалив(ла): ${esc(store.getAuthorDisplayName(st.author))}</span>
                <span>${esc(formatDateNice(st.date))}</span>
              </div>
            </article>`
            )
            .join('')}
        </div>
      `;
    };

    leftEl.innerHTML = buildStarPage(leftSlice, currentSpreadIdx * 2 + 1);
    rightEl.innerHTML = buildStarPage(rightSlice, currentSpreadIdx * 2 + 2);
    indicatorEl.textContent = `Сторінки ${currentSpreadIdx * 2 + 1}–${currentSpreadIdx * 2 + 2} із ${totalSpreads * 2}`;
    prevBtn.disabled = currentSpreadIdx === 0;
    nextBtn.disabled = currentSpreadIdx >= totalSpreads - 1;
  }

  document.querySelectorAll('#bookSpread [data-book-item]').forEach((el) => {
    el.addEventListener('click', () => openItemCard(el.dataset.bookItem));
  });
  document.querySelectorAll('#bookSpread [data-book-star]').forEach((el) => {
    el.addEventListener('click', () => {
      const st = store.state.stars.find((s) => s.id === el.dataset.bookStar);
      if (st) openStarCard(st);
    });
  });
}

document.querySelectorAll('#bookRibbons .ribbon-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    currentBookTab = tab.dataset.booktab;
    currentSpreadIdx = 0;
    renderHerbariumBook();
  });
});

document.getElementById('btnPrevSpread').addEventListener('click', () => {
  if (currentSpreadIdx > 0) {
    currentSpreadIdx--;
    renderHerbariumBook();
  }
});

document.getElementById('btnNextSpread').addEventListener('click', () => {
  currentSpreadIdx++;
  renderHerbariumBook();
});

// ============================================================================
// Посадка квітки, спогаду чи зірки
// ============================================================================
function renderPlantChoices() {
  const flowerGrid = document.getElementById('flowerSpeciesGrid');
  flowerGrid.innerHTML = Object.values(FLOWER_TYPES)
    .map(
      (f) => `
      <button type="button" class="choice-item compact-choice ${f.id === selectedFlowerSpecies ? 'active' : ''}" data-species="${f.id}">
        <span class="choice-emoji">${f.emoji}</span>
        <strong class="choice-name">${esc(f.name)}</strong>
      </button>`
    )
    .join('');

  flowerGrid.querySelectorAll('[data-species]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedFlowerSpecies = btn.dataset.species;
      renderPlantChoices();
    });
  });

  const memGrid = document.getElementById('memorySubtypeGrid');
  memGrid.innerHTML = Object.values(MEMORY_TYPES)
    .map(
      (m) => `
      <button type="button" class="choice-item compact-choice ${m.id === selectedMemorySubtype ? 'active' : ''}" data-memsub="${m.id}">
        <span class="choice-emoji">${m.emoji}</span>
        <strong class="choice-name">${esc(m.name)}</strong>
      </button>`
    )
    .join('');

  memGrid.querySelectorAll('[data-memsub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedMemorySubtype = btn.dataset.memsub;
      renderPlantChoices();
    });
  });
}

function setPlantKind(kind) {
  selectedPlantKind = kind;
  document.querySelectorAll('#plantKindTabs .kind-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.kind === kind);
  });

  const hints = {
    flower: 'Квітка з теплими словами розпуститься на галявині одразу. А коли отримувач проведе по ній пальчиком — її пелюстки розлетяться за вітром, і квітка ляже у Книгу-Гербарій.',
    memory: 'Кожен новий спогад робить наше спільне Дерево вищим і пишнішим та оселяється ліхтариком, світлячком або квіткою біля води.',
    star: 'Особлива дата або віха нашої історії, яка назавжди запалиться незгасною зіркою на небі.'
  };
  document.getElementById('plantKindHint').textContent = hints[kind];

  document.getElementById('groupFlowerSpecies').classList.toggle('hidden', kind !== 'flower');
  document.getElementById('groupMemorySubtype').classList.toggle('hidden', kind !== 'memory');
  document.getElementById('groupImageUrl').classList.toggle('hidden', kind !== 'memory');
  document.getElementById('groupEventDate').classList.toggle('hidden', kind !== 'memory' && kind !== 'star');

  const inputTitle = document.getElementById('inputTitle');
  const labelTitle = document.getElementById('labelTitle');
  const inputMessage = document.getElementById('inputMessage');

  if (kind === 'memory') {
    labelTitle.textContent = 'Назва спогаду';
    inputTitle.required = true;
    inputTitle.placeholder = 'Наприклад: Матча в понеділок';
    inputMessage.placeholder = 'Що тоді запам’яталося найбільше...';
    document.getElementById('inputEventDate').value = new Date().toISOString().slice(0, 10);
  } else if (kind === 'star') {
    labelTitle.textContent = 'Назва важливої дати';
    inputTitle.required = true;
    inputTitle.placeholder = 'Наприклад: Перший поцілунок / Наша дата';
    inputMessage.placeholder = 'Чому цей день назавжди у нашому небі...';
    document.getElementById('inputEventDate').value = new Date().toISOString().slice(0, 10);
  } else {
    labelTitle.textContent = 'Короткий підпис (необов’язково)';
    inputTitle.required = false;
    inputTitle.placeholder = 'Наприклад: Тепла лілія для тебе';
    inputMessage.placeholder = 'Напиши теплі слова, які сховаються в пелюстках...';
  }

  const submitLabels = {
    flower: 'Посадити квітку в сад 🤍',
    memory: 'Додати спогад до Дерева 🏮',
    star: 'Запалити зірку на небі ⭐'
  };
  document.getElementById('btnPlantSubmit').textContent = submitLabels[kind];
}

document.querySelectorAll('#plantKindTabs .kind-tab').forEach((btn) => {
  btn.addEventListener('click', () => setPlantKind(btn.dataset.kind));
});

document.querySelectorAll('#demoPlantAuthorSwitch .role-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    demoPlantAuthor = btn.dataset.plantauthor;
    updateModeAndHeaderUI();
  });
});

document.getElementById('plantForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('inputTitle').value;
  const message = document.getElementById('inputMessage').value;
  const eventDate = document.getElementById('inputEventDate').value;
  const imageUrl = document.getElementById('inputImageUrl').value;

  if (!message.trim()) return;

  closeModal('plantModal');
  const authorOverride = store.isDemoMode() ? demoPlantAuthor : null;

  if (selectedPlantKind === 'star') {
    await store.addStar({
      title: title || 'Особливий день',
      date: eventDate,
      description: message,
      authorOverride
    });
    renderer.setSkyView(true);
    updateSkyButtonUI(true);
    showWhisper('Нова незгасна зірка запалилася на нашому небі ⭐');
  } else if (selectedPlantKind === 'flower') {
    const created = await store.addItem({
      type: 'flower',
      subtype: selectedFlowerSpecies,
      title,
      message,
      authorOverride
    });
    renderer.setSkyView(false);
    updateSkyButtonUI(false);
    const spec = FLOWER_TYPES[selectedFlowerSpecies] || FLOWER_TYPES.white_lily;
    setTimeout(() => renderer.triggerSparklesOnItem(created.id, spec.primary), 120);
    showWhisper(`${spec.emoji} ${spec.name} вже розквітла на галявині!`);
  } else if (selectedPlantKind === 'memory') {
    const created = await store.addItem({
      type: 'memory',
      subtype: selectedMemorySubtype,
      title,
      message,
      eventDate,
      imageUrl,
      authorOverride
    });
    renderer.setSkyView(false);
    updateSkyButtonUI(false);
    setTimeout(() => renderer.triggerSparklesOnItem(created.id, '#ffb347'), 120);
    showWhisper('Спогад додано — наше спільне Дерево підросло 🌳');
  }

  document.getElementById('plantForm').reset();
  setPlantKind(selectedPlantKind);
});

// ============================================================================
// Навігація, погода, релоуд та налаштування Demo
// ============================================================================
document.getElementById('btnPlantOpen').addEventListener('click', () => {
  // У Demo за замовчуванням пропонуємо посадити від протилежного автора, щоб одразу можна було здути!
  if (store.isDemoMode()) {
    demoPlantAuthor = store.getAuthor() === 'her' ? 'max' : 'her';
    updateModeAndHeaderUI();
  }
  renderPlantChoices();
  setPlantKind(selectedPlantKind);
  openModal('plantModal');
});

document.getElementById('btnHerbarium').addEventListener('click', () => {
  renderHerbariumBook();
  openModal('herbariumModal');
});

document.getElementById('btnSkyToggle').addEventListener('click', () => {
  const lookingUp = renderer.toggleSkyView();
  updateSkyButtonUI(lookingUp);
  if (lookingUp) {
    showWhisper(`У небі сяють ${store.state.stars.length} незгасних зірок важливих дат ✨`);
  }
});

document.getElementById('btnThemeQuick').addEventListener('click', () => {
  applyTheme(prefs.theme === 'ghibli' ? 'biolum' : 'ghibli', true);
});

// Кнопка синхронізації (у режимах Me та Kitty)
document.getElementById('btnReloadSync').addEventListener('click', async () => {
  if (!store.isConnected()) {
    showWhisper('Таблицю ще не прив’язано — налаштуй ключ у режимі ?mode=Demo');
    return;
  }
  const res = await store.sync();
  showWhisper(res.ok ? 'Дані з таблицею синхронізовано ✨' : `Помилка синхронізації: ${res.error}`);
});

document.getElementById('btnAtmosphere').addEventListener('click', () => {
  updateTopWeatherUI(envEngine.getSnapshot());
  openModal('atmosphereModal');
});

function bindPreviewGroup(containerId, attr, prop) {
  const box = document.getElementById(containerId);
  box.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      box.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
      const val = chip.dataset[attr] || null;
      envEngine.setOverrides({ [prop]: val });
    });
  });
}

bindPreviewGroup('previewSeasonChips', 'season', 'season');
bindPreviewGroup('previewTimeChips', 'tod', 'timeOfDay');
bindPreviewGroup('previewCondChips', 'cond', 'condition');

document.querySelectorAll('#previewTreeChips .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('#previewTreeChips .chip').forEach((c) => c.classList.toggle('active', c === chip));
    demoTreeStageOverride = chip.dataset.treestage || null;
    renderer.setForcedTreeStage(demoTreeStageOverride);
    updateTopWeatherUI(envEngine.getSnapshot());
  });
});

document.getElementById('btnResetLiveWeather').addEventListener('click', () => {
  envEngine.resetOverrides();
  demoTreeStageOverride = null;
  renderer.setForcedTreeStage(null);
  ['previewSeasonChips', 'previewTimeChips', 'previewCondChips', 'previewTreeChips'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.querySelectorAll('.chip').forEach((c, idx) => c.classList.toggle('active', idx === 0));
  });
  showWhisper('Повернуто живу погоду та реальний час доби 🌿');
});

// Модалка налаштувань (відкривається тільки в Demo)
document.getElementById('btnSettings').addEventListener('click', () => {
  if (!store.isDemoMode()) return;
  document.getElementById('cfgNameHer').value = store.state.config.nameHer || '';
  document.getElementById('cfgNameMax').value = store.state.config.nameMax || '';
  document.getElementById('cfgApiUrl').value = store.auth.apiUrl || '';
  document.getElementById('cfgGardenKey').value = store.auth.gardenKey || '';
  updateModeAndHeaderUI();
  openModal('settingsModal');
});

document.querySelectorAll('#roleSwitcher .role-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    store.setDemoTestAuthor(btn.dataset.role);
    renderer.setAuthor(store.getAuthor());
    updateModeAndHeaderUI();
    showWhisper(`У Demo тепер дивишся як: ${store.getAuthorDisplayName(btn.dataset.role)}`);
  });
});

document.getElementById('btnSaveConnection').addEventListener('click', async () => {
  const nameHer = document.getElementById('cfgNameHer').value.trim();
  const nameMax = document.getElementById('cfgNameMax').value.trim();
  const apiUrl = document.getElementById('cfgApiUrl').value.trim();
  const gardenKey = document.getElementById('cfgGardenKey').value.trim();

  await store.setConnection({ apiUrl, gardenKey });
  if (nameHer || nameMax) {
    await store.updateNames({ nameHer, nameMax });
  }
  updateModeAndHeaderUI();
  showWhisper('Налаштування та ключі збережено ✓ Тепер можна скопіювати посилання Me та Kitty!');
});

async function copyTextSafe(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showWhisper(`${label} скопійовано 💌`);
  } catch (_) {
    window.prompt('Скопіюй це посилання:', text);
  }
}

function syncInputsBeforeCopy() {
  const apiUrl = document.getElementById('cfgApiUrl').value.trim();
  const gardenKey = document.getElementById('cfgGardenKey').value.trim();
  if (apiUrl || gardenKey) store.setConnection({ apiUrl, gardenKey });
  return store.buildPersonalLinks();
}

document.getElementById('btnCopyKittyLink').addEventListener('click', () => {
  const { kittyLink } = syncInputsBeforeCopy();
  copyTextSafe(kittyLink, 'Посилання Kitty (для неї)');
});

document.getElementById('btnCopyMeLink').addEventListener('click', () => {
  const { meLink } = syncInputsBeforeCopy();
  copyTextSafe(meLink, 'Посилання Me (для тебе)');
});

document.getElementById('btnCopyDemoLink').addEventListener('click', () => {
  const { demoLink } = syncInputsBeforeCopy();
  copyTextSafe(demoLink, 'Посилання Demo');
});

document.getElementById('btnResetDemo').addEventListener('click', () => {
  store.resetDemoFresh();
  closeModal('settingsModal');
  showWhisper('Демо-світ оновлено у початковий стан 🤍');
});

// ============================================================================
// Старт світу
// ============================================================================
applyTheme(prefs.theme, false);
renderer.setData({
  items: store.state.items,
  stars: store.state.stars,
  env: envEngine.getSnapshot(),
  author: store.getAuthor()
});
renderer.start();

envEngine.init({
  lat: store.state.config.defaultLat,
  lon: store.state.config.defaultLon
});

updateModeAndHeaderUI();

if (!store.isDemoMode() && store.isConnected()) {
  store.sync();
  setInterval(() => {
    if (document.visibilityState === 'visible') store.sync();
  }, 90000);
}

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js?v=7').catch(() => {});
  });
}
