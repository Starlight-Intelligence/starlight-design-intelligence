import { hasFinePointer, prefersReducedMotion } from './env.js';

/**
 * 3D tilt with a directional glare. The glare is what sells it — a card that
 * rotates without its highlight moving reads as a rotating rectangle, not as
 * a surface catching light.
 *
 * Pointer-fine only. Touch devices get the static card, which is the correct
 * outcome rather than a degraded one.
 */
export function createTilt(element, options = {}) {
  if (!element || typeof window === 'undefined') return { destroy() {} };
  if (prefersReducedMotion() || !hasFinePointer()) return { destroy() {} };

  const {
    max = 9,
    perspective = 900,
    scale = 1.02,
    glare = true,
    ease = 0.12,
  } = options;

  element.classList.add('liquid-tilt');
  let glareEl = null;
  if (glare) {
    glareEl = document.createElement('span');
    glareEl.className = 'liquid-tilt__glare';
    glareEl.setAttribute('aria-hidden', 'true');
    element.appendChild(glareEl);
  }

  const current = { rx: 0, ry: 0, s: 1, gx: 50, gy: 50, o: 0 };
  const target = { rx: 0, ry: 0, s: 1, gx: 50, gy: 50, o: 0 };
  let frame = 0;
  let active = false;

  function tick() {
    let moving = false;
    for (const key of Object.keys(current)) {
      const delta = target[key] - current[key];
      if (Math.abs(delta) > 0.001) moving = true;
      current[key] += delta * ease;
    }

    element.style.transform = `perspective(${perspective}px) rotateX(${current.rx.toFixed(3)}deg) rotateY(${current.ry.toFixed(3)}deg) scale3d(${current.s.toFixed(4)}, ${current.s.toFixed(4)}, 1)`;
    if (glareEl) {
      glareEl.style.opacity = current.o.toFixed(3);
      glareEl.style.setProperty('--gx', `${current.gx.toFixed(2)}%`);
      glareEl.style.setProperty('--gy', `${current.gy.toFixed(2)}%`);
    }

    if (!moving && !active) {
      element.style.transform = '';
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  const onMove = (event) => {
    const rect = element.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    target.ry = (px - 0.5) * 2 * max;
    target.rx = -(py - 0.5) * 2 * max;
    target.s = scale;
    target.gx = px * 100;
    target.gy = py * 100;
    target.o = 1;
    active = true;
    ensureLoop();
  };

  const onLeave = () => {
    target.rx = 0;
    target.ry = 0;
    target.s = 1;
    target.o = 0;
    active = false;
    ensureLoop();
  };

  element.addEventListener('pointermove', onMove, { passive: true });
  element.addEventListener('pointerleave', onLeave, { passive: true });

  return {
    destroy() {
      cancelAnimationFrame(frame);
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerleave', onLeave);
      element.style.transform = '';
      element.classList.remove('liquid-tilt');
      glareEl?.remove();
    },
  };
}

/** @param {ParentNode} [root] */
export function tiltAll(root = document, selector = '[data-liquid-tilt]', options) {
  const handles = Array.from(root.querySelectorAll(selector)).map((el) =>
    createTilt(el, { ...options, max: Number.parseFloat(el.dataset.liquidTilt) || options?.max })
  );
  return { destroy: () => handles.forEach((h) => h.destroy()) };
}
