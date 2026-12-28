export type AsteroidSort = "distance" | "size" | "velocity";

export interface AsteroidListItem {
  id: string;
  name: string;
  diameterMaxM: number;
  velocityKmH: number;
  missDistanceKm: number;
  isHazardous: boolean;
  approachDate: string;
}

export interface AsteroidListResponse {
  meta: {
    total: number;
    hazardousCount: number;
    cachedAt: string;
  };
  data: AsteroidListItem[];
}

export interface CloseApproachItem {
  id: string;
  approachDate: string;
  velocityKmH: number;
  missDistanceKm: number;
  orbitingBody: string;
}

export interface AsteroidDetail {
  id: string;
  name: string;
  diameterMinM: number;
  diameterMaxM: number;
  isHazardous: boolean;
  nasaJplUrl: string;
  updatedAt: string;
  approaches: CloseApproachItem[];
}

export interface AsteroidDetailResponse {
  data: AsteroidDetail;
}
