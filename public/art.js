// Original hero portraits and card symbols, drawn as SVG. `c` is the hero's color.
import { HEROES } from '/game.js';

const INK = '#0b0a0e', BONE = '#ddd3b8';
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, stroke, w = 2) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye = (x, y, fill, rx = 3.4, ry = 2.2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const shoulders = fill => path('M6 122C10 98 34 88 60 88s50 10 54 34Z', fill);

const FIGURES = {
  brakka: c => shoulders('#35211d') + path('M12 104 4 80l24 14Z M108 104l8-24-24 14Z', '#57504c')
    + path('M60 27C46 14 58 2 74 7c-7 3-3 13-9 20Z', c)
    + path('M40 42c0-22 40-22 40 0l3 24c-2 16-13 26-23 26S39 82 37 66Z', '#8d5b45') + path('M60 26c14 0 20 6 20 16l3 24c-2 16-13 26-23 26Z', '#6d4334')
    + path('M41 48l16 5v5l-15-3Z M79 48l-16 5v5l15-3Z', INK) + eye(50, 56, '#ffd9a0', 3, 1.6) + eye(70, 56, '#ffd9a0', 3, 1.6)
    + path('M37 65l13 4 10-3 10 3 13-4c-1 19-12 30-23 30S38 84 37 65Z', '#26211f') + line('M46 73l5 6-3 7M60 71l-2 8 5 8M75 73l-5 6 3 6', c, 2.4) + line('M72 34l6 14', '#c98a72', 1.6),
  oswin: c => shoulders('#4b5058') + path('M60 22C56 0 92 -2 102 24 90 13 76 15 64 25Z', c)
    + path('M35 32c8-15 42-15 50 0l-3 50-22 13-22-13Z', '#8e939a') + path('M60 21c11 0 21 4 25 11l-3 50-22 13Z', '#61666e')
    + path('M41 47h38v6H41Z', INK) + eye(51, 50, '#fff0b8', 2.6, 1.4) + eye(69, 50, '#fff0b8', 2.6, 1.4) + line('M60 22v70', c, 3)
    + [46, 52, 68, 74].flatMap(x => [66, 73].map(y => `<circle cx="${x}" cy="${y}" r="1.6" fill="${INK}"/>`)).join('')
    + path('M52 113c0-14 16-14 16 0l4 4H48Z', c),
  wren: c => shoulders('#1b2a26') + path('M60 12C28 16 22 58 27 96h66c5-38-1-80-33-84Z', '#25403a') + path('M60 12c32 4 38 46 33 84H78C84 60 80 26 60 12Z', '#182a26')
    + path('M60 30c-18 2-21 22-19 42 8 14 30 14 38 0 2-20-1-40-19-42Z', INK) + path('M43 48c10-4 24-4 34 0v13H43Z', '#a87d61')
    + path('M44 49l13 4-12 1Z M76 49l-13 4 12 1Z', INK) + eye(51, 56, '#eafff4', 3.2, 1.8) + eye(69, 56, '#eafff4', 3.2, 1.8) + `<circle cx="52" cy="56" r="1.3"/><circle cx="70" cy="56" r="1.3"/>`
    + path('M41 61c12 4 26 4 38 0l-5 22c-8 6-20 6-28 0Z', c) + line('M46 72c9 4 19 4 28 0', '#2f5c4e')
    + line('M46 92l14 10 14-10M60 107v10M60 113h5M60 117h5', '#e0bf62', 2.2) + `<circle cx="60" cy="104" r="4" fill="none" stroke="#e0bf62" stroke-width="2.2"/>`,
  maelis: c => shoulders('#232c4d') + path('M34 92C14 58 28 10 68 11c30-7 46 14 40 34-6-9-12-9-15-4 6 18 2 38-6 51Z', '#c3cde6') + path('M68 11c30-7 46 14 40 34-6-9-12-9-15-4 6 18 2 38-6 51l-9-4c10-30 8-60-10-77Z', '#8f9cc4')
    + path('M42 50c4-14 32-14 36 0l1 16c-2 14-12 24-19 24S43 80 41 66Z', '#73503f') + path('M60 40c10 0 16 4 18 10l1 16c-2 14-12 24-19 24Z', '#593b2f')
    + path('M41 52c8-14 20-14 26-20 2 10 10 10 12 20 2-18-6-24-18-24-14 0-22 8-20 24Z', '#c3cde6')
    + eye(51, 61, '#e8f0ff', 4, 2.4) + eye(69, 61, '#e8f0ff', 4, 2.4) + line('M55 78c3 2 7 2 10 0', '#2f1d17')
    + path('M36 122l14-32 10 12 10-12 14 32Z', '#18203b') + path('M104 52L90 76h9l-9 24 21-31h-9l7-17Z', c),
  tobin: c => shoulders('#33402a') + line('M43 34C34 24 30 14 34 2M37 21C29 19 24 13 23 6M35 12c4-2 6-5 7-9', '#c9b48a', 4) + path('M70 32 90 6l3 38Z', '#5e605c') + path('M77 31 88 15l1 22Z', '#a37a70')
    + path('M38 46c2-22 42-22 44 0l1 20c-3 18-13 28-23 28S40 84 37 66Z', '#a77a5a') + path('M60 29c12 0 21 6 22 17l4 14-4 4 3 8-6 2c-4 13-11 20-19 20Z', '#686a66')
    + path('M38 64c6 6 14 4 22 4v28c-12 0-22-14-22-32Z', c) + path('M43 51l13 2v3l-13-1Z', '#3b2a1e') + path('M64 53l15-5-3 6-12 2Z', INK)
    + eye(50, 59, '#f1ffe0', 3, 2) + `<circle cx="50" cy="59" r="1.4"/>` + eye(70, 58, '#ffd257', 3.4, 2.4) + `<ellipse cx="70" cy="58" rx=".9" ry="2.2"/>`
    + path('M60 78h14l-4 7-3-5-3 5Z', BONE) + path('M38 38c8-12 22-14 28-10-6 2-8 8-12 8s-10 0-16 8Z', '#45331f'),
  ilka: c => line('M98 12c26 30 26 72 0 104', '#7a5230', 5) + line('M98 12v104', BONE, 1) + shoulders('#3c2f22')
    + path('M42 44h36l2 24c-3 14-12 22-20 22S43 82 40 68Z', '#c1936f') + path('M60 44h18l2 24c-3 14-12 22-20 22Z', '#94694c') + path('M39 44h42v13H39Z', INK, 'opacity=".55"')
    + path('M8 46c18-9 86-9 104 0-20 9-84 9-104 0Z', '#4d3a27') + path('M36 42c2-32 46-32 48 0-14 5-34 5-48 0Z', '#66492f') + path('M36 42c0-3 1-5 1-7 14 5 32 5 46 0l1 7c-14 5-34 5-48 0Z', c)
    + path('M80 36c4-20 16-30 30-32-2 14-12 28-28 34Z', '#b8463a') + line('M82 36c8-10 16-20 26-30', '#5e1f1a', 1.4)
    + eye(51, 59, '#fff2dc', 3.2, 1.8) + `<circle cx="51" cy="59" r="1.4"/>` + line('M65 59h9', INK, 2.4) + line('M69 52l3 16', '#6b3f2d', 1.6) + line('M55 77h9', '#5a3425')
    + line('M38 64c-6 14-2 26-6 42', '#7c4a26', 7) + line('M35 82l-5 2M35 92l-6 2', '#3a2212', 1.6),
  grusk: c => shoulders('#38463f') + path('M24 54 4 42l6 28 16 4Z M96 54l20-12-6 28-16 4Z', '#4f6459')
    + path('M22 60c-2-32 22-42 38-42s40 10 38 42c2 34-16 50-38 50S20 94 22 60Z', '#708a7d') + path('M60 18c16 0 40 10 38 42 2 34-16 50-38 50 24-20 24-70 0-92Z', '#526a5e')
    + path('M20 48c-2-26 20-36 42-36 20 0 40 12 38 36-6-10-8 4-13-6-5 10-8-8-14 0-6 10-9-8-15 2-5 8-9-8-15 2-5 6-12-8-23 2Z', '#6c8138')
    + path('M34 54h20v6H36Z M86 54H66v6h18Z', '#2b382f') + eye(46, 62, '#ffe37a', 3, 2.4) + eye(74, 62, '#ffe37a', 3, 2.4)
    + path('M60 58c14 0 18 20 0 20s-14-20 0-20Z', '#88a294') + line('M36 90c12-6 36-6 48 0', INK, 3) + path('M39 89l3-18 8 15Z M81 89l-3-18-8 15Z', BONE) + line('M28 70l7 5-3 7M90 78l-6 4 2 6', '#34433b', 1.8),
  sorrel: c => path('M4 122 18 40l30 58h24l30-58 14 82Z', '#150c13') + path('M20 52l26 48-14 22H12Z M100 52l-26 48 14 22h20Z', c)
    + path('M30 84C18 46 34 10 60 10s42 36 30 74l-14 6H44Z', '#1c1018') + path('M39 46c4-20 38-20 42 0l-1 20-20 28-20-28Z', '#e2d3d4') + path('M60 31c12 0 19 5 21 15l-1 20-20 28Z', '#bda6ac')
    + path('M37 52c0-32 46-32 46 0L74 36 60 47 46 36Z', '#1c1018') + line('M43 53l12 4M77 53l-12 4', INK, 2.2) + eye(50, 61, c, 3.6, 2) + eye(70, 61, c, 3.6, 2)
    + path('M51 76c6 3 12 3 18 0-3 6-15 6-18 0Z', '#7d1b31') + path('M54 77l2 6 2-5Z M66 77l-2 6-2-5Z', '#fff') + path('M60 98l6 8-6 10-6-10Z', c, 'stroke="#e0bf62" stroke-width="1.6"'),
  mossback: c => shoulders('#2c331d') + path('M34 48h52l6 54-12-10-6 14-14-10-14 10-6-14-12 10Z', '#48532b') + path('M40 48h40l-2 26c-4 12-12 18-18 18s-14-6-18-18Z', '#7e8a58') + path('M40 48h40l-1 12H41Z', INK, 'opacity=".6"')
    + path('M8 50C10 8 110 8 112 50 94 60 26 60 8 50Z', '#6b3d2e') + path('M60 19c30 0 51 11 52 31-18 10-34 9-52 8Z', '#4c2920') + [[34, 34, 7], [58, 27, 5], [82, 36, 8], [98, 46, 4], [20, 46, 3]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="${c}"/>`).join('')
    + eye(50, 63, '#f3ff9c', 3.6, 2.6) + eye(70, 63, '#f3ff9c', 3.6, 2.6) + `<circle cx="50" cy="63" r="1.2"/><circle cx="70" cy="63" r="1.2"/>`
    + path('M57 60h7l8 20c-4 5-10 2-12-3Z', '#95a16a') + line('M48 82c6 5 14 6 20 3', '#2a3218') + line('M36 56v30M42 58v36M84 56v32M78 58v34', c, 2),
  clatter: c => shoulders('#2d2a35') + path('M28 44C30 14 78 6 94 38c-20-8-46-4-66 6Z', '#6d3350') + path('M84 26c2-14 12-20 24-20-4 8-10 18-20 24Z', '#4c8a83')
    + path('M34 54c-2-26 54-26 52 0 0 14-6 16-8 20l-2 17H44l-2-17c-2-4-8-6-8-20Z', c) + path('M60 35c14 0 27 6 26 19 0 14-6 16-8 20l-2 17H60Z', '#a89f82')
    + `<ellipse cx="48" cy="57" rx="8.5" ry="9" fill="${INK}"/><ellipse cx="72" cy="57" rx="8.5" ry="9" fill="${INK}"/>` + eye(49, 58, '#8ff0dc', 2.6, 2.6) + eye(73, 58, '#8ff0dc', 2.6, 2.6)
    + path('M60 64l5 9H55Z', INK) + line('M46 81h28M50 77v11M55 77v12M60 77v12M65 77v12M70 77v11', INK, 1.7)
    + `<g transform="rotate(-14 60 106)"><rect x="14" y="101" width="92" height="9" rx="4.5" fill="#efe6cb"/>${[34, 46, 58, 70, 82].map(x => `<circle cx="${x}" cy="105.5" r="2" fill="${INK}"/>`).join('')}</g>`,
  ferrum: c => shoulders('#4a3527') + `<circle cx="18" cy="104" r="16" fill="#6e4e36" stroke="#8d6546" stroke-width="5" stroke-dasharray="6 5"/><circle cx="102" cy="104" r="16" fill="#553b29" stroke="#6e4e36" stroke-width="5" stroke-dasharray="6 5"/>`
    + `<path d="M84 10c-6-6 4-10-2-16M92 8c6-8-2-10 4-16" stroke="#8b8a90" stroke-width="4" fill="none" opacity=".6"/><rect x="78" y="10" width="14" height="26" fill="#4a3527"/><rect x="75" y="8" width="20" height="6" fill="#6e4e36"/>`
    + `<rect x="32" y="26" width="56" height="64" rx="12" fill="${c}"/><path d="M60 26h16a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H60Z" fill="#8c5732"/>`
    + `<circle cx="60" cy="50" r="17" fill="#3a2719"/><circle cx="60" cy="50" r="13" fill="#ffcf6e"/>` + line('M60 50l7-8', INK, 3) + line('M50 50h3M60 40v3M67 50h3', INK, 1.6)
    + `<rect x="42" y="73" width="36" height="11" rx="2" fill="#ff7a2e"/>` + line('M48 73v11M54 73v11M60 73v11M66 73v11M72 73v11', '#2a1a10', 2.6) + [[38, 33], [82, 33], [38, 83], [82, 83]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#3a2719"/>`).join(''),
  gloam: c => path('M14 122C2 84 28 66 30 42 32 8 88 8 90 42c2 24 28 42 16 80Z', '#2a1f3e') + path('M22 122c-8-34 16-54 16-78 2-26 42-26 44 0 0 24 24 44 16 78Z', '#07050b')
    + path('M30 40C20 34 18 22 24 14c2 10 8 14 14 16Z M90 40c12-4 14-18 8-28-1 10-8 16-14 18Z', '#07050b')
    + path('M42 50l15 7c-4 6-14 4-15-7Z M78 50l-15 7c4 6 14 4 15-7Z', '#f4efff') + line('M50 74c6 3 14 3 20 0', c, 1.6)
    + `<rect x="55" y="92" width="10" height="24" rx="2" fill="${BONE}"/>` + line('M60 92v-5c-5-5 5-8 0-14', '#a9a3b8', 1.8) + path('M48 104c6-5 18-5 24 0l-3 6c-6-3-12-3-18 0Z M50 113c6-4 14-4 20 0l-3 5H53Z', '#2a1f3e'),
};

export function portrait(hero) {
  const { color } = HEROES[hero];
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="bg-${hero}" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="${color}" stop-opacity=".62"/><stop offset="1" stop-color="#101216"/></radialGradient></defs><rect width="120" height="120" fill="#101216"/><rect width="120" height="120" fill="url(#bg-${hero})"/>${FIGURES[hero](color)}</svg>`;
}

const glyph = d => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const GLYPHS = {
  s: glyph('<path d="M20.5 3.5 9 15l-2-2L18 2ZM4 13l7 7-1.6 1.6-2.6-2.6-3 3L2 20.200l3-3-2.600-2.600Z" fill="currentColor"/>'),
  w: glyph('<path d="M12 2 4 5v6c0 6 4 9 8 11 4-2 8-5 8-11V5Z" fill="currentColor"/>'),
  m: glyph('<path d="M12 21C4 15 2 11 3 7.500 4.500 3 10 3 12 7c2-4 7.500-4 9 .5 1 3.500-1 7.500-9 13.500Z" fill="currentColor"/>'),
  d: glyph('<path d="M8 2h12v16H8Z" fill="currentColor" opacity=".5"/><path d="M4 6h12v16H4Z" fill="currentColor"/>'),
  a: glyph('<path d="M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v4l7-5.500L12 0Z" fill="currentColor"/>'),
};
export const FLAME = '<svg viewBox="0 0 60 90" aria-hidden="true"><g class="flame"><path d="M30 2c4 16 20 22 18 38-1 12-10 18-18 18s-18-6-18-18C12 28 24 24 30 2Z" fill="#e2622b"/><path d="M31 20c2 10 11 14 10 24-1 8-6 12-11 12s-11-4-11-11c0-9 9-12 12-25Z" fill="#ffc65a"/></g><path d="M18 54h24l-3 8H21Z" fill="#5b5f66"/><path d="M24 62h12l-3 28h-6Z" fill="#5d3f28"/></svg>';
