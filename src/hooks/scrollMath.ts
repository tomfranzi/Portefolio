export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
export const smoothstep = (value: number): number => {
  const x = clamp01(value);
  return x * x * (3 - 2 * x);
};

/** Progress of the sticky scene, relative to its actual layout bounds. */
export function stickyProgress(top: number, height: number, viewportHeight: number, header: number): number {
  return clamp01((header - top) / Math.max(1, height - viewportHeight + header));
}

/** Progress of a normal scene moving through the viewport. */
export function viewportProgress(top: number, height: number, viewportHeight: number): number {
  return clamp01((viewportHeight - top) / Math.max(1, viewportHeight + height));
}

export function revealProgress(top: number, viewportHeight: number, stagger: number): number {
  return smoothstep((viewportHeight * 0.94 - stagger * 30 - top) / Math.max(150, viewportHeight * 0.32));
}

/** Discrete visual progress avoids repainting for imperceptible changes. */
export function quantizeProgress(value: number): string {
  return (Math.round(clamp01(value) * 120) / 120).toFixed(4);
}
