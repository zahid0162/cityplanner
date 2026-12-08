import { CatalogItem, CityPreset, CityStats, GRID_SIZE, PlacedItem } from '../types/city';

export const CATALOG: CatalogItem[] = [
  // Buildings
  {
    id: 'bld_townhouse',
    name: 'Townhouse',
    category: 'buildings',
    footprint: 1,
    population: 12,
    greeneryScore: 2,
    accentColor: '#c25e49',
    shortNote: 'Brick facade & pitched slate roof',
  },
  {
    id: 'bld_cafe',
    name: 'Corner Bistro',
    category: 'buildings',
    footprint: 1,
    population: 18,
    greeneryScore: 1,
    accentColor: '#d97706',
    shortNote: 'Striped awning & street seating',
  },
  {
    id: 'bld_apartment',
    name: 'Mid-Rise Block',
    category: 'buildings',
    footprint: 1,
    population: 64,
    greeneryScore: 3,
    accentColor: '#64748b',
    shortNote: '5-story terrace & recessed balconies',
  },
  {
    id: 'bld_office',
    name: 'Glass Tower',
    category: 'buildings',
    footprint: 2,
    population: 220,
    greeneryScore: 4,
    accentColor: '#2563eb',
    shortNote: 'Curtain-wall high-rise & spire',
  },
  {
    id: 'bld_civic',
    name: 'Civic Hall',
    category: 'buildings',
    footprint: 2,
    population: 90,
    greeneryScore: 6,
    accentColor: '#0d9488',
    shortNote: 'Limestone colonnade & copper dome',
  },
  {
    id: 'bld_tech',
    name: 'Solar Campus',
    category: 'buildings',
    footprint: 2,
    population: 140,
    greeneryScore: 8,
    accentColor: '#0284c7',
    shortNote: 'Timber-glass studio & solar array',
  },
  {
    id: 'bld_hospital',
    name: 'General Hospital',
    category: 'buildings',
    footprint: 2,
    population: 180,
    greeneryScore: 3,
    accentColor: '#dc2626',
    shortNote: 'ER bay, medical tower & helipad',
  },
  {
    id: 'bld_school',
    name: 'Public School',
    category: 'buildings',
    footprint: 2,
    population: 110,
    greeneryScore: 6,
    accentColor: '#b45309',
    shortNote: 'Brick campus & basketball court',
  },
  {
    id: 'bld_firestation',
    name: 'Fire Station',
    category: 'buildings',
    footprint: 1,
    population: 22,
    greeneryScore: 1,
    accentColor: '#dc2626',
    shortNote: 'Twin apparatus bays & hose tower',
  },
  {
    id: 'bld_police',
    name: 'Police Precinct',
    category: 'buildings',
    footprint: 1,
    population: 28,
    greeneryScore: 1,
    accentColor: '#1d4ed8',
    shortNote: 'Civic headquarters & patrol bay',
  },
  {
    id: 'bld_library',
    name: 'Public Library',
    category: 'buildings',
    footprint: 2,
    population: 75,
    greeneryScore: 7,
    accentColor: '#9b6b43',
    shortNote: 'Cantilevered reading hall & green roof',
  },
  {
    id: 'bld_hotel',
    name: 'Boutique Hotel',
    category: 'buildings',
    footprint: 1,
    population: 85,
    greeneryScore: 2,
    accentColor: '#d4a853',
    shortNote: 'Art-deco tower & brass marquee',
  },
  {
    id: 'bld_market',
    name: 'Market Hall',
    category: 'buildings',
    footprint: 2,
    population: 65,
    greeneryScore: 4,
    accentColor: '#c25e49',
    shortNote: 'Glass pavilion & outdoor stalls',
  },

  // Roads
  {
    id: 'road_street',
    name: 'City Street',
    category: 'roads',
    footprint: 1,
    population: 0,
    greeneryScore: 0,
    autoConnectRoad: true,
    strokePaintable: true,
    accentColor: '#475569',
    shortNote: 'Auto-joins intersections & traffic',
  },
  {
    id: 'road_avenue',
    name: 'Planted Avenue',
    category: 'roads',
    footprint: 1,
    population: 0,
    greeneryScore: 3,
    autoConnectRoad: true,
    strokePaintable: true,
    accentColor: '#334155',
    shortNote: 'Boulevard with streetlamps & median',
  },
  {
    id: 'road_roundabout',
    name: 'Roundabout',
    category: 'roads',
    footprint: 2,
    population: 0,
    greeneryScore: 6,
    accentColor: '#475569',
    shortNote: '2x2 circular plaza intersection',
  },
  {
    id: 'road_plaza',
    name: 'Stone Plaza',
    category: 'roads',
    footprint: 1,
    population: 0,
    greeneryScore: 2,
    strokePaintable: true,
    accentColor: '#94a3b8',
    shortNote: 'Pedestrian promenade & benches',
  },

  // Nature & Parks
  {
    id: 'nat_oak',
    name: 'Oak Tree',
    category: 'nature',
    footprint: 1,
    population: 0,
    greeneryScore: 10,
    strokePaintable: true,
    accentColor: '#16a34a',
    shortNote: 'Broad canopy deciduous tree',
  },
  {
    id: 'nat_pine',
    name: 'Alpine Pine',
    category: 'nature',
    footprint: 1,
    population: 0,
    greeneryScore: 9,
    strokePaintable: true,
    accentColor: '#15803d',
    shortNote: 'Layered evergreen conifer',
  },
  {
    id: 'nat_cherry',
    name: 'Cherry Blossom',
    category: 'nature',
    footprint: 1,
    population: 0,
    greeneryScore: 11,
    strokePaintable: true,
    accentColor: '#ec4899',
    shortNote: 'Spring blossom canopy & petals',
  },
  {
    id: 'nat_park',
    name: 'Fountain Park',
    category: 'nature',
    footprint: 2,
    population: 0,
    greeneryScore: 28,
    accentColor: '#059669',
    shortNote: '2x2 stone fountain & garden paths',
  },
  {
    id: 'nat_pond',
    name: 'Botanical Pond',
    category: 'nature',
    footprint: 2,
    population: 0,
    greeneryScore: 26,
    accentColor: '#0ea5e9',
    shortNote: '2x2 boardwalk, reeds & water basin',
  },

  // Infrastructure
  {
    id: 'inf_turbine',
    name: 'Wind Turbine',
    category: 'infrastructure',
    footprint: 1,
    population: 0,
    greeneryScore: 8,
    accentColor: '#64748b',
    shortNote: 'Kinetic clean energy rotor',
  },
  {
    id: 'inf_water_tower',
    name: 'Water Tower',
    category: 'infrastructure',
    footprint: 1,
    population: 0,
    greeneryScore: 0,
    accentColor: '#78716c',
    shortNote: 'Braced steel municipal reservoir',
  },
  {
    id: 'inf_clocktower',
    name: 'Clock Tower',
    category: 'infrastructure',
    footprint: 1,
    population: 4,
    greeneryScore: 2,
    accentColor: '#b45309',
    shortNote: 'Sandstone spire & illuminated dials',
  },
  {
    id: 'inf_metro',
    name: 'Metro Pavilion',
    category: 'infrastructure',
    footprint: 1,
    population: 25,
    greeneryScore: 2,
    accentColor: '#2563eb',
    shortNote: 'Vaulted glass transit entrance',
  },
];

export const CATALOG_MAP: Record<string, CatalogItem> = Object.fromEntries(
  CATALOG.map((item) => [item.id, item])
);

export function getCatalogItem(typeId: string): CatalogItem | undefined {
  return CATALOG_MAP[typeId];
}

export function canPlaceAt(
  items: PlacedItem[],
  typeId: string,
  gx: number,
  gz: number,
  ignoreUid?: string
): boolean {
  const spec = getCatalogItem(typeId);
  if (!spec) return false;
  const fp = spec.footprint;
  if (gx < 0 || gz < 0 || gx + fp > GRID_SIZE || gz + fp > GRID_SIZE) {
    return false;
  }

  for (const existing of items) {
    if (ignoreUid && existing.uid === ignoreUid) continue;
    const eSpec = getCatalogItem(existing.typeId);
    const eFp = eSpec?.footprint ?? 1;
    const overlapX = gx < existing.gx + eFp && gx + fp > existing.gx;
    const overlapZ = gz < existing.gz + eFp && gz + fp > existing.gz;
    if (overlapX && overlapZ) {
      return false;
    }
  }
  return true;
}

export function findItemAtCell(items: PlacedItem[], gx: number, gz: number): PlacedItem | undefined {
  for (const item of items) {
    const fp = getCatalogItem(item.typeId)?.footprint ?? 1;
    if (gx >= item.gx && gx < item.gx + fp && gz >= item.gz && gz < item.gz + fp) {
      return item;
    }
  }
  return undefined;
}

export function computeCityStats(items: PlacedItem[]): CityStats {
  let buildings = 0;
  let roads = 0;
  let nature = 0;
  let infrastructure = 0;
  let population = 0;
  let greenPoints = 0;

  for (const item of items) {
    const spec = getCatalogItem(item.typeId);
    if (!spec) continue;
    if (spec.category === 'buildings') buildings++;
    else if (spec.category === 'roads') roads++;
    else if (spec.category === 'nature') nature++;
    else if (spec.category === 'infrastructure') infrastructure++;
    population += spec.population;
    greenPoints += spec.greeneryScore;
  }

  const totalObjects = items.length;
  const greenRatio =
    totalObjects === 0 ? 0 : Math.min(100, Math.round((greenPoints / Math.max(1, totalObjects * 8)) * 100));

  return {
    totalObjects,
    buildings,
    roads,
    nature,
    infrastructure,
    population,
    greenRatio,
  };
}

let uidCounter = 1000;
export function nextUid(prefix = 'obj'): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

function buildStarterDistrict(): PlacedItem[] {
  const list: PlacedItem[] = [];
  let i = 1;
  const add = (typeId: string, gx: number, gz: number, rotation: 0 | 1 | 2 | 3 = 0) => {
    if (canPlaceAt(list, typeId, gx, gz)) {
      list.push({ uid: `init_${i++}`, typeId, gx, gz, rotation });
    }
  };

  // Perimeter road loop (x = 4..15, z = 5..14)
  for (let x = 4; x <= 15; x++) {
    add('road_street', x, 5);
    add('road_avenue', x, 9);
    add('road_street', x, 14);
  }
  for (let z = 6; z <= 13; z++) {
    if (z === 9) continue;
    add('road_street', 4, z);
    add('road_street', 10, z);
    add('road_street', 15, z);
  }

  // Top-left block (x = 5..9, z = 6..8)
  add('bld_office', 5, 6, 0);
  add('bld_apartment', 7, 6, 2);
  add('road_plaza', 8, 6, 0);
  add('nat_cherry', 9, 6, 1);
  add('road_plaza', 7, 7, 0);
  add('bld_cafe', 8, 7, 0);
  add('bld_townhouse', 5, 8, 0);
  add('bld_townhouse', 6, 8, 0);
  add('nat_cherry', 9, 8, 2);

  // Top-right block (x = 11..14, z = 6..8)
  add('nat_park', 11, 6, 0);
  add('bld_civic', 13, 6, 2);
  add('road_plaza', 11, 8, 0);
  add('road_plaza', 12, 8, 0);
  add('nat_oak', 13, 8, 0);
  add('inf_clocktower', 14, 8, 0);

  // Bottom-left block (x = 5..9, z = 10..13)
  add('bld_tech', 5, 10, 0);
  add('inf_metro', 8, 10, 0);
  add('bld_cafe', 9, 10, 3);
  add('nat_pond', 7, 11, 0);
  add('bld_apartment', 5, 12, 1);
  add('nat_cherry', 9, 12, 0);
  add('nat_oak', 6, 13, 1);
  add('nat_oak', 9, 13, 2);

  // Bottom-right block (x = 11..14, z = 10..13)
  add('bld_townhouse', 11, 10, 2);
  add('bld_townhouse', 12, 10, 2);
  add('bld_townhouse', 13, 10, 2);
  add('bld_apartment', 14, 11, 3);
  add('bld_apartment', 14, 12, 3);
  add('road_plaza', 12, 11, 0);
  add('road_plaza', 13, 11, 0);
  add('nat_oak', 12, 12, 0);
  add('nat_pine', 13, 12, 1);
  add('bld_cafe', 11, 13, 0);

  // Outer greenbelt & clean energy
  add('inf_turbine', 2, 3, 0);
  add('inf_turbine', 17, 3, 0);
  add('inf_water_tower', 17, 16, 0);
  add('nat_pine', 2, 6, 0);
  add('nat_pine', 2, 8, 1);
  add('nat_pine', 2, 11, 2);
  add('nat_pine', 17, 7, 0);
  add('nat_pine', 17, 11, 1);
  add('nat_oak', 3, 16, 0);
  add('nat_oak', 6, 16, 2);
  add('nat_cherry', 8, 16, 1);
  add('nat_oak', 11, 16, 0);
  add('nat_oak', 14, 16, 3);
  add('nat_oak', 6, 3, 1);
  add('nat_cherry', 8, 3, 0);
  add('nat_cherry', 10, 3, 2);
  add('nat_oak', 13, 3, 0);

  return list;
}

function buildGardenTown(): PlacedItem[] {
  const list: PlacedItem[] = [];
  let i = 1;
  const add = (typeId: string, gx: number, gz: number, rotation: 0 | 1 | 2 | 3 = 0) => {
    if (canPlaceAt(list, typeId, gx, gz)) {
      list.push({ uid: `garden_${i++}`, typeId, gx, gz, rotation });
    }
  };

  // Central roundabout at (9, 9)
  add('road_roundabout', 9, 9, 0);

  // 4 cardinal spokes from roundabout
  for (let x = 3; x <= 8; x++) add('road_avenue', x, 9);
  for (let x = 11; x <= 16; x++) add('road_avenue', x, 10);
  for (let z = 3; z <= 8; z++) add('road_street', 10, z);
  for (let z = 11; z <= 16; z++) add('road_street', 9, z);

  // Ring parks & cottages
  add('nat_park', 6, 6, 0);
  add('nat_pond', 12, 6, 0);
  add('bld_civic', 12, 12, 0);
  add('bld_tech', 5, 12, 0);

  add('bld_townhouse', 4, 7, 0);
  add('bld_townhouse', 5, 7, 0);
  add('bld_cafe', 8, 7, 0);
  add('inf_clocktower', 11, 8, 0);
  add('bld_cafe', 12, 11, 2);
  add('bld_apartment', 14, 8, 3);
  add('bld_apartment', 4, 11, 1);

  const trees = [
    ['nat_cherry', 7, 4],
    ['nat_cherry', 8, 4],
    ['nat_oak', 12, 4],
    ['nat_pine', 14, 4],
    ['nat_pine', 3, 5],
    ['nat_oak', 3, 12],
    ['nat_cherry', 7, 15],
    ['nat_oak', 11, 15],
    ['nat_pine', 16, 13],
    ['inf_turbine', 16, 4],
    ['inf_turbine', 3, 15],
  ] as const;

  for (const [t, x, z] of trees) {
    add(t, x, z, 0);
  }

  return list;
}

function buildCivicCampus(): PlacedItem[] {
  const list: PlacedItem[] = [];
  let i = 1;
  const add = (typeId: string, gx: number, gz: number, rotation: 0 | 1 | 2 | 3 = 0) => {
    if (canPlaceAt(list, typeId, gx, gz)) {
      list.push({ uid: `civic_${i++}`, typeId, gx, gz, rotation });
    }
  };

  // Cross-avenue + ring roads
  for (let x = 4; x <= 15; x++) {
    add('road_street', x, 4);
    add('road_avenue', x, 9);
    add('road_street', x, 15);
  }
  for (let z = 5; z <= 14; z++) {
    if (z === 9) continue;
    add('road_street', 4, z);
    add('road_street', 10, z);
    add('road_street', 15, z);
  }

  // NW: Hospital + Fire & Police emergency hub (x = 5..9, z = 5..8)
  add('bld_hospital', 5, 5, 0);
  add('bld_firestation', 7, 5, 0);
  add('bld_police', 8, 5, 0);
  add('inf_metro', 9, 5, 0);
  add('road_plaza', 7, 6, 0);
  add('road_plaza', 8, 6, 0);
  add('nat_cherry', 9, 6, 0);
  add('bld_hotel', 5, 7, 0);
  add('bld_cafe', 6, 7, 0);
  add('bld_apartment', 7, 7, 0);
  add('nat_oak', 9, 7, 0);
  add('bld_townhouse', 5, 8, 0);
  add('bld_townhouse', 6, 8, 0);
  add('bld_townhouse', 8, 8, 0);

  // NE: Public School + Fountain Park (x = 11..14, z = 5..8)
  add('bld_school', 11, 5, 0);
  add('nat_park', 13, 5, 0);
  add('road_plaza', 11, 7, 0);
  add('road_plaza', 12, 7, 0);
  add('bld_cafe', 13, 7, 0);
  add('nat_oak', 14, 7, 0);
  add('bld_townhouse', 11, 8, 0);
  add('bld_townhouse', 12, 8, 0);
  add('nat_cherry', 14, 8, 0);

  // SW: Public Library + Market Hall + Pond (x = 5..9, z = 10..14)
  add('bld_library', 5, 10, 0);
  add('bld_market', 7, 10, 0);
  add('nat_cherry', 9, 10, 0);
  add('nat_pond', 5, 12, 0);
  add('bld_apartment', 7, 12, 0);
  add('bld_hotel', 8, 12, 0);
  add('bld_office', 7, 13, 0);
  add('nat_oak', 9, 13, 0);
  add('nat_oak', 5, 14, 0);
  add('nat_cherry', 6, 14, 0);

  // SE: Civic Hall & Neighborhood (x = 11..14, z = 10..14)
  add('bld_civic', 11, 10, 0);
  add('inf_clocktower', 13, 10, 0);
  add('bld_cafe', 14, 10, 3);
  add('bld_apartment', 11, 12, 0);
  add('bld_apartment', 12, 12, 0);
  add('nat_oak', 13, 12, 0);
  add('bld_townhouse', 11, 13, 2);
  add('bld_townhouse', 12, 13, 2);
  add('bld_tech', 13, 13, 0);

  // Perimeter trees & turbines
  add('inf_turbine', 2, 3, 0);
  add('inf_turbine', 17, 3, 0);
  add('nat_pine', 2, 7, 0);
  add('nat_pine', 2, 12, 0);
  add('nat_oak', 17, 8, 0);
  add('nat_cherry', 17, 12, 0);

  return list;
}

export const CITY_PRESETS: CityPreset[] = [
  {
    id: 'starter_district',
    name: 'Midtown District',
    description: 'Balanced urban grid with transit, parks, and civic square',
    items: buildStarterDistrict(),
  },
  {
    id: 'civic_campus',
    name: 'Civic & Medical Hub',
    description: 'Hospital, school, library, market hall, and emergency services',
    items: buildCivicCampus(),
  },
  {
    id: 'garden_town',
    name: 'Garden Roundabout',
    description: 'Radial boulevard centered on a landscaped traffic circle',
    items: buildGardenTown(),
  },
  {
    id: 'empty_canvas',
    name: 'Blank Canvas',
    description: 'Clean 20x20 architectural plateau ready to build',
    items: [],
  },
];
