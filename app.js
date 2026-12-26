'use strict';
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const azar = a => a[Math.floor(Math.random() * a.length)];
const quieto = matchMedia('(prefers-reduced-motion:reduce)');

let S, vista = 'hoy', ayer = false, feliz = false, frase = '', ultimaFrase = '', diaVisto = hoy(), avisadas = {}, danado = false;

function leer() {
  let crudo = null;
  try {
    crudo = localStorage.getItem(CLAVE);
    return crudo ? limpiar(JSON.parse(crudo)) : nuevoEstado();
  } catch {
    danado = true; // no pisar en silencio: se aparta una copia
    try { if (crudo) localStorage.setItem(CLAVE + '-danado', crudo); } catch { /* sin espacio */ }
    return nuevoEstado();
  }
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { aviso('No se pudo guardar. Revisa el espacio del navegador o exporta una copia.'); }
}
const poner = (t, m) => t.replace(', {n}', S.name ? ', ' + S.name : '').replace('{n}', S.name).replace('{m}', m || '');
function decir(tipo) {
  const op = FRASES[tipo].filter(f => f !== ultimaFrase);
  ultimaFrase = azar(op.length ? op : FRASES[tipo]);
  frase = poner(ultimaFrase);
}
function saludar() {
  const h = ahora().getHours(), k = hoy();
  if (S.mood[k] === 1 && rachaBaja(S) >= 5) decir('dificil');
  else if (ausencia(S) >= 2) decir('vuelta');
  else if (S.mood[k] === 1) decir('baja');
  else if (delDia(S, k).length && !pendientes(S, k).length) decir('todo');
  else decir(h >= 5 && h < 12 ? 'manana' : h >= 12 && h < 20 ? 'tarde' : 'noche');
}
let tAviso;
function aviso(t) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => { a.hidden = true; }, 4500); }

// ---------- Pantalla ----------
const ICONOS = {
  hoy: ['Hoy', '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-8z"/>'],
  mover: ['Moverme', '<circle cx="14" cy="4.5" r="2"/><path d="M6 11l4-3 4 2 1 4 4 1M13 11l-3 4 2 6M9 16l-4 2"/>'],
  camino: ['Mi camino', '<path d="M3 20l6-11 4 6 2-3 6 8zM9 4v0"/>'],
  ajustes: ['Ajustes', '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'],
};
const barra = (p, c) => `<div class="barra"${c ? ` style="--c:var(${c})"` : ''}><i style="width:${Math.min(100, Math.max(0, p * 100))}%"></i></div>`;

function pintarMundo() {
  const r = resumen(S), k = hoy(), lista = delDia(S, k), hechas = lista.filter(h => S.log[k]?.[h.id]).length;
  const avance = lista.length ? hechas / lista.length : S.log[k] ? 1 : 0;
  $('#cuadro').innerHTML = escena({ hora: ahora().getHours(), nivel: r.nivel.n, avance, pet: S.pet, feliz });
  $('#nivel').innerHTML = `<b aria-label="Nivel ${r.nivel.n}">${r.nivel.n}</b><div><p class="arriba"><span>${esc(S.name || 'Tu claro')}</span><span>${r.nivel.xp} de ${r.nivel.meta} XP</span></p>${barra(r.nivel.xp / r.nivel.meta)}</div>`;
  if ($('#globo').textContent !== frase) $('#globo').textContent = frase;
}
function pintar() {
  const foco = document.activeElement?.dataset?.f;
  document.body.dataset.v = vista;
  pintarMundo();
  $('#nav').innerHTML = Object.entries(ICONOS).map(([id, [n, d]]) => `<button data-a="ir" data-v="${id}" data-f="nav-${id}"${vista === id ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${n}</button>`).join('');
  $('#vista').innerHTML = VISTAS[vista]();
  if (foco) document.querySelector(`[data-f="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
}

function filaMision(h, k) {
  const e = S.log[k]?.[h.id], baja = S.mood[k] === 1 && h.mini, color = ATRIBUTOS[h.attr].color;
  const tarde = !e && !ayer && h.time && minutos(h.time) <= minutoActual();
  const detalle = e ? `+${e.xp} XP${e.mini ? ', versión mini' : ''}` : baja ? h.name : h.time || 'A cualquier hora';
  return `<li class="mision ${e ? 'hecha' : ''}" style="--c:var(${color})">
<button class="marca" data-a="marcar" data-id="${esc(h.id)}" data-f="m-${esc(h.id)}" aria-pressed="${!!e}" aria-label="${e ? 'Desmarcar' : 'Completar'}: ${esc(h.name)}"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M10 16.5l4.5 4.5 8-9"/></svg></button>
<button class="texto" data-a="editar" data-id="${esc(h.id)}" aria-label="Editar: ${esc(h.name)}"><b>${esc(!e && baja ? h.mini : h.name)}</b><small class="${tarde ? 'toca' : ''}">${tarde ? 'Toca ahora, ' : ''}${esc(detalle)}</small></button>
${e ? '' : h.guia && !ayer ? `<button class="chico ir" data-a="guia" data-g="${h.guia}">Empezar</button>` : h.mini && !baja ? `<button class="chico" data-a="mini" data-id="${esc(h.id)}" aria-label="Hacer versión mini: ${esc(h.mini)}" title="${esc(h.mini)}">Mini</button>` : ''}</li>`;
}

const VISTAS = {
  hoy() {
    const k = ayer ? mas(hoy(), -1) : hoy();
    // Las hechas no cambian de sitio: un doble toque no debe caer en otra misión.
    const orden = h => (h.time ? minutos(h.time) : 2000);
    const lista = delDia(S, k).sort((a, b) => orden(a) - orden(b)), quedan = pendientes(S, k).length;
    const lun = lunes(hoy()), meta = S.weeks[lun], n = hechasSemana(S, lun), cri = criatura(lun);
    return `${ayer ? '' : `<section><h2>¿Con cuánta energía llegas?</h2><div class="animo">${[[1, 'Poquita'], [2, 'Normal'], [3, 'Mucha']].map(([v, t]) => `<button data-a="animo" data-v="${v}" data-f="a${v}" aria-pressed="${S.mood[k] === v}">${t}</button>`).join('')}</div></section>`}
<section><div class="cab"><h2>${ayer ? 'Misiones de ayer' : quedan ? `Te ${quedan === 1 ? 'queda 1 misión' : `quedan ${quedan} misiones`}` : lista.length ? 'Todo hecho por hoy' : 'Hoy no hay misiones'}</h2><button class="enlace" data-a="ayer" data-f="ayer">${ayer ? 'Volver a hoy' : 'Marcar ayer'}</button></div>
<ul class="misiones">${lista.map(h => filaMision(h, k)).join('')}</ul><button class="enlace" data-a="nueva">Añadir una misión</button></section>
${meta ? `<section><h2>La criatura de esta semana</h2><div class="criatura">${monstruo(CRIATURAS.indexOf(cri), Math.max(0, 1 - n / meta))}<div><h3>${cri[0]}</h3><small>${n >= meta ? `La espantaste. Ganaste ${XP_CRIATURA} XP extra.` : cri[1]}</small>${barra(Math.max(0, 1 - n / meta))}<small style="margin:7px 0 0">${n >= meta ? 'El lunes llega otra.' : `Le ${meta - n === 1 ? 'queda 1 golpe' : `quedan ${meta - n} golpes`}. Cada misión es uno.`}</small></div></div></section>` : ''}`;
  },
  mover() {
    const tarjeta = r => `<button class="rutina" data-a="rutina" data-id="${r.id}" style="--c:var(${r.tipo === 'calma' ? '--calma' : '--brasaT'})"><b>${Math.round(r.pasos.reduce((s, p) => s + p[1], 0) / 60)}<small>min</small></b><span><h3>${r.nombre}</h3><small>${r.nota}</small></span></button>`;
    return `<section><h1>Vamos juntos</h1><p style="margin-top:8px">Elige una. Si paras antes, también cuenta.</p></section><section><h2>Para moverte</h2><div class="rutinas">${RUTINAS.filter(r => r.tipo === 'mover').map(tarjeta).join('')}</div></section><section><h2>Para calmarte</h2><div class="rutinas">${RUTINAS.filter(r => r.tipo === 'calma').map(tarjeta).join('')}</div></section><p class="nota">Ve a tu ritmo y para si algo duele o te mareas. Si tienes una lesión o una condición médica, consulta antes qué ejercicios te convienen.</p>`;
  },
  camino() {
    const r = resumen(S), k = hoy(), ini = mas(lunes(k), -28), sig = DESBLOQUEOS.find(d => d[0] > r.nivel.n);
    const dias = Array.from({ length: 35 }, (_, i) => mas(ini, i));
    return `<section><h1>${r.dias === 1 ? '1 día con fuego' : `${r.dias} días con fuego`}</h1><p style="margin-top:8px">Esta cuenta solo sube. Los días de descanso no te quitan nada.</p></section>
<section><h2>Últimas cinco semanas</h2><div class="mes">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => `<span>${d}</span>`).join('')}${dias.map(d => { const n = Object.keys(S.log[d] || {}).length; return `<i class="${n ? 'f' + (n > 4 ? 3 : n > 2 ? 2 : 1) : ''}${d === k ? ' hoy' : ''}${d > k ? ' futuro' : ''}" title="${n} misiones">${fecha(d).getDate()}</i>`; }).join('')}</div></section>
<section><h2>Tus fuerzas</h2>${Object.entries(ATRIBUTOS).map(([id, a]) => { const v = nivelAtributo(r.attr[id]); return `<div class="attr"><b>${v.n}</b><div><h3>${a.nombre}</h3><small>${a.que}</small>${barra(v.p, a.color)}</div></div>`; }).join('')}</section>
<section><h2>${sig ? 'Lo que crece en tu claro' : 'Tu claro está completo'}</h2><ul class="lista">${DESBLOQUEOS.map(d => `<li class="${d[0] > r.nivel.n ? 'falta' : ''}"><b>${d[0]}</b><span>${d[2]}</span><small>${d[0] <= r.nivel.n ? 'Ya lo tienes' : d === sig ? 'Lo próximo' : `Nivel ${d[0]}`}</small></li>`).join('')}</ul></section>
<section><h2>Criaturas espantadas</h2>${r.ganadas.length ? `<ul class="lista">${r.ganadas.sort().reverse().slice(0, 12).map(l => { const c = criatura(l); return `<li><div class="miniatura">${monstruo(CRIATURAS.indexOf(c), 0)}</div><span>${c[0]}</span><small>${fecha(l).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</small></li>`; }).join('')}</ul>` : '<p>Todavía ninguna. La de esta semana te espera en Hoy.</p>'}</section>`;
  },
  ajustes() {
    const con = S.habits.filter(h => h.time);
    return `<section><h1>Ajustes</h1></section>
<section><h2>Recordatorios</h2><p>Una app web no puede avisarte cuando está cerrada. Para que el aviso llegue siempre, pasa tus misiones al calendario de tu teléfono.</p>
<div class="fila" style="margin:14px 0"><button class="btn" data-a="ics">Descargar calendario</button><button class="btn sec" data-a="notif">${S.notif ? 'Quitar avisos con la app abierta' : 'Avisar con la app abierta'}</button></div>
<p class="nota">En iPhone, abre el archivo y añade los eventos. En Android suele ser más fácil el enlace de Google Calendar de cada misión: al tocarlo, Google recibe el nombre y la hora de esa misión. Después comprueba que uno de los eventos tenga su aviso. Si cambias un horario aquí, cámbialo también en el calendario.</p>
${con.length ? `<ul class="lista">${con.map(h => `<li><b>${h.time}</b><span>${esc(h.name)}</span><a class="enlace" href="${esc(enlaceGoogle(h))}" target="_blank" rel="noopener noreferrer" aria-label="Añadir a Google Calendar: ${esc(h.name)}">Google</a></li>`).join('')}</ul>` : ''}</section>
<section><h2>Todas tus misiones</h2><ul class="lista">${S.habits.map(h => `<li><span>${esc(h.name)}</span><button class="chico" data-a="editar" data-id="${esc(h.id)}" aria-label="Editar: ${esc(h.name)}">Editar</button></li>`).join('')}</ul><button class="enlace" data-a="nueva">Añadir una misión</button></section>
<section><h2>Tú y tu compañía</h2><form id="perfil"><label for="pNombre">Tu nombre<input id="pNombre" name="name" maxlength="24" value="${esc(S.name)}" autocomplete="off"></label>${elegirPet(S.pet)}<div><button class="btn">Guardar</button></div></form></section>
<section><h2>Copia de seguridad</h2><p>Todo se guarda solo en este dispositivo. Si borras los datos del navegador o cambias de teléfono, necesitarás una copia.</p><div class="fila" style="margin-top:14px"><button class="btn" data-a="exportar">Guardar copia</button><button class="btn sec" data-a="importar">Recuperar copia</button><input type="file" id="archivo" accept=".json,application/json" hidden></div></section>
<section><h2>Empezar de cero</h2><p>Borra tus misiones y tu progreso de este dispositivo.</p><button class="btn peligro" style="padding-left:0" data-a="borrar">Borrar todo</button></section>
<p class="nota">Lumbre es gratis, sin anuncios y sin cuentas.</p>`;
  },
};
const elegirPet = act => `<fieldset><legend>¿Quién te acompaña?</legend><div class="elegir">${Object.entries(COMPANIA).map(([id, c]) => `<label><input type="radio" name="pet" value="${id}"${id === act ? ' checked' : ''}><svg viewBox="-55 -135 135 142" aria-hidden="true">${mascota(id)}</svg>${c.nombre}<small>${c.especie}</small></label>`).join('')}</div></fieldset>`;

// ---------- Acciones de juego ----------
function chispas(el) {
  if (quieto.matches || !el) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('i'); p.className = 'pavesa';
    p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${azar(['#ff5a3c', '#ff9a3d', '#ffd15c'])}`;
    document.body.append(p);
    p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 190}px,${-40 - Math.random() * 170}px) scale(.2)`, opacity: 0 }], { duration: 650 + Math.random() * 550, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => p.remove();
  }
}
let tFeliz;
function alegrar() { feliz = true; clearTimeout(tFeliz); tFeliz = setTimeout(() => { feliz = false; pintarMundo(); }, 2200); }

// Aplica un cambio en el registro y celebra lo que corresponda.
function completar(k, h, mini, el) {
  const antes = resumen(S);
  anotar(S, k, h, mini); guardar();
  const r = resumen(S);
  decir(k === hoy() && delDia(S, k).length && !pendientes(S, k).length ? 'todo' : mini ? 'mini' : h.attr);
  chispas(el); alegrar(); pintar();
  // En el teléfono el globo queda arriba, fuera de la vista: el ánimo tiene que llegar igual.
  if ($('#globo').getBoundingClientRect().bottom < 0) aviso(frase);
  if (r.ganadas.length > antes.ganadas.length) aviso(`¡Espantaste a la criatura de la semana! +${XP_CRIATURA} XP`);
  if (r.nivel.n > antes.nivel.n) subir(antes.nivel.n, r.nivel.n);
}
function subir(a, n) {
  const nuevo = DESBLOQUEOS.filter(d => d[0] > a && d[0] <= n), sig = DESBLOQUEOS.find(d => d[0] > n);
  const t = new Set(DESBLOQUEOS.filter(d => d[0] <= n).map(d => d[1]));
  $('#subida').innerHTML = `<svg viewBox="-60 -145 145 155" aria-hidden="true">${mascota(S.pet, t, true)}</svg><h2>Subiste al nivel</h2><div class="num">${n}</div><p>${nuevo.length ? `Nuevo en tu claro: ${nuevo.map(d => d[2].toLowerCase()).join(' y ')}.` : sig ? `En el nivel ${sig[0]} llega ${sig[2].toLowerCase()}.` : 'Tu claro brilla más que nunca.'}</p><button class="btn" data-a="cerrar">Seguir</button>`;
  if (!$('#subida').open) $('#subida').showModal();
}

// ---------- Editor de misiones ----------
function editar(id) {
  const h = S.habits.find(x => x.id === id) || { id: '', name: '', mini: '', attr: 'cuidado', eff: 1, days: TODOS, time: '', guia: '' };
  const op = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${k}"${String(v) === k ? ' selected' : ''}>${t}</option>`).join('');
  $('#editor').innerHTML = `<form id="fMision" data-id="${esc(h.id)}"><h2>${id ? 'Editar misión' : 'Nueva misión'}</h2>
<label for="mNombre">¿Qué quieres hacer?<input id="mNombre" name="name" required maxlength="80" value="${esc(h.name)}" autocomplete="off"></label>
<label for="mMini">Versión mini<small>Lo mínimo que harías en un día difícil. Puedes dejarla vacía.</small><input id="mMini" name="mini" maxlength="80" value="${esc(h.mini)}" autocomplete="off"></label>
<fieldset><legend>Días</legend><div class="dias">${[[1, 'L', 'Lunes'], [2, 'M', 'Martes'], [3, 'X', 'Miércoles'], [4, 'J', 'Jueves'], [5, 'V', 'Viernes'], [6, 'S', 'Sábado'], [0, 'D', 'Domingo']].map(([d, t, n]) => `<button type="button" data-a="dia" data-d="${d}" aria-label="${n}" aria-pressed="${h.days.includes(d)}">${t}</button>`).join('')}</div></fieldset>
<div class="dos"><label for="mHora">Hora<input id="mHora" name="time" type="time" value="${h.time}"></label><label for="mEsf">Esfuerzo<select id="mEsf" name="eff">${op(Object.fromEntries(Object.entries(ESFUERZO).map(([k, e]) => [k, `${e.nombre} (${e.xp} XP)`])), h.eff)}</select></label></div>
<div class="dos"><label for="mAttr">Te da<select id="mAttr" name="attr">${op(Object.fromEntries(Object.entries(ATRIBUTOS).map(([k, a]) => [k, a.nombre])), h.attr)}</select></label><label for="mGuia">Rutina guiada<select id="mGuia" name="guia">${op({ '': 'Ninguna', mover: 'Moverme', calma: 'Respirar' }, h.guia)}</select></label></div>
<div class="fila"><button class="btn">Guardar</button><button type="button" class="btn sec" data-a="cerrar">Cancelar</button>${id ? `<button type="button" class="btn peligro" data-a="quitar" data-id="${esc(id)}">Quitar</button>` : ''}</div></form>`;
  $('#editor').showModal();
}

// ---------- Rutina guiada ----------
let R = null, audio, candado;
function tono(f, d = 0.16) {
  try {
    audio ||= new AudioContext(); if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.value = f; g.gain.setValueAtTime(0.13, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(audio.destination); o.start(); o.stop(t + d);
  } catch { /* sin sonido */ }
}
function hablar(t) {
  if (!S.voz || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'es'; u.voice = speechSynthesis.getVoices().find(v => v.lang.startsWith('es')) || null;
  speechSynthesis.speak(u);
}
const pedirPantalla = async () => { try { const c = await navigator.wakeLock?.request('screen'); if (R) candado = c; else c?.release(); } catch { /* opcional */ } };
function empezar(id) {
  const r = RUTINAS.find(x => x.id === id);
  R = { r, i: 0, queda: r.pasos[0][1] * 1000, t: performance.now(), pausa: false, hecho: 0, pre: -1 };
  $('#rutina').hidden = false; $('#aviso').hidden = true;
  document.querySelectorAll('#mundo,#vista,#nav').forEach(e => { e.inert = true; });
  pintarPaso(); pedirPantalla(); R.reloj = setInterval(latir, 100);
}
function pintarPaso() {
  const { r, i } = R, [n, , como] = r.pasos[i], sig = r.pasos[i + 1], t = new Set(DESBLOQUEOS.filter(d => d[0] <= resumen(S).nivel.n).map(d => d[1]));
  $('#rutina').innerHTML = `<div class="centro"><small>${r.nombre}${r.pasos.length > 1 ? `, paso ${i + 1} de ${r.pasos.length}` : ''}</small><h1 id="paso" tabindex="-1">${n}</h1><p>${como}</p>
<div id="reloj" class="${r.respirar ? 'respira' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><circle class="va" cx="50" cy="50" r="45" stroke-dasharray="282.7"/></svg><b></b></div>
${r.respirar ? '' : `<svg id="rMascota" viewBox="-60 -145 145 155" aria-hidden="true">${mascota(S.pet, t)}</svg>`}<small>${sig ? `Después: ${sig[0]}` : 'Último paso'}</small>
<div class="fila" style="justify-content:center"><button class="btn" data-a="pausa">${R.pausa ? 'Seguir' : 'Pausa'}</button>${r.pasos.length > 1 ? '<button class="btn sec" data-a="saltar">Saltar paso</button>' : ''}<button class="btn sec" data-a="voz" aria-pressed="${S.voz}">${S.voz ? 'Voz activada' : 'Voz apagada'}</button></div><button class="btn peligro" data-a="parar">Lo dejo aquí</button></div>`;
  mostrarReloj(); $('#paso').focus(); hablar(`${n}. ${como}`);
}
function mostrarReloj() {
  const total = R.r.pasos[R.i][1] * 1000, seg = Math.ceil(R.queda / 1000);
  $('#reloj .va').style.strokeDashoffset = 282.7 * (1 - R.queda / total);
  let txt = seg;
  if (R.r.respirar) { const f = ((total - R.queda) / 1000) % 10, toma = f < 4; $('#reloj').style.setProperty('--r', toma ? 0.5 + f / 8 : 1 - (f - 4) / 12); txt = toma ? 'Toma aire' : 'Suelta'; }
  if ($('#reloj b').textContent !== String(txt)) $('#reloj b').textContent = txt;
  if (!R.r.respirar && seg <= 3 && seg > 0 && seg !== R.pre) { R.pre = seg; tono(520); }
}
function latir() {
  if (!R) return;
  const t = performance.now(), d = t - R.t; R.t = t;
  if (R.pausa) return;
  const u = Math.min(d, R.queda); R.queda -= u; R.hecho += u;
  if (R.queda <= 0) siguiente(); else mostrarReloj();
}
function siguiente() {
  if (++R.i >= R.r.pasos.length) return terminar();
  R.queda = R.r.pasos[R.i][1] * 1000; R.pre = -1; tono(780, 0.35); pintarPaso();
}
// Más de la mitad del tiempo cuenta completa; desde 30 segundos cuenta como mini.
function terminar() {
  const { r, hecho, reloj } = R, total = r.pasos.reduce((s, p) => s + p[1], 0) * 1000;
  clearInterval(reloj); R = null; candado?.release?.(); candado = null; if ('speechSynthesis' in window) speechSynthesis.cancel();
  $('#rutina').hidden = true; $('#rutina').innerHTML = '';
  document.querySelectorAll('#mundo,#vista,#nav').forEach(e => { e.inert = false; });
  vista = 'hoy'; ayer = false; scrollTo(0, 0);
  if (hecho < 30000) { pintar(); return aviso('Sin problema. Aquí estará cuando quieras.'); }
  const k = hoy(), mini = hecho < total / 2;
  const h = pendientes(S, k).find(x => x.guia === r.tipo) || { id: 'x:' + r.id, attr: r.tipo === 'calma' ? 'calma' : 'fuerza', eff: r.tipo === 'calma' ? 1 : 2 };
  if (S.log[k]?.[h.id]) { alegrar(); decir(h.attr); pintar(); return aviso('¡Otra vez! Esta rutina ya había sumado hoy.'); }
  tono(660, 0.5); pintar(); completar(k, h, mini, $('#mascota'));
}

// ---------- Archivos y avisos ----------
function bajar(nombre, tipo, datos) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([datos], { type: tipo })); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function recuperar(f) {
  try {
    if (f.size > MAX_IMPORT) throw 0;
    const n = limpiar(JSON.parse(await f.text()));
    if (!confirm(`La copia tiene ${n.habits.length} misiones y ${Object.keys(n.log).length} días de progreso. Reemplazará lo que hay en este dispositivo. ¿Continuar?`)) return;
    n.notif = false; S = n; fijarSemana(S); guardar(); vista = 'hoy'; $('#bienvenida').hidden = true; bloquear(false); saludar(); pintar(); aviso('Tu fuego volvió.');
    if (!S.habits.length && !S.name) bienvenida();
  } catch { aviso('Ese archivo no parece una copia de Lumbre.'); }
}
async function alternarAvisos() {
  if (S.notif) S.notif = false;
  else {
    if (!('Notification' in window)) return aviso('Este navegador no permite avisos.');
    if (await Notification.requestPermission() !== 'granted') return aviso('El navegador no dio permiso para avisar.');
    S.notif = true; anotarPasadas();
  }
  guardar(); pintar(); aviso(S.notif ? 'Te avisaré mientras Lumbre esté abierta.' : 'Avisos apagados.');
}
const anotarPasadas = () => { for (const h of S.habits) if (h.time && minutos(h.time) < minutoActual()) avisadas[hoy() + h.id] = 1; };
async function revisar() {
  const k = hoy();
  if (k !== diaVisto) { diaVisto = k; ayer = false; avisadas = {}; fijarSemana(S); guardar(); saludar(); if (!R && !$('#editor').open && vista !== 'ajustes') pintar(); else pintarMundo(); }
  if (!S.notif || !('Notification' in window) || Notification.permission !== 'granted') return;
  for (const h of pendientes(S, k)) {
    const falta = h.time ? minutoActual() - minutos(h.time) : -1;
    if (falta < 0 || falta > 15 || avisadas[k + h.id]) continue;
    avisadas[k + h.id] = 1;
    const o = { body: poner(azar(FRASES.recordatorio), h.name), icon: './iconos/192.png', tag: h.id };
    try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) await reg.showNotification('Lumbre', o); else new Notification('Lumbre', o); } catch { aviso(o.body); }
  }
}

// ---------- Bienvenida ----------
const bloquear = v => document.querySelectorAll('#mundo,#vista,#nav').forEach(e => { e.inert = v; });
function bienvenida() {
  bloquear(true);
  const b = $('#bienvenida'); b.hidden = false;
  b.innerHTML = `<header>${escena({ hora: 23, nivel: 6, avance: 0.7, pet: 'zorro' })}</header><form id="inicio"><div><h1>Enciende tu lumbre</h1><p style="margin-top:10px">Cuidarte alimenta el fuego. Con cada misión, este claro del bosque crece contigo.</p></div>
<label for="iNombre">¿Cómo te llamo?<input id="iNombre" name="name" maxlength="24" autocomplete="off" placeholder="Tu nombre o un apodo"></label>${elegirPet('zorro')}
<fieldset><legend>Elige pocas misiones para empezar</legend>${SUGERIDAS.map((h, i) => `<label class="opcion"><input type="checkbox" name="m" value="${i}"${h.on ? ' checked' : ''}>${h.name}</label>`).join('')}</fieldset>
<p class="nota">Luego puedes cambiar horarios, días y nombres. Todo se guarda solo en este dispositivo.</p><div class="fila"><button class="btn">Encender el fuego</button><button type="button" class="btn sec" data-a="importar">Tengo una copia</button></div></form>`;
}

const ACC = {
  ir(d) { $('#aviso').hidden = true; vista = d.v; ayer = false; pintar(); scrollTo(0, 0); },
  marcar(d, el) {
    const k = ayer ? mas(hoy(), -1) : hoy(), h = S.habits.find(x => x.id === d.id); if (!h) return;
    if (S.log[k]?.[h.id]) { borrarAnotacion(S, k, h.id); guardar(); return pintar(); }
    completar(k, h, S.mood[k] === 1 && !!h.mini, el);
  },
  mini(d, el) { const h = S.habits.find(x => x.id === d.id); if (h) completar(ayer ? mas(hoy(), -1) : hoy(), h, true, el); },
  animo(d) { const k = hoy(), v = +d.v; if (S.mood[k] === v) delete S.mood[k]; else S.mood[k] = v; guardar(); if (S.mood[k] === 1 && rachaBaja(S) >= 5) decir('dificil'); else if (S.mood[k]) decir(['', 'baja', 'normal', 'alta'][v]); pintar(); },
  ayer() { ayer = !ayer; pintar(); },
  nueva() { editar(''); }, editar(d) { editar(d.id); },
  dia(d, el) { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true'); },
  quitar(d) { if (!confirm('¿Quitar esta misión? Lo que ya ganaste con ella se queda.')) return; S.habits = S.habits.filter(h => h.id !== d.id); guardar(); $('#editor').close(); pintar(); },
  cerrar(d, el) { el.closest('dialog').close(); },
  guia(d) { if (d.g === 'calma') empezar('respirar'); else { vista = 'mover'; pintar(); scrollTo(0, 0); } },
  rutina(d) { empezar(d.id); },
  pausa(d, el) { R.pausa = !R.pausa; el.textContent = R.pausa ? 'Seguir' : 'Pausa'; },
  saltar() { siguiente(); }, parar() { terminar(); },
  voz(d, el) { S.voz = !S.voz; guardar(); el.setAttribute('aria-pressed', S.voz); el.textContent = S.voz ? 'Voz activada' : 'Voz apagada'; if (!S.voz) speechSynthesis?.cancel(); },
  ics() { if (!S.habits.some(h => h.time)) return aviso('Ninguna misión tiene hora todavía.'); bajar('lumbre-recordatorios.ics', 'text/calendar', hacerIcs(S)); },
  notif() { alternarAvisos(); },
  exportar() { bajar(`lumbre-copia-${hoy()}.json`, 'application/json', JSON.stringify(S)); },
  importar() { const f = $('#archivo') || Object.assign(document.createElement('input'), { type: 'file', accept: '.json' }); f.onchange = () => { if (f.files[0]) recuperar(f.files[0]); f.value = ''; }; f.click(); },
  borrar() { if (!confirm('Se borrarán tus misiones y todo tu progreso. No se puede deshacer. ¿Borrar todo?')) return; S = nuevoEstado(); guardar(); vista = 'hoy'; pintar(); bienvenida(); },
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el) ACC[el.dataset.a](el.dataset, el); });
$('#tocar').addEventListener('click', () => { decir('toque'); alegrar(); pintarMundo(); });
const nuevoId = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, d = new FormData(f);
  if (f.id === 'fMision') {
    const days = [...f.querySelectorAll('.dias [aria-pressed=true]')].map(b => +b.dataset.d);
    if (!days.length) return aviso('Elige al menos un día.');
    const viejo = S.habits.find(h => h.id === f.dataset.id);
    const h = limpiarMision({ id: viejo?.id || nuevoId(), name: d.get('name'), mini: d.get('mini'), attr: d.get('attr'), eff: +d.get('eff'), time: d.get('time'), guia: d.get('guia'), days, desde: viejo ? viejo.desde : ayer ? mas(hoy(), -1) : hoy() });
    if (!h) return aviso('Ponle un nombre a la misión.');
    if (viejo) S.habits[S.habits.indexOf(viejo)] = h; else S.habits.push(h);
    fijarSemana(S); guardar(); $('#editor').close(); pintar();
  } else if (f.id === 'perfil') {
    S.name = texto(d.get('name'), 24); S.pet = d.get('pet'); guardar(); alegrar(); frase = poner('Así me gusta, {n}.'); pintar(); aviso('Guardado.');
  } else if (f.id === 'inicio') {
    S = nuevoEstado(); S.name = texto(d.get('name'), 24); S.pet = d.get('pet');
    S.habits = d.getAll('m').map(i => limpiarMision({ ...SUGERIDAS[i], id: nuevoId(), days: TODOS, desde: hoy() }));
    fijarSemana(S); guardar(); $('#bienvenida').hidden = true; bloquear(false); decir('primera'); alegrar(); pintar(); scrollTo(0, 0);
    navigator.storage?.persist?.().catch(() => {});
  }
});
addEventListener('storage', e => { if (e.key === CLAVE && !R) { S = leer(); pintar(); } });
let salida = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) { salida = Date.now(); return; } if (Date.now() - salida > 36e5) saludar(); revisar(); if (R) pedirPantalla(); else if (vista === 'hoy' && !$('#editor').open && $('#bienvenida').hidden) pintar(); });

S = leer(); fijarSemana(S); anotarPasadas(); saludar(); pintar();
if (!S.habits.length && !Object.keys(S.log).length && !S.name) bienvenida();
if (danado) aviso('No pude leer tu progreso guardado. Aparté una copia de esos datos.');
setInterval(revisar, 20000);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
