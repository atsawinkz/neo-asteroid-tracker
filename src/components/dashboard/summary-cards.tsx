import { AlertTriangle, Gauge, Orbit, Target } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatDistanceKm,
  formatNumber,
  formatVelocity,
} from "@/lib/utils";
import type { AsteroidListItem } from "@/types/asteroid";

interface SummaryCardsProps {
  data: AsteroidListItem[];
}

export function SummaryCards({ data }: SummaryCardsProps) {
  const hazardousCount = data.filter((item) => item.isHazardous).length;

  const closest = data.reduce<AsteroidListItem | null>(
    (best, item) =>
      !best || item.missDistanceKm < best.missDistanceKm ? item : best,
    null,
  );
  const fastest = data.reduce<AsteroidListItem | null>(
    (best, item) => (!best || item.velocityKmH > best.velocityKmH ? item : best),
    null,
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card>
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <Orbit className="size-4" /> Total asteroids
          </CardDescription>
          <CardTitle className="text-3xl font-semibold tabular-nums">
            {formatNumber(data.length)}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">
          Close approaches in this 7-day window
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-red-400" /> Potentially
            hazardous
          </CardDescription>
          <CardTitle className="text-3xl font-semibold tabular-nums text-red-400">
            {formatNumber(hazardousCount)}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">
          NASA flags these as PHA
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <Target className="size-4 text-sky-400" /> Closest approach
          </CardDescription>
          <CardTitle className="truncate text-xl font-semibold tabular-nums">
            {closest ? formatDistanceKm(closest.missDistanceKm) : "—"}
          </CardTitle>
        </CardHeader>
        <CardContent className="truncate text-xs text-muted-foreground">
          {closest ? closest.name : "No data"}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <Gauge className="size-4 text-amber-400" /> Fastest
          </CardDescription>
          <CardTitle className="truncate text-xl font-semibold tabular-nums">
            {fastest ? formatVelocity(fastest.velocityKmH) : "—"}
          </CardTitle>
        </CardHeader>
        <CardContent className="truncate text-xs text-muted-foreground">
          {fastest ? fastest.name : "No data"}
        </CardContent>
      </Card>
    </div>
  );
}
