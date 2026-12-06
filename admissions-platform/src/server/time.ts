/** Time-zone helpers built on Intl, so no date library is needed. Safe to import on the client. */

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Wall-clock parts of an instant in a time zone. */
export function zonedParts(utc: Date, tz: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short" }).formatToParts(utc);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { year: Number(get("year")), month: Number(get("month")), day: Number(get("day")), hour: Number(get("hour")), minute: Number(get("minute")), weekday };
}

/** Minutes that `tz` is ahead of UTC at the given instant. */
export function offsetMinutes(utc: Date, tz: string): number {
  const p = zonedParts(utc, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  return Math.round((asUtc - utc.getTime()) / 60000);
}

/** Convert a wall-clock time in `tz` to the UTC instant it refers to. */
export function zonedToUtc(year: number, month: number, day: number, minutesOfDay: number, tz: string): Date {
  const naive = Date.UTC(year, month - 1, day, 0, minutesOfDay);
  let guess = new Date(naive - offsetMinutes(new Date(naive), tz) * 60000);
  // A second pass settles times near a daylight-saving change.
  guess = new Date(naive - offsetMinutes(guess, tz) * 60000);
  return guess;
}

export function formatInZone(utc: Date, tz: string, locale: string, opts: Intl.DateTimeFormatOptions = { dateStyle: "full", timeStyle: "short" }): string {
  return new Intl.DateTimeFormat(locale, { timeZone: tz, ...opts }).format(utc);
}

/** Whole years between a YYYY-MM-DD birth date and `now`. */
export function ageOn(birthDate: string, now = new Date()): number {
  const [y, m, d] = birthDate.split("-").map(Number);
  let age = now.getUTCFullYear() - y;
  if (now.getUTCMonth() + 1 < m || (now.getUTCMonth() + 1 === m && now.getUTCDate() < d)) age -= 1;
  return age;
}
