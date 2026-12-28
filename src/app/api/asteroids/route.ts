import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { fetchNeoFeed } from "@/lib/nasa-client";
import { getDefaultDateRange } from "@/lib/utils";
import type { AsteroidListItem, AsteroidListResponse } from "@/types/asteroid";

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_RANGE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

const querySchema = z.object({
  start: dateString,
  end: dateString,
  hazardous: z.enum(["true", "false"]).optional(),
  sort: z.enum(["distance", "size", "velocity"]).default("distance"),
});

function toUtcDate(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

function isValidDate(date: string): boolean {
  return !Number.isNaN(toUtcDate(date).getTime());
}

type ListItemWithDate = AsteroidListItem & { approachDateValue: Date };

async function loadRange(
  startDate: string,
  endDate: string,
): Promise<{ rows: ListItemWithDate[]; cachedAt: Date }> {
  const db = getDb();
  const start = toUtcDate(startDate);
  const end = toUtcDate(endDate);

  const log = await db.syncLog.findFirst({
    where: { startDate: start, endDate: end },
    orderBy: { syncedAt: "desc" },
  });

  const isFresh =
    log !== null && Date.now() - log.syncedAt.getTime() < CACHE_TTL_MS;

  let cachedAt: Date;

  if (isFresh) {
    cachedAt = log.syncedAt;
  } else {
    const neos = await fetchNeoFeed(startDate, endDate);

    await db.$transaction(
      async (tx) => {
        for (const neo of neos) {
          await tx.asteroid.upsert({
            where: { id: neo.id },
            update: {
              name: neo.name,
              diameterMinM: neo.diameterMinM,
              diameterMaxM: neo.diameterMaxM,
              isHazardous: neo.isHazardous,
              nasaJplUrl: neo.nasaJplUrl,
            },
            create: {
              id: neo.id,
              name: neo.name,
              diameterMinM: neo.diameterMinM,
              diameterMaxM: neo.diameterMaxM,
              isHazardous: neo.isHazardous,
              nasaJplUrl: neo.nasaJplUrl,
            },
          });

          await tx.closeApproach.deleteMany({
            where: { asteroidId: neo.id, approachDate: { gte: start, lte: end } },
          });

          if (neo.approaches.length > 0) {
            await tx.closeApproach.createMany({
              data: neo.approaches.map((approach) => ({
                asteroidId: neo.id,
                approachDate: toUtcDate(approach.approachDate),
                velocityKmH: approach.velocityKmH,
                missDistanceKm: approach.missDistanceKm,
                orbitingBody: approach.orbitingBody,
              })),
            });
          }
        }

        await tx.syncLog.create({
          data: {
            startDate: start,
            endDate: end,
            totalRecords: neos.length,
          },
        });
      },
      { timeout: 30_000 },
    );

    cachedAt = new Date();
  }

  const approaches = await db.closeApproach.findMany({
    where: { approachDate: { gte: start, lte: end } },
    include: { asteroid: true },
  });

  const rows: ListItemWithDate[] = approaches.map((approach) => ({
    id: approach.asteroid.id,
    name: approach.asteroid.name,
    diameterMaxM: approach.asteroid.diameterMaxM,
    velocityKmH: approach.velocityKmH,
    missDistanceKm: approach.missDistanceKm,
    isHazardous: approach.asteroid.isHazardous,
    approachDate: approach.approachDate.toISOString().slice(0, 10),
    approachDateValue: approach.approachDate,
  }));

  return { rows, cachedAt };
}

export async function GET(request: NextRequest) {
  const defaults = getDefaultDateRange();
  const url = request.nextUrl;

  const parsed = querySchema.safeParse({
    start: url.searchParams.get("start") ?? defaults.start,
    end: url.searchParams.get("end") ?? defaults.end,
    hazardous: url.searchParams.get("hazardous") ?? undefined,
    sort: url.searchParams.get("sort") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const { start, end, hazardous, sort } = parsed.data;

  if (!isValidDate(start) || !isValidDate(end)) {
    return NextResponse.json(
      { error: "start and end must be valid dates" },
      { status: 400 },
    );
  }

  const rangeDays =
    (toUtcDate(end).getTime() - toUtcDate(start).getTime()) / DAY_MS;
  if (rangeDays < 0 || rangeDays > MAX_RANGE_DAYS) {
    return NextResponse.json(
      { error: `Date range must be between 0 and ${MAX_RANGE_DAYS} days` },
      { status: 400 },
    );
  }

  try {
    const { rows, cachedAt } = await loadRange(start, end);

    const hazardousCount = rows.filter((row) => row.isHazardous).length;

    let data = rows;
    if (hazardous === "true") {
      data = data.filter((row) => row.isHazardous);
    } else if (hazardous === "false") {
      data = data.filter((row) => !row.isHazardous);
    }

    const sorted = [...data].sort((a, b) => {
      switch (sort) {
        case "size":
          return b.diameterMaxM - a.diameterMaxM;
        case "velocity":
          return b.velocityKmH - a.velocityKmH;
        default:
          return a.missDistanceKm - b.missDistanceKm;
      }
    });

    const body: AsteroidListResponse = {
      meta: {
        total: sorted.length,
        hazardousCount,
        cachedAt: cachedAt.toISOString(),
      },
      data: sorted.map(({ approachDateValue: _approachDateValue, ...item }) => {
        void _approachDateValue;
        return item;
      }),
    };

    return NextResponse.json(body);
  } catch (error) {
    console.error("GET /api/asteroids failed:", error);
    return NextResponse.json(
      { error: "Could not load asteroid data. Try again later." },
      { status: 503 },
    );
  }
}
