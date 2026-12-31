export const CONTACT_COOLDOWN_MS = 5 * 60 * 1000;
export const CONTACT_RATE_KEY = 'portfolio-contact';

export function remainingContactCooldown(lastSend: number, now: number): number {
  if (!Number.isFinite(lastSend) || lastSend <= 0) return 0;
  return Math.max(0, Math.min(CONTACT_COOLDOWN_MS, lastSend + CONTACT_COOLDOWN_MS - now));
}

export function readContactAttempt(): number {
  try {
    return Number(window.localStorage.getItem(CONTACT_RATE_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function recordContactAttempt(timestamp: number): void {
  try {
    window.localStorage.setItem(CONTACT_RATE_KEY, String(timestamp));
  } catch {
    // The in-memory guard remains active when browser storage is unavailable.
  }
}
