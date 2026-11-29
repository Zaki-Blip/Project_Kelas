import { clamp } from "@/lib/memory/math";

/** Formats seconds as `m:ss` (or `h:mm:ss`) for player labels. */
export function formatMediaDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

/** Keeps a seek position inside the playable range. */
export function clampSeekTime(value: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }

  if (!Number.isFinite(value)) {
    return 0;
  }

  return clamp(value, 0, duration);
}

/**
 * Converts seconds to an ISO 8601 duration such as `PT1M30S` for
 * schema.org VideoObject.
 */
export function toIsoDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;

  let value = "PT";

  if (hours > 0) {
    value += `${hours}H`;
  }

  if (minutes > 0) {
    value += `${minutes}M`;
  }

  if (remainder > 0 || total === 0) {
    value += `${remainder}S`;
  }

  return value;
}

export function formatTakenAt(value: string): string {
  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
