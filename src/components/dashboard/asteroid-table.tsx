"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatDiameter,
  formatDistanceKm,
  formatVelocity,
} from "@/lib/utils";
import type { AsteroidListItem } from "@/types/asteroid";

interface AsteroidTableProps {
  data: AsteroidListItem[];
  onSelect: (id: string) => void;
}

export function AsteroidTable({ data, onSelect }: AsteroidTableProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        No asteroids match the current filter.
      </div>
    );
  }

  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Approach date</TableHead>
            <TableHead className="text-right">Diameter (max)</TableHead>
            <TableHead className="text-right">Velocity</TableHead>
            <TableHead className="text-right">Miss distance</TableHead>
            <TableHead>Risk</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((asteroid) => (
            <TableRow
              key={`${asteroid.id}-${asteroid.approachDate}`}
              className="cursor-pointer"
              onClick={() => onSelect(asteroid.id)}
            >
              <TableCell className="font-medium">{asteroid.name}</TableCell>
              <TableCell className="tabular-nums">{asteroid.approachDate}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatDiameter(asteroid.diameterMaxM)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatVelocity(asteroid.velocityKmH)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatDistanceKm(asteroid.missDistanceKm)}
              </TableCell>
              <TableCell>
                {asteroid.isHazardous ? (
                  <Badge variant="destructive">Hazardous</Badge>
                ) : (
                  <Badge variant="secondary">Safe</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
