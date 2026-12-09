/* Orbital Glass v1 behaviour. Framework-free, no dependencies, progressive: every
 * component renders whole without this file; script adds keyboard and state.
 *
 * Motion policy, enforced here as well as in CSS: nothing moves on its own. Movement
 * answers scroll or input, and under prefers-reduced-motion every move is a cut.
 */
(function () {
  'use strict';
  const doc = document;
  const root = doc.documentElement;
  root.classList.add('og-js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => reduceMotion.matches;

  /* ---------- Toast ---------- */
  function toast({ title, meta = '', tone = 'live', action, timeout = 6000 }) {
    const region = doc.querySelector('[data-og-toasts]');
    if (!region) return null;
    const el = doc.createElement('div');
    el.className = 'og-toast' + (tone === 'danger' ? ' og-toast--danger' : '');
    el.dataset.state = reduced() ? 'shown' : 'entering';
    el.innerHTML =
      '<svg class="og-toast__icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>' +
      '<div><p class="og-toast__title"></p><p class="og-toast__meta"></p></div>' +
      '<div class="og-toast__actions"></div>';
    el.querySelector('.og-toast__title').textContent = title;
    el.querySelector('.og-toast__meta').textContent = meta;
    const actions = el.querySelector('.og-toast__actions');
    if (action) {
      const b = doc.createElement('button');
      b.className = 'og-button og-button--quiet og-button--sm';
      b.type = 'button';
      b.textContent = action.label;
      b.addEventListener('click', () => { action.run(); dismiss(); });
      actions.append(b);
    }
    const close = doc.createElement('button');
    close.className = 'og-icon-button';
    close.type = 'button';
    close.setAttribute('aria-label', 'Dismiss');
    close.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg>';
    close.addEventListener('click', dismiss);
    actions.append(close);
    region.append(el);
    let timer = 0;
    const arm = () => { clearTimeout(timer); if (timeout) timer = setTimeout(dismiss, timeout); };
    arm();
    // Hovering or focusing a toast holds it, so nobody loses an Undo mid-reach; leaving re-arms it.
    el.addEventListener('pointerenter', () => clearTimeout(timer));
    el.addEventListener('focusin', () => clearTimeout(timer));
    el.addEventListener('pointerleave', () => { if (!el.contains(doc.activeElement)) arm(); });
    el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) arm(); });
    function dismiss() {
      clearTimeout(timer);
      if (reduced()) { el.remove(); return; }
      el.dataset.state = 'leaving';
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }
    return { el, dismiss };
  }

  /* ---------- Command bar (combobox + listbox, APG pattern) ---------- */
  function initCommand(box) {
    const input = box.querySelector('[role="combobox"]');
    const list = box.querySelector('[role="listbox"]');
    const empty = box.querySelector('.og-command__empty');
    const options = () => [...list.querySelectorAll('[role="option"]:not([hidden])')];
    let active = -1;

    function open() { list.hidden = false; input.setAttribute('aria-expanded', 'true'); }
    function close() {
      list.hidden = true; input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant'); setActive(-1);
    }
    function setActive(i) {
      const opts = options();
      opts.forEach(o => o.setAttribute('aria-selected', 'false'));
      active = opts.length ? Math.max(-1, Math.min(i, opts.length - 1)) : -1;
      if (active >= 0) {
        opts[active].setAttribute('aria-selected', 'true');
        input.setAttribute('aria-activedescendant', opts[active].id);
        opts[active].scrollIntoView({ block: 'nearest' });
      }
    }
    function filter() {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      list.querySelectorAll('[role="option"]').forEach(o => {
        const hit = !q || o.textContent.toLowerCase().includes(q);
        o.hidden = !hit; if (hit) shown++;
      });
      list.querySelectorAll('[role="group"]').forEach(g => { g.hidden = !g.querySelector('[role="option"]:not([hidden])'); });
      if (empty) empty.hidden = shown > 0;
      setActive(shown ? 0 : -1);
    }
    function run(opt) {
      if (!opt) return;
      box.dispatchEvent(new CustomEvent('og:command', { bubbles: true, detail: { id: opt.dataset.command, label: opt.textContent.trim() } }));
      input.value = ''; filter(); close();
    }
    input.addEventListener('focus', () => { open(); filter(); });
    input.addEventListener('input', () => { open(); filter(); });
    input.addEventListener('keydown', e => {
      const opts = options();
      if (e.key === 'ArrowDown') { e.preventDefault(); open(); setActive(active + 1 >= opts.length ? 0 : active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); open(); setActive(active <= 0 ? opts.length - 1 : active - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); run(opts[active]); }
      else if (e.key === 'Escape') { if (!list.hidden) { e.preventDefault(); close(); } else { input.value = ''; input.blur(); } }
      else if (e.key === 'Tab') close();
    });
    list.addEventListener('pointerdown', e => e.preventDefault()); // keep focus in the field
    list.addEventListener('click', e => run(e.target.closest('[role="option"]')));
    list.addEventListener('pointermove', e => {
      const o = e.target.closest('[role="option"]');
      if (o) setActive(options().indexOf(o));
    });
    doc.addEventListener('click', e => { if (!box.contains(e.target)) close(); });
    // Cmd/Ctrl+K and "/" focus the bar from anywhere that is not already a text field.
    doc.addEventListener('keydown', e => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(doc.activeElement?.tagName) || doc.activeElement?.isContentEditable;
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); input.focus(); }
    });
    close();
  }

  /* ---------- Sortable table ---------- */
  function initTable(table) {
    table.querySelectorAll('th .og-sort').forEach(btn => {
      btn.addEventListener('click', () => {
        const th = btn.closest('th');
        const idx = [...th.parentNode.children].indexOf(th);
        const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
        table.querySelectorAll('th[aria-sort]').forEach(h => h.removeAttribute('aria-sort'));
        th.setAttribute('aria-sort', dir);
        const body = table.tBodies[0];
        const rows = [...body.rows];
        const key = r => { const c = r.cells[idx]; return c.dataset.value ?? c.textContent.trim(); };
        // Numeric only when every cell is a plain number (use data-value for formatted cells).
        const numeric = rows.every(r => key(r) !== '' && Number.isFinite(Number(key(r))));
        rows.sort((a, b) => {
          const x = key(a), y = key(b);
          const d = numeric ? Number(x) - Number(y) : x.localeCompare(y, undefined, { numeric: true });
          return dir === 'ascending' ? d : -d;
        });
        body.append(...rows);
        const live = doc.querySelector('[data-og-announce]');
        if (live) live.textContent = `Sorted by ${btn.textContent.trim()}, ${dir}`;
      });
    });
  }

  /* ---------- Roving grid (contact sheet): arrows move, Enter/Space selects ---------- */
  function initGrid(grid) {
    const cells = () => [...grid.querySelectorAll('[data-og-cell]')];
    const cols = () => {
      const c = cells(); if (c.length < 2) return 1;
      const top = c[0].offsetTop; let n = 0;
      for (const el of c) { if (el.offsetTop !== top) break; n++; }
      return n || 1;
    };
    function focusAt(i) {
      const c = cells(); i = Math.max(0, Math.min(i, c.length - 1));
      c.forEach((el, j) => el.tabIndex = j === i ? 0 : -1);
      c[i].focus();
    }
    function select(el) {
      cells().forEach(c => c.setAttribute('aria-pressed', String(c === el)));
      grid.dispatchEvent(new CustomEvent('og:select', { bubbles: true, detail: { id: el.dataset.ogCell, el } }));
    }
    grid.addEventListener('keydown', e => {
      const c = cells(); const i = c.indexOf(doc.activeElement); if (i < 0) return;
      const n = cols();
      const map = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + n, ArrowUp: i - n, Home: 0, End: c.length - 1 };
      if (e.key in map) { e.preventDefault(); focusAt(map[e.key]); }
    });
    grid.addEventListener('click', e => { const el = e.target.closest('[data-og-cell]'); if (el) { focusAt(cells().indexOf(el)); select(el); } });
    const pressed = cells().findIndex(c => c.getAttribute('aria-pressed') === 'true');
    cells().forEach((el, j) => el.tabIndex = j === Math.max(0, pressed) ? 0 : -1);
  }

  /* ---------- Reveal once on entering view ---------- */
  function initReveal() {
    const els = doc.querySelectorAll('.og-reveal');
    if (!('IntersectionObserver' in window) || reduced()) { els.forEach(el => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Scroll-directed progress ----------
   * Writes --og-progress (0..1) on [data-og-scroll] from how far its track has scrolled
   * through the viewport. CSS and the trajectory figure read it. Reduced motion: the
   * attribute is never set, so the figure shows its finished, static state. */
  function initScroll() {
    const els = [...doc.querySelectorAll('[data-og-scroll]')];
    if (!els.length) return;
    let raf = 0;
    function apply() {
      raf = 0;
      const vh = window.innerHeight;
      for (const el of els) {
        if (reduced()) { el.removeAttribute('data-og-scroll-on'); el.style.removeProperty('--og-progress'); continue; }
        el.setAttribute('data-og-scroll-on', '');
        const r = el.getBoundingClientRect();
        const span = r.height - vh;
        const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : (r.top < vh ? 1 : 0);
        el.style.setProperty('--og-progress', p.toFixed(4));
        el.dispatchEvent(new CustomEvent('og:progress', { detail: p }));
      }
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(apply); };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    reduceMotion.addEventListener('change', req);
    apply();
  }

  function init() {
    doc.querySelectorAll('[data-og-command]').forEach(initCommand);
    doc.querySelectorAll('table[data-og-sortable]').forEach(initTable);
    doc.querySelectorAll('[data-og-grid]').forEach(initGrid);
    initReveal();
    initScroll();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();

  window.OrbitalGlass = { toast, reducedMotion: reduced };
})();
