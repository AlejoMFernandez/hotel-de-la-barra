// Hotel de la Barra · página de prueba del moodboard (hero A / hero B + intro + WOW)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA_NUM = '59895723977';

/* ---------- la caracola del logo, generada ----------
   Hojas que salen de un centro y giran en espiral: cortas abajo, largas abajo a la izquierda. */
function hojasCaracola({ n = 17, cx = 500, cy = 500, R = 470, hueco = .2, inicio = 96, barrido = 312, crece = 1.25, ancho = .58, giro = 9 } = {}) {
  const P = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  const out = [];
  const paso = barrido / (n - 1);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = inicio - i * paso;                       // en sentido antihorario visual
    const ro = R * (.5 + .5 * Math.pow(t, crece));     // largo de la hoja (espiral)
    const ri = R * hueco * (.75 + .25 * t);
    const wo = paso * ancho, wi = paso * ancho * .22;
    const g = giro * (.6 + .4 * t);                    // las hojas se curvan
    const [x1, y1] = P(ri, a - wi / 2), [x2, y2] = P(ro, a - wo / 2 + g), [x3, y3] = P(ro, a + wo / 2 + g), [x4, y4] = P(ri, a + wi / 2);
    const [c1x, c1y] = P((ri + ro) / 2, a - wo * .3 + g * .2), [c2x, c2y] = P((ri + ro) / 2, a + wo * .3 + g * .2);
    const d = `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${c1x.toFixed(1)} ${c1y.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}A${ro.toFixed(1)} ${ro.toFixed(1)} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)}Q${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x4.toFixed(1)} ${y4.toFixed(1)}Z`;
    const [tx, ty] = P(ro * .9, a + g * .9);
    out.push({ d, a, ro, tip: [tx, ty] });
  }
  return out;
}
function svgCaracola(el, opts) {
  el.setAttribute('viewBox', '0 0 1000 1000');
  el.innerHTML = hojasCaracola(opts).map((h, i) => `<path style="--i:${i}" d="${h.d}"/>`).join('');
}
$$('svg.cara').forEach(s => svgCaracola(s));

/* ---------- intro ---------- */
const intro = $('.intro');
const root = document.documentElement;
function abrir() {
  root.classList.add('listo');
  if (!intro || !root.classList.contains('con-intro')) { arrancarHero(); return; }
  intro.classList.add('abre');
  setTimeout(() => { root.classList.remove('con-intro'); intro.remove(); }, 750);
  arrancarHero();
}
const celu = innerWidth < 768;
const tMin = celu ? 900 : 1250, tMax = celu ? 1500 : 2100, t0 = performance.now();
const esperas = [document.fonts ? document.fonts.ready : Promise.resolve()];
const primera = $('[data-primera]');
if (primera) esperas.push(new Promise(r => { if (primera.complete) r(); else { primera.onload = primera.onerror = r; } }));
Promise.race([Promise.all(esperas), new Promise(r => setTimeout(r, tMax - 700))]).then(() => {
  const falta = Math.max(0, tMin - (performance.now() - t0));
  setTimeout(abrir, reduce ? 0 : falta);
});

/* ---------- entradas ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .18 });
$$('.rv-grupo, .rv:not(.heroA .rv)').forEach(el => io.observe(el));

/* ---------- barra + sello fijo después del hero ---------- */
const hero = $('.heroA'), barra = $('.barra'), fijo = { classList: { toggle() {} } };
const vis = { hero: true, noches: false, wow: false };
const pintaFijo = () => { barra.classList.toggle('ver', !vis.hero); fijo.classList.toggle('ver', !vis.hero && !vis.noches && !(celu && vis.wow)); };
new IntersectionObserver(([e]) => { vis.hero = e.isIntersecting; pintaFijo(); }, { threshold: .02 }).observe(hero);
new IntersectionObserver(([e]) => { vis.noches = e.isIntersecting; pintaFijo(); }, { threshold: .05 }).observe($('#noches'));
new IntersectionObserver(([e]) => { vis.wow = e.isIntersecting && e.intersectionRatio > .3; pintaFijo(); }, { threshold: [0, .3, .6] }).observe($('.wow'));
/* menú del celu */
(() => {
  const m = $('.menu'), b = $('.hamb'); if (!m || !b) return;
  const abrir = on => { m.classList.toggle('on', on); b.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; if (on) $('.cerrar-m', m).focus(); };
  b.addEventListener('click', () => abrir(true));
  $('.cerrar-m', m).addEventListener('click', () => abrir(false));
  $$('nav a', m).forEach(a => a.addEventListener('click', () => abrir(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('on')) abrir(false); });
})();

/* ---------- HERO A: la piedra ---------- */
let arrancarHero = () => {};
if ($('.heroA')) {
  const caja = $('.piedra'), svg = $('svg.p', caja), clip = $('#forma'), cont = $('#contorno'), img = $('#fotoP'), img2 = $('#fotoP2'), carg = $('.cargando', svg);
  const chica = $('svg.chica'), clipCh = $('#formaChica');
  const FOTOS = celu
    ? ['img/living-placa.webp', 'img/comedor.webp', 'img/terraza.webp', 'img/desayuno.webp']
    : ['img/living-placa.webp', 'img/terraza-mesa.webp', 'img/terraza.webp', 'img/costa.webp'];
  let W = 1000, H = 640;
  // piedra: 8 radios que respiran (canto rodado)
  const N = 8;
  const formas = [[1, .84, 1.04, .86, 1.02, .9, .82, .98], [.92, 1.02, .86, 1.03, .88, 1, .94, .84], [1.03, .86, .96, .94, .84, 1.02, 1, .88]];
  let A = formas[0].slice(), B = formas[1], k = 0, tA = 0;
  function camino(rs, esc = 1) {
    const cx = W / 2, cy = H / 2, rx = W * .47 * esc, ry = H * .47 * esc;
    const pts = rs.map((r, i) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2 + .3; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
    let d = '';
    for (let i = 0; i < N; i++) {           // Catmull-Rom cerrado → bezier
      const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
      if (!i) d += `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  }
  function medir() {
    const r = caja.getBoundingClientRect();
    W = 1000; H = Math.round(1000 * r.height / r.width);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    [img, img2, carg].forEach(e => { e.setAttribute('width', W); e.setAttribute('height', H); });
    const tx = $('.contorno text', svg), tp = $('textPath', tx);
    tx.style.fontSize = ((celu ? 13 : 15) * 1000 / r.width) + 'px';
    tp.textContent = celu ? 'A 250 M DE PLAYA MONTOYA · ABIERTO TODO EL AÑO' : 'ESPACIOS RENOVADOS · A 250 M DE PLAYA MONTOYA · ABIERTO TODO EL AÑO';
    dibujar(A);
    // que el texto arranque después del sello (nunca pasa por debajo)
    const se = $('.sello', caja).getBoundingClientRect(), k = 1000 / r.width;
    const sc = [(se.left + se.width / 2 - r.left) * k, (se.top + se.height / 2 - r.top) * k], sr = se.width / 2 * k + 30 * k;
    const L = cont.getTotalLength(); let fin = 0;
    for (let l = 0; l < L * .5; l += L / 300) { const p = cont.getPointAtLength(l); if (Math.hypot(p.x - sc[0], p.y - sc[1]) < sr) fin = l; }
    tp.setAttribute('startOffset', ((fin ? fin + 110 * k : L * .02) / L * 100).toFixed(1) + '%');
  }
  function dibujar(rs) { clip.firstElementChild.setAttribute('d', camino(rs)); cont.setAttribute('d', camino(rs, 1.055)); }
  medir(); addEventListener('resize', medir, { passive: true });
  // piedra chica con el mar
  clipCh.firstElementChild.setAttribute('d', 'M60 30C140-8 260 8 300 70s20 170-60 200S30 250 10 170 0 52 60 30Z');
  // respiración lenta de la forma (solo mientras se ve)
  let viendo = true, raf;
  new IntersectionObserver(([e]) => { viendo = e.isIntersecting; if (viendo) loop(); }, {}).observe(caja);
  function loop() {
    if (!viendo || reduce) return;
    tA += 1 / 420; if (tA >= 1) { tA = 0; A = B.slice(); k = (k + 1) % formas.length; B = formas[(k + 1) % formas.length]; }
    const e = .5 - .5 * Math.cos(Math.PI * tA);
    dibujar(A.map((a, i) => a + (B[i] - a) * e));
    raf = requestAnimationFrame(loop);
  }
  // cambio de foto: barrido en abanico
  let f = 0;
  const pre = FOTOS.map(s => { const i = new Image(); i.decoding = 'async'; i.src = s; return i; });
  function cambiar() {
    f = (f + 1) % FOTOS.length;
    const sig = pre[f];
    const ir = () => {
      img2.setAttribute('href', FOTOS[f]);
      const sweep = $('#barrido'); let t = 0;
      const p = sweep.firstElementChild;
      const step = () => {
        t = Math.min(1, t + 1 / 50);
        const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, ang = e * 360;
        p.setAttribute('d', sector(W * .02, H * .98, Math.hypot(W, H) * 1.1, -90, -90 + ang * .25));
        if (t < 1) requestAnimationFrame(step); else { img.setAttribute('href', FOTOS[f]); p.setAttribute('d', ''); }
      };
      step();
    };
    sig.complete ? ir() : (sig.onload = ir);
  }
  function sector(cx, cy, r, a0, a1) {
    const P = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = P(a0), [x1, y1] = P(a1);
    return `M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z`;
  }
  img.addEventListener('load', () => carg.style.opacity = 0);
  if (img.complete || 1) setTimeout(() => carg.style.opacity = 0, 400);
  arrancarHero = () => { setTimeout(medir, 1300); loop(); if (!reduce) setInterval(() => { if (viendo) cambiar(); }, 6000); };
}

/* ---------- WOW: la caracola ---------- */
const MOMENTOS = [
  { t: 'El desayuno, incluido', p: 'Casero y con atención personalizada: lo armamos según lo que te guste, todas las mañanas.', m: 'Incluido', f: 'img/desayuno-bandeja.webp' },
  { t: 'Playa Montoya', p: 'Salís del hotel, cruzás y por la pasarela de madera llegás a la arena. Son 250 metros.', m: '250 m a pie', f: 'img/pasarela.webp' },
  { t: 'Olas para surfear', p: 'Montoya es una de las playas con más movimiento del Este: tabla, rocas y buenas olas.', m: 'Playa Montoya', f: 'img/surf.webp' },
  { t: 'La terraza del loft', p: 'En el último piso: 20 m² al mar en dos niveles, con reposeras, mesa y sillas.', m: 'Lofts', f: 'img/terraza.webp' },
  { t: 'Jacuzzi en el baño', p: 'Los lofts tienen baño con ducha y jacuzzi, microondas y todo para el café y el té.', m: 'Lofts', f: 'img/jacuzzi.webp' },
  { t: 'Los espacios nuevos', p: 'Renovamos el living: sillones blancos, espejos redondos, madera y plantas.', m: 'Renovado', f: 'img/living-placa.webp' },
  { t: 'Una cerveza fría', p: 'La pedís en el bar o desde la habitación: discás 0 y te la llevamos.', m: 'Bar · al cuarto', f: 'img/cerveza.webp' },
  { t: 'La Barra en invierno', p: 'Abrimos todo el año: escapada de fin de semana o trabajo remoto frente al mar.', m: 'Todo el año', f: 'img/olas.webp' },
];
(() => {
  const esc = $('.escena'); if (!esc) return;
  const svg = $('svg.grande', esc), perla = $('.perla', esc), ficha = $('.ficha'), espera = $('.esperando', perla);
  const n = 19, hojas = hojasCaracola({ n, hueco: .42, R: 485, ancho: .7, giro: 13, crece: 1.1 });
  // 8 hojas con momento, repartidas entre las 19
  const activas = [1, 3, 5, 8, 10, 12, 15, 17];
  svg.setAttribute('viewBox', '0 0 1000 1000');
  // zona de toque amplia por momento: un sector de la caracola alrededor de su hoja
  const sec = (a0, a1, r0, r1) => { const P = (r, a) => [500 + r * Math.cos(a * Math.PI / 180), 500 + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = P(r0, a0), [x1, y1] = P(r1, a0), [x2, y2] = P(r1, a1), [x3, y3] = P(r0, a1);
    return `M${x0} ${y0}L${x1} ${y1}A${r1} ${r1} 0 0 0 ${x2} ${y2}L${x3} ${y3}A${r0} ${r0} 0 0 1 ${x0} ${y0}Z`; };
  const pasoA = 312 / (n - 1);
  svg.innerHTML = hojas.map((h, i) => `<path class="hoja ${activas.includes(i) ? 'activa' : 'muda'}" data-h="${i}" d="${h.d}"/>`).join('')
    + activas.map((i, k) => { const h = hojas[i]; return `<path class="toque" data-k="${k}" tabindex="0" role="button" aria-label="${MOMENTOS[k].t}" d="${sec(h.a + pasoA * 1.3 + 8, h.a - pasoA * 0.9 + 8, 215, Math.max(h.ro + 20, 330))}"/>`; }).join('') + activas.map((i, k) => `<circle class="punto" data-p="${k}" cx="${hojas[i].tip[0].toFixed(1)}" cy="${hojas[i].tip[1].toFixed(1)}" r="9"/>`).join('');
  const pre = MOMENTOS.map(() => new Image());
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { MOMENTOS.forEach((m, k) => { pre[k].decoding = 'async'; pre[k].src = m.f; }); o.disconnect(); } }, { rootMargin: '500px' }).observe(esc);
  let actual = -1, auto = true, autoT;
  function elegir(k, delUsuario) {
    if (delUsuario) { auto = false; clearInterval(autoT); }
    if (k === actual) return;
    actual = k;
    $$('.hoja', svg).forEach(h => h.classList.toggle('elegida', +h.dataset.h === activas[k]));
    $(`.punto[data-p="${k}"]`, svg)?.classList.add('off');
    const m = MOMENTOS[k];
    const im = document.createElement('img');
    im.alt = m.t; im.width = 600; im.height = 600; im.decoding = 'async';
    const poner = () => { im.className = 'entra'; perla.appendChild(im); const viejas = $$('img', perla).slice(0, -1); setTimeout(() => viejas.forEach(v => v.remove()), 750); };
    im.src = m.f; pre[k].complete ? poner() : (im.onload = poner);
    espera && (espera.hidden = true);
    ficha.classList.remove('oculta');
    $('.meta', ficha).innerHTML = `<span>${String(k + 1).padStart(2, '0')} / 08</span><span>${m.m}</span>`;
    $('h3', ficha).textContent = m.t; $('p', ficha).textContent = m.p;
  }
  svg.addEventListener('click', e => { const h = e.target.closest('.toque'); if (h) elegir(+h.dataset.k, true); });
  svg.addEventListener('keydown', e => { const h = e.target.closest('.toque'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); elegir(+h.dataset.k, true); } });
  if (matchMedia('(hover:hover)').matches) svg.addEventListener('pointerover', e => { const h = e.target.closest('.toque'); if (h) elegir(+h.dataset.k, true); });
  // deslizar el dedo sobre la caracola recorre las hojas
  svg.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || !e.isPrimary) return; const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.toque'); if (el) elegir(+el.dataset.k, true); });
  // invitación: recorre sola hasta que la toquen
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && auto && !autoT) { let k = 0; setTimeout(() => auto && elegir(0), 600); autoT = setInterval(() => { if (!auto) return; k = (k + 1) % 8; elegir(k); }, 3800); }
  }, { threshold: .4 }).observe(esc);
  $('.ficha .cerrar')?.addEventListener('click', () => { ficha.classList.add('oculta'); $$('.hoja', svg).forEach(h => h.classList.remove('elegida')); actual = -1; auto = false; clearInterval(autoT); });
  addEventListener('keydown', e => { if (e.key === 'Escape') $('.ficha .cerrar')?.click(); });

  /* acercala al oído: el mar sintetizado (sin archivos) */
  const bt = $('.boton-oido'); let ctx, gan;
  bt?.addEventListener('click', () => {
    const on = bt.getAttribute('aria-pressed') !== 'true';
    bt.setAttribute('aria-pressed', on);
    $('span.txt', bt).textContent = on ? 'Se escucha La Barra' : 'Acercala al oído';
    if (on && !ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2; } }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
      const ola = ctx.createGain(); ola.gain.value = .35;
      const lfo = ctx.createOscillator(); lfo.frequency.value = .11; const lg = ctx.createGain(); lg.gain.value = .3; lfo.connect(lg); lg.connect(ola.gain);
      gan = ctx.createGain(); gan.gain.value = 0;
      src.connect(lp); lp.connect(ola); ola.connect(gan); gan.connect(ctx.destination); src.start(); lfo.start();
    }
    if (ctx) { ctx.resume(); gan.gain.setTargetAtTime(on ? .55 : 0, ctx.currentTime, .6); }
  });
})();

/* ---------- carrusel (arrastre fluido con el mouse, scroll nativo con el dedo) ---------- */
function carrusel(raiz, alCambiar) {
  const pista = raiz.querySelector('.pista-f');
  const figs = [...pista.children];
  const actual = () => Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth));
  const ir = i => { i = Math.max(0, Math.min(figs.length - 1, i)); pista.scrollTo({ left: i * pista.clientWidth, behavior: 'smooth' }); };
  raiz.querySelector('.fl.izq')?.addEventListener('click', e => { e.stopPropagation(); ir(actual() - 1); });
  raiz.querySelector('.fl.der')?.addEventListener('click', e => { e.stopPropagation(); ir(actual() + 1); });
  pista.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); ir(actual() - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); ir(actual() + 1); } });
  let ult = -1, raf = 0;
  pista.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const i = actual(); if (i !== ult) { ult = i; alCambiar?.(i); } }); }, { passive: true });
  let x0 = 0, s0 = 0, drag = false, movio = false, vel = 0, tAnt = 0, xAnt = 0;
  pista.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = true; movio = false; x0 = xAnt = e.clientX; s0 = pista.scrollLeft; tAnt = performance.now(); vel = 0;
    pista.classList.add('arr'); pista.setPointerCapture(e.pointerId);
  });
  pista.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) movio = true;
    pista.scrollLeft = s0 - dx; const t = performance.now(); vel = (e.clientX - xAnt) / Math.max(1, t - tAnt); xAnt = e.clientX; tAnt = t;
  });
  const soltar = () => {
    if (!drag) return; drag = false; pista.classList.remove('arr');
    let i = Math.round(pista.scrollLeft / pista.clientWidth);
    if (Math.abs(vel) > .35 && Math.abs((s0 - pista.scrollLeft) / pista.clientWidth) < .5) i = Math.round(s0 / pista.clientWidth) + (vel < 0 ? 1 : -1);
    ir(i);
  };
  pista.addEventListener('pointerup', soltar); pista.addEventListener('pointercancel', soltar);
  pista.addEventListener('click', e => { if (movio) { e.stopImmediatePropagation(); e.preventDefault(); movio = false; } }, true);
  pista.addEventListener('dragstart', e => e.preventDefault());
  return { ir, actual, pista, figs };
}

/* ---------- visor: foto completa en pantalla, zoom opcional al tocar ---------- */
const visor = (() => {
  const v = $('.visor'); if (!v) return null;
  const pista = $('.pista-v', v), num = $('.top b', v), tot = $('.top i', v);
  let figs = [], ySc = 0, abierto = false, cur = 0, tSnap = 0, yendo = false, arr = null, zx = 50, zy = 50, movio = false;
  const cargar = i => { const im = figs[i]?.querySelector('img'); if (im && !im.getAttribute('src')) im.src = im.dataset.src; };
  const sinZoom = () => figs.forEach(f => f.classList.remove('z', 'mueve'));
  const ir = i => {
    i = Math.max(0, Math.min(figs.length - 1, i)); cur = i; sinZoom(); num.textContent = i + 1; [i - 1, i, i + 1].forEach(cargar);
    yendo = true; pista.style.scrollSnapType = 'none'; clearTimeout(tSnap);
    pista.scrollTo({ left: i * pista.clientWidth, behavior: 'smooth' });
    tSnap = setTimeout(() => { yendo = false; pista.style.scrollSnapType = ''; pista.scrollLeft = cur * pista.clientWidth; }, 520);
  };
  pista.addEventListener('scroll', () => { if (yendo || arr?.raton) return; const i = Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth)); if (i !== cur) { cur = i; num.textContent = i + 1; sinZoom(); } [i - 1, i, i + 1].forEach(cargar); }, { passive: true });
  pista.addEventListener('pointerdown', e => {
    const f = e.target.closest('figure'); if (!f || e.target.tagName !== 'IMG') return;
    movio = false; arr = { f, x: e.clientX, y: e.clientY, ox: zx, oy: zy, s0: pista.scrollLeft, raton: e.pointerType === 'mouse' };
    if (f.classList.contains('z')) { f.classList.add('mueve'); e.target.setPointerCapture(e.pointerId); }
    else if (arr.raton) { e.preventDefault(); e.target.setPointerCapture(e.pointerId); pista.style.scrollSnapType = 'none'; }
  });
  pista.addEventListener('pointermove', e => {
    if (!arr) return; const dx = e.clientX - arr.x, dy = e.clientY - arr.y; if (Math.hypot(dx, dy) > 6) movio = true;
    if (!arr.f.classList.contains('z') && arr.raton) { pista.scrollLeft = arr.s0 - dx; return; }
    if (arr.f.classList.contains('z')) { const im = arr.f.querySelector('img'); zx = Math.max(0, Math.min(100, arr.ox - dx / im.clientWidth * 100 / 1.2)); zy = Math.max(0, Math.min(100, arr.oy - dy / im.clientHeight * 100 / 1.2)); im.style.transformOrigin = `${zx}% ${zy}%`; }
  });
  pista.addEventListener('pointerup', e => {
    if (!arr) return; const f = arr.f, im = f.querySelector('img'); f.classList.remove('mueve');
    if (arr.raton && !f.classList.contains('z') && movio) { const d = pista.scrollLeft - arr.s0; let i = cur; if (Math.abs(d) > 60) i += d > 0 ? 1 : -1; arr = null; ir(i); return; }
    pista.style.scrollSnapType = '';
    if (!movio) {
      if (f.classList.contains('z')) sinZoom();
      else { const r = im.getBoundingClientRect(); zx = (e.clientX - r.left) / r.width * 100; zy = (e.clientY - r.top) / r.height * 100; im.style.transformOrigin = `${zx}% ${zy}%`; f.classList.add('z'); }
    }
    arr = null;
  });
  pista.addEventListener('pointercancel', () => { if (arr) arr.f.classList.remove('mueve'); arr = null; });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $('.ayuda-z', v).textContent = 'Hacé clic en la foto para acercar';
  function abrir(lista, i = 0) {
    pista.innerHTML = '';
    figs = lista.map(it => { const f = document.createElement('figure'); const im = document.createElement('img'); im.dataset.src = it.src; im.alt = it.alt || ''; im.draggable = false; if (it.w) { im.width = it.w; im.height = it.h; } f.appendChild(im); pista.appendChild(f); return f; });
    tot.textContent = figs.length; num.textContent = i + 1; cur = i;
    v.hidden = false; ySc = scrollY; document.documentElement.style.scrollBehavior = 'auto'; document.body.style.cssText = `position:fixed;top:-${ySc}px;left:0;right:0`; abierto = true;
    const medirV = () => v.style.setProperty('--alto-v', pista.clientHeight + 'px');
    requestAnimationFrame(() => { medirV(); v.classList.add('on'); [i - 1, i, i + 1].forEach(cargar); pista.scrollLeft = i * pista.clientWidth; $('.cerrar', v).focus(); });
  }
  function cerrar(destino) {
    if (!abierto) return; abierto = false; sinZoom();
    v.classList.remove('on'); document.body.style.cssText = ''; scrollTo(0, ySc); document.documentElement.style.scrollBehavior = '';
    setTimeout(() => { v.hidden = true; pista.innerHTML = ''; if (destino) $(destino)?.scrollIntoView({ behavior: 'smooth' }); }, 300);
  }
  $('.cerrar', v).addEventListener('click', () => cerrar());
  $('[data-cerrar]', v).addEventListener('click', e => { e.preventDefault(); cerrar('#noches'); });
  $('.fl.izq', v).addEventListener('click', () => ir(cur - 1));
  $('.fl.der', v).addEventListener('click', () => ir(cur + 1));
  v.addEventListener('click', e => { const el = document.elementFromPoint(e.clientX, e.clientY); if (!el || el.tagName === 'IMG' || el.closest('button, a, span')) return; cerrar(); });
  document.addEventListener('keydown', e => { if (!abierto) return; if (e.key === 'Escape') cerrar(); if (e.key === 'ArrowRight') ir(cur + 1); if (e.key === 'ArrowLeft') ir(cur - 1); });
  addEventListener('resize', () => { if (abierto) { v.style.setProperty('--alto-v', pista.clientHeight + 'px'); pista.scrollLeft = cur * pista.clientWidth; } });
  return { abrir };
})();

/* ---------- habitaciones ---------- */
const NOMBRES = { economica: 'Económica', superior: 'Superior', loft: 'Loft' };
$$('.hab').forEach(h => {
  const c = $('[data-carru]', h), num = $('.cuenta-f b', c);
  const api = carrusel(c, i => { num.textContent = i + 1; });
  api.figs.forEach(f => { const im = f.querySelector('img'); const ok = () => f.classList.add('ok'); if (im.complete && im.naturalWidth) ok(); else im.addEventListener('load', ok); });
  const lista = api.figs.map(f => { const im = f.querySelector('img'); return { src: im.getAttribute('src').replace('-c.webp', '.webp'), alt: im.alt, w: +im.getAttribute('width'), h: +im.getAttribute('height') }; });
  api.pista.addEventListener('click', () => visor?.abrir(lista, api.actual()));
  $('[data-visor]', h).addEventListener('click', () => visor?.abrir(lista, api.actual()));
});

/* ---------- la casa: galería por lugar ---------- */
(() => {
  const m = $('[data-mosaico]'); if (!m) return;
  const data = JSON.parse($('#gal-data').textContent), nombres = JSON.parse($('#gal-nombres').textContent);
  const items = g => data[g].map(([n, w, h]) => ({ src: `img/${n}.webp`, th: `img/${n}-c.webp`, alt: `${nombres[g]} · Hotel de la Barra`, w, h }));
  const todas = Object.keys(data).flatMap(items);
  let lista = todas;
  function pintar() {
    m.innerHTML = '';
    lista.slice(0, 5).forEach((it, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cargando-f'; b.setAttribute('aria-label', `Ver foto ${i + 1}: ${it.alt}`);
      const im = new Image(); im.alt = ''; im.decoding = 'async'; im.draggable = false; im.width = it.w; im.height = it.h; im.loading = 'lazy'; im.src = it.th;
      const ok = () => b.classList.add('ok'); im.addEventListener('load', ok); if (im.complete && im.naturalWidth) ok();
      b.appendChild(im);
      if (i === 4 && lista.length > 5) { const s = document.createElement('span'); s.className = 'mas'; s.textContent = `+${lista.length - 5}`; b.appendChild(s); }
      b.addEventListener('click', () => visor?.abrir(lista, i));
      m.appendChild(b);
      b.animate([{ opacity: 0, transform: 'rotate(-6deg) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
    $('[data-ver-todas]').textContent = `Ver las ${lista.length} fotos`;
  }
  $$('.chips .chip').forEach(c => c.addEventListener('click', () => {
    $$('.chips .chip').forEach(x => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); });
    lista = c.dataset.g === 'todo' ? todas : items(c.dataset.g); pintar();
  }));
  $('[data-ver-todas]').addEventListener('click', () => visor?.abrir(lista, 0));
  pintar();
})();

/* ---------- reservá directo: tus noches ---------- */
(() => {
  const sec = $('#noches'); if (!sec) return;
  const meses = $('.meses', sec), ayuda = $('.ayuda', sec);
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const CAP = { economica: 2, superior: 2, loft: 4 };
  let base = new Date(hoy.getFullYear(), hoy.getMonth(), 1), lleg = null, sal = null, hab = 'superior', pers = 2;
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIA = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const mq = matchMedia('(max-width: 759px)');
  const fmt = d => `${DIA[d.getDay()]} ${d.getDate()} ${MES[d.getMonth()].slice(0, 3)}`;
  const dd = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  const noches = () => lleg && sal ? Math.round((sal - lleg) / 864e5) : 0;
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  function pintar() {
    meses.innerHTML = '';
    for (let k = 0; k < (mq.matches ? 1 : 2); k++) {
      const m = new Date(base.getFullYear(), base.getMonth() + k, 1);
      const div = document.createElement('div'); div.className = 'mes';
      const h = document.createElement('h3'); h.textContent = `${MES[m.getMonth()]} ${m.getFullYear()}`; div.appendChild(h);
      const sem = document.createElement('div'); sem.className = 'sem'; sem.setAttribute('aria-hidden', 'true'); sem.innerHTML = '<span>LU</span><span>MA</span><span>MI</span><span>JU</span><span>VI</span><span>SA</span><span>DO</span>'; div.appendChild(sem);
      const g = document.createElement('div'); g.className = 'dias';
      const off = (m.getDay() + 6) % 7; for (let i = 0; i < off; i++) { const s = document.createElement('span'); s.className = 'vacio'; g.appendChild(s); }
      const fin = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      for (let d = 1; d <= fin; d++) {
        const f = new Date(m.getFullYear(), m.getMonth(), d), b = document.createElement('button');
        b.type = 'button'; b.textContent = d; b.disabled = f < hoy; b.setAttribute('aria-label', `${fmt(f)} ${m.getFullYear()}`);
        if ((lleg && +f === +lleg) || (sal && +f === +sal)) b.classList.add('borde');
        else if (lleg && sal && f > lleg && f < sal) b.classList.add('rango');
        b.addEventListener('click', () => tocar(f));
        g.appendChild(b);
      }
      div.appendChild(g); meses.appendChild(div);
    }
    $('.m-ant', sec).disabled = base <= new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    resumen();
  }
  function tocar(f) {
    if (!lleg || sal || f <= lleg) { lleg = f; sal = null; ayuda.textContent = 'Ahora, el día que te vas'; }
    else { sal = f; ayuda.textContent = 'Listo: mirá tu estadía'; }
    pintar();
  }
  function resumen() {
    const n = noches();
    pers = Math.min(pers, CAP[hab]);
    $('#n-p', sec).textContent = pers;
    $$('.paso button', sec).forEach(b => { b.disabled = +b.dataset.v < 0 ? pers <= 1 : pers >= CAP[hab]; });
    $$('.habsel button', sec).forEach(b => { const on = b.dataset.h === hab; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const vh = $('.ver-hab', sec); vh.href = `#hab-${hab}`; vh.textContent = `Ver fotos y detalle de la ${NOMBRES[hab]} →`;
    const fe = $('.fechas', sec);
    if (lleg && sal) fe.innerHTML = `${fmt(lleg)} → ${fmt(sal)}<br>${pl(n, 'noche', 'noches')} · ${pl(pers, 'persona', 'personas')}`;
    else fe.textContent = lleg ? `${fmt(lleg)} → ¿salida?` : 'Elegí llegada y salida';
    $('.l-h', sec).textContent = n ? `${NOMBRES[hab]} · ${pl(n, 'noche', 'noches')}` : NOMBRES[hab];
    $('.t', sec).textContent = n ? `USD [TARIFA] × ${n}` : '—';
    const wa = $('#wa', sec);
    if (n) {
      const txt = `Hola! Quiero reservar en el Hotel de la Barra: habitación ${NOMBRES[hab]}, del ${DIA[lleg.getDay()]} ${dd(lleg)} al ${DIA[sal.getDay()]} ${dd(sal)} (${pl(n, 'noche', 'noches')}), ${pl(pers, 'persona', 'personas')}. ¿Está disponible?`;
      wa.href = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(txt)}`; wa.setAttribute('aria-disabled', 'false');
    } else { wa.href = '#'; wa.setAttribute('aria-disabled', 'true'); }
    const bt = $('.bn-t', sec), bw = $('.bn-wa', sec);
    bt.textContent = n ? `${NOMBRES[hab]} · ${pl(n, 'noche', 'noches')}` : (lleg ? 'Ahora, el día que te vas' : 'Elegí llegada y salida');
    bw.href = wa.href; bw.setAttribute('aria-disabled', wa.getAttribute('aria-disabled'));
  }
  $$('.paso button', sec).forEach(b => b.addEventListener('click', () => { pers = Math.max(1, Math.min(CAP[hab], pers + +b.dataset.v)); resumen(); }));
  $$('.habsel button', sec).forEach(b => b.addEventListener('click', () => { hab = b.dataset.h; resumen(); }));
  $('.m-ant', sec).addEventListener('click', () => { base = new Date(base.getFullYear(), base.getMonth() - 1, 1); pintar(); });
  $('.m-sig', sec).addEventListener('click', () => { base = new Date(base.getFullYear(), base.getMonth() + 1, 1); pintar(); });
  mq.addEventListener('change', pintar);
  // desde una habitación: "Ver fechas" la elige; desde la reserva: "Ver fotos y detalle" marca la tarjeta
  $$('[data-elegir]').forEach(a => a.addEventListener('click', () => { hab = a.dataset.elegir; resumen(); }));
  $('.ver-hab', sec).addEventListener('click', e => {
    const t = $(`#hab-${hab}`); if (!t) return; e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    $$('.hab').forEach(x => x.classList.toggle('marcada', x === t)); setTimeout(() => t.classList.remove('marcada'), 2600);
  });
  pintar();
  const bn = $('.barra-n', sec), v2 = { cal: false, res: false };
  const io2 = new IntersectionObserver(es => { es.forEach(e => v2[e.target.classList.contains('cal') ? 'cal' : 'res'] = e.isIntersecting); bn.classList.toggle('on', v2.cal && !v2.res); }, { threshold: .15 });
  io2.observe($('.cal', sec)); io2.observe($('.resumen', sec));
})();

/* ---------- mapa con el pin de la caracola anclado al hotel ---------- */
import('../kit/mapa.js').then(m => m.montarMapas()).then(() => {
  // el pin se arma con la caracola cuando aparece
  new MutationObserver(() => $$('.pin-c svg.cara:not([viewBox])').forEach(s => svgCaracola(s))).observe($('.llegar'), { childList: true, subtree: true });
}).catch(() => {});
