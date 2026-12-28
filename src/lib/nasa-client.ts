import { z } from "zod";

const NEOWS_FEED_URL = "https://api.nasa.gov/neo/rest/v1/feed";

const closeApproachSchema = z.object({
  close_approach_date: z.string(),
  relative_velocity: z.object({
    kilometers_per_hour: z.string(),
  }),
  miss_distance: z.object({
    kilometers: z.string(),
  }),
  orbiting_body: z.string(),
});

const neoWsFeedSchema = z.object({
  near_earth_objects: z.record(
    z.string(),
    z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        nasa_jpl_url: z.string(),
        is_potentially_hazardous_asteroid: z.boolean(),
        estimated_diameter: z.object({
          meters: z.object({
            estimated_diameter_min: z.number(),
            estimated_diameter_max: z.number(),
          }),
        }),
        close_approach_data: z.array(closeApproachSchema),
      }),
    ),
  ),
});

export interface NormalizedApproach {
  approachDate: string;
  velocityKmH: number;
  missDistanceKm: number;
  orbitingBody: string;
}

export interface NormalizedAsteroid {
  id: string;
  name: string;
  diameterMinM: number;
  diameterMaxM: number;
  isHazardous: boolean;
  nasaJplUrl: string;
  approaches: NormalizedApproach[];
}

/**
 * Fetch the NASA NeoWs feed for a date range (max 7 days) and normalize it
 * into flat records that match the database schema.
 */
export async function fetchNeoFeed(
  startDate: string,
  endDate: string,
): Promise<NormalizedAsteroid[]> {
  const apiKey = process.env.NASA_API_KEY;
  if (!apiKey) {
    throw new Error("NASA_API_KEY is not set");
  }

  const url = new URL(NEOWS_FEED_URL);
  url.searchParams.set("start_date", startDate);
  url.searchParams.set("end_date", endDate);
  url.searchParams.set("api_key", apiKey);

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`NASA NeoWs request failed with status ${res.status}`);
  }

  const parsed = neoWsFeedSchema.safeParse(await res.json());
  if (!parsed.success) {
    throw new Error("NASA NeoWs response did not match the expected shape");
  }

  const normalized: NormalizedAsteroid[] = [];

  for (const dayObjects of Object.values(parsed.data.near_earth_objects)) {
    for (const neo of dayObjects) {
      const approaches = neo.close_approach_data
        .map((approach) => ({
          approachDate: approach.close_approach_date,
          velocityKmH: Number.parseFloat(
            approach.relative_velocity.kilometers_per_hour,
          ),
          missDistanceKm: Number.parseFloat(approach.miss_distance.kilometers),
          orbitingBody: approach.orbiting_body,
        }))
        .filter(
          (approach) =>
            Number.isFinite(approach.velocityKmH) &&
            Number.isFinite(approach.missDistanceKm),
        );

      normalized.push({
        id: neo.id,
        name: neo.name,
        diameterMinM: neo.estimated_diameter.meters.estimated_diameter_min,
        diameterMaxM: neo.estimated_diameter.meters.estimated_diameter_max,
        isHazardous: neo.is_potentially_hazardous_asteroid,
        nasaJplUrl: neo.nasa_jpl_url,
        approaches,
      });
    }
  }

  return normalized;
}
