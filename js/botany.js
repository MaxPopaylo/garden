// ============================================================================
// Ботанічний ілюстратор засушених квітів для справжньої «Книги-Гербарію» (SVG)
// Кожен вид квітки (біла/рожева/тигрова/водяна лілія, півонія, лаванда,
// соняшник, підсніжник, кульбабка) малюється як справжній гербарний екземпляр
// зі стеблом, листочками та паперовою смужкою скотчу на сторінці книги!
// ============================================================================

import { getFlowerSpec, hashUnit } from './config.js';

export function renderPressedFlowerSVG(item) {
  const spec = getFlowerSpec(item);
  const tilt = ((hashUnit(item.id, 5) - 0.5) * 14).toFixed(1);
  const p1 = spec.primary;
  const p2 = spec.secondary;
  const core = spec.core;
  const sub = spec.id;

  let headMarkup = '';

  if (sub === 'white_lily' || sub === 'pink_lily' || sub === 'tiger_lily') {
    const spots =
      sub === 'tiger_lily' || sub === 'pink_lily'
        ? `<circle cx="-5" cy="-16" r="1.3" fill="${core}" opacity="0.7"/>
           <circle cx="5" cy="-18" r="1.2" fill="${core}" opacity="0.7"/>
           <circle cx="0" cy="-22" r="1.3" fill="${core}" opacity="0.7"/>
           <circle cx="-8" cy="-8" r="1.2" fill="${core}" opacity="0.65"/>
           <circle cx="8" cy="-9" r="1.2" fill="${core}" opacity="0.65"/>`
        : '';

    headMarkup = `
      <g transform="translate(60, 48)">
        ${[0, 60, 120, 180, 240, 300]
          .map(
            (deg, idx) => `
          <g transform="rotate(${deg})">
            <path d="M0,2 C-9,-10 -8,-25 0,-34 C8,-25 9,-10 0,2 Z"
                  fill="${idx % 2 === 0 ? p1 : p2}"
                  stroke="#8b7765" stroke-width="0.6" stroke-opacity="0.45"/>
            <line x1="0" y1="0" x2="0" y2="-26" stroke="${p2}" stroke-width="0.8" opacity="0.7"/>
          </g>`
          )
          .join('')}
        ${spots}
        <!-- Тичинки лілії -->
        <path d="M0,0 Q-7,-12 -10,-18 M0,0 Q0,-14 0,-21 M0,0 Q7,-12 10,-18"
              stroke="#7a6248" stroke-width="0.9" fill="none"/>
        <ellipse cx="-10" cy="-19" rx="2.3" ry="1.3" fill="${core}" transform="rotate(-25 -10 -19)"/>
        <ellipse cx="0" cy="-22" rx="2.3" ry="1.3" fill="${core}"/>
        <ellipse cx="10" cy="-19" rx="2.3" ry="1.3" fill="${core}" transform="rotate(25 10 -19)"/>
      </g>
    `;
  } else if (sub === 'water_lily') {
    headMarkup = `
      <g transform="translate(60, 50)">
        <ellipse cx="0" cy="8" rx="28" ry="10" fill="#5e8c6a" opacity="0.55"/>
        ${[-64, -40, -18, 0, 18, 40, 64]
          .map(
            (deg, idx) => `
          <g transform="rotate(${deg})">
            <path d="M0,4 C-7,-8 -6,-22 0,-30 C6,-22 7,-8 0,4 Z"
                  fill="${idx % 2 === 0 ? p1 : p2}"
                  stroke="#6b8085" stroke-width="0.5" stroke-opacity="0.4"/>
          </g>`
          )
          .join('')}
        <circle cx="0" cy="0" r="6" fill="${core}"/>
      </g>
    `;
  } else if (sub === 'lavender') {
    headMarkup = `
      <g transform="translate(60, 58)">
        ${[0, 1, 2, 3, 4, 5, 6]
          .map((i) => {
            const y = -i * 6.2;
            const s = 1 - i * 0.08;
            return `
              <ellipse cx="${-5 * s}" cy="${y}" rx="${4.8 * s}" ry="${3 * s}" transform="rotate(-28 ${-5 * s} ${y})" fill="${p1}"/>
              <ellipse cx="${5 * s}" cy="${y}" rx="${4.8 * s}" ry="${3 * s}" transform="rotate(28 ${5 * s} ${y})" fill="${p2}"/>
              <ellipse cx="0" cy="${y - 2}" rx="${4.2 * s}" ry="${3.2 * s}" fill="${p1}"/>
            `;
          })
          .join('')}
      </g>
    `;
  } else if (sub === 'sunflower') {
    headMarkup = `
      <g transform="translate(60, 48)">
        ${Array.from({ length: 16 }, (_, i) => i * 22.5)
          .map(
            (deg, idx) => `
          <g transform="rotate(${deg})">
            <path d="M0,-8 C-4,-16 -3.5,-25 0,-30 C3.5,-25 4,-16 0,-8 Z"
                  fill="${idx % 2 === 0 ? p1 : p2}"/>
          </g>`
          )
          .join('')}
        <circle cx="0" cy="0" r="11" fill="${core}"/>
        <circle cx="0" cy="0" r="8" fill="#3f2712" opacity="0.6"/>
      </g>
    `;
  } else if (sub === 'snowdrop') {
    headMarkup = `
      <g transform="translate(62, 46) rotate(18)">
        <path d="M-12,0 Q-2,-16 0,-2" stroke="#4d7c55" stroke-width="2.2" fill="none"/>
        <ellipse cx="-6" cy="11" rx="5" ry="13" transform="rotate(20 -6 11)" fill="${p2}" stroke="#9ab3c7" stroke-width="0.6"/>
        <ellipse cx="6" cy="11" rx="5" ry="13" transform="rotate(-20 6 11)" fill="${p2}" stroke="#9ab3c7" stroke-width="0.6"/>
        <ellipse cx="0" cy="13" rx="6" ry="14" fill="${p1}" stroke="#9ab3c7" stroke-width="0.6"/>
        <circle cx="0" cy="18" r="3.2" fill="${core}"/>
      </g>
    `;
  } else if (sub === 'dandelion') {
    headMarkup = `
      <g transform="translate(60, 48)">
        <circle cx="0" cy="0" r="22" fill="#fffdf7" opacity="0.65"/>
        ${Array.from({ length: 18 }, (_, i) => i * 20)
          .map(
            (deg) => `
          <g transform="rotate(${deg})">
            <line x1="0" y1="0" x2="0" y2="-21" stroke="#b5a895" stroke-width="0.8"/>
            <circle cx="0" cy="-21.5" r="2" fill="#ffffff" stroke="#c8bca9" stroke-width="0.5"/>
          </g>`
          )
          .join('')}
        <circle cx="0" cy="0" r="4.5" fill="${core}"/>
      </g>
    `;
  } else {
    // Пишна півонія
    headMarkup = `
      <g transform="translate(60, 48)">
        ${[0, 51, 102, 153, 204, 255, 306]
          .map(
            (deg) => `
          <circle cx="${(Math.cos((deg * Math.PI) / 180) * 12).toFixed(1)}"
                  cy="${(Math.sin((deg * Math.PI) / 180) * 10).toFixed(1)}"
                  r="12" fill="${p1}" opacity="0.92"/>`
          )
          .join('')}
        ${[25, 95, 165, 235, 305]
          .map(
            (deg) => `
          <circle cx="${(Math.cos((deg * Math.PI) / 180) * 6.5).toFixed(1)}"
                  cy="${(Math.sin((deg * Math.PI) / 180) * 5.5).toFixed(1)}"
                  r="9.5" fill="${p2}" opacity="0.95"/>`
          )
          .join('')}
        <circle cx="0" cy="0" r="5.5" fill="${core}"/>
      </g>
    `;
  }

  return `
    <svg viewBox="0 0 120 138" class="pressed-svg" aria-hidden="true">
      <g transform="rotate(${tilt} 60 72)">
        <!-- Засушене стебло та листочки -->
        <path d="M60,124 Q55,90 60,50" stroke="#5b7a53" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M58,95 Q40,86 35,76 Q50,80 58,91 Z" fill="#6b8c5e" opacity="0.88"/>
        <path d="M59,82 Q77,73 83,63 Q67,67 59,78 Z" fill="#779868" opacity="0.88"/>
        ${headMarkup}
        <!-- Напівпрозора паперова смужка скотчу (washi tape), якою квітка приклеєна в гербарій -->
        <rect x="44" y="99" width="32" height="9" rx="1.5"
              transform="rotate(-9 60 103)"
              fill="#ebd9b4" fill-opacity="0.78"
              stroke="#cbb489" stroke-width="0.6"/>
      </g>
    </svg>
  `;
}
