'use strict';
// Ilustraciones en SVG. La luz viene de la derecha (sol o luna) y del fuego.

const CIELOS = {
  amanecer: { a: '#6fb7bd', b: '#ffd2b0', astro: '#fff1cf', ax: 500, ay: 250, lejos: '#a9c3bd', medio: '#6f9f98', cerca: '#3d7570', agua: ['#ffdcc0', '#8fc3c1'], suelo: ['#5f9a6c', '#2f6b58'], pino: '#285f57', pinoL: '#3b7a69' },
  dia: { a: '#4fb3d1', b: '#d6f1e4', astro: '#fff6c9', ax: 540, ay: 190, lejos: '#9ccfc5', medio: '#5fa893', cerca: '#37806c', agua: ['#d9f4ee', '#6cbfcb'], suelo: ['#7dbb62', '#3a8458'], pino: '#23695a', pinoL: '#37866c' },
  atardecer: { a: '#2f7f8c', b: '#ff9d7a', astro: '#ffe3a6', ax: 520, ay: 300, lejos: '#c98f7f', medio: '#6c7f7a', cerca: '#2f5f60', agua: ['#ffb48f', '#4f8b90'], suelo: ['#4c8460', '#235249'], pino: '#1d4d4b', pinoL: '#2f6860' },
  noche: { a: '#0b2c38', b: '#2c6f77', astro: '#f2f5df', ax: 520, ay: 205, lejos: '#2b626a', medio: '#1f4f55', cerca: '#163f43', agua: ['#5fa3a3', '#235a63'], suelo: ['#2c6152', '#123835'], pino: '#0f3336', pinoL: '#1b4a49' },
};
const momento = h => (h >= 5 && h < 9 ? 'amanecer' : h >= 9 && h < 18 ? 'dia' : h >= 18 && h < 21 ? 'atardecer' : 'noche');

const pino = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0h10v-18h-10z" fill="#4a3530"/>
<path d="M0-150C-12-122-24-108-34-98q10 3 16 0C-28-78-40-66-50-58q12 4 22 0C-38-38-50-24-60-14q60 14 120 0C50-24 38-38 28-58q10 4 22 0C40-66 28-78 18-98q6 3 16 0C24-108 12-122 0-150z" fill="${c.pino}"/>
<path d="M0-150C12-122 24-108 34-98q-10 3-16 0C28-78 40-66 50-58q-12 4-22 0C38-38 50-24 60-14Q34-8 8-8 22-60 0-150z" fill="${c.pinoL}"/></g>`;

function adornos(tiene, y) {
  return (tiene.has('bufanda') ? `<path d="M-27 ${y}q27 15 54 0l2 11q-29 15-58 0z" fill="#e8483f"/><path d="M12 ${y + 13}l14-3 5 27-14 3z" fill="#c93630"/>` : '');
}
function cabeza(tiene, y) {
  if (tiene.has('corona')) return `<g transform="translate(0 ${y})">${[-22, -11, 0, 11, 22].map((x, i) => `<g transform="translate(${x} ${Math.abs(x) / 5})"><circle r="7" fill="${['#ffd15c', '#ff8f9c', '#fff', '#ff8f9c', '#ffd15c'][i]}"/><circle r="2.6" fill="#d9603b"/></g>`).join('')}</g>`;
  if (tiene.has('gorro')) return `<g transform="translate(0 ${y})"><path d="M-23 6Q-20-24 4-26 22-24 23 6z" fill="#2a8f97"/><path d="M4-26Q22-24 23 6H10Q14-14 4-26z" fill="#3fb0b3"/><rect x="-26" y="1" width="52" height="10" rx="5" fill="#eaf6ee"/><circle cx="3" cy="-28" r="7" fill="#eaf6ee"/></g>`;
  return '';
}
const ojos = (y, d, feliz) => feliz
  ? `<path d="M${-d - 5} ${y + 1}q5-7 10 0M${d - 5} ${y + 1}q5-7 10 0" fill="none" stroke="#2a1c1c" stroke-width="3" stroke-linecap="round"/>`
  : `<g class="ojos"><ellipse cx="${-d}" cy="${y}" rx="4" ry="5" fill="#2a1c1c"/><ellipse cx="${d}" cy="${y}" rx="4" ry="5" fill="#2a1c1c"/><circle cx="${-d + 1.5}" cy="${y - 2}" r="1.5" fill="#fff"/><circle cx="${d + 1.5}" cy="${y - 2}" r="1.5" fill="#fff"/></g>`;

// Compañía sentada; base en y=0, unos 125 de alto.
function mascota(tipo, tiene = new Set(), feliz = false) {
  const sombra = '<ellipse cx="4" cy="0" rx="48" ry="8" fill="#0a2a2a" opacity=".28"/>';
  if (tipo === 'buho') return `${sombra}<path d="M-38-54C-40-92-26-116 0-116S40-92 38-54C38-18 24-2 0-2S-38-18-38-54z" fill="#a8745a"/>
<path d="M0-116C26-116 40-92 38-54 38-18 24-2 0-2 26-20 24-84 0-116z" fill="#c08a69"/><path d="M-22-46q22-18 44 0Q22-8 0-8T-22-46z" fill="#f3dfc2"/>
<path d="M-11-34q5 6 10 0M1-34q5 6 10 0M-5-22q5 6 10 0" fill="none" stroke="#c89a76" stroke-width="3" stroke-linecap="round"/>
<path d="M-38-60Q-54-34-36-14-26-30-28-56zM38-60Q54-34 36-14 26-30 28-56z" fill="#80513f"/><path d="M-34-96L-36-124-12-112zM34-96L36-124 12-112z" fill="#80513f"/>
<circle cx="-15" cy="-82" r="16" fill="#f7ead2"/><circle cx="15" cy="-82" r="16" fill="#f7ead2"/>${ojos(-82, 14, feliz)}<path d="M-6-74h12L0-63z" fill="#f2a03d"/>
<path d="M-16-3h12M4-3h12" stroke="#f2a03d" stroke-width="6" stroke-linecap="round"/>${adornos(tiene, -62)}${cabeza(tiene, -112)}`;
  const g = tipo === 'gato', c = g ? ['#4b5358', '#667077', '#2f373c', '#e9efec'] : ['#e8703a', '#f58f52', '#b94d25', '#fff1df'];
  return `${sombra}<g class="cola"><path d="${g ? 'M24-10C70-4 74-50 56-64c-6-4-13 3-8 9 10 14 0 36-26 28z' : 'M20-6C66 4 88-34 70-72 64-50 40-52 26-30z'}" fill="${c[g ? 2 : 0]}"/>${g ? '' : `<path d="M70-72c8 16 7 30 0 42-8-2-14-8-15-17C64-52 68-60 70-72z" fill="${c[3]}"/>`}</g>
<path d="M-30-4C-36-40-22-66 0-66S36-40 30-4Q0 4-30-4z" fill="${c[0]}"/><path d="M0-66C22-66 36-40 30-4Q18 0 8 0 24-30 0-66z" fill="${c[1]}"/><path d="M-15-52Q0-60 15-52 16-22 0-14-16-22-15-52z" fill="${c[3]}"/>
<path d="M-14-22v18M14-22v18" stroke="${c[2]}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-14" cy="-3" rx="11" ry="6" fill="${g ? c[3] : c[2]}"/><ellipse cx="14" cy="-3" rx="11" ry="6" fill="${g ? c[3] : c[2]}"/>
<path d="M-36-92L-34-130-8-112zM36-92L34-130 8-112z" fill="${c[2]}"/><path d="M-29-100L-28-117-15-108zM29-100L28-117 15-108z" fill="#ffc4a8"/>
<path d="${g ? 'M-40-86C-40-108-22-116 0-116S40-108 40-86 22-56 0-56-40-64-40-86z' : 'M-42-88C-38-110-20-116 0-116S38-110 42-88C30-74 16-54 0-54S-30-74-42-88z'}" fill="${c[0]}"/>
<path d="M0-116C20-116 38-110 41-88 30-72 18-58 8-55 26-78 20-106 0-116z" fill="${c[1]}"/><path d="${g ? 'M-16-70q16-14 32 0Q12-57 0-57T-16-70z' : 'M-42-88C-26-92-10-86 0-74 10-86 26-92 42-88 30-74 16-54 0-54S-30-74-42-88z'}" fill="${c[3]}"/>
${ojos(-88, 17, feliz)}<path d="M-5-73h10L0-67z" fill="#2a1c1c"/><path d="M0-67q-4 6-9 3M0-67q4 6 9 3" fill="none" stroke="#2a1c1c" stroke-width="2" stroke-linecap="round"/>${adornos(tiene, -57)}${cabeza(tiene, -112)}`;
}

function monstruo(i, p) { // p: vida restante 0..1
  const [a, b] = [['#7fa9a5', '#a6c9c2'], ['#d98c4a', '#f0ad69'], ['#5f6b8c', '#8290b3'], ['#b8574f', '#dc7d6c'], ['#6c97b5', '#96bdd3'], ['#b85f86', '#d987a7']][i % 6];
  const extra = [`<path d="M-52-20q-14 4-20-4M52-26q12 2 18-6" stroke="${b}" stroke-width="8" stroke-linecap="round" fill="none"/>`, `<path d="M-14-76L0-112 14-76z" fill="#2a8f97"/><circle cy="-112" r="6" fill="#ffd15c"/>`, `<path d="M0-90V0H48V-40Q46-88 0-90z" fill="#2b3350" opacity=".45"/>`, `<path d="M-30-74l-12-26 24 16zM30-74l12-26-24 16z" fill="#7c322f"/>`, `<path d="M-16 8v12M4 10v14M22 7v12" stroke="#4f86c0" stroke-width="5" stroke-linecap="round"/>`, `<path d="M-44-6q-20 0-18 16M-22 0q-6 8-14 10M22 0q6 8 14 10M44-6q20 0 18 16" stroke="${a}" stroke-width="10" stroke-linecap="round" fill="none"/>`][i % 6];
  return `<svg viewBox="-80 -125 160 155" aria-hidden="true"><g transform="scale(${0.68 + 0.32 * p})">${extra}<path d="M-50-30C-54-74-28-90 0-90S54-74 50-30 40 4 24-2 8 6-4 0-22 4-32 0-48-4-50-30z" fill="${a}"/><path d="M0-90C28-90 54-74 50-30 48-4 40 4 24-2 44-40 30-80 0-90z" fill="${b}"/>
${p > 0 ? `<ellipse cx="-16" cy="-48" rx="9" ry="11" fill="#fff"/><ellipse cx="18" cy="-48" rx="9" ry="11" fill="#fff"/><circle cx="-14" cy="-46" r="4.5" fill="#1b2527"/><circle cx="20" cy="-46" r="4.5" fill="#1b2527"/><path d="M-28-64l18 6M30-64l-18 6" stroke="#1b2527" stroke-width="4" stroke-linecap="round"/><path d="M-10-24q11-9 22 0" stroke="#1b2527" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<path d="M-24-48q8 8 16 0M10-48q8 8 16 0M-10-26q11 9 22 0" stroke="#1b2527" stroke-width="4" fill="none" stroke-linecap="round"/>`}</g></svg>`;
}

function fogata(p) { // p: avance de hoy 0..1
  const s = 0.42 + 0.78 * p;
  return `<g transform="translate(436 474)"><ellipse rx="${90 + 60 * p}" ry="${20 + 12 * p}" fill="#ffb35c" opacity=".3"/><ellipse cy="2" rx="46" ry="10" fill="#12302d" opacity=".55"/>
${[-38, -22, 22, 38].map((x, i) => `<ellipse cx="${x}" cy="${5 - Math.abs(x) / 9}" rx="11" ry="8" fill="${i % 2 ? '#93a39b' : '#75877f'}"/>`).join('')}
<path d="M-30-4L26-16l3 9L-26 5z" fill="#6b4030"/><path d="M30-4L-26-16l-3 9L26 5z" fill="#875340"/>
<g transform="translate(0 -6) scale(${s})"><g class="llama"><path d="M0-108C8-80 40-66 36-30 34-8 18 0 0 0S-36-8-36-32C-36-50-24-56-20-74-10-66-10-58-8-54-2-70-6-90 0-108z" fill="#ff5a3c"/><path d="M4-76C8-58 25-48 23-24 22-6 12 0 0 0S-22-8-22-26C-22-40-12-44-9-54-3-48-2-44-2-40 4-52 2-64 4-76z" fill="#ff9a3d"/><path d="M1-42C4-32 13-26 12-13 11-3 6 0 0 0S-12-4-12-14C-12-24-3-28 1-42z" fill="#ffe38a"/></g></g></g>`;
}

function escena({ hora, nivel, avance, pet, feliz }) {
  const m = momento(hora), c = CIELOS[m], noche = m === 'noche', oscuro = noche || m === 'atardecer';
  const t = new Set(DESBLOQUEOS.filter(d => d[0] <= nivel).map(d => d[1]));
  const estrellas = noche ? Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 157) % 1300 - 260}" cy="${(i * 83) % 720 - 440}" r="${1 + (i % 3) * 0.6}" fill="#eaf7ee" opacity="${0.4 + (i % 4) * 0.18}"/>`).join('') : '';
  const nubes = noche ? '' : [[90, 60, 1.1], [610, 20, 0.8], [330, -160, 1.3], [760, -240, 1]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-60 14q-22 0-22-16t24-16q6-24 32-22 18-18 40 0 26-2 28 20 22 2 20 18t-24 16z" fill="#fff" opacity=".6"/>`).join('');
  return `<svg class="escena" viewBox="190 110 420 410" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Tu claro del bosque, nivel ${nivel}">
<defs><linearGradient id="ci" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="350"><stop stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient><linearGradient id="ag" x2="0" y2="1"><stop stop-color="${c.agua[0]}"/><stop offset="1" stop-color="${c.agua[1]}"/></linearGradient><linearGradient id="su" x2="0" y2="1"><stop stop-color="${c.suelo[0]}"/><stop offset="1" stop-color="${c.suelo[1]}"/></linearGradient></defs>
<path d="M-900-1200H1700V700H-900z" fill="url(#ci)"/>${estrellas}
${t.has('aurora') ? '<path d="M-400 40C-100-120 200 120 480-20S900-60 1300-100V-240C900-190 760-150 480-170S0-250-400-120z" fill="#6ff0c0" opacity=".32"/><path d="M-400-20C0-150 260 40 560-80S1000-90 1300-160V-230C900-200 700-160 480-190S0-250-400-120z" fill="#b8ffd9" opacity=".25"/>' : ''}
<circle cx="${c.ax}" cy="${c.ay}" r="70" fill="${c.astro}" opacity=".2"/><circle cx="${c.ax}" cy="${c.ay}" r="${noche ? 30 : 38}" fill="${c.astro}"/>${noche ? `<circle cx="${c.ax - 9}" cy="${c.ay - 6}" r="6" fill="#d5ddc4"/><circle cx="${c.ax + 10}" cy="${c.ay + 9}" r="4" fill="#d5ddc4"/>` : ''}${nubes}
${t.has('globo') ? `<g class="flota"><path d="M286 226l-14 34h28z" fill="none" stroke="#5a3b32" stroke-width="2"/><path d="M286 140c34 0 44 28 38 48-6 20-24 32-28 44h-20c-4-12-22-24-28-44-6-20 4-48 38-48z" fill="#e8483f"/><path d="M286 140c14 0 20 28 16 48-3 20-10 32-12 44h-8c-2-12-9-24-12-44-4-20 2-48 16-48z" fill="#ffe0a3"/><rect x="274" y="256" width="24" height="16" rx="4" fill="#875340"/></g>` : ''}
<path d="M-900 330C-700 200-560 300-400 250S-120 210 0 280 150 190 260 225 380 300 470 250 640 190 740 260 980 210 1140 270 1500 220 1700 300V700H-900z" fill="${c.lejos}"/>
<path d="M-900 350C-600 270-300 330-100 300S180 280 300 325 520 300 640 305 900 270 1100 320 1500 290 1700 330V700H-900z" fill="${c.medio}"/>
<path d="M-900 338H1700V460H-900z" fill="url(#ag)"/><path d="M${c.ax - 34} 350h68M${c.ax - 22} 361h52M${c.ax - 40} 373h60" stroke="${c.astro}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
${t.has('barca') ? '<g transform="translate(400 372)"><path d="M-34-6Q0 2 34-6 28 12 16 12H-16Q-28 12-34-6z" fill="#875340"/><path d="M0-3v-44" stroke="#5a3b32" stroke-width="3"/><path d="M3-46Q28-26 26-10H3z" fill="#fff4de"/><path d="M-3-38Q-20-22-20-10H-3z" fill="#f3cfae"/></g>' : ''}
<path d="M-900 346C-500 320-200 372 60 350S190 352 236 392H-900zM1700 340C1200 330 900 360 740 348S610 356 566 392H1700z" fill="${c.cerca}"/>
${[[60, 385, 1], [118, 392, 1.25], [176, 396, 0.95], [632, 394, 1.1], [690, 390, 1.35], [750, 396, 1], [-20, 392, 1.3], [-90, 388, 1], [830, 392, 1.4], [900, 390, 1]].map(([x, y, s]) => pino(x, y, s, c)).join('')}
<path d="M-900 400C-500 380-100 396 160 392S500 384 700 392 1200 384 1700 400V900H-900z" fill="url(#su)"/><path d="M-900 520C-200 476 100 500 400 484S1000 500 1700 520V900H-900z" fill="#0a2a2a" opacity=".13"/>
${t.has('cabana') ? `<g transform="translate(232 432)"><ellipse cx="4" cy="2" rx="56" ry="8" fill="#0a2a2a" opacity=".28"/><path d="M-40 0v-44h80V0z" fill="#875340"/><path d="M12 0v-44h28V0z" fill="#a0664d"/><path d="M-52-40L0-86 52-40l-7 8L0-72l-45 40z" fill="#b8423a"/><path d="M0-86L52-40l-7 8L0-72z" fill="#d95a4c"/><path d="M-34-42L0-72l34 30z" fill="#6b4030"/><rect x="-30" y="-32" width="20" height="18" rx="2" fill="${oscuro ? '#ffdc7d' : '#cdeeee'}"/><path d="M-20-32v18M-30-23h20" stroke="#5a3b32" stroke-width="2"/><path d="M8 0v-24q9-9 18 0V0z" fill="#4a2c25"/></g>` : ''}
${t.has('faroles') ? `<path d="M150 292Q270 352 400 322T660 288" fill="none" stroke="#1d3a38" stroke-width="2"/>${[[212, 316], [286, 330], [366, 327], [470, 311], [560, 304]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${oscuro ? '<circle cy="13" r="21" fill="#ffd88a" opacity=".25"/>' : ''}<ellipse cy="13" rx="9" ry="11" fill="${['#ffd15c', '#ff8f6b', '#fff0b8'][i % 3]}"/><path d="M-5 1h10v3h-10z" fill="#4a2c25"/></g>`).join('')}` : ''}
${t.has('tienda') ? '<g transform="translate(556 452)"><ellipse cx="2" cy="1" rx="66" ry="9" fill="#0a2a2a" opacity=".28"/><path d="M-58 0Q-20-30-4-76 24-32 60 0z" fill="#e5604a"/><path d="M-4-76Q24-32 60 0H22Q4-34-4-76z" fill="#f48a68"/><path d="M-30 0Q-10-26-4-58 8-24 14 0z" fill="#5c2623"/><path d="M-30 0Q-10-26-4-58-8-20-16 0z" fill="#ffd9b4"/><path d="M-4-76v-14l15 5-15 6" fill="#ffd15c" stroke="#5a3b32" stroke-width="2"/></g>' : ''}
${t.has('flores') ? [[206, 492], [232, 508], [372, 502], [398, 512], [510, 500], [540, 486], [584, 504], [150, 480], [640, 484], [690, 500], [90, 500]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path d="M0 0v13" stroke="#1f5a45" stroke-width="3"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-5" rx="3.6" ry="5" fill="${['#ffd15c', '#ff8f9c', '#fff6e6'][i % 3]}" transform="rotate(${a})"/>`).join('')}<circle r="2.8" fill="#d9603b"/></g>`).join('') : ''}
${fogata(avance)}
<g transform="translate(312 488) scale(1.08)"><g id="mascota" class="${feliz ? 'salta' : ''}">${mascota(pet, t, feliz)}</g></g></svg>`;
}
