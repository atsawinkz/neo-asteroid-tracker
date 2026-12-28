"use client";

import {
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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

interface ScatterChartProps {
  data: AsteroidListItem[];
}

interface TooltipPayloadItem {
  payload: AsteroidListItem;
}

export function VelocityDistanceChart({ data }: ScatterChartProps) {
  const hazardous = data.filter((item) => item.isHazardous);
  const safe = data.filter((item) => !item.isHazardous);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Velocity vs. Miss distance</CardTitle>
        <CardDescription>
          Each dot is a close approach. Red dots are potentially hazardous.
        </CardDescription>
      </CardHeader>
      <CardContent className="h-80">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No approaches to plot.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis
                type="number"
                dataKey="missDistanceKm"
                name="Miss distance"
                tickFormatter={(value: number) => formatDistanceKm(value)}
                stroke="rgba(255,255,255,0.4)"
                tick={{ fontSize: 12 }}
              />
              <YAxis
                type="number"
                dataKey="velocityKmH"
                name="Velocity"
                tickFormatter={(value: number) =>
                  `${formatNumber(value / 1000)}k`
                }
                stroke="rgba(255,255,255,0.4)"
                tick={{ fontSize: 12 }}
                width={52}
              />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0] as unknown as TooltipPayloadItem;
                  const asteroid = item.payload;
                  return (
                    <div className="rounded-lg border bg-popover p-3 text-xs text-popover-foreground shadow-md">
                      <p className="mb-1 font-medium">{asteroid.name}</p>
                      <p>Distance: {formatDistanceKm(asteroid.missDistanceKm)}</p>
                      <p>Velocity: {formatVelocity(asteroid.velocityKmH)}</p>
                      <p>
                        {asteroid.isHazardous ? "Potentially hazardous" : "Not hazardous"}
                      </p>
                    </div>
                  );
                }}
              />
              <Legend />
              <Scatter
                name="Hazardous"
                data={hazardous}
                fill="#f43f5e"
                fillOpacity={0.9}
              />
              <Scatter
                name="Non-hazardous"
                data={safe}
                fill="#38bdf8"
                fillOpacity={0.75}
              />
            </ScatterChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
