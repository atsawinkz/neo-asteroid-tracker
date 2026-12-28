export { cn } from "cn";

export function formatNumber(value: number, maxFractionDigits = 0): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

export function formatDistanceKm(km: number): string {
  if (km >= 1_000_000) {
    return `${formatNumber(km / 1_000_000, 2)}M km`;
  }
  return `${formatNumber(km)} km`;
}

export function formatVelocity(kmH: number): string {
  return `${formatNumber(kmH)} km/h`;
}

export function formatDiameter(meters: number): string {
  if (meters >= 1_000) {
    return `${formatNumber(meters / 1_000, 2)} km`;
  }
  return `${formatNumber(meters, 1)} m`;
}

const SIZE_REFERENCES = [
  { name: "a car", sizeM: 4.5 },
  { name: "a bus", sizeM: 12 },
  { name: "a football field", sizeM: 105 },
  { name: "Baiyoke Tower II", sizeM: 304 },
];

/** Compare a diameter in meters with familiar objects. */
export function compareSize(meters: number): string {
  const ref = [...SIZE_REFERENCES].reverse().find((r) => meters >= r.sizeM);
  if (!ref) {
    return `Smaller than ${SIZE_REFERENCES[0].name}`;
  }
  const ratio = meters / ref.sizeM;
  if (ratio >= 1.5) {
    return `${formatNumber(ratio, 1)}× ${ref.name}`;
  }
  return `About the size of ${ref.name}`;
}

/** YYYY-MM-DD range of 7 days starting today (UTC). */
export function getDefaultDateRange(): { start: string; end: string } {
  const today = new Date();
  const start = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}
