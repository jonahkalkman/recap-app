import { PastRecap, Profile } from "@/types";

const LOCALE = "en-US";
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "1 moment", "3 moments". Pass `plural` for irregular nouns. */
export function formatCount(
  count: number,
  singular: string,
  plural = `${singular}s`,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function getDisplayName(
  profile: Pick<Profile, "display_name" | "username">,
): string {
  return profile.display_name || profile.username;
}

/** Month name for a 1-based month number. */
export function getMonthName(
  month: number,
  style: "long" | "short" = "long",
): string {
  return new Date(2000, month - 1, 1).toLocaleDateString(LOCALE, {
    month: style,
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(LOCALE, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** "Jan 5, 2026 • 3:04 PM" */
export function formatPhotoDate(dateString: string): string {
  const date = new Date(dateString);
  const time = date.toLocaleTimeString(LOCALE, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${formatDate(date)} • ${time}`;
}

/** Remaining time until a recap closes, e.g. "2d 4h left". */
export function getTimeLeft(closesAt: string): string {
  const diff = new Date(closesAt).getTime() - Date.now();
  if (diff <= 0) return "Closed";

  const days = Math.floor(diff / DAY);
  const hours = Math.floor((diff % DAY) / HOUR);
  const minutes = Math.floor((diff % HOUR) / MINUTE);

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}

export function getRecapLabel(recap: PastRecap): string {
  if (recap.title) return recap.title;
  if (recap.month && recap.year) {
    return `${getMonthName(recap.month)} ${recap.year}`;
  }
  return "Recap";
}

/** Date a recap closed; monthly recaps close on the last day of the month. */
export function getClosedLabel(recap: PastRecap): string {
  if (recap.closes_at) return formatDate(new Date(recap.closes_at));
  if (recap.month && recap.year) {
    return formatDate(new Date(recap.year, recap.month, 0));
  }
  return "";
}
