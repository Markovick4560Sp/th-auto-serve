/* TH Auto Service · main.js (JS puro) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const small = innerWidth < 760;
  const TZ = 'America/Fortaleza'; // fuso de São Luís - MA
  const WA = '5598985465072';

  /* ---------- Hero: fileiras duplicadas para loop infinito ---------- */
  $$('.hero-row').forEach(r => {
    const h = r.dataset.imgs.split(',').map(n => `<img src="assets/img/hero-${n}.jpg" alt="" width="480" height="600" decoding="async">`).join('');
    r.innerHTML = h + h;
  });

  /* ---------- Título: palavras com blur indo para nítido ---------- */
  const h1 = $('[data-blurwords]'); let wi = 0;
  const splitW = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) return f.appendChild(document.createTextNode(' '));
        const s = document.createElement('span'); s.className = 'wd'; s.textContent = p;
        s.style.transitionDelay = (0.15 + wi++ * 0.14) + 's'; f.appendChild(s);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1) splitW(n);
  });
  splitW(h1);

  /* ---------- Preloader: texto embaralhado virando o nome ---------- */
  const pre = $('.pre'), pt = $('.pre-txt');
  const start = () => {
    document.body.classList.remove('is-loading');
    document.body.classList.add('ready');
    h1.classList.add('go');
  };
  const scramble = (el, text, dur) => new Promise(res => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#*%&';
    const t0 = performance.now();
    const tick = t => {
      const p = Math.min(1, (t - t0) / dur), n = Math.floor(p * text.length);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ') out += ' ';
        else if (i < n) out += text[i];
        else out += `<span class="sc">${chars[Math.random() * chars.length | 0]}</span>`;
      }
      el.innerHTML = out;
      if (p < 1) requestAnimationFrame(tick); else res();
    };
    requestAnimationFrame(tick);
  });
  if (reduce) { pre.remove(); start(); }
  else {
    const loaded = new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }));
    const cap = new Promise(r => setTimeout(r, 3500));
    scramble(pt, pt.dataset.scramble, 1400).then(() => Promise.race([loaded, cap])).then(() => {
      setTimeout(() => { pre.classList.add('out'); start(); setTimeout(() => pre.remove(), 1100); }, 250);
    });
  }

  /* ---------- Texto rotativo (componente surpresa: Rotating Text) ---------- */
  const rw = $('.rot-w'), words = ['motor', 'embreagem', 'suspensão', 'troca de óleo', 'cabeçote', 'delivery'];
  let ri = 0;
  if (!reduce) setInterval(() => {
    rw.classList.add('out');
    setTimeout(() => {
      ri = (ri + 1) % words.length; rw.textContent = words[ri];
      rw.classList.remove('out'); rw.classList.add('in');
      requestAnimationFrame(() => requestAnimationFrame(() => rw.classList.remove('in')));
    }, 420);
  }, 2400);

  /* ---------- Aberto / fechado no fuso do cliente ---------- */
  const local = () => new Date(new Date().toLocaleString('en-US', { timeZone: TZ }));
  const HRS = { 0: null, 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 16] };
  const status = () => {
    const d = local(), h = d.getHours() + d.getMinutes() / 60, r = HRS[d.getDay()];
    const open = !!r && h >= r[0] && h < r[1];
    $$('[data-status]').forEach(el => {
      el.classList.toggle('open', open); el.classList.toggle('closed', !open);
      $('.st', el).textContent = open ? `Aberto agora · até ${r[1]}h` : 'Fechado agora · agende no WhatsApp';
    });
    $$('[data-hours] div').forEach(x => x.classList.toggle('tod', +x.dataset.d === d.getDay()));
  };
  status(); setInterval(status, 60000);
  $$('[data-year]').forEach(e => e.textContent = local().getFullYear());

  /* ---------- Header: pílula indicadora + menu ---------- */
  const nav = $('.nav'), ind = $('.nav-ind'), links = $$('.nav-links a');
  const secs = links.map(a => document.getElementById(a.dataset.sec));
  const spy = () => {
    const y = innerHeight * .4; let cur = null;
    secs.forEach(s => { if (!s) return; const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) cur = s; });
    const a = cur && links.find(l => l.dataset.sec === cur.id);
    links.forEach(l => l.classList.toggle('act', l === a));
    if (a) { ind.style.opacity = 1; ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`; }
    else ind.style.opacity = 0;
  };
  const bg = $('.burger'), dr = $('.drawer');
  const menu = f => {
    const o = f ?? !dr.classList.contains('open');
    dr.classList.toggle('open', o); bg.classList.toggle('x', o);
    bg.setAttribute('aria-expanded', o); dr.setAttribute('aria-hidden', !o);
  };
  bg.addEventListener('click', () => menu());
  $$('a', dr).forEach(a => a.addEventListener('click', () => menu(false)));

  /* ---------- Rolagem suave nas âncoras ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
    e.preventDefault();
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - (el.id === 'inicio' ? 0 : 60), behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- Reveal: clip-path de baixo para cima ---------- */
  // (IntersectionObserver ignora alvos 100% recortados por clip-path, por isso a checagem é manual)
  let pend = $$('.rv');
  pend.forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
    const k = sib.indexOf(el); if (k > 0) el.style.transitionDelay = Math.min(k * .09, .5) + 's';
  });
  const reveal = () => {
    if (!pend.length) return;
    const lim = innerHeight * .92;
    pend = pend.filter(el => {
      const r = el.getBoundingClientRect();
      if (r.top < lim && r.bottom > 0) {
        el.classList.add('in');
        $$('[data-to]', el).forEach(count);
        setTimeout(() => { el.style.clipPath = 'none'; }, 1300 + parseFloat(el.style.transitionDelay || 0) * 1000);
        return false;
      }
      return true;
    });
  };

  /* ---------- Contadores ---------- */
  const count = el => {
    const to = +el.dataset.to, suf = el.dataset.suf || '', t0 = performance.now(), d = reduce ? 1 : 1700;
    const f = t => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(f); };
    setTimeout(() => requestAnimationFrame(f), 250);
  };

  /* ---------- Slogan palavra por palavra ---------- */
  const sl = $('[data-words]');
  sl.innerHTML = sl.textContent.trim().split(/\s+/).map(w => `<span class="sw${/chegar|leva/.test(w) ? ' y' : ''}">${w}</span>`).join(' ');
  const sws = $$('.sw', sl);

  /* ---------- Flip no toque (celular) ---------- */
  $$('.flip').forEach(f => {
    f.addEventListener('click', () => { if (!fine) f.classList.toggle('flp'); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.classList.toggle('flp'); } });
  });

  /* ---------- Loop de rolagem ---------- */
  const prog = $('.progress span'), fab = $('.wa-fab');
  const pin = $('.pin'), track = $('.pin-track'), fill = $('.pin-fill');
  const ftg = $('.ftg'), pxs = $$('.px');
  const maxS = () => document.documentElement.scrollHeight - innerHeight;
  let last = -1;
  const frame = () => {
    const y = scrollY;
    if (y !== last || true) {
      last = y;
      nav.classList.toggle('on', y > 50);
      fab.classList.toggle('show', y > innerHeight * .7);
      prog.style.transform = `scaleX(${y / Math.max(1, maxS())})`;
      // slogan
      const r = sl.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
      const n = Math.round(p * sws.length); sws.forEach((w, i) => w.classList.toggle('lit', i < n));
      // timeline horizontal fixada
      if (innerWidth > 860) {
        const pr = pin.getBoundingClientRect(), tot = pin.offsetHeight - innerHeight;
        const pp = Math.min(1, Math.max(0, -pr.top / tot));
        const dist = Math.max(0, track.scrollWidth - innerWidth + Math.max(24, (innerWidth - 1180) / 2));
        track.style.transform = `translate3d(${-pp * dist}px,0,0)`;
        fill.style.transform = `scaleX(${pp})`;
      }
      // rodapé: nome se preenchendo
      const fr = ftg.getBoundingClientRect(), fp = Math.min(1, Math.max(0, (innerHeight - fr.top) / (innerHeight * .6)));
      ftg.style.setProperty('--fill', (fp * 100).toFixed(1) + '%');
      // parallax
      if (!reduce) pxs.forEach(im => { const b = im.parentElement.getBoundingClientRect(), q = (b.top + b.height / 2 - innerHeight / 2) / innerHeight; im.style.transform = `translate3d(0,${(-8 - q * 10).toFixed(2)}%,0)`; });
      spy(); reveal();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  /* ---------- Texto gigante do rodapé cabe na largura ---------- */
  const fitG = () => {
    ftg.style.fontSize = '100px';
    const w = ftg.offsetWidth, target = Math.min(innerWidth * .94, 1600);
    ftg.style.fontSize = (100 * target / w) + 'px';
  };
  document.fonts.ready.then(fitG); addEventListener('resize', fitG);

  /* ---------- Faíscas de esmerilhadeira no hero ---------- */
  const cv = $('.hero-sparks');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d'); let W, H, vis = true, P = [];
    const m = { x: -999, y: -999, on: false };
    const MAX = small ? 70 : 170;
    const rs = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    rs(); addEventListener('resize', rs);
    // origem: rebolo virtual que passeia pela parte de baixo; com o mouse, as faíscas saem dele
    const emit = (x, y, n, sp) => {
      for (let i = 0; i < n && P.length < MAX; i++) {
        const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, v = sp * (.5 + Math.random());
        P.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, ml: 40 + Math.random() * 50 });
      }
    };
    const hero = $('.hero');
    hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.on = true; });
    hero.addEventListener('pointerleave', () => m.on = false);
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(loop); }).observe(hero);
    let t = 0;
    const loop = () => {
      if (!vis) return;
      t += .008;
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      const ox = W * (.5 + Math.sin(t) * .38), oy = H * .96;
      emit(ox, oy, small ? 1 : 2, 7);
      if (m.on) emit(m.x, m.y, 3, 5);
      P = P.filter(p => {
        p.px = p.x; p.py = p.y;
        if (m.on) { const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy); if (d < 120 && d > 1) { p.vx += dx / d * .5; p.vy += dy / d * .5; } }
        p.vy += .16; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.l++;
        const a = 1 - p.l / p.ml;
        ctx.strokeStyle = `rgba(255,${190 + (a * 60 | 0)},${40 + (a * 80 | 0)},${a})`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
        return p.l < p.ml && p.y < H + 20;
      });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Lightbox FLIP ---------- */
  const lb = $('.lbx'), li = $('img', lb); let src = null, busy = false;
  li.style.transform = 'translate(-9999px,0)';
  const fit = (w, h) => { const g = small ? 14 : 60, s = Math.min((innerWidth - g * 2) / w, (innerHeight - g * 2) / h); return { x: (innerWidth - w * s) / 2, y: (innerHeight - h * s) / 2, w: w * s, h: h * s }; };
  const put = (r, an) => { li.style.transition = an ? 'transform .75s cubic-bezier(.34,1.3,.64,1)' : 'none'; li.style.width = li._w + 'px'; li.style.height = li._h + 'px'; li.style.transform = `translate(${r.x}px,${r.y}px) scale(${r.w / li._w},${r.h / li._h})`; };
  const open = btn => {
    if (busy) return; busy = true; src = $('img', btn);
    const r0 = src.getBoundingClientRect();
    li.onload = null; li.src = btn.dataset.full; li.alt = src.alt;
    const go = () => {
      const f = fit(li.naturalWidth, li.naturalHeight); li._w = f.w; li._h = f.h;
      put({ x: r0.left, y: r0.top, w: r0.width, h: r0.height }, false);
      src.style.visibility = 'hidden'; lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => requestAnimationFrame(() => { put(f, true); setTimeout(() => busy = false, 750); }));
    };
    li.complete && li.naturalWidth ? go() : (li.onload = go);
  };
  const close = () => {
    if (!lb.classList.contains('open') || busy) return; busy = true;
    const r0 = src.getBoundingClientRect(); put({ x: r0.left, y: r0.top, w: r0.width, h: r0.height }, true);
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    setTimeout(() => { src.style.visibility = ''; li.style.transform = 'translate(-9999px,0)'; li.removeAttribute('src'); busy = false; }, 750);
  };
  $$('.mi').forEach(b => b.addEventListener('click', () => open(b)));
  lb.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') { close(); menu(false); } });

  /* ---------- Formulário → WhatsApp ---------- */
  const fm = $('.frm'), sel = $('select', fm);
  sel.addEventListener('change', () => sel.classList.toggle('has', !!sel.value));
  $$('.fl input, .fl select').forEach(f => f.addEventListener('input', () => f.closest('.fl').classList.remove('err')));
  fm.addEventListener('submit', e => {
    e.preventDefault();
    let bad = false;
    $$('[required]', fm).forEach(f => { const ok = f.value.trim() !== ''; f.closest('.fl').classList.toggle('err', !ok); if (!ok) bad = true; });
    if (bad) { fm.classList.remove('shk'); void fm.offsetWidth; fm.classList.add('shk'); return; }
    const d = Object.fromEntries(new FormData(fm));
    const msg = `Olá, TH Auto Service! Vim pelo site e quero agendar.\n\n*Nome:* ${d.nome}\n*Veículo:* ${d.carro}\n*Serviço:* ${d.servico}\n*Atendimento:* ${d.onde}${d.msg ? `\n*Detalhes:* ${d.msg}` : ''}`;
    const b = $('.b-send', fm); b.classList.add('ok');
    setTimeout(() => window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'), 650);
    setTimeout(() => { b.classList.remove('ok'); fm.reset(); sel.classList.remove('has'); }, 3200);
  });

  /* ---------- Cursor e faíscas no clique ---------- */
  if (fine && !reduce) {
    const c = $('.cursor'), dot = $('.cur-dot'), ring = $('.cur-ring');
    let x = -99, y = -99, rx = x, ry = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; });
    const lp = () => { rx += (x - rx) * .2; ry += (y - ry) * .2; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(lp); }; lp();
    document.addEventListener('mouseover', e => c.classList.toggle('hov', !!e.target.closest('a,button,input,select,textarea,label,.flip')));
  }
  if (!reduce) addEventListener('click', e => {
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('span'); s.className = 'spk';
      s.style.left = (e.clientX - 1) + 'px'; s.style.top = (e.clientY - 12) + 'px'; document.body.appendChild(s);
      const a = i * 45;
      s.animate([{ transform: `rotate(${a}deg) translateY(0) scaleY(1)`, opacity: 1 }, { transform: `rotate(${a}deg) translateY(-28px) scaleY(.2)`, opacity: 0 }], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => s.remove();
    }
  });
})();
