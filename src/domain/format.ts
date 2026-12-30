/** `754` → "12:34". */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** "20 min", or "45 s" under a minute. */
export function minutesText(seconds: number): string {
  return seconds < 60 ? `${Math.round(seconds)} s` : `${Math.round(seconds / 60)} min`;
}

/** French plural: singular for 0 and 1. */
const plural = (n: number, one: string, many: string) => (Math.abs(n) < 2 ? one : many);

export const count = (n: number, one: string, many: string) => `${n} ${plural(n, one, many)}`;

/** `10.5` → "10,5/20"; `null` (not scored) → "—". */
export const scoreText = (score: number | null) => (score === null ? '—' : `${String(score).replace('.', ',')}/20`);

const dayMonth = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * ISO timestamp or `YYYY-MM-DD` → "30 décembre 2026", in local time.
 * A bare date is read as local midnight; `new Date('2026-01-05')` alone would be UTC and show the day before west of Greenwich.
 */
export const dateText = (iso: string) => dayMonth.format(new Date(iso.length === 10 ? `${iso}T00:00` : iso));

/** Local date as `YYYY-MM-DD`. */
export function isoDate(at: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${p(at.getMonth() + 1)}-${p(at.getDate())}`;
}

/**
 * Official equivalence between the TCF Canada expression écrite score and the NCLC level.
 * Returns `null` below NCLC 4.
 */
export function nclc(score: number): number | null {
  const floors: [number, number][] = [
    [16, 10],
    [14, 9],
    [12, 8],
    [10, 7],
    [7, 6],
    [6, 5],
    [4, 4],
  ];
  return floors.find(([min]) => score >= min)?.[1] ?? null;
}
