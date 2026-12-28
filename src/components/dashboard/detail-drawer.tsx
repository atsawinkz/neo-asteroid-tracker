"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  compareSize,
  formatDiameter,
  formatDistanceKm,
  formatVelocity,
} from "@/lib/utils";
import type { AsteroidDetailResponse } from "@/types/asteroid";

interface DetailDrawerProps {
  asteroidId: string | null;
  onOpenChange: (open: boolean) => void;
}

interface DetailState {
  id: string;
  detail?: AsteroidDetailResponse["data"];
  error?: string;
}

export function DetailDrawer({ asteroidId, onOpenChange }: DetailDrawerProps) {
  const [state, setState] = useState<DetailState | null>(null);

  useEffect(() => {
    if (!asteroidId) return;

    const controller = new AbortController();
    const id = asteroidId;

    fetch(`/api/asteroids/${encodeURIComponent(id)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("Could not load asteroid details.");
        }
        return (await res.json()) as AsteroidDetailResponse;
      })
      .then((body) => {
        setState({ id, detail: body.data });
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setState({
          id,
          error:
            err instanceof Error
              ? err.message
              : "Could not load asteroid details.",
        });
      });

    return () => controller.abort();
  }, [asteroidId]);

  const current = asteroidId && state?.id === asteroidId ? state : null;
  const loading = asteroidId !== null && current === null;
  const detail = current?.detail ?? null;
  const error = current?.error ?? null;

  return (
    <Sheet open={asteroidId !== null} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {detail ? detail.name : "Asteroid details"}
          </SheetTitle>
          <SheetDescription>
            Details and close-approach history from NASA NeoWs.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-4 px-4 pb-4">
          {loading && (
            <div className="space-y-3">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}

          {detail && (
            <>
              <div className="flex items-center gap-2">
                {detail.isHazardous ? (
                  <Badge variant="destructive">Potentially hazardous</Badge>
                ) : (
                  <Badge variant="secondary">Not hazardous</Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  NASA ID {detail.id}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Diameter (min)</p>
                  <p className="font-medium tabular-nums">
                    {formatDiameter(detail.diameterMinM)}
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Diameter (max)</p>
                  <p className="font-medium tabular-nums">
                    {formatDiameter(detail.diameterMaxM)}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border p-3 text-sm">
                <p className="text-xs text-muted-foreground">Size comparison</p>
                <p className="font-medium capitalize">
                  {compareSize(detail.diameterMaxM)}
                </p>
              </div>

              <Separator />

              <div>
                <h3 className="mb-2 text-sm font-medium">
                  Close approaches ({detail.approaches.length})
                </h3>
                {detail.approaches.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No close-approach records.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {detail.approaches.map((approach) => (
                      <li
                        key={approach.id}
                        className="rounded-lg border p-3 text-sm"
                      >
                        <p className="font-medium tabular-nums">
                          {approach.approachDate}
                        </p>
                        <p className="text-muted-foreground">
                          {formatDistanceKm(approach.missDistanceKm)} away ·{" "}
                          {formatVelocity(approach.velocityKmH)} ·{" "}
                          {approach.orbitingBody}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <a
                href={detail.nasaJplUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-400 hover:underline"
              >
                View on NASA JPL
                <ExternalLink className="size-3.5" />
              </a>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
