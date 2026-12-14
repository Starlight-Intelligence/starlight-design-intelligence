import { hasFinePointer, prefersReducedMotion } from './env.js';

/**
 * Cursor follower: a precise dot that tracks the pointer exactly, and a ring
 * that lags behind it. The lag is the whole effect — a ring locked to the
 * pointer reads as a bigger cursor, not as weight.
 *
 * Never rendered for touch or reduced motion, and never the only affordance:
 * the native cursor stays visible unless `hideNative` is explicitly set, so a
 * blocked script can't leave the page without a pointer.
 */
export function createCursor(options = {}) {
  if (typeof window === 'undefined') return { destroy() {} };
  if (!hasFinePointer() || prefersReducedMotion()) return { destroy() {} };

  const {
    hoverSelector = 'a, button, [data-liquid-cursor-target], [role="button"]',
    labelAttr = 'data-liquid-cursor-label',
    ease = 0.16,
    hideNative = false,
    blend = true,
  } = options;

  const root = document.createElement('div');
  root.className = 'liquid-cursor';
  root.setAttribute('aria-hidden', 'true');
  if (blend) root.dataset.blend = 'true';
  root.innerHTML =
    '<span class="liquid-cursor__ring"></span><span class="liquid-cursor__dot"></span><span class="liquid-cursor__label"></span>';
  document.body.appendChild(root);

  const ring = root.querySelector('.liquid-cursor__ring');
  const dot = root.querySelector('.liquid-cursor__dot');
  const label = root.querySelector('.liquid-cursor__label');

  if (hideNative) document.documentElement.classList.add('liquid-cursor-hide-native');

  const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
  const ringPos = { ...pointer };
  let frame = 0;
  let visible = false;
  let snapTarget = null;

  const onMove = (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (!visible) {
      visible = true;
      root.dataset.visible = 'true';
      // Jump the ring on first appearance so it does not fly in from centre.
      ringPos.x = pointer.x;
      ringPos.y = pointer.y;
    }
  };

  const onLeave = () => {
    visible = false;
    delete root.dataset.visible;
  };

  const onOver = (event) => {
    const target = event.target.closest?.(hoverSelector);
    if (!target) return;
    snapTarget = target;
    root.dataset.state = target.dataset.liquidCursorState || 'hover';
    const text = target.getAttribute(labelAttr);
    label.textContent = text || '';
    root.dataset.labelled = text ? 'true' : 'false';
  };

  const onOut = (event) => {
    if (!snapTarget || event.target.closest?.(hoverSelector) !== snapTarget) return;
    snapTarget = null;
    delete root.dataset.state;
    root.dataset.labelled = 'false';
    label.textContent = '';
  };

  const onDown = () => root.setAttribute('data-pressed', 'true');
  const onUp = () => root.removeAttribute('data-pressed');

  function tick() {
    // The dot is exact; only the ring eases. Transform-only, no layout.
    dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;

    let tx = pointer.x;
    let ty = pointer.y;
    if (snapTarget) {
      // Ring settles toward the target's centre so it reads as "locked on".
      const rect = snapTarget.getBoundingClientRect();
      tx = rect.left + rect.width / 2 + (pointer.x - (rect.left + rect.width / 2)) * 0.35;
      ty = rect.top + rect.height / 2 + (pointer.y - (rect.top + rect.height / 2)) * 0.35;
    }
    ringPos.x += (tx - ringPos.x) * ease;
    ringPos.y += (ty - ringPos.y) * ease;
    ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
    label.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;

    frame = requestAnimationFrame(tick);
  }

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  document.addEventListener('pointerover', onOver, { passive: true });
  document.addEventListener('pointerout', onOut, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  frame = requestAnimationFrame(tick);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerout', onOut);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.classList.remove('liquid-cursor-hide-native');
      root.remove();
    },
  };
}
