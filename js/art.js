/*
 * Drawings: the window scene, the cat, lesson tiles, event postcards, badges and tab icons.
 * Everything is inline SVG. ld(day, night) picks a colour from the current look, and the
 * a-* classes are the slow movements described in css/style.css.
 */
const ld = (day, night) => `light-dark(${day},${night})`;
let artId = 0;
/* A piece placed inside a larger drawing, s units wide. */
const artPiece = (letter, white, x, y, s) => `<g class="${white ? 'pw' : 'pb'}" transform="translate(${x} ${y}) scale(${s / 45})">${PIECE_ART[letter]}</g>`;

// ---- the cat ---------------------------------------------------------------
const FUR = ld('#e9b273', '#d9a069'), FUR2 = ld('#cf8f51', '#b97b4b'), CREAM = ld('#fff3df', '#f3dfc6'), LINE = '#5a3b2c', BLUSH = ld('#f0a08c', '#dc8d80');
/* moods: sleep, awake, happy */
function catHead(mood) {
  const eyes = {
    sleep: `<path class="ey" d="M-19 0q5.500 5 11 0M8 0q5.500 5 11 0"/><g class="peek"><circle cx="13.5" cy="0" r="3.6" fill="${LINE}"/><circle cx="14.7" cy="-1.3" r="1.2" fill="#fff"/></g>`,
    awake: `<g fill="${LINE}" class="a-blink"><circle cx="-13.5" r="4"/><circle cx="13.5" r="4"/></g><circle cx="-12" cy="-1.5" r="1.3" fill="#fff"/><circle cx="15" cy="-1.5" r="1.3" fill="#fff"/>`,
    happy: '<path class="ey" d="M-19 3q5.500-8 11 0M8 3q5.500-8 11 0"/>'
  }[mood];
  return `<g class="chead"><g class="a-ear"><path d="M-28-6l1-26q.500-4 4-1.5L-6-20z" fill="${FUR}"/><path d="M-23.5-15l.500-12 9 7z" fill="${BLUSH}"/></g><path d="M28-6l-1-26q-.5-4-4-1.5L6-20z" fill="${FUR}"/><path d="M23.500-15l-.5-12-9 7z" fill="${BLUSH}"/>
    <path d="M0-25c18 0 31 10 31 25S18 25 0 25-31 15-31 0-18-25 0-25z" fill="${FUR}"/><path d="M0-25v9M-8-23.5l1.500 7M8-23.5l-1.5 7" stroke="${FUR2}" stroke-width="3.6" stroke-linecap="round"/>
    <ellipse cy="12" rx="13" ry="9.5" fill="${CREAM}"/><circle cx="-21" cy="9" r="4.5" fill="${BLUSH}" opacity=".55"/><circle cx="21" cy="9" r="4.5" fill="${BLUSH}" opacity=".55"/>
    <g fill="none" stroke="${LINE}" stroke-width="2.2" stroke-linecap="round">${eyes}<path d="M0 9v2q-3.5 5-7 1.5M0 11q3.500 5 7 1.5" stroke-width="1.8"/></g><path d="M-3 6h6l-3 3.6z" fill="${LINE}"/></g>`;
}
const catFace = mood => `<svg class="cat cat-face ${mood}" viewBox="-34 -38 68 66" aria-hidden="true">${catHead(mood)}</svg>`;
/* Curled up when asleep, sitting up otherwise. */
function cat(mood, place) {
  if (mood === 'sleep') return `<svg class="cat sleep" viewBox="0 0 190 122" aria-hidden="true" ${place || ''}>
    <g class="a-breathe"><path d="M34 112C24 66 62 38 110 38c46 0 74 32 66 74z" fill="${FUR}"/><path d="M100 44q-3 10 1 18M122 46q0 9 5 17M142 53q1 8 6 13" stroke="${FUR2}" stroke-width="6" stroke-linecap="round" fill="none"/></g>
    <g class="a-tail"><path d="M172 100c4 14-20 14-44 12-24-2-40 2-58-4" stroke="${FUR2}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M84 110.5q-8 0-14-2.5" stroke="${CREAM}" stroke-width="15" stroke-linecap="round"/></g>
    <g transform="translate(50 86) rotate(-5)">${catHead('sleep')}</g><g class="zz" fill="none" stroke="${ld('#6f8a6a', '#f2d9a8')}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M66 32h8l-8 9h8"/><path d="M82 10h10L82 21h10"/></g></svg>`;
  return `<svg class="cat ${mood}" viewBox="0 0 130 150" aria-hidden="true" ${place || ''}>
    <g class="a-swish"><path d="M88 134c30 6 36-16 26-34-4-8-1-14 5-17" stroke="${FUR2}" stroke-width="12" stroke-linecap="round" fill="none"/></g>
    <path d="M28 142c-6-34 6-68 36-68s42 34 36 68c-1 5-71 5-72 0z" fill="${FUR}"/><path d="M46 142c-4-26 2-52 18-52s22 26 18 52z" fill="${CREAM}"/><path d="M31 112q7 0 11 4M97 112q-7 0-11 4M29 125q7 0 11 4M99 125q-7 0-11 4" stroke="${FUR2}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <ellipse cx="50" cy="142" rx="13" ry="7" fill="${CREAM}"/><ellipse cx="78" cy="142" rx="13" ry="7" fill="${CREAM}"/><g class="a-nod"><g transform="translate(64 50)">${catHead(mood)}</g></g></svg>`;
}

// ---- small props -----------------------------------------------------------
const cloud = (x, y, s, cls) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cls || 'a-drift'}" d="M12 30a12 12 0 0 1 2-24 17 17 0 0 1 32-3 14 14 0 0 1 24 9 9.5 9.5 0 0 1-1 18z" fill="${ld('#ffffff', '#6d73a3')}" opacity=".85"/></g>`;
const star = (x, y, r, i) => `<path class="a-twinkle" style="--i:${i || 0}" transform="translate(${x} ${y}) scale(${r})" d="M0-1Q.150-.15 1 0 .15.150 0 1-.15.150-1 0-.15-.15 0-1z" fill="${ld('transparent', '#ffe9b8')}"/>`;
const pine = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-44l13 17H8l11 15h-7L23 0H-23l11-12h-7L-8-27h-5z" fill="${c}"/>`;
const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2.5-16h5V0h-5z" fill="${ld('#a57f58', '#574553')}"/><path d="M0-50c13 0 20 11 18 21s-10 14-18 14-16-4-18-14S-13-50 0-50z" fill="${c}"/></g>`;
const cottage = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M32-40h8v18h-8z" fill="${ld('#b98a68', '#6b5262')}"/><g fill="none" stroke="${ld('#ffffff', '#8b8fba')}" stroke-width="5" stroke-linecap="round" opacity=".7"><path class="a-smoke" d="M36-46q-6-6 0-12t0-12"/></g><path d="M4-20h42V6H4z" fill="${ld('#fff3dc', '#8d7a90')}"/><path d="M-2-18L25-42l27 24z" fill="${ld('#d98f73', '#7b4f63')}"/><path d="M21-8h9V6h-9z" fill="${ld('#9a6f4e', '#53405a')}"/><path d="M8-12h8v8H8zM35-12h8v8h-8z" fill="${ld('#a9cdd6', '#ffd587')}"/></g>`;
/* Soft light around something, fading to nothing. */
const glow = (x, y, r, day, night) => { const u = 'g' + ++artId; return `<radialGradient id="${u}"><stop stop-color="${ld(day, night)}" stop-opacity=".85"/><stop offset=".35" stop-color="${ld(day, night)}" stop-opacity=".45"/><stop offset="1" stop-color="${ld(day, night)}" stop-opacity="0"/></radialGradient><circle class="a-glow" cx="${x}" cy="${y}" r="${r}" fill="url(#${u})"/>`; };
const mug = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g fill="none" stroke="${ld('#ffffff', '#cfd2ea')}" stroke-width="3.5" stroke-linecap="round" opacity=".75"><path class="a-smoke" d="M13-40q-5-6 0-11t0-11"/><path class="a-smoke" style="--i:3" d="M25-40q-5-6 0-11t0-11"/></g><path d="M36-26h5a8 8 0 0 1 0 16h-6" fill="none" stroke="${ld('#7fa6a4', '#5c8790')}" stroke-width="4.5"/><path d="M0-33h38v23a10 10 0 0 1-10 10H10A10 10 0 0 1 0-10z" fill="${ld('#93bab6', '#6b98a0')}"/><path d="M19-11l-7-7a4.300 4.3 0 0 1 7-5 4.3 4.3 0 0 1 7 5z" fill="${ld('#fff6e6', '#f0dcc6')}"/></g>`;
const plant = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="a-sway"><g fill="${ld('#7fa56d', '#54806a')}"><path d="M20-32C6-44-2-62-4-80 14-74 24-56 22-32z"/><path d="M22-32C18-54 24-78 34-94c10 18 6 44-8 62z"/><path d="M24-32c4-18 16-32 32-38 0 18-12 34-28 40z"/></g><path d="M22-32C10-40-2-44-14-44c6 12 20 18 34 15zM26-32c10-10 24-14 38-12-6 12-20 18-36 15z" fill="${ld('#9cc086', '#6d9b7c')}"/></g><path d="M0-36h48l-5 30a7 7 0 0 1-7 6H12a7 7 0 0 1-7-6z" fill="${ld('#de9f7e', '#a86d63')}"/><path d="M-3-40h54v9H-3z" fill="${ld('#ebb596', '#bd8073')}"/></g>`;
const flag = (x, y, c, i) => `<path d="M${x} ${y}v-26" stroke="${ld('#8d6b50', '#c0a08d')}" stroke-width="2.5" stroke-linecap="round"/><path class="a-flag" style="--i:${i || 0}" d="M${x + 1} ${y - 26}q8-4 14 0t10 0l-4 6 4 6q-5 3-10 0t-14 0z" fill="${c}"/>`;

// ---- the window ------------------------------------------------------------
function scene() {
  const u = 'w' + ++artId, bulbs = [110, 148, 190, 230, 270, 350, 390, 430, 472, 510].map((x, i) => { const t = (x - 82) / 228 % 1, y = 18 + 120 * t * (1 - t); return `<circle class="a-glow" style="--i:${i % 4}" cx="${x}" cy="${y + 6}" r="5.5" fill="${[ld('#f2c98d', '#ffd98c'), ld('#e9a99c', '#ffb59b'), ld('#a9c99a', '#cfe6a3')][i % 3]}"/>`; }).join('');
  return `<svg class="scene" viewBox="30 0 560 352" aria-hidden="true">
    <defs><clipPath id="${u}c"><path d="M134 312V168C134 84 212 38 310 38s176 46 176 130v144z"/></clipPath>
      <linearGradient id="${u}s" x2="0" y2="1"><stop stop-color="${ld('#bfe0e6', '#2a3263')}"/><stop offset=".6" stop-color="${ld('#e6f0dc', '#5b5488')}"/><stop offset="1" stop-color="${ld('#fbe6c4', '#a87a93')}"/></linearGradient>
</defs>
    <g clip-path="url(#${u}c)"><path d="M120 30h380v290H120z" fill="url(#${u}s)"/>
      ${glow(412, 112, 70, '#fff2c8', '#ffe3a8')}<circle cx="412" cy="112" r="25" fill="${ld('#ffe3a0', '#fdf0cf')}"/><path d="M407 100a3 3 0 1 0 .1 0zM420 118a4 4 0 1 0 .1 0zM408 120a2 2 0 1 0 .1 0z" fill="${ld('transparent', '#ecd3a0')}"/>
      ${[[176, 150, 5], [206, 104, 4], [246, 72, 5], [286, 118, 3.5], [342, 78, 4.5], [366, 150, 3.5], [462, 160, 4], [226, 168, 3]].map((a, i) => star(...a, i)).join('')}
      ${cloud(166, 96, .9)}${cloud(330, 66, .7, 'a-drift slow')}${cloud(404, 150, .8)}
      <path d="M120 230q60-44 130-14t120-22 130 10v116H120z" fill="${ld('#c3dcc3', '#4c5684')}"/><path d="M120 262q70-38 150-14t230-22v94H120z" fill="${ld('#a5c997', '#3f5475')}"/>
      ${cottage(356, 246, .92)}${tree(330, 254, .7, ld('#7fae77', '#35506a'))}${tree(436, 244, .9, ld('#8cb67f', '#3a5870'))}${tree(458, 248, .65, ld('#7fae77', '#35506a'))}
      <path d="M120 290q90-34 200-12t180-14v56H120z" fill="${ld('#88b37d', '#33495f')}"/>${pine(172, 286, .85, ld('#6d9b70', '#2b4159'))}${pine(200, 288, .62, ld('#7aa77a', '#304861'))}</g>
    <g fill="none" stroke="${ld('#fffaf0', '#86706f')}" stroke-linejoin="round"><path d="M134 316V168C134 84 212 38 310 38s176 46 176 130v148" stroke-width="13"/><path d="M310 40v272M136 188h348" stroke-width="7"/></g>
    <path d="M66 22h488" stroke="${ld('#bf9468', '#7d5f58')}" stroke-width="7" stroke-linecap="round"/><circle cx="64" cy="22" r="8" fill="${ld('#a97c50', '#957067')}"/><circle cx="556" cy="22" r="8" fill="${ld('#a97c50', '#957067')}"/>
    <g fill="${ld('#f5cdb4', '#8f5f72')}"><path class="a-curtain" d="M76 24h104c0 92-22 146-70 184-10 36-4 76 2 108H76z"/><path class="a-curtain r" d="M544 24H440c0 92 22 146 70 184 10 36 4 76-2 108h36z"/></g>
    <g fill="none" stroke="${ld('#e8b093', '#7a4d63')}" stroke-width="3" stroke-linecap="round"><path d="M100 30c2 70-4 130-14 172M136 30c-2 66-18 122-42 166M520 30c-2 70 4 130 14 172M484 30c2 66 18 122 42 166"/></g><path d="M76 204q20 10 38 2M544 204q-20 10-38 2" stroke="${ld('#8fb083', '#dcae72')}" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M82 18q114 60 228 0q114 60 228 0" fill="none" stroke="${ld('#a98d6c', '#5a4a58')}" stroke-width="2"/>${bulbs}
    <path d="M48 316h524a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z" fill="${ld('#d3a878', '#7d5f58')}"/><path d="M58 327h120M210 330h190M430 326h96" stroke="${ld('#bd8f5f', '#6a4f4e')}" stroke-width="2.5" stroke-linecap="round"/><path d="M52 340h516l-10 8H62z" fill="${ld('#b88b5d', '#5f4748')}" opacity=".6"/>
    ${plant(72, 316, .98)}
    <g><rect x="136" y="300" width="86" height="16" rx="4" fill="${ld('#86aeb0', '#5c8790')}"/><rect x="142" y="285" width="74" height="15" rx="4" fill="${ld('#e6b06d', '#c98d5c')}"/><path d="M148 292.5h20M144 308h26" stroke="#fff8" stroke-width="3" stroke-linecap="round"/>${artPiece('n', true, 154, 232, 54)}</g>
    <ellipse cx="322" cy="312" rx="98" ry="10" fill="${ld('#e59c8e', '#a75f70')}"/><ellipse cx="322" cy="306" rx="92" ry="8" fill="${ld('#f0b3a5', '#bd7480')}"/>${cat('sleep', 'x="232" y="198" width="172" height="110"')}
    ${mug(428, 316, .92)}
    ${glow(518, 226, 150, '#fff3cf00', '#ffc870')}
    <path d="M518 246v62" stroke="${ld('#a97c50', '#c79a72')}" stroke-width="6"/><path d="M494 316q0-12 24-12t24 12z" fill="${ld('#a97c50', '#c79a72')}"/><path d="M500 194h36l20 54h-76z" fill="${ld('#f7dfae', '#ffd992')}"/><path d="M480 248h76" stroke="${ld('#e6bf83', '#f2b264')}" stroke-width="6" stroke-linecap="round"/></svg>`;
}

// ---- lesson tiles ----------------------------------------------------------
const tile = (cls, sky, body) => `<svg class="tile ${cls}" viewBox="0 0 260 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h260v150H0z" fill="${sky}"/>${body}</svg>`;
const sprout = (x, y, s, i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="a-sway" style="--i:${i}"><path d="M0 0v-18" stroke="${ld('#6b9660', '#7fb58c')}" stroke-width="3.5" stroke-linecap="round"/><path d="M0-16c-2-11-10-14-17-13 1 10 8 15 17 13zM0-18c2-11 10-14 17-13-1 10-8 15-17 13z" fill="${ld('#82b072', '#8cc59a')}"/></g></g>`;
const GUIDE_ART = {
  openings: () => tile('t-op', ld('#e2efd2', '#38535c'), `<circle cx="206" cy="40" r="20" fill="${ld('#fbdc91', '#f6e3b4')}"/>${cloud(26, 18, .75)}<path d="M0 92q60-34 130-12t130-16v90H0z" fill="${ld('#c3dcab', '#40695f')}"/>
    <g fill="${ld('#fffdf2', '#8fa8a0')}">${[8, 30, 52, 188, 210, 232].map(x => `<path d="M${x} 122V88l7-7 7 7v34z"/>`).join('')}<path d="M0 95h74v6H0zM180 95h80v6h-80zM0 110h74v6H0zM180 110h80v6h-80z"/></g>
    <path d="M0 126q130-22 260 0v24H0z" fill="${ld('#b58b66', '#5e4a4f')}"/>${sprout(38, 128, .9, 0)}${sprout(78, 124, 1.1, 2)}${sprout(184, 124, 1, 1)}${sprout(222, 128, 1.2, 3)}${artPiece('p', true, 92, 46, 78)}`),
  vision: () => tile('t-vi', ld('#d3e4f0', '#333f70'), `${cloud(20, 24, .8)}${cloud(176, 14, .9, 'a-drift slow')}${star(40, 30, 6, 0)}${star(80, 54, 4, 1)}${star(150, 24, 5, 2)}${star(224, 44, 6, 3)}${star(196, 78, 3.5, 1)}<circle cx="222" cy="78" r="13" fill="${ld('#fff6d8', '#fbeac2')}"/>
    <path d="M0 106q70-42 150-16t110-10v70H0z" fill="${ld('#b2cfdf', '#435585')}"/><path d="M0 130q110-34 260-6v26H0z" fill="${ld('#92b9cb', '#38496f')}"/>
    <g stroke="${ld('#a97c50', '#b08a72')}" stroke-width="4.5" stroke-linecap="round"><path d="M170 92l-14 36M172 92l2 36M174 92l16 34"/></g><g class="a-look"><path d="M150 96l46-23 7 14-46 21z" fill="${ld('#e2ab72', '#d39b69')}"/><path d="M194 71l10-5 10 20-10 5z" fill="${ld('#c98a5c', '#b77c58')}"/></g>${artPiece('b', true, 66, 48, 82)}`),
  tactics: () => tile('t-ta', ld('#fbe3c6', '#46395a'), `${star(34, 24, 5, 0)}${star(118, 18, 4, 2)}${star(222, 28, 5, 1)}<path d="M0 98q80-30 260-8v60H0z" fill="${ld('#f0cda2', '#5b4968')}"/>${pine(26, 112, 1.5, ld('#a9c29a', '#39546a'))}${pine(60, 110, 1.05, ld('#93b189', '#314a60'))}${pine(238, 112, 1.6, ld('#a9c29a', '#39546a'))}
    <path d="M0 114q120-18 260 0v36H0z" fill="${ld('#dcae7e', '#4e4058')}"/>${glow(182, 106, 66, '#ffd07a', '#ffb45e')}<path d="M160 132l44-8M160 124l44 8" stroke="${ld('#9a6f4e', '#8a6152')}" stroke-width="8" stroke-linecap="round"/><path class="a-flame" d="M182 124c-17 0-20-14-12-24 1 5 4 6 6 5-2-11 4-18 11-23-1 9 5 12 9 20 5 11-1 22-14 22z" fill="#f0935a"/><path class="a-flame" style="--i:1" d="M183 124c-8 0-11-7-6-14 2-3 5-5 6-10 4 6 9 10 8 16-1 5-4 8-8 8z" fill="#ffd77e"/>${artPiece('n', true, 74, 46, 86)}`),
  attack: () => tile('t-at', ld('#f7dcd5', '#563c5c'), `${cloud(30, 20, .7)}${cloud(170, 66, .6, 'a-drift slow')}${star(60, 22, 5, 0)}${star(232, 96, 4, 2)}<path d="M0 112q70-38 140-24t120-18v80H0z" fill="${ld('#efbdb1', '#754a68')}"/><path d="M0 132q130-32 260-4v22H0z" fill="${ld('#dd9f94', '#643f5b')}"/>
    <g class="a-kite"><path d="M206 18l20 20-14 27-24-20z" fill="${ld('#f2c26f', '#f0b968')}"/><path d="M206 18l6 47M226 38l-38 7" stroke="${ld('#fff6df', '#8a5a5c')}" stroke-width="2"/><path d="M212 65q-14 12-4 24t-8 24" fill="none" stroke="${ld('#a86f62', '#e2b3a8')}" stroke-width="2.5" stroke-linecap="round"/><path d="M203 80l10-3-2 9zM200 98l10-1-4 8z" fill="${ld('#8fb083', '#9cc79a')}"/></g>${flag(36, 122, ld('#8fb083', '#8abf97'), 1)}${flag(62, 116, ld('#e8a35f', '#f0b968'), 3)}${artPiece('q', true, 86, 48, 84)}`),
  defense: () => tile('t-de', ld('#cfe5e0', '#2c4b5c'), `${cloud(18, 8, 1.05)}${cloud(120, 2, 1.2, 'a-drift slow')}${cloud(196, 20, .8)}<g stroke="${ld('#86b1b5', '#7fb0bd')}" stroke-width="3" stroke-linecap="round">${[[22, 56], [44, 82], [66, 52], [186, 58], [210, 84], [232, 60], [30, 104], [240, 100], [200, 38], [58, 28]].map((a, i) => `<path class="a-rain" style="--i:${i % 5}" d="M${a[0]} ${a[1]}l-3 11"/>`).join('')}</g>
    <path d="M0 122q130-22 260 0v28H0z" fill="${ld('#a3cabb', '#3a6a70')}"/><ellipse cx="206" cy="134" rx="32" ry="6" fill="${ld('#86b8bb', '#5b93a0')}"/><ellipse cx="46" cy="136" rx="22" ry="5" fill="${ld('#86b8bb', '#5b93a0')}"/>${artPiece('r', true, 90, 58, 78)}
    <path d="M129 26v44" stroke="${ld('#a97c50', '#c79a72')}" stroke-width="4.5"/><path d="M62 62c2-32 34-46 67-46s65 14 67 46q-11-8-22 0-11-8-23 0-11-8-22 0-11-8-22 0-12-8-23 0-11-8-22 0z" fill="${ld('#ec9f86', '#d98474')}"/><path d="M107 62c0-26 10-42 22-46 12 4 22 20 22 46-11-8-22 0-22 0s-11-8-22 0z" fill="${ld('#f8c7ae', '#eaa48d')}"/><circle cx="129" cy="14" r="4" fill="${ld('#a97c50', '#c79a72')}"/>`),
  endgames: () => tile('t-en', ld('#dfd8f0', '#2d2d5a'), `${star(34, 32, 6, 0)}${star(70, 60, 4, 2)}${star(226, 72, 5, 1)}${star(110, 20, 4, 3)}${glow(190, 50, 66, '#fff8e4', '#f8dfa8')}<circle cx="190" cy="50" r="28" fill="${ld('#fff5dc', '#fae8bd')}"/><circle cx="182" cy="44" r="5" fill="${ld('#f1e2c2', '#ecd39c')}"/><circle cx="199" cy="58" r="3.5" fill="${ld('#f1e2c2', '#ecd39c')}"/>
    <path d="M0 96q50-22 110-8t150-10v30H0z" fill="${ld('#c2b7e0', '#45447a')}"/><path d="M0 104h260v46H0z" fill="${ld('#b3b5e2', '#3a3d74')}"/><g stroke="${ld('#fff3d6', '#fae0a2')}" stroke-width="3.5" stroke-linecap="round" opacity=".8"><path class="a-ripple" d="M168 114h44"/><path class="a-ripple" style="--i:1" d="M176 124h30"/><path class="a-ripple" style="--i:2" d="M166 134h38"/></g>
    <ellipse cx="104" cy="136" rx="66" ry="12" fill="${ld('#97bd92', '#4b7a72')}"/>${artPiece('k', true, 64, 50, 82)}<path d="M160 138q4-12 1-24M166 138q8-8 7-20" stroke="${ld('#7ba577', '#6aa08c')}" stroke-width="3" stroke-linecap="round" fill="none"/>`)
};
const guideArt = (id, piece) => GUIDE_ART[id] ? GUIDE_ART[id]() : tile('t-any', ld('#e8e6cf', '#43506e'), `<path d="M0 116q130-30 260 0v34H0z" fill="${ld('#c9d8b0', '#4d6b74')}"/>${artPiece(PIECE_ART[piece] ? piece : 'n', true, 88, 42, 84)}`);

// ---- event postcards -------------------------------------------------------
const lit = ld('#fdf0cd', '#ffd68a');
const EVENT_ART = {
  cafe: () => tile('', ld('#d9e8dd', '#364a66'), `${cloud(196, 14, .7)}${star(28, 24, 5, 0)}${star(232, 22, 5, 1)}<path d="M46 34h168v98H46z" fill="${ld('#f8e2c8', '#7b6076')}"/><path d="M58 80h62v36H58zM174 76h28v56h-28z" fill="${lit}"/><path d="M128 76h36v56h-36z" fill="${ld('#8fb0a0', '#4f7b80')}"/><path d="M134 82h24v28h-24z" fill="${lit}"/><path d="M89 80v36M58 98h62" stroke="${ld('#c79a6b', '#5b4458')}" stroke-width="3"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${42 + i * 22} 56h22v14a11 9 0 0 1-22 0z" fill="${i % 2 ? ld('#fff8ea', '#e8d5c4') : ld('#e39a80', '#c5746c')}"/>`).join('')}<path d="M42 50h176v7H42z" fill="${ld('#c97f67', '#9d5a5c')}"/><rect x="98" y="26" width="64" height="20" rx="8" fill="${ld('#8b6a4d', '#4d3a50')}"/><path d="M120 31h14v6a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5zM134 33q6 0 5 3t-5 3" fill="none" stroke="${lit}" stroke-width="2.5"/><path d="M0 130h260v20H0z" fill="${ld('#c9bfa3', '#4a4b66')}"/>${plant(14, 134, .52)}${plant(222, 134, .5)}`),
  library: () => tile('', ld('#ead9bd', '#4b3c52'), `<path d="M96 116V56a34 34 0 0 1 68 0v60z" fill="${ld('#c5e0e4', '#3b4477')}"/>${star(116, 52, 4, 0)}${star(142, 66, 4.5, 2)}${star(130, 38, 3, 1)}<path d="M96 116V56a34 34 0 0 1 68 0v60zM130 22v94M96 72h68" fill="none" stroke="${ld('#fffaf0', '#93766f')}" stroke-width="5"/>
    ${[0, 176].map(o => `<path d="M${o} 0h84v132H${o}z" fill="${ld('#c0946a', '#6d5055')}"/>${[8, 46, 84].map((y, r) => `<path d="M${o + 7} ${y}h70v32H${o + 7}z" fill="${ld('#a67a52', '#513b48')}"/>${[0, 1, 2, 3, 4, 5, 6].map(i => { const h = 20 + (i * 7 + r * 5 + o) % 10; return `<rect x="${o + 10 + i * 9.2}" y="${y + 32 - h}" width="8" height="${h}" rx="1.5" fill="${[ld('#e39a80', '#c5746c'), ld('#8fb083', '#6f9f85'), ld('#f0c987', '#dba75f'), ld('#86aeb8', '#5c8ba0'), ld('#d7a3ae', '#a8718a')][(i + r * 2 + (o ? 1 : 0)) % 5]}"/>`; }).join('')}`).join('')}`).join('')}<path d="M0 130h260v20H0z" fill="${ld('#b1845b', '#5a434e')}"/><ellipse cx="130" cy="138" rx="62" ry="7" fill="${ld('#d98f80', '#985a6b')}"/>`),
  harbour: () => tile('', ld('#fbe5cd', '#3a3f6e'), `<circle cx="76" cy="66" r="22" fill="${ld('#f8c48c', '#fbe3ae')}"/>${cloud(110, 20, .8)}${star(36, 26, 5, 0)}${star(150, 40, 4, 2)}<path d="M0 88h260v62H0z" fill="${ld('#9cc9cc', '#3c6485')}"/><g stroke="${ld('#d9eeea', '#7fa9c0')}" stroke-width="3" stroke-linecap="round"><path class="a-ripple" d="M24 104h30"/><path class="a-ripple" style="--i:1" d="M56 118h26"/><path class="a-ripple" style="--i:2" d="M146 112h28"/><path class="a-ripple" style="--i:3" d="M20 134h34"/></g>
    <g class="a-bob"><path d="M66 112h78q-6 20-20 20H86q-14 0-20-20z" fill="${ld('#d9826c', '#b8656a')}"/><path d="M104 40v72" stroke="${ld('#8d6b50', '#c9a58c')}" stroke-width="4"/><path d="M108 44c22 14 28 34 28 58h-28z" fill="${ld('#fffaf0', '#f0e0cf')}"/><path d="M100 56c-14 12-20 28-20 46h20z" fill="${ld('#f5d9a6', '#e0b878')}"/></g>
    <path d="M176 150q6-34 44-34t40 14v20z" fill="${ld('#9db98d', '#46656c')}"/><path d="M204 118l6-66h22l6 66z" fill="${ld('#fffaf0', '#e8dacf')}"/><path d="M208 74h26l2 17h-30zM205 106h32l1 12h-34z" fill="${ld('#e39a80', '#c5746c')}"/>${glow(221, 42, 44, '#fff0b8', '#ffd68a')}<path d="M212 34h18v18h-18z" fill="${lit}"/><path d="M207 34l14-13 14 13z" fill="${ld('#c97f67', '#9d5a5c')}"/>`),
  clocktower: () => tile('', ld('#dbe3f1', '#363a68'), `${cloud(20, 26, .9)}${cloud(188, 40, .7, 'a-drift slow')}${star(48, 24, 5, 0)}${star(208, 26, 5, 2)}<g>${[[0, 88, 38, 'a'], [34, 74, 40, 'b'], [186, 78, 40, 'b'], [224, 92, 40, 'a']].map(([x, y, w, k]) => `<path d="M${x} ${y}h${w}v62H${x}z" fill="${k === 'a' ? ld('#f0d3bd', '#69587c') : ld('#e6c5c0', '#5d4f78')}"/><path d="M${x - 4} ${y}l${w / 2 + 4}-20 ${w / 2 + 4} 20z" fill="${ld('#c98d7c', '#4a3c60')}"/><path d="M${x + 8} ${y + 14}h9v12h-9zM${x + 22} ${y + 14}h9v12h-9z" fill="${lit}"/>`).join('')}</g>
    <path d="M100 50h60v100h-60z" fill="${ld('#f7e6c9', '#837090')}"/><path d="M94 46h72v9H94z" fill="${ld('#d9b98f', '#6a5876')}"/><path d="M98 46l32-38 32 38z" fill="${ld('#86a7b8', '#4d6489')}"/><circle cx="130" cy="80" r="22" fill="${lit}"/><circle cx="130" cy="80" r="22" fill="none" stroke="${ld('#a97c50', '#5b4458')}" stroke-width="4"/><path d="M130 80V66" stroke="#5a3b2c" stroke-width="3.5" stroke-linecap="round"/><path class="a-clock" d="M130 80h10" stroke="#5a3b2c" stroke-width="3.5" stroke-linecap="round"/><path d="M120 150v-22a10 10 0 0 1 20 0v22z" fill="${ld('#a97c50', '#4f3d55')}"/><path d="M0 140h260v10H0z" fill="${ld('#b9c6a5', '#45506a')}"/>`),
  regional: () => tile('', ld('#e3ecd6', '#3a4a5e'), `${cloud(16, 14, .8)}${cloud(192, 20, .7, 'a-drift slow')}${star(40, 28, 5, 0)}${star(220, 30, 5, 2)}${tree(22, 134, 1.5, ld('#a3c48f', '#46705f'))}${tree(238, 134, 1.5, ld('#a3c48f', '#46705f'))}<path d="M58 62h144v70H58z" fill="${ld('#f3e1c5', '#6f647f')}"/><path d="M48 62l82-42 82 42z" fill="${ld('#ead0a8', '#857690')}"/><circle cx="130" cy="47" r="8" fill="${ld('#d9947f', '#c5746c')}"/>
    <path d="M116 88h28v44h-28z" fill="${ld('#a97c50', '#4f3d55')}"/><g fill="${ld('#fffaf0', '#c6b7c4')}">${[64, 90, 154, 180].map(x => `<path d="M${x} 72h16v56H${x}zM${x - 3} 66h22v7h-22z"/>`).join('')}</g><path d="M50 62h160v6H50z" fill="${ld('#dcbd90', '#5d5170')}"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path class="a-sway d" style="--i:${i}" d="M${56 + i * 19} ${70 + [0, 5, 8, 9, 9, 8, 5, 0][i]}h14l-7 13z" fill="${[ld('#e39a80', '#e08c7c'), ld('#8fb083', '#8abf97'), ld('#f0c987', '#f0b968')][i % 3]}"/>`).join('')}<path d="M44 130h172v8H44zM34 138h192v12H34z" fill="${ld('#d8c7a6', '#53506e')}"/><path d="M0 140h34v10H0zM226 140h34v10h-34z" fill="${ld('#b9d0a2', '#456a5e')}"/>`),
  championship: () => tile('', ld('#f9dccb', '#3b3263'), `${cloud(14, 40, .8)}${cloud(200, 16, .8, 'a-drift slow')}${star(30, 22, 5, 0)}${star(76, 44, 4, 2)}${star(226, 60, 5, 1)}${glow(130, 62, 90, '#fff3d6', '#e8b070')}<path d="M0 124q60-30 130-26t130 20v32H0z" fill="${ld('#b9cfa0', '#4b5f7a')}"/>
    <g fill="${ld('#fbeedb', '#8f7fa6')}"><path d="M84 62h22v54H84zM154 62h22v54h-22zM112 44h36v72h-36zM100 82h60v34h-60z"/></g><g fill="${ld('#c78fa0', '#6b4b82')}"><path d="M80 62l15-24 15 24zM150 62l15-24 15 24zM106 44l24-30 24 30z"/></g><path d="M91 72h8v12h-8zM161 72h8v12h-8zM125 54h10v14h-10z" fill="${lit}"/><path d="M118 116v-16a12 12 0 0 1 24 0v16z" fill="${ld('#a97c50', '#463757')}"/>
    <g transform="translate(95 40) scale(.6)">${flag(0, 0, ld('#e39a80', '#f0b968'), 0)}</g><g transform="translate(165 40) scale(.6)">${flag(0, 0, ld('#e39a80', '#f0b968'), 2)}</g><g transform="translate(130 16) scale(.6)">${flag(0, 0, ld('#e8b45f', '#ff9f8c'), 1)}</g><path d="M0 138q130-24 260 0v12H0z" fill="${ld('#9fbf8c', '#3f5570')}"/><path d="M124 116q-4 18 10 34h20q-14-16-12-34z" fill="${ld('#ecd6ac', '#8a7a96')}"/>`)
};
const eventArt = id => EVENT_ART[id] ? EVENT_ART[id]() : tile('', ld('#e3ecd6', '#3a4a5e'), '');

// ---- icons -----------------------------------------------------------------
const icon = (d, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PAW = '<ellipse cx="12" cy="16" rx="5" ry="4.2"/><ellipse cx="5.5" cy="11" rx="2" ry="2.7"/><ellipse cx="9.7" cy="6.8" rx="2" ry="2.8"/><ellipse cx="14.3" cy="6.8" rx="2" ry="2.8"/><ellipse cx="18.5" cy="11" rx="2" ry="2.7"/>';
const ICONS = {
  home: '<path class="fl" d="M4 11l8-7 8 7v8a1.500 1.5 0 0 1-1.5 1.5h-13A1.500 1.5 0 0 1 4 19z"/><path d="M4 11l8-7 8 7v8a1.500 1.5 0 0 1-1.5 1.5h-13A1.500 1.5 0 0 1 4 19zM9.500 20v-5.5h5V20"/>',
  play: '<path class="fl" d="M12 3.5a3.500 3.5 0 0 1 2.3 6.1l1.700 1.4h-1.5c.2 3 1.5 4.8 3.5 6.5v3H6v-3c2-1.7 3.3-3.5 3.5-6.5H8l1.700-1.4A3.500 3.5 0 0 1 12 3.5z"/><path d="M12 3.5a3.500 3.5 0 0 1 2.3 6.1l1.700 1.4h-1.5c.2 3 1.5 4.8 3.5 6.5v3H6v-3c2-1.7 3.3-3.5 3.5-6.5H8l1.700-1.4A3.500 3.5 0 0 1 12 3.5z"/>',
  puzzles: '<path class="fl" d="M4 8h4.500a2.500 2.5 0 1 1 5 0H18v4.500a2.500 2.5 0 1 1 0 5V20H4z"/><path d="M4 8h4.500a2.500 2.5 0 1 1 5 0H18v4.200a2.500 2.5 0 1 1 0 4.6V20H4z"/>',
  trophies: '<path class="fl" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H4c0 3 1 4.5 3.3 5M17 5.5h3c0 3-1 4.5-3.3 5M12 14v3M8.500 20h7M9.500 20c0-2 1-3 2.5-3s2.500 1 2.5 3"/>',
  settings: '<path d="M4 7h7M17 7h3M4 17h3M13 17h7"/><circle class="fl" cx="14" cy="7" r="2.8"/><circle cx="14" cy="7" r="2.8"/><circle class="fl" cx="10" cy="17" r="2.8"/><circle cx="10" cy="17" r="2.8"/>',
  back: '<path d="M14.500 5.5L8 12l6.500 6.5"/>', next: '<path d="M9.500 5.5L16 12l-6.5 6.5"/>', lock: '<path class="fl" d="M6 11h12v8.500H6z"/><path d="M6 11h12v8.500H6zM8.500 11V8a3.500 3.5 0 0 1 7 0v3"/>', check: '<path d="M5 12.5l4.500 4.5L19 7.5"/>',
  sun: '<circle class="fl" cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.6L7 7M17 17l1.400 1.4M18.400 5.6L17 7M7 17l-1.4 1.4"/>', moon: '<path class="fl" d="M19.500 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path d="M19.500 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>', auto: '<circle cx="12" cy="12" r="8"/><path class="fl" d="M12 4a8 8 0 0 1 0 16z"/>'
};
const ico = name => icon(ICONS[name]);
const paw = on => icon(PAW, 'paw' + (on ? ' on' : ''));

/* Badges: a round keepsake with a little picture. d uses the cream ink; m is the medallion colour. */
const BADGE_ART = {
  first: ['#8bb27c', '<path d="M12 19v-8M12 12c-.5-4-3-5.5-6.5-5.5.300 4 2.7 6 6.5 5.5zM12 10.5c.500-3.5 2.7-5 6-5-.2 3.7-2.3 5.5-6 5z"/>'],
  three: ['#e2ab57', '<path d="M12 5l2.100 4.5 4.9.6-3.6 3.4.9 4.9-4.3-2.4-4.3 2.4.9-4.9L5 10.1l4.900-.6z"/>'],
  camp: ['#d98d70', '<path d="M12 6L4.500 18.5h15zM12 11l-3.5 7.5M12 11l3.500 7.5"/>'],
  camps: ['#c98fa6', '<circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="6.5" r="2.4"/><circle cx="12" cy="17.5" r="2.4"/><circle cx="7.2" cy="9.2" r="2.4"/><circle cx="16.8" cy="9.2" r="2.4"/><circle cx="7.2" cy="14.8" r="2.4"/><circle cx="16.8" cy="14.8" r="2.4"/>'],
  perfect: ['#7f93c2', '<path d="M10 5l1.500 4.5L16 11l-4.5 1.5L10 17l-1.5-4.5L4 11l4.500-1.5zM17.500 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>'],
  win: ['#7fa9a6', '<path d="M12 5a3 3 0 0 1 2 5.2l1.500 1.3H14c.2 2.7 1.2 4 3 5.5v2H7v-2c1.800-1.5 2.8-2.8 3-5.5H8.500l1.500-1.3A3 3 0 0 1 12 5z"/>'],
  medal: ['#c98a5e', '<path d="M8 4.5l3 5.5M16 4.5L13 10"/><circle cx="12" cy="14.5" r="4.5"/>'],
  gold: ['#deb04f', '<path d="M8 5h8v5a4 4 0 0 1-8 0zM8 6.5H5.500c0 2.5 1 3.5 2.7 4M16 6.5h2.500c0 2.5-1 3.5-2.7 4M12 14v3M9 19h6"/>'],
  upset: ['#cf7f7f', '<path d="M13.500 4.5L7 13h4.500l-1 6.5L17 11h-4.5z"/>'],
  clean: ['#86b092', '<path d="M18.500 5.5C10 5 5.5 9 6.5 16.5 14 18 18.5 14 18.5 5.5zM5 19.5L14 10"/>'],
  streak: ['#e39157', '<path d="M12 4.5c.500 3.5 5 5 5 9.5a5 5 0 0 1-10 0c0-2 1-3.2 2-4.2.300 1.2 1 1.7 1.5 1.7C10.500 9 11 6.5 12 4.5z"/>'],
  fix: ['#9b8fc4', '<path d="M5.500 9h3.500a2 2 0 1 1 4 0h3.500v3.500a2 2 0 1 1 0 4V19h-11z"/>'],
  r1000: ['#7d9fbf', '<path d="M4 18.5L10 8l3 5 2-3 5 8.5zM8.300 11l1.700 1.3 1.5-1.7"/>'],
  champ: ['#d6a04a', '<path d="M5 17.5L4.500 8l4.300 3.5L12 6l3.200 5.5L19.500 8 19 17.5z"/>']
};
const badgeIcon = id => { const [c, d] = BADGE_ART[id] || BADGE_ART.three; return `<svg class="bdg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="${c}"/><circle cx="12" cy="12" r="9.8" fill="none" stroke="#fff6e2" stroke-width=".7" stroke-dasharray=".1 1.6" stroke-linecap="round" opacity=".9"/><g fill="#fff6e2" fill-opacity=".35" stroke="#fff6e2" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" transform="translate(12 12) scale(.88) translate(-12 -12)">${d}</g></svg>`; };

/* A still picture of a position, for small previews. */
function miniBoard(fen, flip) {
  let out = '', y = 0;
  for (let i = 0; i < 64; i++) out += (i + (i >> 3)) % 2 ? `<path d="M${(i % 8) * 45} ${(i >> 3) * 45}h45v45h-45z"/>` : '';
  let art = '';
  for (const row of fen.split(' ')[0].split('/')) { let x = 0; for (const ch of row) if (ch >= '1' && ch <= '8') x += +ch; else { const X = flip ? 7 - x : x, Y = flip ? 7 - y : y; art += artPiece(ch.toLowerCase(), ch < 'a', X * 45, Y * 45, 45); x++; } y++; }
  return `<svg class="mini" viewBox="0 0 360 360" aria-hidden="true"><path class="mlt" d="M0 0h360v360H0z"/><g class="mdk">${out}</g>${art}</svg>`;
}
