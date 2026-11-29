/* =========================================================
   PORTFOLIO SCRIPT
   You normally never need to edit this file.
   All text and images come from /content/site.json and
   /content/projects.json, and you edit those at /admin.
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // *word* → serif italic
  const fmt = (s = '') => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const slugify = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  let site = {}, projects = [], lenis = null;
  let scrollY = window.scrollY, lastScrollY = scrollY, velocity = 0;

  /* ---------------- Load content ---------------- */
  const getJSON = url => fetch(url, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(url); return r.json(); });

  Promise.allSettled([getJSON('content/site.json'), getJSON('content/projects.json')]).then(([s, p]) => {
    site = s.status === 'fulfilled' ? s.value : {};
    projects = p.status === 'fulfilled' ? (p.value.projects || []) : [];
    projects.forEach((pr, i) => { pr.slug = slugify(pr.slug || pr.title) || 'project-' + (i + 1); });
    const failed = s.status === 'rejected' || p.status === 'rejected';
    render(failed);
    preload();
  });

  /* ---------------- Render ---------------- */
  function splitLines(el, lines) {
    el.innerHTML = lines.map((l, i) => `<span class="line"><span class="line__inner" style="--i:${i}">${fmt(l)}</span></span>`).join('');
  }

  function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val || ''; }

  function render(failed) {
    const name = site.name || 'Portfolio';
    document.title = site.role ? `${name} — ${site.role}` : name;
    setText('preloaderName', name);
    setText('logo', site.logo || name);
    setText('availability', site.availability);
    if (!site.availability) $('.header__info').hidden = true;
    setText('location', site.location);
    setText('contactLocation', site.location);
    setText('role', site.role);
    splitLines($('#heroTitle'), site.heroTitle && site.heroTitle.length ? site.heroTitle : [name]);
    setText('heroIntro', site.heroIntro);

    // Marquee
    const items = (site.marquee && site.marquee.length ? site.marquee : [site.role || name]);
    const group = `<div class="marquee__group">${items.map(t => `<span>${esc(t)}</span><i>✦</i>`).join('')}</div>`;
    $('#marquee').innerHTML = group + group + group + group;

    // About
    const words = (site.aboutText || '').split(/\s+/).filter(Boolean);
    $('#aboutText').innerHTML = words.map(w => `<span class="word">${esc(w)}</span>`).join(' ');
    if (site.portrait) { $('#portraitImg').src = site.portrait; $('#portraitImg').alt = name; }
    else { $('#portrait').hidden = true; $('#about').classList.add('no-portrait'); }
    $('#servicesList').innerHTML = (site.services || []).map((s, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${esc(s)}</li>`).join('');

    // Contact
    $('#contactHeading').innerHTML = fmt(site.contactHeading || "Let's talk");
    const email = $('#contactEmail');
    email.textContent = site.email || '';
    email.href = site.email ? 'mailto:' + site.email : '#';
    if (!site.email) email.hidden = true;
    $('#contactPhone').innerHTML = site.phone ? `<a href="tel:${esc(site.phone.replace(/[^+\d]/g, ''))}">${esc(site.phone)}</a>` : '';
    $('#socials').innerHTML = (site.socials || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener" data-magnetic>${esc(s.label)} ↗</a></li>`).join('');
    setText('year', new Date().getFullYear());
    setText('footerName', name);
    setText('footerNote', site.footerNote);

    renderFilters();
    renderGrid('All');

    if (failed) {
      $('#grid').insertAdjacentHTML('afterbegin', `<div class="notice"><strong>Content couldn't load.</strong><p>If you opened index.html straight from your computer, browsers block the content files. Open the live site, or run a small local server (see README).</p></div>`);
    }

    startClock();
    initReveal();
    initMagnetic();
    initCursorTargets();
  }

  function renderFilters() {
    const cats = [...new Set(projects.map(p => p.category).filter(Boolean))];
    const el = $('#filters');
    if (cats.length < 2) { el.hidden = true; return; }
    const count = c => c === 'All' ? projects.length : projects.filter(p => p.category === c).length;
    el.innerHTML = ['All', ...cats].map((c, i) => `<button class="filter${i === 0 ? ' is-active' : ''}" data-cat="${esc(c)}" type="button">${esc(c)}<sup>${count(c)}</sup></button>`).join('');
    el.addEventListener('click', e => {
      const b = e.target.closest('.filter'); if (!b || b.classList.contains('is-active')) return;
      $$('.filter', el).forEach(x => x.classList.toggle('is-active', x === b));
      const cards = $$('.card');
      cards.forEach(c => c.classList.add('is-filtering'));
      setTimeout(() => { renderGrid(b.dataset.cat); refreshLenis(); }, 350);
    });
  }

  function renderGrid(cat) {
    const list = cat === 'All' ? projects : projects.filter(p => p.category === cat);
    setText('workCount', `(${list.length})`);
    const grid = $('#grid');
    if (!list.length) { grid.innerHTML = '<p class="empty">No projects yet. Add your first one at /admin.</p>'; return; }
    grid.innerHTML = list.map(p => {
      const n = projects.indexOf(p) + 1;
      return `<article class="card card--${esc(p.size || 'normal')}">
        <a class="card__link" href="#/work/${esc(p.slug)}" data-cursor="View">
          <div class="card__media"><div class="card__zoom"><img src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy" data-parallax></div></div>
          <div class="card__meta">
            <span class="card__num">${String(n).padStart(2, '0')}</span>
            <h3 class="card__title"><span>${esc(p.title)}</span></h3>
            <span class="card__cat">${esc([p.category, p.year].filter(Boolean).join(' · '))}</span>
          </div>
        </a>
      </article>`;
    }).join('');
    observeCards();
    initCursorTargets();
  }

  /* ---------------- Preloader ---------------- */
  function preload() {
    const srcs = [site.portrait, ...projects.slice(0, 4).map(p => p.cover)].filter(Boolean);
    let loaded = 0, shown = 0;
    const total = Math.max(srcs.length, 1);
    const start = performance.now();
    const minTime = reduced ? 0 : 1600;
    srcs.forEach(src => { const i = new Image(); i.onload = i.onerror = () => loaded++; i.src = src; });
    if (!srcs.length) loaded = 1;
    const count = $('#preloaderCount'), bar = $('#preloaderBar');
    const giveUp = start + 6000;

    (function tick(now) {
      const timeP = Math.min((now - start) / minTime || 1, 1);
      const loadP = now > giveUp ? 1 : loaded / total;
      const target = Math.min(timeP, loadP) * 100;
      shown = lerp(shown, target, 0.12);
      if (target - shown < 0.5) shown = target;
      count.textContent = Math.round(shown);
      bar.style.transform = `scaleX(${shown / 100})`;
      if (shown >= 100) return finish();
      requestAnimationFrame(tick);
    })(start);

    function finish() {
      setTimeout(() => {
        $('#preloader').classList.add('is-done');
        document.body.classList.remove('is-loading');
        setTimeout(() => document.body.classList.add('is-ready'), 250);
        initLenis();
        requestAnimationFrame(loop);
        routeFromHash();
      }, 200);
    }
  }

  /* ---------------- Smooth scroll ---------------- */
  function initLenis() {
    if (reduced || typeof window.Lenis !== 'function') return;
    lenis = new window.Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    document.documentElement.classList.add('lenis');
  }
  function refreshLenis() { if (lenis) lenis.resize(); }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#/')) return; // project route
    const target = href === '#top' ? document.body : $(href);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(href === '#top' ? 0 : target, { offset: 0 });
    else window.scrollTo({ top: href === '#top' ? 0 : target.offsetTop, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------------- Main loop (parallax, marquee, header, words) ---------------- */
  const header = $('#header');
  let marqueeX = 0, marqueeDir = -1, headerHidden = false;

  function loop(now) {
    if (lenis) lenis.raf(now);
    scrollY = window.scrollY;
    const delta = scrollY - lastScrollY;
    velocity = lerp(velocity, delta, 0.1);
    lastScrollY = scrollY;

    // Header hides when scrolling down, returns when scrolling up
    if (Math.abs(delta) > 2) {
      const hide = delta > 0 && scrollY > window.innerHeight * 0.4;
      if (hide !== headerHidden) { headerHidden = hide; header.classList.toggle('is-hidden', hide); }
    }

    if (!reduced) {
      // Marquee: speeds up with scroll, flips with direction
      const track = $('#marquee');
      if (track && track.firstElementChild) {
        if (Math.abs(delta) > 0.5) marqueeDir = delta > 0 ? -1 : 1;
        const w = track.firstElementChild.offsetWidth;
        marqueeX += marqueeDir * (0.6 + Math.min(Math.abs(velocity) * 0.35, 14));
        if (marqueeX <= -w) marqueeX += w;
        if (marqueeX > 0) marqueeX -= w;
        track.style.transform = `translate3d(${marqueeX}px,0,0)`;
      }

      // Parallax images
      const vh = window.innerHeight;
      $$('[data-parallax], #portraitImg').forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1
        img.style.transform = `translate3d(0,${(p * -8).toFixed(2)}%,0)`;
      });

      // About text lights up word by word
      const about = $('#aboutText');
      if (about) {
        const r = about.getBoundingClientRect();
        const prog = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0), 1);
        const words = about.children;
        const lit = Math.floor(prog * words.length);
        for (let i = 0; i < words.length; i++) words[i].classList.toggle('is-lit', i < lit);
      }
    }
    requestAnimationFrame(loop);
  }

  /* ---------------- Reveal on scroll ---------------- */
  let revealIO, cardIO;
  function initReveal() {
    revealIO = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
    }), { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
    $$('[data-reveal]').forEach(el => revealIO.observe(el));
  }
  function observeCards() {
    if (cardIO) cardIO.disconnect();
    cardIO = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); cardIO.unobserve(en.target); }
    }), { threshold: 0.12 });
    $$('.card').forEach(c => cardIO.observe(c));
  }

  /* ---------------- Clock ---------------- */
  function startClock() {
    const tz = site.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    let f;
    try { f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }); }
    catch { f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }); }
    const tick = () => { const t = f.format(new Date()); setText('clock', t); setText('contactClock', t); };
    tick(); setInterval(tick, 15000);
  }

  /* ---------------- Custom cursor ---------------- */
  const cursor = $('#cursor'), cursorLabel = $('#cursorLabel');
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, pos = { ...mouse };
  if (finePointer && !reduced) {
    document.documentElement.classList.add('has-cursor');
    addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; cursor.classList.add('is-visible'); }, { passive: true });
    document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
    (function move() {
      pos.x = lerp(pos.x, mouse.x, 0.18); pos.y = lerp(pos.y, mouse.y, 0.18);
      cursor.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;
      requestAnimationFrame(move);
    })();
  } else { cursor.hidden = true; }

  function initCursorTargets() {
    if (!finePointer || reduced) return;
    $$('a, button').forEach(el => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = '1';
      el.addEventListener('mouseenter', () => {
        if (el.dataset.cursor) { cursorLabel.textContent = el.dataset.cursor; cursor.classList.add('is-label'); }
        else cursor.classList.add('is-hover');
      });
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover', 'is-label'));
    });
  }

  /* ---------------- Magnetic links ---------------- */
  function initMagnetic() {
    if (!finePointer || reduced) return;
    $$('[data-magnetic]').forEach(el => {
      if (el.dataset.magBound) return;
      el.dataset.magBound = '1';
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.35;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = `translate(${x}px,${y}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------- Project page ---------------- */
  const projectEl = $('#project'), panel = $('#projectPanel'), inner = $('#projectInner');
  let isOpen = false, savedScroll = 0;

  function projectHTML(p) {
    const i = projects.indexOf(p);
    const next = projects[(i + 1) % projects.length];
    const meta = [['Client', p.client], ['Category', p.category], ['Year', p.year], ['Role', p.role]].filter(m => m[1]);
    const paras = String(p.description || p.summary || '').split(/\n\s*\n/).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('');
    const gallery = (p.gallery || []).map(g => {
      const src = typeof g === 'string' ? g : g.image;
      return src ? `<figure data-reveal><img src="${esc(src)}" alt="${esc(g.caption || p.title)}" loading="lazy"></figure>` : '';
    }).join('');
    const titleLines = String(p.title).split(/\s+/).reduce((acc, w) => {
      const last = acc[acc.length - 1];
      if (last && (last + ' ' + w).length <= 16) acc[acc.length - 1] = last + ' ' + w; else acc.push(w);
      return acc;
    }, []);
    return `
      <header class="p-head">
        <span class="label">(${String(i + 1).padStart(2, '0')}) ${esc(p.category || 'Project')}</span>
        <h1 class="p-title">${titleLines.map((l, k) => `<span class="line"><span class="line__inner" style="--i:${k}">${esc(l)}</span></span>`).join('')}</h1>
        ${meta.length ? `<dl class="p-meta">${meta.map(([k, v]) => `<div><dt class="label">${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      </header>
      ${p.cover ? `<figure class="p-cover"><img src="${esc(p.cover)}" alt="${esc(p.title)}"></figure>` : ''}
      ${paras || p.link ? `<section class="p-body"><span class="label">(Overview)</span><div class="p-desc">${paras}${p.link ? `<a class="p-link" href="${esc(p.link)}" target="_blank" rel="noopener" data-magnetic>View live project ↗</a>` : ''}</div></section>` : ''}
      ${gallery ? `<section class="p-gallery">${gallery}</section>` : ''}
      ${next && next !== p ? `<a class="p-next" href="#/work/${esc(next.slug)}" data-cursor="Next">
        ${next.cover ? `<img class="p-next__img" src="${esc(next.cover)}" alt="">` : ''}
        <span class="label">(Next project)</span>
        <span class="p-next__title">${esc(next.title)}</span>
      </a>` : ''}`;
  }

  function openProject(p) {
    $('#projectBarName').textContent = site.logo || site.name || '';
    const show = () => {
      inner.innerHTML = projectHTML(p);
      panel.scrollTop = 0;
      document.title = `${p.title} — ${site.name || 'Portfolio'}`;
      requestAnimationFrame(() => {
        inner.classList.remove('is-swapping');
        inner.classList.add('is-shown');
        const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { root: panel, threshold: 0.1 });
        $$('[data-reveal]', inner).forEach(el => io.observe(el));
        initCursorTargets(); initMagnetic();
      });
    };
    if (isOpen) {
      inner.classList.add('is-swapping');
      inner.classList.remove('is-shown');
      setTimeout(show, 380);
      return;
    }
    isOpen = true;
    savedScroll = window.scrollY;
    inner.classList.remove('is-shown');
    show();
    projectEl.classList.add('is-open');
    projectEl.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    document.documentElement.classList.add('no-scroll');
    setTimeout(() => $('#projectClose').focus({ preventScroll: true }), 900);
  }

  function closeProject() {
    if (!isOpen) return;
    isOpen = false;
    projectEl.classList.remove('is-open');
    projectEl.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('no-scroll');
    window.scrollTo(0, savedScroll);
    if (lenis) lenis.start();
    document.title = site.role ? `${site.name} — ${site.role}` : (site.name || 'Portfolio');
    cursor.classList.remove('is-label', 'is-hover');
    setTimeout(() => { if (!isOpen) { inner.innerHTML = ''; inner.classList.remove('is-shown'); } }, 1300);
  }

  function routeFromHash() {
    const m = location.hash.match(/^#\/work\/([\w-]+)/);
    if (m) { const p = projects.find(x => x.slug === m[1]); if (p) return openProject(p); }
    closeProject();
  }
  addEventListener('hashchange', routeFromHash);
  $('#projectClose').addEventListener('click', () => {
    history.pushState('', document.title, location.pathname + location.search);
    closeProject();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) $('#projectClose').click(); });
})();
