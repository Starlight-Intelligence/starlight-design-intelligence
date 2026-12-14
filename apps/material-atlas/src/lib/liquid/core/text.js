import { prefersReducedMotion } from './env.js';

/**
 * Splits an element's text into spans for staggered reveals, without GSAP's
 * SplitText. Lines are measured from real layout (offsetTop grouping), so a
 * responsive reflow re-splits correctly instead of animating stale line boxes.
 *
 * Accessibility: the original text is preserved as an `aria-label` on the host
 * and the generated spans are hidden from the accessibility tree, so a screen
 * reader reads one sentence rather than a stream of disconnected characters.
 */
export function splitText(element, mode = 'words') {
  if (!element) return { parts: [], revert() {} };

  const original = element.dataset.liquidTextOriginal ?? element.textContent ?? '';
  element.dataset.liquidTextOriginal = original;
  element.setAttribute('aria-label', original.trim());

  const words = original.split(/(\s+)/);
  element.textContent = '';

  const wordSpans = [];
  for (const chunk of words) {
    if (/^\s+$/.test(chunk)) {
      element.appendChild(document.createTextNode(chunk));
      continue;
    }
    if (!chunk) continue;
    const span = document.createElement('span');
    span.className = 'liquid-text__word';
    span.setAttribute('aria-hidden', 'true');

    if (mode === 'chars') {
      for (const char of chunk) {
        const c = document.createElement('span');
        c.className = 'liquid-text__char';
        c.textContent = char;
        span.appendChild(c);
      }
    } else {
      span.textContent = chunk;
    }
    element.appendChild(span);
    wordSpans.push(span);
  }

  let parts = wordSpans;
  if (mode === 'chars') {
    parts = wordSpans.flatMap((w) => Array.from(w.querySelectorAll('.liquid-text__char')));
  } else if (mode === 'lines') {
    // Group words by their rendered top offset, then wrap each group in a
    // masked line so the reveal clips against a real line box.
    const groups = new Map();
    for (const word of wordSpans) {
      const top = Math.round(word.offsetTop);
      if (!groups.has(top)) groups.set(top, []);
      groups.get(top).push(word);
    }
    parts = [];
    for (const group of groups.values()) {
      const line = document.createElement('span');
      line.className = 'liquid-text__line';
      line.setAttribute('aria-hidden', 'true');
      group[0].parentNode.insertBefore(line, group[0]);
      const inner = document.createElement('span');
      inner.className = 'liquid-text__line-inner';
      line.appendChild(inner);
      group.forEach((word, i) => {
        if (i > 0) inner.appendChild(document.createTextNode(' '));
        inner.appendChild(word);
      });
      parts.push(inner);
    }
  }

  element.classList.add('liquid-text');

  return {
    parts,
    revert() {
      element.textContent = original;
      element.classList.remove('liquid-text');
      element.removeAttribute('aria-label');
      delete element.dataset.liquidTextOriginal;
    },
  };
}

/**
 * Reveals split text when it scrolls into view. With `gsap` + `ScrollTrigger`
 * injected it authors on the host's scroll system; otherwise it toggles a
 * class from an IntersectionObserver and CSS does the work.
 */
export function revealText(element, options = {}) {
  const { mode = 'lines', stagger = 0.06, gsap = null, ScrollTrigger = null, once = true } = options;

  if (prefersReducedMotion()) {
    element?.classList.add('is-revealed');
    return { destroy() {} };
  }

  const split = splitText(element, mode);
  element.classList.add('liquid-text--pending');

  if (gsap && ScrollTrigger) {
    const tween = gsap.from(split.parts, {
      yPercent: 110,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger,
      scrollTrigger: { trigger: element, start: 'top 85%', once },
      onStart: () => element.classList.remove('liquid-text--pending'),
    });
    return {
      destroy() {
        tween.scrollTrigger?.kill();
        tween.kill();
        split.revert();
      },
    };
  }

  split.parts.forEach((part, i) => {
    part.style.setProperty('--liquid-text-delay', `${i * stagger}s`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        element.classList.remove('liquid-text--pending');
        element.classList.add('is-revealed');
        if (once) observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px' }
  );
  observer.observe(element);

  return {
    destroy() {
      observer.disconnect();
      split.revert();
    },
  };
}

/**
 * Scrambles to the final string on reveal. Bounded by a fixed frame budget so
 * it always resolves — an unresolved scramble is unreadable text, not an effect.
 */
export function scrambleText(element, options = {}) {
  if (!element) return { destroy() {} };
  const { chars = '▓▒░<>/\\{}[]#*+=-', frames = 34, fps = 30 } = options;
  const final = element.dataset.liquidScrambleOriginal ?? element.textContent ?? '';
  element.dataset.liquidScrambleOriginal = final;

  if (prefersReducedMotion()) {
    element.textContent = final;
    return { destroy() {} };
  }

  let timer = 0;
  let frame = 0;

  const step = () => {
    const progress = frame / frames;
    const revealCount = Math.floor(final.length * progress);
    let out = final.slice(0, revealCount);
    for (let i = revealCount; i < final.length; i += 1) {
      out += final[i] === ' ' ? ' ' : chars[(i + frame) % chars.length];
    }
    element.textContent = out;
    frame += 1;
    if (frame > frames) {
      element.textContent = final;
      clearInterval(timer);
    }
  };

  timer = setInterval(step, 1000 / fps);

  return {
    destroy() {
      clearInterval(timer);
      element.textContent = final;
    },
  };
}
