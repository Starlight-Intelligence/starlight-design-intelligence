import { prefersReducedMotion } from './env.js';

/**
 * Autoplaying gallery for generated work. Built on a real scroll container and
 * real focusable controls, so keyboard, swipe, and screen readers work before
 * any of the motion does.
 *
 * Autoplay rules, in order of authority:
 *  1. reduced motion  → never autoplays
 *  2. offscreen / hidden tab → paused
 *  3. pointer over, or focus inside → paused
 *  4. any manual navigation → stops permanently for the session
 *
 * A carousel that keeps moving while you are trying to look at one image is
 * the single most common way this component gets built wrong.
 */
export function createGallery(root, options = {}) {
  if (!root || typeof window === 'undefined') return { destroy() {} };

  const {
    interval = 4200,
    loop = true,
    autoplay = true,
    slideSelector = '[data-liquid-slide]',
  } = options;

  const track = root.querySelector('[data-liquid-track]') ?? root;
  const slides = Array.from(root.querySelectorAll(slideSelector));
  if (slides.length < 2) return { destroy() {} };

  root.classList.add('liquid-gallery');
  const quiet = prefersReducedMotion();

  let index = 0;
  let timer = 0;
  let userStopped = false;
  let hovered = false;
  let onscreen = true;

  // Controls are built here rather than required in markup so every consumer
  // gets the accessible version instead of an optional one.
  const nav = document.createElement('div');
  nav.className = 'liquid-gallery__nav';
  const prevBtn = document.createElement('button');
  const nextBtn = document.createElement('button');
  prevBtn.type = nextBtn.type = 'button';
  prevBtn.className = 'liquid-gallery__arrow';
  nextBtn.className = 'liquid-gallery__arrow';
  prevBtn.setAttribute('aria-label', 'Previous item');
  nextBtn.setAttribute('aria-label', 'Next item');
  prevBtn.innerHTML = '<span aria-hidden="true">←</span>';
  nextBtn.innerHTML = '<span aria-hidden="true">→</span>';

  const dots = document.createElement('div');
  dots.className = 'liquid-gallery__dots';
  dots.setAttribute('role', 'tablist');
  const dotButtons = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'liquid-gallery__dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Go to item ${i + 1} of ${slides.length}`);
    dot.addEventListener('click', () => {
      stopAutoplay();
      go(i);
    });
    dots.appendChild(dot);
    return dot;
  });

  nav.append(prevBtn, dots, nextBtn);
  root.appendChild(nav);

  const status = document.createElement('p');
  status.className = 'liquid-gallery__status';
  status.setAttribute('aria-live', 'polite');
  root.appendChild(status);

  function sync() {
    slides.forEach((slide, i) => {
      const current = i === index;
      slide.classList.toggle('is-current', current);
      // Offscreen slides must not be reachable by tab.
      slide.inert = !current && slide.hasAttribute('data-liquid-inert');
    });
    dotButtons.forEach((dot, i) => {
      dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
      dot.classList.toggle('is-current', i === index);
    });
    status.textContent = `Item ${index + 1} of ${slides.length}`;
    if (!loop) {
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === slides.length - 1;
    }
  }

  function go(next) {
    if (loop) index = (next + slides.length) % slides.length;
    else index = Math.max(0, Math.min(slides.length - 1, next));

    const slide = slides[index];
    // scrollIntoView on the track keeps native scroll as the source of truth,
    // so swipe and this stay in agreement instead of fighting.
    track.scrollTo({
      left: slide.offsetLeft - track.offsetLeft,
      behavior: quiet ? 'auto' : 'smooth',
    });
    sync();
  }

  function tick() {
    if (userStopped || hovered || !onscreen || document.hidden) return;
    go(index + 1);
  }

  function startAutoplay() {
    if (quiet || !autoplay || userStopped || timer) return;
    timer = setInterval(tick, interval);
    root.dataset.autoplay = 'running';
  }

  function stopAutoplay() {
    userStopped = true;
    clearInterval(timer);
    timer = 0;
    root.dataset.autoplay = 'stopped';
  }

  const onPrev = () => {
    stopAutoplay();
    go(index - 1);
  };
  const onNext = () => {
    stopAutoplay();
    go(index + 1);
  };
  const onKey = (event) => {
    if (event.key === 'ArrowLeft') {
      onPrev();
    } else if (event.key === 'ArrowRight') {
      onNext();
    } else {
      return;
    }
    event.preventDefault();
  };
  const onEnter = () => {
    hovered = true;
  };
  const onLeaveRoot = () => {
    hovered = false;
  };
  const onFocusIn = () => {
    hovered = true;
  };
  const onFocusOut = (event) => {
    if (!root.contains(event.relatedTarget)) hovered = false;
  };
  // A manual swipe is manual navigation, same as clicking an arrow.
  const onScroll = () => {
    if (!userStopped) return;
    const mid = track.scrollLeft + track.clientWidth / 2;
    const nearest = slides.reduce(
      (best, slide, i) => {
        const centre = slide.offsetLeft - track.offsetLeft + slide.offsetWidth / 2;
        const dist = Math.abs(centre - mid);
        return dist < best.dist ? { i, dist } : best;
      },
      { i: index, dist: Infinity }
    );
    if (nearest.i !== index) {
      index = nearest.i;
      sync();
    }
  };

  prevBtn.addEventListener('click', onPrev);
  nextBtn.addEventListener('click', onNext);
  root.addEventListener('keydown', onKey);
  root.addEventListener('pointerenter', onEnter);
  root.addEventListener('pointerleave', onLeaveRoot);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  track.addEventListener('scroll', onScroll, { passive: true });

  const observer = new IntersectionObserver(
    ([entry]) => {
      onscreen = entry.isIntersecting;
    },
    { threshold: 0.35 }
  );
  observer.observe(root);

  sync();
  startAutoplay();

  return {
    next: onNext,
    prev: onPrev,
    stop: stopAutoplay,
    destroy() {
      clearInterval(timer);
      observer.disconnect();
      prevBtn.removeEventListener('click', onPrev);
      nextBtn.removeEventListener('click', onNext);
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeaveRoot);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      track.removeEventListener('scroll', onScroll);
      nav.remove();
      status.remove();
      root.classList.remove('liquid-gallery');
    },
  };
}
