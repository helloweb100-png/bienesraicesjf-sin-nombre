/* ==========================================================================
   JF Operaciones Inmobiliarias — script.js
   Todo el contenido es visible por defecto: las animaciones solo lo mejoran.
   ========================================================================== */

// Número de WhatsApp (lada de país + 10 dígitos). Si queda vacío, los botones de WhatsApp se ocultan.
const WHATSAPP_NUMERO = "524431004219";

(function () {
  'use strict';
  window.__jf = 1; // avisa al respaldo inline de <head> que este script sí corrió

  const D = document, root = D.documentElement;
  const $ = (s, c = D) => c.querySelector(s);
  const $$ = (s, c = D) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  let vh = innerHeight, vw = innerWidth;
  let lenis = null;
  if (reduce) root.classList.add('rm');

  /* ---------------- WhatsApp ---------------- */
  const NUM = String(WHATSAPP_NUMERO || '').replace(/\D/g, '');
  const waLink = msg => 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg);
  if (!NUM) {
    root.classList.add('wa-off');
    const off = $('#formOff'); if (off) off.hidden = false;
  } else {
    $$('[data-wa]').forEach(a => {
      a.href = waLink(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------------- Contadores ---------------- */
  const fmt = n => Math.round(n).toLocaleString('en-US');
  function count(el) {
    if (el._c) return; el._c = 1;
    const to = +el.dataset.count;
    if (reduce || !isFinite(to)) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1700;
    (function f(t) {
      const k = clamp((t - t0) / dur);
      el.textContent = fmt(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* ---------------- Revelados (IntersectionObserver + respaldo por geometría) ---------------- */
  const revealEls = $$('.rv,.draw,.ringc,.pips,.loc__photo,[data-count]:not([data-hero])');
  $$('.rv').forEach(el => {
    const sibs = Array.from(el.parentNode.children).filter(c => c.classList.contains('rv'));
    el.style.setProperty('--d', Math.min(sibs.indexOf(el) * .07, .42) + 's');
  });
  $$('.pips i').forEach((el, i) => el.style.setProperty('--n', i));
  $$('.tl-list').forEach(ul => $$('li', ul).forEach((li, i) => li.style.setProperty('--n', i)));

  function show(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (el.hasAttribute('data-count')) count(el);
    if (el.classList.contains('rv')) setTimeout(() => el.classList.add('done'), 1600);
  }
  let io = null;
  if ('IntersectionObserver' in window && !reduce) {
    io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }), { threshold: .1, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(show);
  }
  function sweep() {
    for (const el of revealEls) {
      if (el.classList.contains('in')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .94) show(el);
    }
  }

  /* ---------------- Cargador ---------------- */
  const loader = $('#loader'), loaderNum = $('#loaderNum');
  let finished = false;
  function finish() {
    if (finished) return; finished = true;
    root.classList.add('is-ready');
    if (loader) {
      loader.classList.add('is-out');
      setTimeout(() => { loader.style.display = 'none'; }, 950);
    }
    $$('[data-hero]').forEach(count);
    if (window.anime && !reduce) {
      try {
        window.anime({ targets: '.gcard', opacity: [0, 1], scale: [.8, 1], delay: window.anime.stagger(160, { start: 500 }), duration: 900, easing: 'easeOutBack' });
        window.anime({ targets: '.seal', opacity: [0, 1], scale: [.6, 1], delay: 700, duration: 900, easing: 'easeOutElastic(1, .7)' });
      } catch (e) { /* sin anime.js todo sigue visible */ }
    }
    setTimeout(() => { const w = $('#waFloat'); if (w) w.classList.add('show'); }, 500);
    setTimeout(() => {
      const w = $('#waFloat');
      if (w && NUM && !sessionStorage.getItem('jfBubble')) {
        w.classList.add('bubble');
        setTimeout(() => w.classList.remove('bubble'), 9000);
      }
    }, 6500);
    sweep();
  }
  if (loader && !reduce) {
    const t0 = performance.now(), DUR = 1350;
    (function tick(t) {
      const k = clamp((t - t0) / DUR);
      const pct = Math.round(k * 100);
      if (loaderNum) loaderNum.textContent = String(pct).padStart(3, '0');
      loader.style.setProperty('--prog', pct + '%');
      if (k < 1) requestAnimationFrame(tick); else finish();
    })(t0);
  } else { finish(); }
  setTimeout(finish, 2200);

  /* ---------------- Skyline generado (hero) ---------------- */
  function skylineSVG(color, doorColor, seed) {
    let s = seed;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    let x = 6, out = '';
    for (;;) {
      const w = 56 + Math.floor(rnd() * 52), bh = 32 + Math.floor(rnd() * 34), rh = 20 + Math.floor(rnd() * 14);
      if (x + w > 1186) break;
      const y = 120 - bh;
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + bh + '" fill="' + color + '"/>';
      out += '<polygon points="' + (x - 4) + ',' + y + ' ' + (x + w / 2) + ',' + (y - rh) + ' ' + (x + w + 4) + ',' + y + '" fill="' + color + '"/>';
      out += '<rect x="' + (x + w * .68) + '" y="' + (y - rh * .85) + '" width="8" height="' + (rh * .7) + '" fill="' + color + '"/>';
      out += '<rect x="' + (x + w / 2 - 6) + '" y="98" width="12" height="22" rx="1" fill="' + doorColor + '"/>';
      if (w > 74) out += '<rect x="' + (x + 9) + '" y="' + (y + 9) + '" width="11" height="11" rx="1" fill="' + doorColor + '" opacity=".7"/>';
      x += w + 8 + Math.floor(rnd() * 26);
    }
    const svg = '<svg viewBox="0 0 1200 120" preserveAspectRatio="xMinYMax meet" aria-hidden="true" focusable="false">' + out + '</svg>';
    return svg + svg;
  }
  const back = $('.skyline__layer--back'), front = $('.skyline__layer--front');
  if (back) back.innerHTML = skylineSVG('#3E5662', '#F7F2EA', 7);
  if (front) front.innerHTML = skylineSVG('#D9606A', '#F7F2EA', 31);

  /* ---------------- Hero: partículas + inclinación 3D ---------------- */
  const hero = $('#inicio'), canvas = $('#particles'), arch3d = $('#arch3d');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  let heroVis = true, parts = [], cw = 0, ch = 0, dpr = 1;
  const mouse = { x: -999, y: -999 };
  const tilt = { tx: 0, ty: 0, x: 0, y: 0 };
  const COLORS = ['217,96,106', '61,170,120', '59,73,160'];
  function sizeCanvas() {
    if (!ctx || !hero) return;
    const r = hero.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    cw = r.width; ch = r.height;
    canvas.width = cw * dpr; canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = vw < 768 ? 28 : 60;
    parts = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * cw, y: Math.random() * ch, r: 1 + Math.random() * 2,
      v: 8 + Math.random() * 12, ph: Math.random() * 6.28, c: COLORS[i % 3], ox: 0, oy: 0
    }));
  }
  function draw(dt, t) {
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);
    for (const p of parts) {
      p.y -= p.v * dt;
      if (p.y < -10) { p.y = ch + 10; p.x = Math.random() * cw; }
      const dx = p.x + p.ox - mouse.x, dy = p.y + p.oy - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120 && d > 0) { const f = (1 - d / 120) * 140 * dt; p.ox += dx / d * f; p.oy += dy / d * f; }
      p.ox *= .96; p.oy *= .96;
      const x = p.x + Math.sin(t * .0008 + p.ph) * 14 + p.ox, y = p.y + p.oy;
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + p.c + ',.35)';
      ctx.arc(x, y, p.r, 0, 6.283);
      ctx.fill();
    }
  }
  let lastT = performance.now(), heroRaf = 0;
  function heroLoop(t) {
    heroRaf = 0;
    if (!heroVis || D.hidden) return;
    const dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
    draw(dt, t);
    tilt.x += (tilt.tx - tilt.x) * .08; tilt.y += (tilt.ty - tilt.y) * .08;
    if (arch3d) { arch3d.style.setProperty('--rx', tilt.x.toFixed(2) + 'deg'); arch3d.style.setProperty('--ry', tilt.y.toFixed(2) + 'deg'); }
    heroRaf = requestAnimationFrame(heroLoop);
  }
  function startHero() { if (!heroRaf && !reduce && heroVis && !D.hidden) { lastT = performance.now(); heroRaf = requestAnimationFrame(heroLoop); } }
  if (hero && ctx) {
    sizeCanvas();
    if (reduce) draw(0, 0);
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      if (fine) { tilt.ty = ((e.clientX / vw) - .5) * 16; tilt.tx = -((e.clientY / vh) - .5) * 16; }
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; tilt.tx = tilt.ty = 0; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { heroVis = es[0].isIntersecting; if (heroVis) startHero(); }).observe(hero);
    }
    D.addEventListener('visibilitychange', startHero);
    startHero();
  }

  /* ---------------- Manifiesto: palabra a palabra ---------------- */
  const mText = $('#manifestText');
  let words = [], wordsOn = -1;
  if (mText) {
    const txt = mText.textContent.trim();
    mText.innerHTML = txt.split(/\s+/).map(w => '<span class="w">' + w + '</span>').join(' ');
    words = $$('.w', mText);
    if (reduce) words.forEach(w => w.classList.add('on'));
  }

  /* ---------------- Recorrido horizontal ---------------- */
  const tour = $('#recorrido'), tourTrack = $('#tourTrack'), tourView = $('#tourView');
  const panels = $$('.panel', tourTrack || D);
  let tourDist = 0, pinned = false;
  function tourSetup() {
    if (!tour || !tourTrack || reduce) return;
    pinned = true;
    tour.classList.add('is-pin');
    tourDist = Math.max(0, tourTrack.scrollWidth - innerWidth);
    tour.style.height = (tourDist + innerHeight) + 'px';
    const h = $('.tour__hint'); if (h) h.textContent = 'Sigue bajando ↓';
  }
  function tourUpdate() {
    if (!tour || !tourTrack) return;
    let p = 0;
    if (pinned) {
      const r = tour.getBoundingClientRect();
      p = clamp(-r.top / Math.max(1, r.height - vh));
      tour.style.setProperty('--tx', (-p * tourDist).toFixed(1) + 'px');
    } else if (tourView) {
      p = clamp(tourView.scrollLeft / Math.max(1, tourView.scrollWidth - tourView.clientWidth));
    }
    tour.style.setProperty('--tp', p.toFixed(4));
    const idx = Math.round(p * (panels.length - 1)) + 1;
    const c = $('#tourCount'); if (c) c.textContent = String(idx).padStart(2, '0') + ' / ' + String(panels.length).padStart(2, '0');
    const tr = tour.getBoundingClientRect();
    if (tr.bottom > -50 && tr.top < vh + 50) {
      panels.forEach(pn => {
        const img = $('img', pn); if (!img) return;
        const r = pn.getBoundingClientRect();
        const d = clamp(((r.left + r.width / 2) - vw / 2) / vw, -1, 1);
        img.style.transform = 'translate3d(' + (-d * 8).toFixed(2) + '%,0,0)';
      });
    }
  }
  if (tourView) tourView.addEventListener('scroll', () => { if (!pinned) tourUpdate(); }, { passive: true });

  /* ---------------- Scroll principal ---------------- */
  const hdr = $('#hdr'), portal = $('#entrada'), cards = $$('.card'), tl = $('#tl'), route = $('#route');
  const foot = $('.foot'), footSky = $('#footSky'), mq = $('#mq');
  const pars = $$('[data-par]'), secs = $$('[data-dot]');
  let lastY = scrollY, ticking = false, dotEls = [], mqScroll = 0;

  function update() {
    ticking = false;
    const y = scrollY;
    vh = innerHeight; vw = innerWidth;

    // Cabecera y progreso
    const dy = y - lastY;
    if (hdr && !root.classList.contains('menu-open')) {
      if (y > 140 && dy > 6) hdr.classList.add('is-hidden');
      else if (dy < -4 || y <= 140) hdr.classList.remove('is-hidden');
    }
    lastY = y;
    const max = Math.max(1, root.scrollHeight - vh);
    root.style.setProperty('--scroll', clamp(y / max).toFixed(4));

    // Hero (salida)
    if (hero) {
      const r = hero.getBoundingClientRect();
      if (r.bottom > -100) hero.style.setProperty('--ho', clamp(-r.top / (r.height * .8)).toFixed(3));
    }

    // Portal
    if (portal && !reduce) {
      const r = portal.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      const e = ease(clamp(p / .6));
      portal.style.setProperty('--e', e.toFixed(4));
      portal.style.setProperty('--o1', (1 - clamp((p - .3) / .15)).toFixed(3));
      portal.style.setProperty('--o2', clamp((p - .55) / .15).toFixed(3));
      portal.style.setProperty('--o3', clamp((p - .75) / .12).toFixed(3));
      portal.classList.toggle('t3on', p > .78);
    }

    // Manifiesto
    if (mText && words.length && !reduce) {
      const r = mText.getBoundingClientRect();
      const p = clamp((vh * .9 - r.top) / (vh * .45 + r.height * .35));
      const on = Math.round(p * words.length);
      if (on !== wordsOn) {
        words.forEach((w, i) => w.classList.toggle('on', i < on));
        wordsOn = on;
      }
    }

    // Tarjetas apiladas
    const topBase = vw >= 768 ? 92 : 76, topStep = vw >= 768 ? 22 : 14;
    cards.forEach((c, i) => {
      const next = cards[i + 1];
      let cover = 0;
      if (next) {
        const nt = next.getBoundingClientRect().top;
        cover = clamp(1 - (nt - (topBase + i * topStep)) / c.offsetHeight);
      }
      c.style.setProperty('--cover', cover.toFixed(3));
    });

    // Recorrido
    tourUpdate();

    // Línea de tiempo y ruta
    if (tl) {
      const r = tl.getBoundingClientRect();
      tl.style.setProperty('--p', clamp((vh * .7 - r.top) / r.height).toFixed(3));
    }
    if (route) {
      const r = route.getBoundingClientRect();
      route.style.setProperty('--rp', clamp((vh * .85 - r.top) / (r.height * .9)).toFixed(3));
    }

    // Parallax suave
    if (!reduce) {
      pars.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const d = ((r.top + r.height / 2) - vh / 2) / vh;
        el.style.setProperty('--py', (d * (+el.dataset.par || 20)).toFixed(1) + 'px');
      });
      if (foot && footSky) {
        const r = foot.getBoundingClientRect();
        footSky.style.setProperty('--fy', ((1 - clamp((vh - r.top) / Math.max(1, r.height))) * 30).toFixed(1) + 'px');
      }
    }

    // Maqueta: giro según el scroll
    if (mq) {
      const r = mq.getBoundingClientRect();
      mqScroll = clamp((vh - r.top) / (vh + r.height)) * 140;
    }

    // Punto activo
    if (dotEls.length) {
      let act = 0;
      secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < vh * .5 && r.bottom > vh * .5) act = i; });
      dotEls.forEach((d, i) => d.classList.toggle('on', i === act));
    }

    sweep();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => {
    vh = innerHeight; vw = innerWidth;
    if (pinned) { tour.style.height = ''; tourDist = Math.max(0, tourTrack.scrollWidth - innerWidth); tour.style.height = (tourDist + innerHeight) + 'px'; }
    sizeCanvas(); placeInd(); onScroll();
  });

  /* ---------------- Puntos laterales ---------------- */
  const dotsNav = $('#dots');
  if (dotsNav) {
    const list = [{ id: 'inicio', label: 'Inicio', el: hero }].concat(secs.map(s => ({ id: s.id, label: s.dataset.dot, el: s })));
    secs.unshift(hero);
    list.forEach(it => {
      const a = D.createElement('a');
      a.href = '#' + it.id; a.title = it.label; a.setAttribute('aria-label', it.label);
      dotsNav.appendChild(a); dotEls.push(a);
    });
  }

  /* ---------------- Menú móvil ---------------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
    if (menu) menu.setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  if (burger) burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  if (menu) $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false); });

  /* ---------------- Enlaces internos con scroll suave ---------------- */
  D.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2 || a.hasAttribute('data-wa') && NUM) return;
    const t = $(id); if (!t) return;
    if (lenis) { e.preventDefault(); lenis.scrollTo(t, { offset: id === '#inicio' ? 0 : -60 }); }
  });

  /* ---------------- Botones magnéticos ---------------- */
  if (fine && !reduce) {
    $$('[data-mag]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * 10;
        const dyy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1) * 8;
        b.style.translate = dx.toFixed(1) + 'px ' + dyy.toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }

  /* ---------------- Bento: spotlight + tilt ---------------- */
  $$('.bt').forEach(t => {
    t.addEventListener('pointermove', e => {
      if (!fine) return;
      const r = t.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      t.style.setProperty('--mx', x + 'px'); t.style.setProperty('--my', y + 'px');
      if (!reduce) {
        t.style.setProperty('--tx', (-(y / r.height - .5) * 6).toFixed(2) + 'deg');
        t.style.setProperty('--ty', ((x / r.width - .5) * 6).toFixed(2) + 'deg');
      }
    });
    t.addEventListener('pointerleave', () => { t.style.setProperty('--tx', '0deg'); t.style.setProperty('--ty', '0deg'); });
  });

  /* ---------------- Maqueta 3D ---------------- */
  const rot = $('#mqRot');
  if (mq && rot) {
    let ang = 30, drag = 0, dragging = false, lx = 0, vis = false, raf = 0, last = performance.now();
    const frame = t => {
      raf = 0;
      if (!vis) return;
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (!reduce && !dragging) ang += dt * 12.86; // 360° / 28 s
      rot.style.setProperty('--rz', (ang + drag + mqScroll).toFixed(2) + 'deg');
      raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }, { rootMargin: '100px' }).observe(mq);
    } else { vis = true; kick(); }
    mq.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; try { mq.setPointerCapture(e.pointerId); } catch (_) {} });
    mq.addEventListener('pointermove', e => { if (!dragging) return; drag += (e.clientX - lx) * .6; lx = e.clientX; if (reduce) frame(performance.now()); });
    const up = () => { dragging = false; };
    mq.addEventListener('pointerup', up); mq.addEventListener('pointercancel', up);
    rot.style.setProperty('--rz', '30deg');
  }

  /* ---------------- Pestañas ---------------- */
  const tabs = $$('[role="tab"]'), tabInd = $('#tabInd');
  function placeInd() {
    const a = tabs.find(b => b.getAttribute('aria-selected') === 'true');
    if (!a || !tabInd) return;
    tabInd.style.setProperty('--ix', a.offsetLeft + 'px');
    tabInd.style.setProperty('--iw', a.offsetWidth + 'px');
  }
  function selectTab(t, focus) {
    tabs.forEach(b => {
      const on = b === t;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      const p = D.getElementById(b.getAttribute('aria-controls'));
      if (p) { p.hidden = !on; p.classList.remove('is-on'); if (on) { void p.offsetWidth; p.classList.add('is-on'); } }
    });
    placeInd(); if (focus) t.focus();
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => selectTab(b));
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length], true);
      if (e.key === 'ArrowLeft') selectTab(tabs[(i - 1 + tabs.length) % tabs.length], true);
    });
  });
  placeInd();
  addEventListener('load', placeInd);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(placeInd);

  /* ---------------- Preguntas frecuentes ---------------- */
  $$('.acc__item button').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.acc__item');
    const open = !item.classList.contains('open');
    item.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
  }));

  /* ---------------- Formulario -> WhatsApp ---------------- */
  const form = $('#form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nom = form.nombre, tel = form.telefono;
      let ok = true;
      const bad = (inp, msg) => { const f = inp.closest('.field'); f.classList.add('bad'); $('.err', f).textContent = msg; ok = false; };
      $$('.field', form).forEach(f => { f.classList.remove('bad'); const er = $('.err', f); if (er) er.textContent = ''; });
      if (nom.value.trim().length < 2) bad(nom, 'Escribe tu nombre.');
      if (tel.value.replace(/\D/g, '').length < 10) bad(tel, 'Escribe un teléfono de 10 dígitos.');
      if (!ok) return;
      if (!NUM) { const off = $('#formOff'); if (off) off.hidden = false; return; }
      let msg = 'Hola, vi la página de JF Operaciones Inmobiliarias. Soy ' + nom.value.trim() + '. Me interesa: ' + form.interes.value + '. Mi teléfono es ' + tel.value.trim() + '.';
      const extra = form.mensaje.value.trim();
      if (extra) msg += ' ' + extra;
      const okEl = $('#formOk'); if (okEl) okEl.hidden = false;
      window.open(waLink(msg), '_blank', 'noopener');
    });
  }

  /* ---------------- Botón flotante: burbuja ---------------- */
  const waClose = $('#waClose');
  if (waClose) waClose.addEventListener('click', () => {
    const w = $('#waFloat'); if (w) w.classList.remove('bubble');
    try { sessionStorage.setItem('jfBubble', '1'); } catch (_) {}
  });

  /* ---------------- Lightbox ---------------- */
  const lb = $('#lb'), lbStage = $('#lbStage'), lbImg = $('#lbImg'), lbT = $('#lbT'), lbD = $('#lbD');
  const shots = $$('.panel__btn');
  let cur = 0;
  function fill(i) {
    cur = (i + shots.length) % shots.length;
    const b = shots[cur], img = $('img', b);
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    lbT.textContent = $('strong', b).textContent;
    lbD.textContent = $('.panel__cap span', b).textContent;
  }
  function openLb(i, x, y) {
    if (!lb) return;
    fill(i);
    lbStage.style.setProperty('--cx', x + 'px'); lbStage.style.setProperty('--cy', y + 'px');
    if (typeof lb.showModal === 'function') { if (!lb.open) lb.showModal(); } else lb.setAttribute('open', '');
    lbStage.classList.remove('opening'); void lbStage.offsetWidth; lbStage.classList.add('opening');
    if (lenis) lenis.stop();
  }
  function closeLb() { if (!lb) return; if (typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open'); if (lenis) lenis.start(); }
  shots.forEach((b, i) => b.addEventListener('click', e => {
    const r = b.getBoundingClientRect();
    openLb(i, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  }));
  if (lb) {
    $('#lbX').addEventListener('click', closeLb);
    $('#lbP').addEventListener('click', () => fill(cur - 1));
    $('#lbN').addEventListener('click', () => fill(cur + 1));
    lb.addEventListener('close', () => { if (lenis) lenis.start(); });
    lb.addEventListener('click', e => { if (e.target === lb || e.target === lbStage) closeLb(); });
    lb.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') fill(cur - 1);
      if (e.key === 'ArrowRight') fill(cur + 1);
    });
    let sx = 0;
    lbStage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lbStage.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) fill(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ---------------- Scroll suave lento (Lenis, opcional) ---------------- */
  function initLenis() {
    if (lenis || !window.Lenis || reduce || !fine) return;
    try {
      lenis = new window.Lenis({ lerp: .08 });
      lenis.on('scroll', onScroll);
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    } catch (e) { lenis = null; }
  }
  initLenis();
  addEventListener('load', () => { initLenis(); tourSetup(); placeInd(); sizeCanvas(); onScroll(); });

  /* ---------------- Arranque ---------------- */
  tourSetup();
  update();
  setTimeout(() => { tourSetup(); update(); sweep(); }, 2000);
  setTimeout(sweep, 3500);
  if (reduce) revealEls.forEach(show);
})();
