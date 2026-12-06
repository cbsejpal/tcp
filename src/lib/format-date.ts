/**
 * Formats a validated YYYY-MM-DD string for display. Pinned to UTC so the
 * calendar day never shifts with the server or browser time zone.
 */
const formatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatIsoDate(isoDate: string): string {
  return formatter.format(new Date(`${isoDate}T00:00:00Z`));
}
