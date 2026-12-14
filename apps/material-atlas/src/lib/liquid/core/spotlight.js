import { hasFinePointer, prefersReducedMotion } from './env.js';

/**
 * Grid spotlight. One listener on the container writes pointer coordinates to
 * CSS custom properties on each card; the gradient lives entirely in CSS.
 *
 * The per-card listener version of this effect costs N listeners and N
 * getBoundingClientRect calls per move — this reads each rect once per frame
 * and only for cards actually under the pointer's row.
 */
export function createSpotlight(container, options = {}) {
  if (!container || typeof window === 'undefined') return { destroy() {} };
  if (prefersReducedMotion() || !hasFinePointer()) return { destroy() {} };

  const { cardSelector = '[data-liquid-spotlight-card]', radius = 260 } = options;

  container.classList.add('liquid-spotlight');
  container.style.setProperty('--liquid-spot-radius', `${radius}px`);

  let cards = Array.from(container.querySelectorAll(cardSelector));
  let rects = [];
  let queued = false;
  let pointer = { x: 0, y: 0 };

  const measure = () => {
    cards = Array.from(container.querySelectorAll(cardSelector));
    rects = cards.map((card) => card.getBoundingClientRect());
  };

  const apply = () => {
    queued = false;
    cards.forEach((card, i) => {
      const rect = rects[i];
      if (!rect) return;
      const x = pointer.x - rect.left;
      const y = pointer.y - rect.top;
      // Only light cards the pointer is plausibly near; the rest stay dark
      // and skip a style write entirely.
      const near =
        x > -radius && x < rect.width + radius && y > -radius && y < rect.height + radius;
      if (!near) {
        if (card.dataset.lit) {
          delete card.dataset.lit;
          card.style.removeProperty('--liquid-spot-opacity');
        }
        return;
      }
      card.dataset.lit = 'true';
      card.style.setProperty('--liquid-spot-x', `${x}px`);
      card.style.setProperty('--liquid-spot-y', `${y}px`);
      card.style.setProperty('--liquid-spot-opacity', '1');
    });
  };

  const onMove = (event) => {
    pointer = { x: event.clientX, y: event.clientY };
    if (queued) return;
    queued = true;
    requestAnimationFrame(apply);
  };

  const onLeave = () => {
    cards.forEach((card) => {
      delete card.dataset.lit;
      card.style.removeProperty('--liquid-spot-opacity');
    });
  };

  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(container);

  container.addEventListener('pointermove', onMove, { passive: true });
  container.addEventListener('pointerleave', onLeave, { passive: true });
  window.addEventListener('scroll', measure, { passive: true });
  measure();

  return {
    destroy() {
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', measure);
      onLeave();
      container.classList.remove('liquid-spotlight');
    },
  };
}

/**
 * Velocity-coupled marquee. Scrolling faster pushes the ticker faster and can
 * flip its direction, which is what makes it feel connected to the page rather
 * than looping beside it.
 */
export function createMarquee(element, options = {}) {
  if (!element || typeof window === 'undefined') return { destroy() {} };

  const { speed = 0.4, coupling = 0.06, maxBoost = 4 } = options;
  const inner = element.querySelector('[data-liquid-marquee-track]');
  if (!inner) return { destroy() {} };

  element.classList.add('liquid-marquee');

  if (prefersReducedMotion()) {
    // Static state must still read as a complete row, not a frozen scroll.
    element.dataset.static = 'true';
    return { destroy() { delete element.dataset.static; } };
  }

  // Duplicate the row so the loop has something to scroll into.
  const clone = inner.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  element.appendChild(clone);

  let offset = 0;
  let boost = 0;
  let lastScroll = window.scrollY;
  let frame = 0;
  let visible = true;
  let width = inner.scrollWidth;

  const onScroll = () => {
    const delta = window.scrollY - lastScroll;
    lastScroll = window.scrollY;
    boost = Math.max(-maxBoost, Math.min(maxBoost, boost + delta * coupling));
  };

  function tick() {
    boost *= 0.94;
    offset -= speed + boost;
    if (width > 0) {
      if (offset <= -width) offset += width;
      if (offset > 0) offset -= width;
    }
    const transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    inner.style.transform = transform;
    clone.style.transform = `translate3d(${(offset + width).toFixed(2)}px, 0, 0)`;
    if (visible) frame = requestAnimationFrame(tick);
    else frame = 0;
  }

  const resizeObserver = new ResizeObserver(() => {
    width = inner.scrollWidth;
  });
  resizeObserver.observe(inner);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(tick);
  });
  intersectionObserver.observe(element);

  window.addEventListener('scroll', onScroll, { passive: true });
  frame = requestAnimationFrame(tick);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      clone.remove();
      inner.style.transform = '';
      element.classList.remove('liquid-marquee');
    },
  };
}
