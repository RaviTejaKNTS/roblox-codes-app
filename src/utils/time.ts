const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

export function formatRelativeTime(input?: string | null): string | null {
  if (!input) return null;

  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return null;

  const diff = Date.now() - date.getTime();
  const absDiff = Math.abs(diff);
  const value = diff >= 0 ? diff : -diff;
  const suffix = diff >= 0 ? "ago" : "from now";

  const getUnit = () => {
    if (absDiff < MINUTE) return { amount: Math.round(value / SECOND), unit: "second" };
    if (absDiff < HOUR) return { amount: Math.round(value / MINUTE), unit: "minute" };
    if (absDiff < DAY) return { amount: Math.round(value / HOUR), unit: "hour" };
    if (absDiff < MONTH) return { amount: Math.round(value / DAY), unit: "day" };
    if (absDiff < YEAR) return { amount: Math.round(value / MONTH), unit: "month" };
    return { amount: Math.round(value / YEAR), unit: "year" };
  };

  const { amount, unit } = getUnit();
  if (!amount) return "just now";

  const label = amount === 1 ? unit : `${unit}s`;
  return `${amount} ${label} ${suffix}`;
}

export function formatDate(input?: string | null): string | null {
  if (!input) return null;
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return null;

  try {
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  } catch {
    return date.toISOString().split("T")[0] ?? null;
  }
}
