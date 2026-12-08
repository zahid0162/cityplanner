export const GRID_SIZE = 20;
export const CELL_SIZE = 2.0;
export const HALF_GRID_WORLD = (GRID_SIZE * CELL_SIZE) / 2;

export type ComponentCategory = 'buildings' | 'roads' | 'nature' | 'infrastructure';

export type TimeOfDay = 'morning' | 'day' | 'golden' | 'night';

export type CameraPreset = 'isometric' | 'aerial' | 'street' | 'top';

export type InteractionMode = 'select' | 'place' | 'erase';

export interface CatalogItem {
  id: string;
  name: string;
  category: ComponentCategory;
  footprint: 1 | 2; // 1x1 or 2x2 grid cells
  population: number;
  greeneryScore: number;
  autoConnectRoad?: boolean;
  strokePaintable?: boolean;
  accentColor: string;
  shortNote: string;
}

export interface PlacedItem {
  uid: string;
  typeId: string;
  gx: number; // top-left grid X (0 .. GRID_SIZE - footprint)
  gz: number; // top-left grid Z (0 .. GRID_SIZE - footprint)
  rotation: 0 | 1 | 2 | 3; // 0, 90, 180, 270 degrees
}

export interface CityStats {
  totalObjects: number;
  buildings: number;
  roads: number;
  nature: number;
  infrastructure: number;
  population: number;
  greenRatio: number;
}

export interface CityPreset {
  id: string;
  name: string;
  description: string;
  items: PlacedItem[];
}
