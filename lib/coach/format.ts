// Call times are shown in Pacific time with the zone named, so a coach and a
// student in different places read the same clock. Client-safe.

export const COACH_TZ = "America/Los_Angeles";

export function formatCallTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: COACH_TZ,
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(iso));
}
