"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { AsteroidTable } from "@/components/dashboard/asteroid-table";
import { DetailDrawer } from "@/components/dashboard/detail-drawer";
import { VelocityDistanceChart } from "@/components/dashboard/scatter-chart";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getDefaultDateRange } from "@/lib/utils";
import type {
  AsteroidListItem,
  AsteroidListResponse,
  AsteroidSort,
} from "@/types/asteroid";

function isSort(value: string | null): value is AsteroidSort {
  return value === "distance" || value === "size" || value === "velocity";
}

function readInitialFilters(): { hazardousOnly: boolean; sort: AsteroidSort } {
  if (typeof window === "undefined") {
    return { hazardousOnly: false, sort: "distance" };
  }
  const params = new URLSearchParams(window.location.search);
  const sortParam = params.get("sort");
  return {
    hazardousOnly: params.get("hazardous") === "true",
    sort: isSort(sortParam) ? sortParam : "distance",
  };
}

interface LoadResult {
  key: string;
  range: { start: string; end: string };
  data: AsteroidListItem[];
  cachedAt: string | null;
  error: string | null;
}

export default function Home() {
  const [initialFilters] = useState(readInitialFilters);
  const [hazardousOnly, setHazardousOnly] = useState(
    initialFilters.hazardousOnly,
  );
  const [sort, setSort] = useState<AsteroidSort>(initialFilters.sort);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);

  const requestKey = String(refreshTick);
  const loading = result?.key !== requestKey;
  const range = result?.range ?? null;
  const allData = useMemo(() => result?.data ?? [], [result]);
  const cachedAt = result?.cachedAt ?? null;
  const error = loading ? null : (result?.error ?? null);

  // Keep filter state in the URL so the link can be shared.
  useEffect(() => {
    const params = new URLSearchParams();
    if (hazardousOnly) params.set("hazardous", "true");
    if (sort !== "distance") params.set("sort", sort);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `/?${query}` : "/");
  }, [hazardousOnly, sort]);

  useEffect(() => {
    const controller = new AbortController();
    const key = requestKey;
    const range = getDefaultDateRange();

    fetch(`/api/asteroids?start=${range.start}&end=${range.end}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(body?.error ?? "Could not load asteroid data.");
        }
        return (await res.json()) as AsteroidListResponse;
      })
      .then((body) => {
        setResult({
          key,
          range,
          data: body.data,
          cachedAt: body.meta.cachedAt,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setResult({
          key,
          range,
          data: [],
          cachedAt: null,
          error:
            err instanceof Error
              ? err.message
              : "Could not load asteroid data.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  const visibleData = useMemo(() => {
    const filtered = hazardousOnly
      ? allData.filter((item) => item.isHazardous)
      : allData;

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case "size":
          return b.diameterMaxM - a.diameterMaxM;
        case "velocity":
          return b.velocityKmH - a.velocityKmH;
        default:
          return a.missDistanceKm - b.missDistanceKm;
      }
    });
  }, [allData, hazardousOnly, sort]);

  const handleDrawerChange = useCallback((open: boolean) => {
    if (!open) setSelectedId(null);
  }, []);

  return (
    <main className="relative flex-1 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(244,63,94,0.08),transparent_50%)]"
      />
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <header className="space-y-2">
          <p className="text-xs font-medium tracking-widest text-sky-400 uppercase">
            NASA NeoWs · Near-Earth Objects
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Asteroid Tracker
          </h1>
          <p className="text-sm text-muted-foreground">
            Live weekly dashboard of asteroids passing near Earth
            {range ? (
              <>
                {" · "}
                <span className="tabular-nums">
                  {range.start} to {range.end}
                </span>
              </>
            ) : null}
          </p>
        </header>

        {loading ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-32 w-full rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-96 w-full rounded-xl" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-16 text-center">
            <p className="font-medium">Could not load asteroid data</p>
            <p className="max-w-md text-sm text-muted-foreground">{error}</p>
            <Button
              variant="outline"
              onClick={() => setRefreshTick((tick) => tick + 1)}
            >
              Try again
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  variant={hazardousOnly ? "outline" : "default"}
                  onClick={() => setHazardousOnly(false)}
                >
                  All
                </Button>
                <Button
                  variant={hazardousOnly ? "default" : "outline"}
                  onClick={() => setHazardousOnly(true)}
                >
                  Hazardous only
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort by</span>
                <Select
                  value={sort}
                  onValueChange={(value) => {
                    if (isSort(value)) setSort(value);
                  }}
                >
                  <SelectTrigger aria-label="Sort asteroids">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="distance">Closest first</SelectItem>
                    <SelectItem value="size">Largest first</SelectItem>
                    <SelectItem value="velocity">Fastest first</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Refresh data"
                  onClick={() => setRefreshTick((tick) => tick + 1)}
                >
                  <RefreshCw />
                </Button>
              </div>
            </div>

            <SummaryCards data={allData} />

            <VelocityDistanceChart data={visibleData} />

            <section className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-heading text-lg font-medium">
                  Close approaches
                </h2>
                <p className="text-xs text-muted-foreground">
                  Showing {visibleData.length} of {allData.length}
                  {cachedAt
                    ? ` · cached ${new Date(cachedAt).toLocaleString()}`
                    : ""}
                </p>
              </div>
              <AsteroidTable data={visibleData} onSelect={setSelectedId} />
            </section>
          </>
        )}

        <footer className="pt-4 text-xs text-muted-foreground">
          Data: NASA NeoWs. Cached for 6 hours to stay within the free API rate
          limit.
        </footer>
      </div>

      <DetailDrawer asteroidId={selectedId} onOpenChange={handleDrawerChange} />
    </main>
  );
}
