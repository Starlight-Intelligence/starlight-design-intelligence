/**
 * Geometry for the orbital dial: N marks evenly placed on a ring, one of them
 * active. Kept separate from the component so the placement can be tested
 * without a renderer.
 *
 * The dial is a data shape, not a decoration: the estate uses it to show the
 * marks a record already carries (twelve tested models, one first-pass fit) and
 * the ring a record is reviewed on. If a page has no such numbers, it has no
 * dial.
 */
export interface DialPoint {
  index: number;
  x: number;
  y: number;
  active: boolean;
}

export interface DialOptions {
  marks: number;
  active?: number;
  radius?: number;
  cx?: number;
  cy?: number;
  /** First mark at twelve o'clock unless set. */
  startAngleDeg?: number;
}

export function dialPoints({
  marks,
  active = -1,
  radius = 150,
  cx = 200,
  cy = 200,
  startAngleDeg = -90,
}: DialOptions): DialPoint[] {
  if (!Number.isFinite(marks) || marks <= 0) return [];
  const count = Math.floor(marks);
  const activeIndex = Number.isInteger(active) && active >= 0 && active < count ? active : -1;

  return Array.from({ length: count }, (_, i) => {
    const angle = ((startAngleDeg + (360 / count) * i) * Math.PI) / 180;
    return {
      index: i,
      x: round(cx + radius * Math.cos(angle)),
      y: round(cy + radius * Math.sin(angle)),
      active: i === activeIndex,
    };
  });
}

function round(value: number): number {
  // Two decimals is enough for a 400-unit viewBox and keeps snapshots stable.
  return Math.round(value * 100) / 100;
}
