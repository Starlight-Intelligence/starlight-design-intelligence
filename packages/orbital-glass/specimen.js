/* Specimen wiring. Sample data only. Depends on orbital-glass.js. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FRAMES = {
    '01': ['ok', 'proof', '4402', '5.6 s'], '02': ['ok', 'proof', '4415', '6.0 s'],
    '03': ['no', 'proof', '4419', '6.3 s'], '04': ['ok', 'proof', '4431', '5.9 s'],
    '05': ['ok', 'proof', '4438', '5.7 s'], '06': ['wait', 'proof', '4450', '6.0 s'],
    '07': ['ok', 'master', '4471', '41.2 s'], '08': ['live', 'master', '4477', '38.7 s'],
    '09': ['ok', 'proof', '4483', '5.9 s'], '10': ['no', 'proof', '4490', '6.4 s'],
    '11': ['ok', 'proof', '4496', '5.8 s'], '12': ['wait', 'proof', '4502', '6.1 s'],
  };
  const PILL = { ok: ['approved', 'Approved'], no: ['failed', 'Rejected'], wait: ['queued', 'Waiting'], live: ['running', 'Rendering'] };
  const VERDICT = { ok: 'approved', no: 'rejected', wait: 'awaiting review', live: 'rendering' };

  let current = '07';
  const insp = $('[data-inspector]');

  function show(id) {
    const f = FRAMES[id]; if (!f || !insp) return;
    current = id;
    const set = (k, v) => { const el = $(`[data-f="${k}"]`, insp); if (el) el.textContent = v; };
    set('n', id); set('tier', f[1]); set('seed', f[2]); set('time', f[3]);
    set('rid', `r-0412-${id}`); set('rtier', f[1]); set('verdict', VERDICT[f[0]]);
    const pill = $('[data-f="pill"]', insp);
    pill.className = `og-pill og-pill--${PILL[f[0]][0]}`; pill.textContent = PILL[f[0]][1];
    const src = $(`[data-og-cell="${id}"] .sp-frame__art`);
    const art = $('[data-f="art"]', insp);
    if (src && art) { art.setAttribute('style', src.getAttribute('style')); art.setAttribute('aria-label', `Frame ${id} preview`); }
    $('#seed').value = f[2];
    $('.og-receipt', insp).setAttribute('aria-label', `Receipt for frame ${id}`);
    // Content swap (job: confirms the panel now describes a different frame).
    insp.removeAttribute('data-swap'); void insp.offsetWidth; insp.setAttribute('data-swap', '');
  }

  document.addEventListener('og:select', e => show(e.detail.id));

  function act(kind) {
    const T = window.OrbitalGlass;
    const cell = $(`[data-og-cell="${current}"]`);
    if (kind === 'approve') {
      T.toast({ title: `Frame ${current} approved`, meta: `Receipt r-0412-${current} written`, action: { label: 'Undo', run: () => T.toast({ title: `Approval of frame ${current} undone`, meta: 'Receipt voided' }) } });
    } else if (kind === 'reject') {
      T.toast({ title: `Frame ${current} rejected`, meta: 'Moved out of the master queue', tone: 'danger', action: { label: 'Undo', run: () => {} } });
    } else if (kind === 'change') {
      const note = $('#note');
      if (!note.value.trim()) { note.setAttribute('aria-invalid', 'true'); note.focus(); return; }
      note.removeAttribute('aria-invalid');
      T.toast({ title: `Change requested on frame ${current}`, meta: `Seed ${$('#seed').value}, note saved` });
      note.value = '';
    } else if (kind === 'rerender') {
      T.toast({ title: `Frame ${current} queued to re-render`, meta: 'New seed, proof tier, $0.18' });
    } else if (kind === 'approve-passing') {
      T.toast({ title: '8 passing frames approved', meta: '8 receipts written' });
    }
    if (cell && kind === 'approve') cell.focus({ preventScroll: true });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-action]'); if (!b) return;
    const a = b.dataset.action;
    if (a === 'dismiss' || a === 'undo') { b.closest('.og-toast')?.remove(); return; }
    act(a);
  });
  $('#note')?.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));

  document.addEventListener('og:command', e => {
    const id = e.detail.id;
    if (id.startsWith('goto:')) {
      const el = document.getElementById(id.slice(5));
      if (el) { el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
    } else act(id);
  });

  /* Sky depth on scroll. Written only when the reader scrolls; never on a timer. */
  let skyRaf = 0;
  window.addEventListener('scroll', () => {
    if (reduced() || skyRaf) return;
    skyRaf = requestAnimationFrame(() => { skyRaf = 0; document.documentElement.style.setProperty('--sp-sky-shift', (window.scrollY * 0.2).toFixed(1)); });
  }, { passive: true });

  /* ---------- Trajectory ----------
   * Gate positions come from the path itself, so the figure and the data agree.
   * Displayed progress chases scroll progress with an exponential ease whose settle
   * time is the orbit token (1800 ms): continuous scroll feels attached, a jump is
   * caught up smoothly. The loop runs only while there is a gap to close. */
  const sec = $('#trajectory');
  const path = $('.sp-path-drawn', sec);
  const traveler = $('[data-traveler]', sec);
  const gatesG = $('[data-gates]', sec);
  const GATES = [0, 0.3, 0.6, 0.86];
  const LABELS = ['G1', 'G2', 'G3', 'G4'];
  const len = path.getTotalLength();
  const ns = 'http://www.w3.org/2000/svg';
  const dots = GATES.map((g, i) => {
    const p = path.getPointAtLength(g * len);
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('class', 'sp-gate-dot'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 5);
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('class', 'sp-gate-label'); t.setAttribute('x', p.x + 12); t.setAttribute('y', p.y + 18); t.textContent = LABELS[i];
    gatesG.append(c, t);
    return [c, t];
  });
  const end = path.getPointAtLength(len);
  const now = document.createElementNS(ns, 'text');
  now.setAttribute('class', 'sp-now'); now.setAttribute('x', end.x - 34); now.setAttribute('y', end.y - 22); now.textContent = 'now';
  gatesG.append(now);
  const far = $('.sp-layer-far', sec), near = $('.sp-layer-near', sec);
  const items = $$('.sp-gate', sec);

  const orbitMs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--og-duration-orbit')) || 1800;
  const tau = orbitMs / 5; // within 1% of target after one orbit duration
  let target = 1, shown = 1, last = 0, raf = 0;

  function paint(p) {
    path.style.strokeDashoffset = String(1 - p);
    const pt = path.getPointAtLength(p * len);
    traveler.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    // Stars on two depths drift with progress: far moves less than near. Scroll-driven only.
    far.setAttribute('transform', `translate(0 ${(-(p) * 24).toFixed(1)})`);
    near.setAttribute('transform', `translate(0 ${(-(p) * 60).toFixed(1)})`);
    GATES.forEach((g, i) => {
      const on = p >= g - 0.001;
      dots[i].forEach(el => on ? el.setAttribute('data-passed', '') : el.removeAttribute('data-passed'));
      on ? items[i].setAttribute('data-passed', '') : items[i].removeAttribute('data-passed');
      const cur = on && (i === GATES.length - 1 || p < GATES[i + 1]);
      cur ? items[i].setAttribute('data-current', '') : items[i].removeAttribute('data-current');
    });
    now.style.opacity = p > 0.97 ? '1' : '0';
  }
  function tick(t) {
    const dt = last ? t - last : 16; last = t;
    shown += (target - shown) * (1 - Math.exp(-dt / tau));
    if (Math.abs(target - shown) < 0.0005) shown = target;
    paint(shown);
    raf = shown === target ? 0 : requestAnimationFrame(tick);
    if (!raf) last = 0;
  }
  sec.addEventListener('og:progress', e => {
    target = e.detail;
    if (!raf) raf = requestAnimationFrame(tick);
  });
  // Reduced motion or no scroll track: the finished figure, painted once.
  if (reduced() || !sec.hasAttribute('data-og-scroll-on')) { target = shown = 1; paint(1); }
  else { shown = target = parseFloat(sec.style.getPropertyValue('--og-progress')) || 0; paint(shown); }
  // Reduced motion switched on mid-session: show the finished figure, not a frozen frame.
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => { if (e.matches) { cancelAnimationFrame(raf); raf = 0; target = shown = 1; paint(1); } });
})();
