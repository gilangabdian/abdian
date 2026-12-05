/**
 * Deterministic, hydration-safe date formatting utilities.
 *
 * - Full ISO timestamps (e.g. Laravel `created_at` in UTC like `2026-07-13T17:36:33.000000Z`)
 *   are formatted in the site's canonical author publication timezone (`Asia/Jakarta`, WIB)
 *   so Vercel static prerendering (UTC) and visitors in any browser timezone produce
 *   100% identical SSR & client HTML (zero React hydration error #418).
 * - Pure calendar dates (`YYYY-MM-DD`, e.g. certificate/project dates) are formatted in UTC
 *   so `2026-07-01` never shifts backward to the previous day/month in negative UTC offsets.
 */

export const SITE_TIMEZONE = "Asia/Jakarta";

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function resolveTimeZone(dateString: string): string {
  return DATE_ONLY_REGEX.test(dateString.trim()) ? "UTC" : SITE_TIMEZONE;
}

function parseValidDate(dateString?: string | null): Date | null {
  if (!dateString) return null;
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Returns the 4-digit calendar year (e.g. `2026`) deterministically across all timezones.
 */
export function getDateYear(dateString?: string | null): number {
  const date = parseValidDate(dateString);
  if (!date || !dateString) return 0;

  const yearStr = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    timeZone: resolveTimeZone(dateString),
  }).format(date);

  return Number(yearStr);
}

/**
 * Formats a date as `"Nov 20"` (used on the `/blogs` listing).
 */
export function formatShortMonthDay(dateString?: string | null): string {
  const date = parseValidDate(dateString);
  if (!date || !dateString) return "";

  const tz = resolveTimeZone(dateString);
  const parts = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: tz,
  }).formatToParts(date);

  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return `${month} ${day}`.trim();
}

/**
 * Formats a date as `"Nov 20, 2026"` (used on `/blogs/[slug]`).
 */
export function formatFullDate(dateString?: string | null): string {
  const date = parseValidDate(dateString);
  if (!date || !dateString) return "";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: resolveTimeZone(dateString),
  }).format(date);
}

/**
 * Formats a date into `{ day, month, year }` parts (used on `/notes`).
 */
export function formatDateParts(dateString?: string | null): {
  day: number;
  month: string;
  year: number;
} {
  const date = parseValidDate(dateString);
  if (!date || !dateString) return { day: 0, month: "", year: 0 };

  const tz = resolveTimeZone(dateString);
  const parts = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: tz,
  }).formatToParts(date);

  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = Number(parts.find((p) => p.type === "day")?.value ?? 0);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? 0);

  return { day, month, year };
}

/**
 * Formats a date as `"Jul 2026"` (used on certificates and projects).
 */
export function formatMonthYear(dateString?: string | null): string {
  const date = parseValidDate(dateString);
  if (!date || !dateString) return "";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: resolveTimeZone(dateString),
  }).format(date);
}
