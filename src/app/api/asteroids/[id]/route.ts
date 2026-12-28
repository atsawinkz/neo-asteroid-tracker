import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import type { AsteroidDetailResponse } from "@/types/asteroid";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const db = getDb();

    const asteroid = await db.asteroid.findUnique({
      where: { id },
      include: {
        closeApproaches: {
          orderBy: { approachDate: "asc" },
        },
      },
    });

    if (!asteroid) {
      return NextResponse.json({ error: "Asteroid not found" }, { status: 404 });
    }

    const body: AsteroidDetailResponse = {
      data: {
        id: asteroid.id,
        name: asteroid.name,
        diameterMinM: asteroid.diameterMinM,
        diameterMaxM: asteroid.diameterMaxM,
        isHazardous: asteroid.isHazardous,
        nasaJplUrl: asteroid.nasaJplUrl,
        updatedAt: asteroid.updatedAt.toISOString(),
        approaches: asteroid.closeApproaches.map((approach) => ({
          id: approach.id,
          approachDate: approach.approachDate.toISOString().slice(0, 10),
          velocityKmH: approach.velocityKmH,
          missDistanceKm: approach.missDistanceKm,
          orbitingBody: approach.orbitingBody,
        })),
      },
    };

    return NextResponse.json(body);
  } catch (error) {
    console.error("GET /api/asteroids/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not load asteroid details. Try again later." },
      { status: 503 },
    );
  }
}
