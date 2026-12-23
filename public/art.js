// Original hero portraits and card symbols, drawn as SVG. `c` is the hero's color.
import { HEROES } from '/game.js';

const INK = '#0b0a0e', BONE = '#ddd3b8';
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, stroke, w = 2) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye = (x, y, fill, rx = 3.4, ry = 2.2) => `<ellipse class="eye" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const shoulders = fill => path('M6 122C10 98 34 88 60 88s50 10 54 34Z', fill);

// A drawing starts in its body; each of these closes that part and starts one that moves by itself.
const part = name => `</g><g class="${name}">`;
const BODY = part('body'), HEAD = part('head'), PROP = part('prop'), FLAME_HAIR = part('head crest');

const FIGURES = {
  brakka: c => shoulders('#35211d') + path('M12 104 4 80l24 14Z M108 104l8-24-24 14Z', '#57504c')
    + FLAME_HAIR + path('M60 27C46 14 58 2 74 7c-7 3-3 13-9 20Z', c)
    + HEAD + path('M40 42c0-22 40-22 40 0l3 24c-2 16-13 26-23 26S39 82 37 66Z', '#8d5b45') + path('M60 26c14 0 20 6 20 16l3 24c-2 16-13 26-23 26Z', '#6d4334')
    + path('M41 48l16 5v5l-15-3Z M79 48l-16 5v5l15-3Z', INK) + eye(50, 56, '#ffd9a0', 3, 1.6) + eye(70, 56, '#ffd9a0', 3, 1.6)
    + path('M37 65l13 4 10-3 10 3 13-4c-1 19-12 30-23 30S38 84 37 65Z', '#26211f') + line('M46 73l5 6-3 7M60 71l-2 8 5 8M75 73l-5 6 3 6', c, 2.4) + line('M72 34l6 14', '#c98a72', 1.6),
  oswin: c => shoulders('#4b5058') + HEAD + path('M60 22C56 0 92 -2 102 24 90 13 76 15 64 25Z', c)
    + path('M35 32c8-15 42-15 50 0l-3 50-22 13-22-13Z', '#8e939a') + path('M60 21c11 0 21 4 25 11l-3 50-22 13Z', '#61666e')
    + path('M41 47h38v6H41Z', INK) + eye(51, 50, '#fff0b8', 2.6, 1.4) + eye(69, 50, '#fff0b8', 2.6, 1.4) + line('M60 22v70', c, 3)
    + [46, 52, 68, 74].flatMap(x => [66, 73].map(y => `<circle cx="${x}" cy="${y}" r="1.6" fill="${INK}"/>`)).join('')
    + PROP + path('M52 113c0-14 16-14 16 0l4 4H48Z', c),
  wren: c => shoulders('#1b2a26') + HEAD + path('M60 12C28 16 22 58 27 96h66c5-38-1-80-33-84Z', '#25403a') + path('M60 12c32 4 38 46 33 84H78C84 60 80 26 60 12Z', '#182a26')
    + path('M60 30c-18 2-21 22-19 42 8 14 30 14 38 0 2-20-1-40-19-42Z', INK) + path('M43 48c10-4 24-4 34 0v13H43Z', '#a87d61')
    + path('M44 49l13 4-12 1Z M76 49l-13 4 12 1Z', INK) + eye(51, 56, '#eafff4', 3.2, 1.8) + eye(69, 56, '#eafff4', 3.2, 1.8) + `<circle class="eye" cx="52" cy="56" r="1.3"/><circle class="eye" cx="70" cy="56" r="1.3"/>`
    + path('M41 61c12 4 26 4 38 0l-5 22c-8 6-20 6-28 0Z', c) + line('M46 72c9 4 19 4 28 0', '#2f5c4e')
    + PROP + line('M46 92l14 10 14-10M60 107v10M60 113h5M60 117h5', '#e0bf62', 2.2) + `<circle cx="60" cy="104" r="4" fill="none" stroke="#e0bf62" stroke-width="2.2"/>`,
  maelis: c => shoulders('#232c4d') + HEAD + path('M34 92C14 58 28 10 68 11c30-7 46 14 40 34-6-9-12-9-15-4 6 18 2 38-6 51Z', '#c3cde6') + path('M68 11c30-7 46 14 40 34-6-9-12-9-15-4 6 18 2 38-6 51l-9-4c10-30 8-60-10-77Z', '#8f9cc4')
    + path('M42 50c4-14 32-14 36 0l1 16c-2 14-12 24-19 24S43 80 41 66Z', '#73503f') + path('M60 40c10 0 16 4 18 10l1 16c-2 14-12 24-19 24Z', '#593b2f')
    + path('M41 52c8-14 20-14 26-20 2 10 10 10 12 20 2-18-6-24-18-24-14 0-22 8-20 24Z', '#c3cde6')
    + eye(51, 61, '#e8f0ff', 4, 2.4) + eye(69, 61, '#e8f0ff', 4, 2.4) + line('M55 78c3 2 7 2 10 0', '#2f1d17')
    + BODY + path('M36 122l14-32 10 12 10-12 14 32Z', '#18203b') + PROP + path('M104 52L90 76h9l-9 24 21-31h-9l7-17Z', c),
  tobin: c => shoulders('#33402a') + HEAD + line('M43 34C34 24 30 14 34 2M37 21C29 19 24 13 23 6M35 12c4-2 6-5 7-9', '#c9b48a', 4) + path('M70 32 90 6l3 38Z', '#5e605c') + path('M77 31 88 15l1 22Z', '#a37a70')
    + path('M38 46c2-22 42-22 44 0l1 20c-3 18-13 28-23 28S40 84 37 66Z', '#a77a5a') + path('M60 29c12 0 21 6 22 17l4 14-4 4 3 8-6 2c-4 13-11 20-19 20Z', '#686a66')
    + path('M38 64c6 6 14 4 22 4v28c-12 0-22-14-22-32Z', c) + path('M43 51l13 2v3l-13-1Z', '#3b2a1e') + path('M64 53l15-5-3 6-12 2Z', INK)
    + eye(50, 59, '#f1ffe0', 3, 2) + `<circle class="eye" cx="50" cy="59" r="1.4"/>` + eye(70, 58, '#ffd257', 3.4, 2.4) + `<ellipse class="eye" cx="70" cy="58" rx=".9" ry="2.2"/>`
    + path('M60 78h14l-4 7-3-5-3 5Z', BONE) + path('M38 38c8-12 22-14 28-10-6 2-8 8-12 8s-10 0-16 8Z', '#45331f'),
  ilka: c => line('M98 12c26 30 26 72 0 104', '#7a5230', 5) + line('M98 12v104', BONE, 1) + shoulders('#3c2f22')
    + HEAD + path('M42 44h36l2 24c-3 14-12 22-20 22S43 82 40 68Z', '#c1936f') + path('M60 44h18l2 24c-3 14-12 22-20 22Z', '#94694c') + path('M39 44h42v13H39Z', INK, 'opacity=".55"')
    + path('M8 46c18-9 86-9 104 0-20 9-84 9-104 0Z', '#4d3a27') + path('M36 42c2-32 46-32 48 0-14 5-34 5-48 0Z', '#66492f') + path('M36 42c0-3 1-5 1-7 14 5 32 5 46 0l1 7c-14 5-34 5-48 0Z', c)
    + path('M80 36c4-20 16-30 30-32-2 14-12 28-28 34Z', '#b8463a') + line('M82 36c8-10 16-20 26-30', '#5e1f1a', 1.4)
    + eye(51, 59, '#fff2dc', 3.2, 1.8) + `<circle class="eye" cx="51" cy="59" r="1.4"/>` + line('M65 59h9', INK, 2.4) + line('M69 52l3 16', '#6b3f2d', 1.6) + line('M55 77h9', '#5a3425')
    + line('M38 64c-6 14-2 26-6 42', '#7c4a26', 7) + line('M35 82l-5 2M35 92l-6 2', '#3a2212', 1.6),
  grusk: c => shoulders('#38463f') + HEAD + path('M24 54 4 42l6 28 16 4Z M96 54l20-12-6 28-16 4Z', '#4f6459')
    + path('M22 60c-2-32 22-42 38-42s40 10 38 42c2 34-16 50-38 50S20 94 22 60Z', '#708a7d') + path('M60 18c16 0 40 10 38 42 2 34-16 50-38 50 24-20 24-70 0-92Z', '#526a5e')
    + path('M20 48c-2-26 20-36 42-36 20 0 40 12 38 36-6-10-8 4-13-6-5 10-8-8-14 0-6 10-9-8-15 2-5 8-9-8-15 2-5 6-12-8-23 2Z', '#6c8138')
    + path('M34 54h20v6H36Z M86 54H66v6h18Z', '#2b382f') + eye(46, 62, '#ffe37a', 3, 2.4) + eye(74, 62, '#ffe37a', 3, 2.4)
    + path('M60 58c14 0 18 20 0 20s-14-20 0-20Z', '#88a294') + line('M36 90c12-6 36-6 48 0', INK, 3) + path('M39 89l3-18 8 15Z M81 89l-3-18-8 15Z', BONE) + line('M28 70l7 5-3 7M90 78l-6 4 2 6', '#34433b', 1.8),
  sorrel: c => path('M4 122 18 40l30 58h24l30-58 14 82Z', '#150c13') + path('M20 52l26 48-14 22H12Z M100 52l-26 48 14 22h20Z', c)
    + HEAD + path('M30 84C18 46 34 10 60 10s42 36 30 74l-14 6H44Z', '#1c1018') + path('M39 46c4-20 38-20 42 0l-1 20-20 28-20-28Z', '#e2d3d4') + path('M60 31c12 0 19 5 21 15l-1 20-20 28Z', '#bda6ac')
    + path('M37 52c0-32 46-32 46 0L74 36 60 47 46 36Z', '#1c1018') + line('M43 53l12 4M77 53l-12 4', INK, 2.2) + eye(50, 61, c, 3.6, 2) + eye(70, 61, c, 3.6, 2)
    + path('M51 76c6 3 12 3 18 0-3 6-15 6-18 0Z', '#7d1b31') + path('M54 77l2 6 2-5Z M66 77l-2 6-2-5Z', '#fff') + PROP + path('M60 98l6 8-6 10-6-10Z', c, 'stroke="#e0bf62" stroke-width="1.6"'),
  mossback: c => shoulders('#2c331d') + HEAD + path('M34 48h52l6 54-12-10-6 14-14-10-14 10-6-14-12 10Z', '#48532b') + path('M40 48h40l-2 26c-4 12-12 18-18 18s-14-6-18-18Z', '#7e8a58') + path('M40 48h40l-1 12H41Z', INK, 'opacity=".6"')
    + path('M8 50C10 8 110 8 112 50 94 60 26 60 8 50Z', '#6b3d2e') + path('M60 19c30 0 51 11 52 31-18 10-34 9-52 8Z', '#4c2920') + [[34, 34, 7], [58, 27, 5], [82, 36, 8], [98, 46, 4], [20, 46, 3]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="${c}"/>`).join('')
    + eye(50, 63, '#f3ff9c', 3.6, 2.6) + eye(70, 63, '#f3ff9c', 3.6, 2.6) + `<circle class="eye" cx="50" cy="63" r="1.2"/><circle class="eye" cx="70" cy="63" r="1.2"/>`
    + path('M57 60h7l8 20c-4 5-10 2-12-3Z', '#95a16a') + line('M48 82c6 5 14 6 20 3', '#2a3218') + line('M36 56v30M42 58v36M84 56v32M78 58v34', c, 2),
  clatter: c => shoulders('#2d2a35') + HEAD + path('M28 44C30 14 78 6 94 38c-20-8-46-4-66 6Z', '#6d3350') + path('M84 26c2-14 12-20 24-20-4 8-10 18-20 24Z', '#4c8a83')
    + path('M34 54c-2-26 54-26 52 0 0 14-6 16-8 20l-2 17H44l-2-17c-2-4-8-6-8-20Z', c) + path('M60 35c14 0 27 6 26 19 0 14-6 16-8 20l-2 17H60Z', '#a89f82')
    + `<ellipse class="eye" cx="48" cy="57" rx="8.5" ry="9" fill="${INK}"/><ellipse class="eye" cx="72" cy="57" rx="8.5" ry="9" fill="${INK}"/>` + eye(49, 58, '#8ff0dc', 2.6, 2.6) + eye(73, 58, '#8ff0dc', 2.6, 2.6)
    + path('M60 64l5 9H55Z', INK) + line('M46 81h28M50 77v11M55 77v12M60 77v12M65 77v12M70 77v11', INK, 1.7)
    + PROP + `<g transform="rotate(-14 60 106)"><rect x="14" y="101" width="92" height="9" rx="4.5" fill="#efe6cb"/>${[34, 46, 58, 70, 82].map(x => `<circle cx="${x}" cy="105.5" r="2" fill="${INK}"/>`).join('')}</g>`,
  ferrum: c => shoulders('#4a3527') + `<circle class="gear" cx="18" cy="104" r="16" fill="#6e4e36" stroke="#8d6546" stroke-width="5" stroke-dasharray="6 5"/><circle class="gear" cx="102" cy="104" r="16" fill="#553b29" stroke="#6e4e36" stroke-width="5" stroke-dasharray="6 5"/>`
    + HEAD + `<path d="M84 10c-6-6 4-10-2-16M92 8c6-8-2-10 4-16" stroke="#8b8a90" stroke-width="4" fill="none" opacity=".6"/><rect x="78" y="10" width="14" height="26" fill="#4a3527"/><rect x="75" y="8" width="20" height="6" fill="#6e4e36"/>`
    + `<rect x="32" y="26" width="56" height="64" rx="12" fill="${c}"/><path d="M60 26h16a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H60Z" fill="#8c5732"/>`
    + `<circle cx="60" cy="50" r="17" fill="#3a2719"/><circle cx="60" cy="50" r="13" fill="#ffcf6e"/>` + line('M60 50l7-8', INK, 3) + line('M50 50h3M60 40v3M67 50h3', INK, 1.6)
    + `<rect x="42" y="73" width="36" height="11" rx="2" fill="#ff7a2e"/>` + line('M48 73v11M54 73v11M60 73v11M66 73v11M72 73v11', '#2a1a10', 2.6) + [[38, 33], [82, 33], [38, 83], [82, 83]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#3a2719"/>`).join(''),
  gloam: c => path('M14 122C2 84 28 66 30 42 32 8 88 8 90 42c2 24 28 42 16 80Z', '#2a1f3e') + path('M22 122c-8-34 16-54 16-78 2-26 42-26 44 0 0 24 24 44 16 78Z', '#07050b')
    + path('M30 40C20 34 18 22 24 14c2 10 8 14 14 16Z M90 40c12-4 14-18 8-28-1 10-8 16-14 18Z', '#07050b')
    + HEAD + path('M42 50l15 7c-4 6-14 4-15-7Z M78 50l-15 7c4 6 14 4 15-7Z', '#f4efff') + line('M50 74c6 3 14 3 20 0', c, 1.6)
    + PROP + `<rect x="55" y="92" width="10" height="24" rx="2" fill="${BONE}"/>` + line('M60 92v-5c-5-5 5-8 0-14', '#a9a3b8', 1.8) + path('M48 104c6-5 18-5 24 0l-3 6c-6-3-12-3-18 0Z M50 113c6-4 14-4 20 0l-3 5H53Z', '#2a1f3e'),
  juniper: c => shoulders('#4a2f3a') + HEAD + path('M22 74C6 60 12 40 24 36 22 18 42 8 56 14 70 2 94 12 94 30c16 4 18 30 4 44Z', '#7a2f2a') + path('M60 13c14-9 34-1 34 17 16 4 18 30 4 44H60Z', '#5c2120')
    + path('M40 46c4-14 36-14 40 0l1 20c-3 16-13 25-21 25S42 82 39 66Z', '#d9a27c') + path('M60 36c10 0 17 4 20 10l1 20c-3 16-13 25-21 25Z', '#b57f5e')
    + path('M34 38h52v7H34Z', '#33241c') + `<circle cx="48" cy="40" r="10" fill="#8a6a3a"/><circle cx="72" cy="40" r="10" fill="#8a6a3a"/><circle cx="48" cy="40" r="6.500" fill="${c}"/><circle cx="72" cy="40" r="6.500" fill="${c}"/>` + line('M45 38l4-3M69 38l4-3', '#fff', 1.6)
    + eye(51, 61, '#fff', 4, 3) + eye(69, 61, '#fff', 4, 3) + `<circle class="eye" cx="52" cy="61" r="1.8"/><circle class="eye" cx="70" cy="61" r="1.8"/>` + path('M50 74c6 3 14 3 20-1-2 9-17 11-20 1Z', '#fff', `stroke="${INK}" stroke-width="1.4"`) + path('M41 68l9 3-7 5Z M75 52l6 3-2 5Z', INK, 'opacity=".45"')
    + PROP + line('M88 74c10 8 2 18 10 26', '#e8d6a8', 3.4) + path('M99 94l2 6 7-2-4 6 5 5-7-1-2 7-3-7-7 1 5-5-4-6 7 2Z', '#ffd257') + `<circle cx="30" cy="108" r="11" fill="#1c1a20"/>` + line('M30 97c0-6 6-4 6-10', '#e8d6a8', 2.4),
  zahra: c => shoulders('#6b4a2c') + HEAD + path('M60 12C28 12 22 44 28 74l-8 26c22 12 58 12 80 0l-8-26c6-30 0-62-32-62Z', '#e6d3a8') + path('M60 12c32 0 38 32 32 62l8 26c-11 6-25 9-40 9Z', '#c4aa78')
    + path('M60 32c-16 0-21 14-19 34 4 15 12 21 19 21s15-6 19-21c2-20-3-34-19-34Z', '#8f5f3f') + path('M60 32c16 0 21 14 19 34-4 15-12 21-19 21Z', '#724830')
    + path('M31 38c10-14 48-14 58 0l-2 7c-14-9-40-9-54 0Z', c) + `<circle cx="60" cy="33" r="3.600" fill="#e0bf62"/>` + line('M44 53l12 2M76 53l-12 2', INK, 2.4) + eye(51, 60, '#fff6df', 4, 2.2) + eye(69, 60, '#fff6df', 4, 2.2) + `<circle class="eye" cx="51" cy="60" r="1.6"/><circle class="eye" cx="69" cy="60" r="1.600"/>` + line('M46 60h-4M74 60h4', INK, 1.8) + path('M53 76c4-2 10-2 14 0-4 4-10 4-14 0Z', '#57291f')
    + PROP + path('M88 104c-6-20 0-38 12-42 12 2 18 14 14 28-2 8-6 14-10 16Z', '#5a4332') + path('M92 98c-2-12 2-22 10-26 4 10 2 20-2 28Z', '#e9dcc0') + path('M92 70c0-12 14-16 20-6l-4 8Z', '#3d2c20') + path('M93 66l-8 5 8 3Z', '#e0bf62') + `<circle cx="98" cy="66" r="2" fill="#ffd257"/>` + line('M94 104v6M102 105v5', '#e0bf62', 2.4),
  hob: c => shoulders('#e4dcc8') + path('M44 90h32l8 32H36Z', c) + HEAD + path('M34 48c0-14 52-14 52 0l4 20c-2 18-16 28-30 28S32 86 30 68Z', '#cf9470') + path('M60 38c14 0 26 3 26 10l4 20c-2 18-16 28-30 28Z', '#a9714f')
    + path('M26 46V18c0-4 68-4 68 0v28Z', '#3c4047') + path('M60 15c18 0 34 0 34 3v28H60Z', '#2a2d33') + path('M20 42h80v7H20Z', '#565b63') + line('M26 26c-14-4-14 14 0 12M94 26c14-4 14 14 0 12', '#565b63', 5) + line('M36 24v14', '#6d727a', 3)
    + eye(47, 60, INK, 2.8, 3.2) + eye(73, 60, INK, 2.8, 3.2) + line('M40 53c4-3 8-3 12 0M68 53c4-3 8-3 12 0', '#4a2c1c', 3) + `<ellipse cx="60" cy="69" rx="8" ry="6.500" fill="#d9774f"/>`
    + path('M60 75c-8-6-24-4-32 6 10-1 12 7 22 6 6 0 9-4 10-7 1 3 4 7 10 7 10 1 12-7 22-6-8-10-24-12-32-6Z', '#4a2c1c') + PROP + line('M100 120V74', '#8d6a45', 5) + path('M88 58h24c0 20-24 20-24 0Z', '#6d727a'),
  hild: c => shoulders('#e8eef2') + path('M10 104l8 8 8-9 8 9 8-10 8 10 10-10 10 10 8-10 8 10 8-9 8 9 8-8 8 18H2Z', '#b9c8d2')
    + HEAD + path('M30 46 24 16l14 16 4-28 12 24 6-26 6 26 12-24 4 28 14-16-6 30Z', c) + path('M60 2l6 26 12-24 4 28 14-16-6 30H60Z', '#5fa6c6')
    + path('M38 46c6-10 38-10 44 0l-1 22c-3 15-13 24-21 24S42 83 39 68Z', '#a9c4d6') + path('M60 38c10 0 19 3 22 8l-1 22c-3 15-13 24-21 24Z', '#7f9fb6')
    + line('M36 48c-8 16 0 30-8 52M84 48c8 16 0 30 8 52', '#eef4f7', 9) + line('M32 66l-6 3M31 78l-6 3M88 66l6 3M89 78l6 3', '#8aa5b5', 2) + path('M30 44h60v7H30Z', '#dff3fb') + line('M44 57l12 3M76 57l-12 3', '#2c4554', 2.6) + eye(51, 65, '#fff', 3.8, 2.2) + eye(69, 65, '#fff', 3.8, 2.2) + `<circle class="eye" cx="51" cy="65" r="1.300" fill="#1d6d94"/><circle class="eye" cx="69" cy="65" r="1.300" fill="#1d6d94"/>` + line('M54 80h12', '#2c4554', 2.4) + line('M43 72l5 4-2 5', '#dff3fb', 1.600),
  pike: c => shoulders('#22344a') + line('M22 122V98M98 122V98', '#e0bf62', 4) + HEAD + path('M38 46h44l1 24c-4 14-14 20-23 20S41 84 37 70Z', '#7fa39a') + path('M60 46h22l1 24c-4 14-14 20-23 20Z', '#5c7f79')
    + path('M6 44C24 40 28 12 60 12s36 28 54 32c-16 14-92 14-108 0Z', '#1a2432') + path('M6 44c30 9 78 9 108 0-16 14-92 14-108 0Z', c) + path('M60 18l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z', '#e0bf62') + [[24, 40, 4], [31, 34, 3], [92, 37, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c9c3ae"/><circle cx="${x}" cy="${y}" r="${r * .4}" fill="${INK}"/>`).join('')
    + eye(50, 63, '#d9fff0', 4, 2.800) + eye(70, 63, '#d9fff0', 4, 2.800) + line('M43 57l13 2M77 57l-13 2', '#1f3330', 2.800) + path('M57 62h6l3 10H54Z', '#94b8ad')
    + path('M36 68c6 10 14 6 24 6s18 4 24-6c4 18-2 26-4 40-4-6-4-12-6-14-2 8-2 16-6 24-4-8-2-14-4-20-2 8-2 16-6 22-4-8-2-16-4-22-2 6-2 12-6 18-4-10-2-14-4-22-2 4-4 8-6 14-4-14-6-22-2-40Z', '#3f6b46') + line('M46 80c2 10-2 14 0 22M60 80c-2 12 2 18 0 28M74 80c-2 8 2 12 0 20', '#6f9c5f', 1.800) + path('M53 77h14v3H53Z', '#1f3330'),
  nub: c => path('M16 122C18 84 34 66 60 66s42 18 44 56Z', c) + path('M60 66c26 0 42 18 44 56H60Z', '#94478c') + path('M42 64l18 14 18-14 6 12-24 14-24-14Z', '#5e2a59')
    + HEAD + path('M38 36 12 24l14 24 14 6Z M82 36l26-12-14 24-14 6Z', '#6f9a45') + path('M38 34c2-24 42-24 44 0 2 22-10 36-22 36S36 56 38 34Z', '#8dbb58') + path('M60 16c12 0 21 6 22 18 2 22-10 36-22 36Z', '#6f9a45')
    + path('M36 28C38 8 82 8 84 28c-14-5-34-5-48 0Z', '#3a2b3f') + path('M28 27c20-7 44-7 64 0v5c-20-6-44-6-64 0Z', '#53405a') + eye(50, 42, '#fff3a8', 5, 4) + eye(70, 42, '#fff3a8', 5, 4) + `<circle class="eye" cx="51" cy="42" r="1.800"/><circle class="eye" cx="71" cy="42" r="1.800"/>` + path('M58 46l-6 10h9Z', '#a5d06d') + line('M50 61c6 3 14 2 19-3', INK, 2.200) + path('M53 61l2-4 2 5Z', '#fff')
    + PROP + path('M40 96c4-8 36-8 40 0l-4 18c-8 6-24 6-32 0Z', INK) + path('M44 100c4-6 28-6 32 0l-3 11c-6 4-20 4-26 0Z', '#7aa84c') + eye(53, 103, '#fff3a8', 4.200, 3.400) + eye(67, 103, '#fff3a8', 4.200, 3.400) + `<circle class="eye" cx="54" cy="104" r="1.500"/><circle class="eye" cx="68" cy="104" r="1.500"/>` + `<circle cx="60" cy="90" r="2.600" fill="#e0bf62"/><circle cx="60" cy="118" r="2.600" fill="#e0bf62"/>`,
};

export function portrait(hero) {
  const { color } = HEROES[hero];
  return `<svg class="hero-art" style="--beat:-${Object.keys(HEROES).indexOf(hero) * 0.77}s" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="bg-${hero}" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="${color}" stop-opacity=".62"/><stop offset="1" stop-color="#101216"/></radialGradient></defs><rect width="120" height="120" fill="#101216"/><rect width="120" height="120" fill="url(#bg-${hero})"/><g class="body">${FIGURES[hero](color)}</g></svg>`;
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
