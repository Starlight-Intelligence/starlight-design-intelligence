/** Film stays still for people who asked for less motion or for less data. */
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData

/** Calls back when somebody turns motion off or on while the page is open. */
export function onCalm(tell: () => void) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  calm.addEventListener('change', tell)
  return () => calm.removeEventListener('change', tell)
}

export const between = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

type Head = { width: number; height: number; type: string; sizes: number[]; edge?: number[][] }

/** Large files wait until the page itself has arrived, or until somebody starts to scroll. */
export function quiet(start: () => void) {
  let timer = 0
  const stop = () => { clearTimeout(timer); removeEventListener('load', soon); removeEventListener('scroll', go) }
  const go = () => { stop(); start() }
  const soon = () => { timer = window.setTimeout(go, 400) }
  addEventListener('scroll', go, { passive: true })
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon)
  return stop
}

/**
 * Reads a film file while it is still arriving, so its first frames can be shown long before the
 * last. The frames stay compressed, and only the few around the current one are kept decoded.
 * `tell` is called whenever there is something new to draw.
 */
export function openFilm(src: string, tell: () => void) {
  const stop = new AbortController()
  const frames: Blob[] = []
  const decoded = new Map<number, { bitmap: ImageBitmap | null }>()
  let head: Head | undefined

  const read = async () => {
    const answer = await fetch(src, { signal: stop.signal })
    if (!answer.ok || !answer.body) throw new Error(`${src} answered ${answer.status}`)
    const reader = answer.body.getReader()
    let held = new Uint8Array(0)
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      const next = new Uint8Array(held.length + value.length)
      next.set(held)
      next.set(value, held.length)
      held = next
      if (!head) {
        const size = held.length < 4 ? Infinity : new DataView(held.buffer).getUint32(0, true)
        if (held.length < 4 + size) continue
        head = JSON.parse(new TextDecoder().decode(held.subarray(4, 4 + size))) as Head
        held = held.slice(4 + size)
      }
      for (let size: number | undefined; (size = head.sizes[frames.length]) !== undefined && held.length >= size;) {
        frames.push(new Blob([held.subarray(0, size)], { type: head.type }))
        held = held.slice(size)
        tell()
      }
    }
  }

  return {
    ready: read(),
    get head() { return head },
    /** The decoded frame nearest to this one. Null until there is one. */
    frame(at: number) {
      for (const [i, slot] of decoded) if (Math.abs(i - at) > 8) { slot.bitmap?.close(); decoded.delete(i) }
      for (const i of [at, at + 1, at - 1, at + 2, at + 3, at - 2, at + 4, at + 5]) {
        const blob = frames[i]
        if (!blob || decoded.has(i)) continue
        // Somebody may scroll away and back before this one is ready. Then a newer slot has its place, and this one is let go.
        const slot: { bitmap: ImageBitmap | null } = { bitmap: null }
        const mine = () => decoded.get(i) === slot
        decoded.set(i, slot)
        createImageBitmap(blob).then((bitmap) => { if (mine()) { slot.bitmap = bitmap; tell() } else bitmap.close() }, () => { if (mine()) decoded.delete(i) })
      }
      for (let away = 0; away <= 8; away++) for (const index of [at - away, at + away]) { const bitmap = decoded.get(index)?.bitmap; if (bitmap) return { bitmap, index } }
      return null
    },
    close() {
      stop.abort()
      for (const slot of decoded.values()) slot.bitmap?.close()
      decoded.clear()
    },
  }
}

/**
 * Follows the scroll through a section, a little behind the finger. `draw` gets how far along it is,
 * from 0 to 1, and says true when it wants to be called again although nothing moved.
 */
export function follow(section: HTMLElement, track: () => number, draw: (at: number, now: number) => boolean) {
  let at = -1
  let last = 0
  let frame = 0
  let seen = false
  const step = (now: number) => {
    const goal = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / Math.max(1, track())))
    if (at < 0) at = goal
    else at += (goal - at) * (1 - Math.exp(-Math.min(64, now - last) / 90))
    if (Math.abs(goal - at) < 0.0005) at = goal
    last = now
    const more = draw(at, now)
    frame = seen && (more || at !== goal) ? requestAnimationFrame(step) : 0
  }
  const wake = () => { if (seen && !frame) { last = performance.now(); frame = requestAnimationFrame(step) } }
  const watch = new IntersectionObserver(([entry]) => { seen = !!entry?.isIntersecting; wake() }, { rootMargin: '10% 0px' })
  watch.observe(section)
  addEventListener('scroll', wake, { passive: true })
  addEventListener('resize', wake)
  return {
    wake,
    stop() {
      seen = false
      watch.disconnect()
      cancelAnimationFrame(frame)
      removeEventListener('scroll', wake)
      removeEventListener('resize', wake)
    },
  }
}

/** Sizes a canvas to its box, no sharper than the film itself. */
export function fit(canvas: HTMLCanvasElement, most: number) {
  const { clientWidth: w, clientHeight: h } = canvas
  const sharp = Math.min(devicePixelRatio || 1, Math.max(1, most / Math.max(w, 1)))
  if (canvas.width !== Math.round(w * sharp) || canvas.height !== Math.round(h * sharp)) {
    canvas.width = Math.round(w * sharp)
    canvas.height = Math.round(h * sharp)
  }
  const pen = canvas.getContext('2d')
  pen?.setTransform(canvas.width / Math.max(w, 1), 0, 0, canvas.height / Math.max(h, 1), 0, 0)
  return { pen, w, h }
}
