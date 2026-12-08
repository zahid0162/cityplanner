import * as THREE from 'three';
import { CELL_SIZE } from '../types/city';
import { CityMaterialLibrary } from './materials';

// Helper to add a mesh with shadows enabled
function addPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

function addContactShadow(parent: THREE.Group, mats: CityMaterialLibrary, size: number) {
  const geo = new THREE.PlaneGeometry(size, size);
  const mesh = new THREE.Mesh(geo, mats.contactShadow);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.01;
  mesh.renderOrder = 1;
  parent.add(mesh);
}

function createStreetLamp(mats: CityMaterialLibrary, x: number, z: number, rotY = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Base plinth
  addPart(g, new THREE.CylinderGeometry(0.045, 0.06, 0.14, 8), mats.darkMetal, 0, 0.07, 0);
  // Post
  addPart(g, new THREE.CylinderGeometry(0.022, 0.028, 0.66, 8), mats.darkMetal, 0, 0.45, 0);
  // Arm
  addPart(g, new THREE.BoxGeometry(0.18, 0.024, 0.024), mats.darkMetal, 0.08, 0.77, 0);
  // Lamp housing & warm bulb
  addPart(g, new THREE.CylinderGeometry(0.055, 0.04, 0.04, 8), mats.darkMetal, 0.15, 0.75, 0);
  addPart(g, new THREE.SphereGeometry(0.036, 8, 8), mats.streetLampBulb, 0.15, 0.725, 0, 0, 0, 0, false, false);
  return g;
}

function createParkBench(mats: CityMaterialLibrary, x: number, z: number, rotY = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  addPart(g, new THREE.BoxGeometry(0.32, 0.03, 0.12), mats.timber, 0, 0.1, 0);
  addPart(g, new THREE.BoxGeometry(0.32, 0.11, 0.025), mats.timber, 0, 0.165, -0.05, -0.15, 0, 0);
  addPart(g, new THREE.BoxGeometry(0.03, 0.1, 0.11), mats.darkMetal, -0.13, 0.05, 0);
  addPart(g, new THREE.BoxGeometry(0.03, 0.1, 0.11), mats.darkMetal, 0.13, 0.05, 0);
  return g;
}

// 1. Townhouse (1x1)
function buildTownhouse(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.95);
  // Limestone foundation & front stoop
  addPart(g, new THREE.BoxGeometry(1.42, 0.22, 1.38), mats.limestone, 0, 0.11, -0.06);
  addPart(g, new THREE.BoxGeometry(0.56, 0.12, 0.34), mats.limestone, 0, 0.06, 0.72);
  addPart(g, new THREE.BoxGeometry(0.46, 0.06, 0.22), mats.concrete, 0, 0.03, 0.86);
  // Brick main body
  addPart(g, new THREE.BoxGeometry(1.34, 1.32, 1.28), mats.brick, 0, 0.88, -0.06);
  // Cornice band
  addPart(g, new THREE.BoxGeometry(1.42, 0.09, 1.36), mats.limestone, 0, 1.56, -0.06);
  // Pitched slate roof (extruded triangle)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.72, 0);
  roofShape.lineTo(0.72, 0);
  roofShape.lineTo(0, 0.62);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 1.34, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  roofGeo.center();
  addPart(g, roofGeo, mats.slateRoof, 0, 1.9, -0.06, 0, Math.PI / 2, 0);
  // Chimney
  addPart(g, new THREE.BoxGeometry(0.2, 0.56, 0.2), mats.brick, -0.4, 2.02, -0.35);
  addPart(g, new THREE.BoxGeometry(0.24, 0.05, 0.24), mats.limestone, -0.4, 2.31, -0.35);
  // Front door + porch canopy
  addPart(g, new THREE.BoxGeometry(0.28, 0.52, 0.05), mats.darkMetal, 0, 0.48, 0.59);
  addPart(g, new THREE.BoxGeometry(0.48, 0.06, 0.26), mats.slateRoof, 0, 0.82, 0.7);
  // Recessed glowing windows
  const winPositions = [
    [-0.4, 0.62, 0.59],
    [0.4, 0.62, 0.59],
    [-0.4, 1.18, 0.59],
    [0, 1.18, 0.59],
    [0.4, 1.18, 0.59],
    [-0.4, 1.18, -0.71],
    [0.4, 1.18, -0.71],
  ];
  for (const [wx, wy, wz] of winPositions) {
    addPart(g, new THREE.BoxGeometry(0.24, 0.32, 0.04), mats.limestone, wx, wy, wz);
    addPart(g, new THREE.BoxGeometry(0.18, 0.25, 0.05), mats.windowGlowWarm, wx, wy, wz + (wz > 0 ? 0.006 : -0.006));
  }
  return g;
}

// 2. Corner Bistro / Cafe (1x1)
function buildCafe(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.95);
  // Pavement base
  addPart(g, new THREE.BoxGeometry(1.88, 0.08, 1.88), mats.paving, 0, 0.04, 0);
  // Ground floor shopfront
  addPart(g, new THREE.BoxGeometry(1.52, 0.72, 1.26), mats.darkConcrete, 0, 0.44, -0.18);
  addPart(g, new THREE.BoxGeometry(1.34, 0.52, 0.06), mats.windowGlowWarm, 0, 0.42, 0.46);
  // Upper residential floor (stucco)
  addPart(g, new THREE.BoxGeometry(1.56, 0.82, 1.3), mats.stucco, 0, 1.21, -0.18);
  // Parapet cornice & flat terrace roof
  addPart(g, new THREE.BoxGeometry(1.64, 0.1, 1.38), mats.terracotta, 0, 1.66, -0.18);
  addPart(g, new THREE.BoxGeometry(1.42, 0.06, 1.16), mats.darkConcrete, 0, 1.72, -0.18);
  // Striped awning
  addPart(g, new THREE.BoxGeometry(1.44, 0.06, 0.48), mats.awning, 0, 0.78, 0.62, 0.32, 0, 0);
  // Upper windows
  for (const x of [-0.45, 0, 0.45]) {
    addPart(g, new THREE.BoxGeometry(0.24, 0.34, 0.05), mats.windowGlowWarm, x, 1.24, 0.48);
  }
  // Outdoor cafe tables & umbrellas
  for (const tx of [-0.46, 0.46]) {
    addPart(g, new THREE.CylinderGeometry(0.16, 0.16, 0.03, 12), mats.stucco, tx, 0.27, 0.68);
    addPart(g, new THREE.CylinderGeometry(0.02, 0.02, 0.48, 8), mats.darkMetal, tx, 0.32, 0.68);
    addPart(g, new THREE.ConeGeometry(0.28, 0.13, 10), mats.terracotta, tx, 0.58, 0.68);
  }
  return g;
}

// 3. Mid-Rise Apartment Block (1x1)
function buildApartment(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 2.0);
  // Podium base
  addPart(g, new THREE.BoxGeometry(1.68, 0.32, 1.68), mats.darkConcrete, 0, 0.16, 0);
  // Main 5-story tower body
  addPart(g, new THREE.BoxGeometry(1.52, 2.6, 1.48), mats.apartmentWall, 0, 1.62, 0);
  // Architectural side fins / mullions
  addPart(g, new THREE.BoxGeometry(0.14, 2.64, 1.56), mats.stucco, -0.7, 1.62, 0);
  addPart(g, new THREE.BoxGeometry(0.14, 2.64, 1.56), mats.stucco, 0.7, 1.62, 0);
  // Recessed balcony tiers on front & back
  for (let floor = 0; floor < 4; floor++) {
    const by = 0.8 + floor * 0.54;
    addPart(g, new THREE.BoxGeometry(0.68, 0.06, 0.2), mats.concrete, -0.32, by, 0.81);
    addPart(g, new THREE.BoxGeometry(0.68, 0.14, 0.03), mats.windowGlass, -0.32, by + 0.09, 0.9);
    addPart(g, new THREE.BoxGeometry(0.68, 0.06, 0.2), mats.concrete, 0.32, by, -0.81);
  }
  // Entrance lobby canopy
  addPart(g, new THREE.BoxGeometry(0.7, 0.06, 0.32), mats.brushedSteel, 0, 0.38, 0.88);
  // Rooftop parapet & penthouse mechanical box
  addPart(g, new THREE.BoxGeometry(1.58, 0.12, 1.54), mats.concrete, 0, 2.98, 0);
  addPart(g, new THREE.BoxGeometry(0.66, 0.36, 0.62), mats.darkConcrete, 0.25, 3.2, -0.2);
  addPart(g, new THREE.CylinderGeometry(0.14, 0.14, 0.16, 10), mats.brushedSteel, -0.38, 3.1, 0.25);
  return g;
}

// 4. Glass Tower Skyscraper (2x2)
function buildGlassTower(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.85);
  // Plaza podium
  addPart(g, new THREE.BoxGeometry(3.75, 0.14, 3.75), mats.paving, 0, 0.07, 0);
  // 2-story marble/concrete lobby podium
  addPart(g, new THREE.BoxGeometry(3.1, 0.9, 3.1), mats.limestone, 0, 0.59, 0);
  addPart(g, new THREE.BoxGeometry(2.9, 0.65, 3.16), mats.curtainGlass, 0, 0.56, 0);
  // Entrance glass canopy
  addPart(g, new THREE.BoxGeometry(1.4, 0.07, 0.62), mats.brushedSteel, 0, 0.66, 1.78);
  // Lower shaft (tapered architectural setback)
  addPart(g, new THREE.BoxGeometry(2.45, 3.8, 2.45), mats.curtainGlass, 0, 2.94, 0);
  // Structural corner steel pilasters
  for (const sx of [-1.2, 1.2]) {
    for (const sz of [-1.2, 1.2]) {
      addPart(g, new THREE.BoxGeometry(0.18, 3.85, 0.18), mats.brushedSteel, sx, 2.94, sz);
    }
  }
  // Upper setback shaft
  addPart(g, new THREE.BoxGeometry(1.82, 2.4, 1.82), mats.curtainGlass, 0, 6.04, 0);
  addPart(g, new THREE.BoxGeometry(1.94, 0.14, 1.94), mats.brushedSteel, 0, 4.88, 0);
  // Crown parapet & communications spire
  addPart(g, new THREE.BoxGeometry(1.88, 0.2, 1.88), mats.brushedSteel, 0, 7.34, 0);
  addPart(g, new THREE.CylinderGeometry(0.45, 0.58, 0.35, 12), mats.darkMetal, 0, 7.6, 0);
  addPart(g, new THREE.CylinderGeometry(0.03, 0.09, 1.65, 8), mats.brushedSteel, 0, 8.55, 0);
  addPart(g, new THREE.SphereGeometry(0.07, 8, 8), mats.streetLampBulb, 0, 9.38, 0, 0, 0, 0, false, false);
  return g;
}

// 5. Civic Hall / Museum (2x2)
function buildCivicHall(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.85);
  // Grand terraced steps
  addPart(g, new THREE.BoxGeometry(3.7, 0.14, 3.7), mats.paving, 0, 0.07, 0);
  addPart(g, new THREE.BoxGeometry(3.35, 0.18, 3.1), mats.limestone, 0, 0.23, -0.1);
  addPart(g, new THREE.BoxGeometry(2.2, 0.16, 0.55), mats.limestone, 0, 0.22, 1.52);
  // Main building hall
  addPart(g, new THREE.BoxGeometry(3.0, 1.35, 2.4), mats.limestone, 0, 0.99, -0.2);
  // Recessed central glazed atrium
  addPart(g, new THREE.BoxGeometry(1.6, 1.15, 0.12), mats.windowGlowWarm, 0, 0.94, 1.01);
  // Classical colonnade (6 fluted columns)
  for (let i = 0; i < 6; i++) {
    const cx = -1.25 + i * 0.5;
    addPart(g, new THREE.CylinderGeometry(0.09, 0.11, 1.32, 12), mats.stucco, cx, 0.98, 1.24);
  }
  // Entablature & pediment roof
  addPart(g, new THREE.BoxGeometry(3.25, 0.22, 2.95), mats.limestone, 0, 1.76, -0.02);
  // Copper patina octagonal drum & dome
  addPart(g, new THREE.CylinderGeometry(0.76, 0.82, 0.45, 16), mats.limestone, 0, 2.08, -0.2);
  addPart(
    g,
    new THREE.SphereGeometry(0.74, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.copperPatina,
    0,
    2.3,
    -0.2
  );
  addPart(g, new THREE.CylinderGeometry(0.14, 0.18, 0.26, 10), mats.limestone, 0, 3.12, -0.2);
  addPart(g, new THREE.ConeGeometry(0.16, 0.28, 10), mats.copperPatina, 0, 3.38, -0.2);
  return g;
}

// 6. Solar Tech Campus (2x2)
function buildSolarCampus(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.85);
  addPart(g, new THREE.BoxGeometry(3.75, 0.12, 3.75), mats.paving, 0, 0.06, 0);
  // L-shaped modern wings
  addPart(g, new THREE.BoxGeometry(3.1, 1.2, 1.35), mats.stucco, 0, 0.72, -0.82);
  addPart(g, new THREE.BoxGeometry(1.4, 1.65, 1.75), mats.curtainGlass, -0.85, 0.94, 0.55);
  // Timber soffit overhang
  addPart(g, new THREE.BoxGeometry(3.3, 0.12, 1.55), mats.timber, 0, 1.36, -0.82);
  addPart(g, new THREE.BoxGeometry(1.65, 0.12, 1.95), mats.timber, -0.85, 1.81, 0.55);
  // Angled photovoltaic solar arrays on roofs
  for (const sx of [-0.95, 0, 0.95]) {
    addPart(g, new THREE.BoxGeometry(0.78, 0.05, 0.98), mats.solarPanel, sx, 1.56, -0.82, 0.28, 0, 0);
  }
  addPart(g, new THREE.BoxGeometry(1.25, 0.05, 1.3), mats.solarPanel, -0.85, 2.02, 0.55, 0.24, 0, 0);
  // Courtyard planter & accent tree
  addPart(g, new THREE.BoxGeometry(1.3, 0.18, 1.3), mats.concrete, 0.78, 0.21, 0.72);
  addPart(g, new THREE.CylinderGeometry(0.08, 0.11, 0.55, 8), mats.bark, 0.78, 0.56, 0.72);
  addPart(g, new THREE.DodecahedronGeometry(0.42, 1), mats.foliageOak, 0.78, 1.0, 0.72);
  return g;
}

// 7. Oak Tree (1x1)
function buildOakTree(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.55);
  // Mulch bed ring
  addPart(g, new THREE.CylinderGeometry(0.45, 0.48, 0.05, 14), mats.bark, 0, 0.025, 0);
  // Tapered trunk + primary branches
  addPart(g, new THREE.CylinderGeometry(0.11, 0.18, 0.85, 10), mats.bark, 0, 0.42, 0);
  addPart(g, new THREE.CylinderGeometry(0.06, 0.1, 0.52, 8), mats.bark, 0.16, 0.84, 0.08, 0.2, 0, -0.45);
  addPart(g, new THREE.CylinderGeometry(0.06, 0.09, 0.48, 8), mats.bark, -0.15, 0.86, -0.09, -0.22, 0, 0.42);
  // Layered multi-lobe canopy
  addPart(g, new THREE.IcosahedronGeometry(0.56, 1), mats.foliageOak, 0, 1.24, 0);
  addPart(g, new THREE.IcosahedronGeometry(0.42, 1), mats.foliageOakDark, 0.34, 1.06, 0.18);
  addPart(g, new THREE.IcosahedronGeometry(0.4, 1), mats.foliageOak, -0.32, 1.1, -0.16);
  addPart(g, new THREE.IcosahedronGeometry(0.36, 1), mats.foliageOakDark, 0.08, 1.48, -0.12);
  return g;
}

// 8. Alpine Pine (1x1)
function buildPineTree(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.35);
  addPart(g, new THREE.CylinderGeometry(0.09, 0.15, 0.65, 8), mats.bark, 0, 0.32, 0);
  addPart(g, new THREE.ConeGeometry(0.62, 0.78, 9), mats.foliagePine, 0, 0.82, 0);
  addPart(g, new THREE.ConeGeometry(0.5, 0.74, 9), mats.foliageOakDark, 0, 1.24, 0);
  addPart(g, new THREE.ConeGeometry(0.38, 0.68, 9), mats.foliagePine, 0, 1.66, 0);
  addPart(g, new THREE.ConeGeometry(0.24, 0.54, 9), mats.foliageOakDark, 0, 2.04, 0);
  return g;
}

// 9. Cherry Blossom (1x1)
function buildCherryTree(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.5);
  addPart(g, new THREE.CylinderGeometry(0.48, 0.52, 0.03, 14), mats.foliageCherryLight, 0, 0.015, 0);
  addPart(g, new THREE.CylinderGeometry(0.09, 0.15, 0.72, 8), mats.bark, -0.04, 0.36, 0, 0, 0, -0.12);
  addPart(g, new THREE.CylinderGeometry(0.05, 0.08, 0.45, 7), mats.bark, 0.14, 0.72, 0.06, 0.15, 0, -0.4);
  addPart(g, new THREE.IcosahedronGeometry(0.48, 1), mats.foliageCherry, 0.06, 1.12, 0.04);
  addPart(g, new THREE.IcosahedronGeometry(0.38, 1), mats.foliageCherryLight, -0.28, 0.98, -0.12);
  addPart(g, new THREE.IcosahedronGeometry(0.36, 1), mats.foliageCherry, 0.3, 0.95, 0.16);
  addPart(g, new THREE.IcosahedronGeometry(0.3, 1), mats.foliageCherryLight, 0.02, 1.38, -0.08);
  return g;
}

// 10. Fountain Park (2x2)
function buildFountainPark(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.85);
  // Grass lawn base
  addPart(g, new THREE.BoxGeometry(3.84, 0.08, 3.84), mats.foliageOak, 0, 0.04, 0);
  // Cross stone walkways
  addPart(g, new THREE.BoxGeometry(3.84, 0.09, 0.74), mats.paving, 0, 0.048, 0);
  addPart(g, new THREE.BoxGeometry(0.74, 0.09, 3.84), mats.paving, 0, 0.048, 0);
  // Central octagonal fountain basin
  addPart(g, new THREE.CylinderGeometry(0.95, 1.02, 0.24, 12), mats.limestone, 0, 0.16, 0);
  const waterDisc = addPart(
    g,
    new THREE.CylinderGeometry(0.82, 0.82, 0.04, 16),
    mats.water,
    0,
    0.25,
    0,
    0,
    0,
    0,
    false,
    true
  );
  g.userData.waterShimmer = waterDisc;
  // Fountain pedestal & upper tier
  addPart(g, new THREE.CylinderGeometry(0.18, 0.26, 0.48, 10), mats.limestone, 0, 0.42, 0);
  addPart(g, new THREE.CylinderGeometry(0.46, 0.2, 0.14, 12), mats.limestone, 0, 0.68, 0);
  addPart(g, new THREE.CylinderGeometry(0.08, 0.12, 0.28, 8), mats.brushedSteel, 0, 0.85, 0);
  // 4 corner park trees + benches + lamps
  const corners: [number, number][] = [
    [-1.25, -1.25],
    [1.25, -1.25],
    [-1.25, 1.25],
    [1.25, 1.25],
  ];
  corners.forEach(([cx, cz], idx) => {
    addPart(g, new THREE.CylinderGeometry(0.06, 0.09, 0.45, 7), mats.bark, cx, 0.28, cz);
    addPart(
      g,
      new THREE.IcosahedronGeometry(0.36, 1),
      idx % 2 === 0 ? mats.foliageOakDark : mats.foliageCherry,
      cx,
      0.66,
      cz
    );
  });
  g.add(createParkBench(mats, 0, 1.22, 0));
  g.add(createParkBench(mats, 0, -1.22, Math.PI));
  g.add(createStreetLamp(mats, 0.56, 0.56, -Math.PI * 0.75));
  g.add(createStreetLamp(mats, -0.56, -0.56, Math.PI * 0.25));
  return g;
}

// 11. Botanical Pond (2x2)
function buildBotanicalPond(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.85);
  addPart(g, new THREE.BoxGeometry(3.84, 0.08, 3.84), mats.foliageOak, 0, 0.04, 0);
  // Stone rim
  addPart(g, new THREE.CylinderGeometry(1.48, 1.56, 0.14, 20), mats.limestone, -0.1, 0.1, 0.05);
  const waterMesh = addPart(
    g,
    new THREE.CylinderGeometry(1.36, 1.36, 0.05, 20),
    mats.water,
    -0.1,
    0.15,
    0.05,
    0,
    0,
    0,
    false,
    true
  );
  g.userData.waterShimmer = waterMesh;
  // Wooden boardwalk pier
  addPart(g, new THREE.BoxGeometry(1.45, 0.07, 0.68), mats.timber, 0.85, 0.22, 0.4);
  for (const px of [0.3, 0.85, 1.38]) {
    addPart(g, new THREE.CylinderGeometry(0.04, 0.04, 0.22, 6), mats.bark, px, 0.11, 0.12);
    addPart(g, new THREE.CylinderGeometry(0.04, 0.04, 0.22, 6), mats.bark, px, 0.11, 0.68);
  }
  // Lily pads & accent rocks
  for (const [lx, lz, r] of [
    [-0.55, 0.35, 0.2],
    [-0.25, -0.45, 0.16],
    [-0.78, -0.15, 0.14],
  ]) {
    addPart(g, new THREE.CylinderGeometry(r, r, 0.02, 10), mats.foliageOakDark, lx, 0.18, lz);
  }
  addPart(g, new THREE.DodecahedronGeometry(0.28, 0), mats.darkConcrete, -1.25, 0.2, -1.05);
  addPart(g, new THREE.DodecahedronGeometry(0.2, 0), mats.concrete, -1.0, 0.16, -1.28);
  // Weeping cherry beside pond
  addPart(g, new THREE.CylinderGeometry(0.07, 0.1, 0.55, 8), mats.bark, 1.2, 0.32, -1.1);
  addPart(g, new THREE.IcosahedronGeometry(0.45, 1), mats.foliageCherry, 1.2, 0.78, -1.1);
  return g;
}

// 12. Wind Turbine (1x1)
function buildWindTurbine(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.4);
  // Concrete pad
  addPart(g, new THREE.CylinderGeometry(0.55, 0.62, 0.14, 12), mats.concrete, 0, 0.07, 0);
  // Tapered mast
  addPart(g, new THREE.CylinderGeometry(0.09, 0.18, 2.75, 12), mats.stucco, 0, 1.48, 0);
  // Nacelle housing
  addPart(g, new THREE.BoxGeometry(0.24, 0.26, 0.52), mats.brushedSteel, 0, 2.9, -0.05);
  // Rotating rotor hub + 3 aerodynamic blades
  const rotor = new THREE.Group();
  rotor.position.set(0, 2.9, 0.24);
  addPart(rotor, new THREE.ConeGeometry(0.11, 0.24, 10), mats.brushedSteel, 0, 0, 0.1, Math.PI / 2, 0, 0);
  for (let i = 0; i < 3; i++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.z = (i * Math.PI * 2) / 3;
    addPart(bladeWrap, new THREE.BoxGeometry(0.09, 1.15, 0.03), mats.stucco, 0, 0.62, 0, 0, 0.18, 0);
    rotor.add(bladeWrap);
  }
  g.add(rotor);
  g.userData.rotor = rotor;
  return g;
}

// 13. Water Tower (1x1)
function buildWaterTower(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.55);
  addPart(g, new THREE.BoxGeometry(1.3, 0.1, 1.3), mats.concrete, 0, 0.05, 0);
  // 4 angled steel legs
  for (const [lx, lz] of [
    [-0.36, -0.36],
    [0.36, -0.36],
    [-0.36, 0.36],
    [0.36, 0.36],
  ]) {
    addPart(
      g,
      new THREE.CylinderGeometry(0.045, 0.06, 1.35, 8),
      mats.darkMetal,
      lx * 0.85,
      0.72,
      lz * 0.85,
      lz * 0.18,
      0,
      -lx * 0.18
    );
  }
  // Bracing ring & catwalk
  addPart(g, new THREE.CylinderGeometry(0.62, 0.62, 0.06, 14), mats.darkMetal, 0, 1.36, 0);
  // Cylindrical tank
  addPart(g, new THREE.CylinderGeometry(0.48, 0.48, 0.88, 16), mats.brushedSteel, 0, 1.82, 0);
  // Conical roof
  addPart(g, new THREE.ConeGeometry(0.54, 0.38, 16), mats.copperPatina, 0, 2.45, 0);
  addPart(g, new THREE.CylinderGeometry(0.03, 0.03, 0.25, 6), mats.darkMetal, 0, 2.72, 0);
  return g;
}

// 14. Clock Tower (1x1)
function buildClockTower(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.75);
  addPart(g, new THREE.BoxGeometry(1.42, 0.16, 1.42), mats.paving, 0, 0.08, 0);
  addPart(g, new THREE.BoxGeometry(1.02, 0.72, 1.02), mats.limestone, 0, 0.52, 0);
  addPart(g, new THREE.BoxGeometry(0.86, 1.75, 0.86), mats.brick, 0, 1.75, 0);
  addPart(g, new THREE.BoxGeometry(0.96, 0.56, 0.96), mats.limestone, 0, 2.86, 0);
  // 4 Clock dials
  const dialGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16);
  addPart(g, dialGeo, mats.clockDial, 0, 2.86, 0.49, Math.PI / 2, 0, 0);
  addPart(g, dialGeo, mats.clockDial, 0, 2.86, -0.49, -Math.PI / 2, 0, 0);
  addPart(g, dialGeo, mats.clockDial, 0.49, 2.86, 0, 0, 0, -Math.PI / 2);
  addPart(g, dialGeo, mats.clockDial, -0.49, 2.86, 0, 0, 0, Math.PI / 2);
  // Copper spire
  addPart(g, new THREE.ConeGeometry(0.62, 0.95, 4), mats.copperPatina, 0, 3.62, 0, 0, Math.PI / 4, 0);
  addPart(g, new THREE.CylinderGeometry(0.02, 0.03, 0.35, 6), mats.brushedSteel, 0, 4.2, 0);
  return g;
}

// 15. Metro Pavilion (1x1)
function buildMetroPavilion(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.85);
  addPart(g, new THREE.BoxGeometry(1.75, 0.08, 1.75), mats.paving, 0, 0.04, 0);
  // Descending stairwell pit walls
  addPart(g, new THREE.BoxGeometry(1.18, 0.24, 1.24), mats.limestone, 0, 0.16, 0.05);
  addPart(g, new THREE.BoxGeometry(0.92, 0.06, 0.94), mats.darkMetal, 0, 0.08, 0.05);
  // Vaulted steel-and-glass arch canopy
  addPart(
    g,
    new THREE.CylinderGeometry(0.62, 0.62, 1.28, 14, 1, true, 0, Math.PI),
    mats.windowGlass,
    0,
    0.58,
    -0.06,
    Math.PI / 2,
    0,
    Math.PI / 2
  );
  // Steel rib arches
  for (const rz of [-0.62, 0, 0.56]) {
    addPart(g, new THREE.TorusGeometry(0.63, 0.035, 8, 16, Math.PI), mats.brushedSteel, 0, 0.58, rz);
  }
  // Illuminated transit totem sign
  addPart(g, new THREE.CylinderGeometry(0.035, 0.035, 1.25, 8), mats.darkMetal, 0.7, 0.66, 0.68);
  addPart(g, new THREE.BoxGeometry(0.28, 0.28, 0.08), mats.streetLampBulb, 0.7, 1.24, 0.68);
  return g;
}

// 16. Stone Plaza (1x1)
function buildStonePlaza(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addPart(g, new THREE.BoxGeometry(CELL_SIZE, 0.09, CELL_SIZE), mats.paving, 0, 0.045, 0, 0, 0, 0, false, true);
  // Planter box in center
  addPart(g, new THREE.BoxGeometry(0.64, 0.16, 0.64), mats.limestone, 0, 0.14, 0);
  addPart(g, new THREE.IcosahedronGeometry(0.24, 1), mats.foliageOak, 0, 0.36, 0);
  g.add(createParkBench(mats, 0, 0.64, 0));
  g.add(createParkBench(mats, 0, -0.64, Math.PI));
  return g;
}

// 17. Roundabout (2x2)
function buildRoundabout(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const full = CELL_SIZE * 2;
  // Sidewalk base plate
  addPart(g, new THREE.BoxGeometry(full, 0.08, full), mats.sidewalk, 0, 0.04, 0, 0, 0, 0, false, true);
  // Circular asphalt ring
  addPart(g, new THREE.CylinderGeometry(1.88, 1.88, 0.09, 28), mats.asphalt, 0, 0.048, 0, 0, 0, 0, false, true);
  // 4 road stub connectors on cardinal edges
  for (const [rx, rz, w, d] of [
    [0, -1.55, 1.48, 0.92],
    [0, 1.55, 1.48, 0.92],
    [-1.55, 0, 0.92, 1.48],
    [1.55, 0, 0.92, 1.48],
  ]) {
    addPart(g, new THREE.BoxGeometry(w, 0.09, d), mats.asphalt, rx, 0.048, rz, 0, 0, 0, false, true);
  }
  // Central landscaped island
  addPart(g, new THREE.CylinderGeometry(0.86, 0.92, 0.18, 20), mats.limestone, 0, 0.12, 0);
  addPart(g, new THREE.CylinderGeometry(0.76, 0.76, 0.2, 20), mats.foliageOak, 0, 0.13, 0);
  // Central monument obelisk
  addPart(g, new THREE.BoxGeometry(0.32, 0.26, 0.32), mats.limestone, 0, 0.34, 0);
  addPart(g, new THREE.CylinderGeometry(0.06, 0.12, 0.95, 4), mats.brushedSteel, 0, 0.92, 0, 0, Math.PI / 4, 0);
  // Corner lamps
  g.add(createStreetLamp(mats, -1.62, -1.62, -Math.PI * 0.25));
  g.add(createStreetLamp(mats, 1.62, 1.62, Math.PI * 0.75));
  return g;
}

// 18. Smart Auto-Connecting Road (N:1, E:2, S:4, W:8)
export function buildAutoRoadMesh(
  mats: CityMaterialLibrary,
  mask: number,
  isAvenue: boolean
): THREE.Group {
  const g = new THREE.Group();
  const s = CELL_SIZE;
  const roadW = isAvenue ? 1.56 : 1.38;

  // Base sidewalk plate
  addPart(g, new THREE.BoxGeometry(s, 0.08, s), mats.sidewalk, 0, 0.04, 0, 0, 0, 0, false, true);

  // Center asphalt square
  addPart(g, new THREE.BoxGeometry(roadW, 0.092, roadW), mats.asphalt, 0, 0.047, 0, 0, 0, 0, false, true);

  const hasN = (mask & 1) !== 0;
  const hasE = (mask & 2) !== 0;
  const hasS = (mask & 4) !== 0;
  const hasW = (mask & 8) !== 0;
  const armLen = (s - roadW) / 2 + 0.02;
  const armOff = roadW / 2 + armLen / 2 - 0.01;

  if (hasN) {
    addPart(g, new THREE.BoxGeometry(roadW, 0.092, armLen), mats.asphalt, 0, 0.047, -armOff, 0, 0, 0, false, true);
  }
  if (hasS) {
    addPart(g, new THREE.BoxGeometry(roadW, 0.092, armLen), mats.asphalt, 0, 0.047, armOff, 0, 0, 0, false, true);
  }
  if (hasE) {
    addPart(g, new THREE.BoxGeometry(armLen, 0.092, roadW), mats.asphalt, armOff, 0.047, 0, 0, 0, 0, false, true);
  }
  if (hasW) {
    addPart(g, new THREE.BoxGeometry(armLen, 0.092, roadW), mats.asphalt, -armOff, 0.047, 0, 0, 0, 0, false, true);
  }

  // Default straight road if isolated (mask === 0)
  if (mask === 0) {
    addPart(g, new THREE.BoxGeometry(roadW, 0.092, s), mats.asphalt, 0, 0.047, 0, 0, 0, 0, false, true);
    addPart(g, new THREE.BoxGeometry(0.06, 0.004, 0.45), mats.laneMarking, 0, 0.096, -0.45, 0, 0, 0, false, false);
    addPart(g, new THREE.BoxGeometry(0.06, 0.004, 0.45), mats.laneMarking, 0, 0.096, 0.45, 0, 0, 0, false, false);
  } else {
    const connCount = (hasN ? 1 : 0) + (hasE ? 1 : 0) + (hasS ? 1 : 0) + (hasW ? 1 : 0);
    // Dashed centerlines along arms
    if (hasN) {
      addPart(g, new THREE.BoxGeometry(0.055, 0.004, 0.32), mats.laneMarking, 0, 0.096, -0.68, 0, 0, 0, false, false);
    }
    if (hasS) {
      addPart(g, new THREE.BoxGeometry(0.055, 0.004, 0.32), mats.laneMarking, 0, 0.096, 0.68, 0, 0, 0, false, false);
    }
    if (hasE) {
      addPart(g, new THREE.BoxGeometry(0.32, 0.004, 0.055), mats.laneMarking, 0.68, 0.096, 0, 0, 0, 0, false, false);
    }
    if (hasW) {
      addPart(g, new THREE.BoxGeometry(0.32, 0.004, 0.055), mats.laneMarking, -0.68, 0.096, 0, 0, 0, 0, false, false);
    }

    // Crosswalks on 3-way and 4-way intersections
    if (connCount >= 3) {
      const stripeW = 0.1;
      const stripeL = 0.22;
      for (let i = -2; i <= 2; i++) {
        const off = i * 0.22;
        if (hasN) addPart(g, new THREE.BoxGeometry(stripeW, 0.004, stripeL), mats.laneMarking, off, 0.096, -0.78, 0, 0, 0, false, false);
        if (hasS) addPart(g, new THREE.BoxGeometry(stripeW, 0.004, stripeL), mats.laneMarking, off, 0.096, 0.78, 0, 0, 0, false, false);
        if (hasE) addPart(g, new THREE.BoxGeometry(stripeL, 0.004, stripeW), mats.laneMarking, 0.78, 0.096, off, 0, 0, 0, false, false);
        if (hasW) addPart(g, new THREE.BoxGeometry(stripeL, 0.004, stripeW), mats.laneMarking, -0.78, 0.096, off, 0, 0, 0, false, false);
      }
    }
  }

  // Avenue median planter strip & streetlamps
  if (isAvenue) {
    if ((hasE || hasW) && !hasN && !hasS) {
      addPart(g, new THREE.BoxGeometry(1.15, 0.08, 0.18), mats.limestone, 0, 0.12, 0);
      addPart(g, new THREE.BoxGeometry(1.05, 0.1, 0.12), mats.foliageOak, 0, 0.15, 0);
    } else if ((hasN || hasS) && !hasE && !hasW) {
      addPart(g, new THREE.BoxGeometry(0.18, 0.08, 1.15), mats.limestone, 0, 0.12, 0);
      addPart(g, new THREE.BoxGeometry(0.12, 0.1, 1.05), mats.foliageOak, 0, 0.15, 0);
    }
    g.add(createStreetLamp(mats, -0.84, -0.84, -Math.PI * 0.25));
  } else if (!hasN && !hasW) {
    g.add(createStreetLamp(mats, -0.82, -0.82, -Math.PI * 0.25));
  }

  return g;
}

// Composite 3D Vehicle for live road traffic
export function buildVehicleMesh(mats: CityMaterialLibrary, colorHex: number, isBus = false): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.28,
    metalness: 0.45,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  if (isBus) {
    addPart(g, new THREE.BoxGeometry(0.22, 0.22, 0.56), bodyMat, 0, 0.16, 0);
    addPart(g, new THREE.BoxGeometry(0.23, 0.08, 0.48), mats.windowGlass, 0, 0.2, 0);
    for (const wz of [-0.18, 0.18]) {
      for (const wx of [-0.11, 0.11]) {
        addPart(g, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10), mats.darkMetal, wx, 0.055, wz, 0, 0, Math.PI / 2);
      }
    }
  } else {
    // Lower chassis
    addPart(g, new THREE.BoxGeometry(0.2, 0.09, 0.38), bodyMat, 0, 0.09, 0);
    // Upper cabin
    addPart(g, new THREE.BoxGeometry(0.17, 0.075, 0.2), mats.windowGlass, 0, 0.165, -0.02);
    // 4 wheels
    for (const wz of [-0.12, 0.12]) {
      for (const wx of [-0.1, 0.1]) {
        addPart(g, new THREE.CylinderGeometry(0.038, 0.038, 0.035, 10), mats.darkMetal, wx, 0.045, wz, 0, 0, Math.PI / 2);
      }
    }
  }
  // Headlights
  addPart(g, new THREE.BoxGeometry(0.04, 0.03, 0.02), mats.streetLampBulb, -0.06, 0.09, isBus ? 0.285 : 0.195, 0, 0, 0, false, false);
  addPart(g, new THREE.BoxGeometry(0.04, 0.03, 0.02), mats.streetLampBulb, 0.06, 0.09, isBus ? 0.285 : 0.195, 0, 0, 0, false, false);
  return g;
}

// 19. General Hospital (2x2)
function buildHospital(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.88);
  // Courtyard & ambulance driveway plinth
  addPart(g, new THREE.BoxGeometry(3.78, 0.12, 3.78), mats.paving, 0, 0.06, 0);
  addPart(g, new THREE.BoxGeometry(1.4, 0.13, 1.1), mats.asphalt, -0.95, 0.068, 1.32, 0, 0, 0, false, true);
  // Ground podium & ER canopy
  addPart(g, new THREE.BoxGeometry(3.3, 0.72, 2.35), mats.limestone, 0, 0.48, -0.32);
  addPart(g, new THREE.BoxGeometry(1.3, 0.12, 1.05), mats.brushedSteel, -0.95, 0.74, 1.24);
  addPart(g, new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8), mats.brushedSteel, -1.48, 0.42, 1.66);
  addPart(g, new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8), mats.brushedSteel, -0.42, 0.42, 1.66);
  // Main clinical wings (T-shaped modern massing)
  addPart(g, new THREE.BoxGeometry(3.05, 2.2, 1.45), mats.stucco, 0, 1.94, -0.55);
  addPart(g, new THREE.BoxGeometry(1.45, 2.65, 2.05), mats.stucco, 0.68, 2.16, -0.05);
  // Glazed patient window bands
  addPart(g, new THREE.BoxGeometry(2.85, 1.85, 1.5), mats.apartmentWall, 0, 1.92, -0.55);
  addPart(g, new THREE.BoxGeometry(1.22, 2.28, 2.1), mats.curtainGlass, 0.68, 2.14, -0.05);
  // Illuminated red medical crosses on facade & canopy
  addPart(g, new THREE.BoxGeometry(0.56, 0.16, 0.08), mats.medicalRed, -0.82, 2.48, 0.22);
  addPart(g, new THREE.BoxGeometry(0.16, 0.56, 0.08), mats.medicalRed, -0.82, 2.48, 0.22);
  addPart(g, new THREE.BoxGeometry(0.32, 0.1, 0.06), mats.medicalRed, -0.95, 0.86, 1.77);
  addPart(g, new THREE.BoxGeometry(0.1, 0.32, 0.06), mats.medicalRed, -0.95, 0.86, 1.77);
  // Rooftop Helipad with 'H' marking & corner amber beacons
  addPart(g, new THREE.CylinderGeometry(0.68, 0.72, 0.1, 20), mats.darkConcrete, 0.68, 3.54, -0.05);
  addPart(g, new THREE.RingGeometry(0.46, 0.54, 24), mats.helipadYellow, 0.68, 3.595, -0.05, -Math.PI / 2, 0, 0, false, false);
  addPart(g, new THREE.BoxGeometry(0.08, 0.01, 0.44), mats.helipadYellow, 0.52, 3.595, -0.05, 0, 0, 0, false, false);
  addPart(g, new THREE.BoxGeometry(0.08, 0.01, 0.44), mats.helipadYellow, 0.84, 3.595, -0.05, 0, 0, 0, false, false);
  addPart(g, new THREE.BoxGeometry(0.32, 0.01, 0.08), mats.helipadYellow, 0.68, 3.595, -0.05, 0, 0, 0, false, false);
  for (const [bx, bz] of [
    [0.14, -0.58],
    [1.22, -0.58],
    [0.14, 0.48],
    [1.22, 0.48],
  ]) {
    addPart(g, new THREE.SphereGeometry(0.04, 6, 6), mats.amberBeacon, bx, 3.56, bz, 0, 0, 0, false, false);
  }
  // Mechanical penthouse
  addPart(g, new THREE.BoxGeometry(0.95, 0.38, 0.78), mats.concrete, -0.82, 3.22, -0.55);
  return g;
}

// 20. Public School & Court (2x2)
function buildSchool(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.88);
  // Campus stone & turf base
  addPart(g, new THREE.BoxGeometry(3.78, 0.1, 3.78), mats.paving, 0, 0.05, 0);
  // Main 2-story brick academic building
  addPart(g, new THREE.BoxGeometry(3.4, 0.16, 1.65), mats.limestone, 0, 0.18, -0.85);
  addPart(g, new THREE.BoxGeometry(3.26, 1.24, 1.52), mats.brick, 0, 0.88, -0.85);
  // Limestone cornice & pitched slate roof
  addPart(g, new THREE.BoxGeometry(3.38, 0.1, 1.62), mats.limestone, 0, 1.54, -0.85);
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.84, 0);
  roofShape.lineTo(0.84, 0);
  roofShape.lineTo(0, 0.56);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 3.3,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
  });
  roofGeo.center();
  addPart(g, roofGeo, mats.slateRoof, 0, 1.85, -0.85, 0, Math.PI / 2, 0);
  // Central entrance portico & clock cupola
  addPart(g, new THREE.BoxGeometry(0.95, 1.32, 0.42), mats.limestone, 0, 0.86, 0.02);
  addPart(g, new THREE.BoxGeometry(0.48, 0.46, 0.48), mats.stucco, 0, 2.26, -0.85);
  addPart(g, new THREE.ConeGeometry(0.36, 0.45, 4), mats.copperPatina, 0, 2.71, -0.85, 0, Math.PI / 4, 0);
  // Tall classroom windows
  for (const wx of [-1.18, -0.74, 0.74, 1.18]) {
    addPart(g, new THREE.BoxGeometry(0.28, 0.38, 0.06), mats.windowGlowWarm, wx, 0.58, -0.08);
    addPart(g, new THREE.BoxGeometry(0.28, 0.38, 0.06), mats.windowGlowWarm, wx, 1.14, -0.08);
  }
  // Schoolyard Basketball / Recreation Court
  addPart(g, new THREE.BoxGeometry(2.15, 0.04, 1.35), mats.courtSurface, -0.58, 0.12, 0.96, 0, 0, 0, false, true);
  addPart(g, new THREE.BoxGeometry(0.04, 0.008, 1.24), mats.laneMarking, -0.58, 0.144, 0.96, 0, 0, 0, false, false);
  // Basketball hoops
  for (const hx of [-1.52, 0.36]) {
    addPart(g, new THREE.CylinderGeometry(0.025, 0.025, 0.46, 6), mats.darkMetal, hx, 0.35, 0.96);
    addPart(g, new THREE.BoxGeometry(0.03, 0.18, 0.28), mats.stucco, hx + (hx < 0 ? 0.04 : -0.04), 0.54, 0.96);
  }
  // Courtyard flagpole & shade tree
  addPart(g, new THREE.CylinderGeometry(0.022, 0.032, 1.35, 8), mats.brushedSteel, 0.85, 0.76, 0.45);
  addPart(g, new THREE.BoxGeometry(0.32, 0.2, 0.02), mats.medicalRed, 1.01, 1.32, 0.45);
  addPart(g, new THREE.CylinderGeometry(0.07, 0.1, 0.5, 8), mats.bark, 1.28, 0.34, 1.18);
  addPart(g, new THREE.IcosahedronGeometry(0.38, 1), mats.foliageOak, 1.28, 0.76, 1.18);
  return g;
}

// 21. Fire Station (1x1)
function buildFireStation(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.95);
  // Concrete apron
  addPart(g, new THREE.BoxGeometry(1.86, 0.08, 1.86), mats.concrete, 0, 0.04, 0);
  // Main brick apparatus bay & upper watchroom
  addPart(g, new THREE.BoxGeometry(1.62, 1.24, 1.26), mats.brick, 0, 0.7, -0.18);
  addPart(g, new THREE.BoxGeometry(1.68, 0.1, 1.32), mats.limestone, 0, 1.35, -0.18);
  // Twin rolled garage doors with crimson trim
  for (const dx of [-0.38, 0.38]) {
    addPart(g, new THREE.BoxGeometry(0.56, 0.64, 0.08), mats.medicalRed, dx, 0.42, 0.44);
    addPart(g, new THREE.BoxGeometry(0.46, 0.22, 0.09), mats.windowGlass, dx, 0.54, 0.44);
  }
  // Upper crew quarters windows
  for (const wx of [-0.4, 0, 0.4]) {
    addPart(g, new THREE.BoxGeometry(0.24, 0.26, 0.06), mats.windowGlowWarm, wx, 1.06, 0.45);
  }
  // Brick hose-drying tower + siren beacon
  addPart(g, new THREE.BoxGeometry(0.46, 2.15, 0.46), mats.brick, -0.54, 1.15, -0.56);
  addPart(g, new THREE.BoxGeometry(0.52, 0.1, 0.52), mats.limestone, -0.54, 2.26, -0.56);
  addPart(g, new THREE.CylinderGeometry(0.08, 0.1, 0.14, 10), mats.medicalRed, -0.54, 2.38, -0.56, 0, 0, 0, false, false);
  return g;
}

// 22. Police Precinct (1x1)
function buildPoliceStation(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.95);
  addPart(g, new THREE.BoxGeometry(1.86, 0.08, 1.86), mats.paving, 0, 0.04, 0);
  // Stepped limestone civic block
  addPart(g, new THREE.BoxGeometry(1.56, 1.18, 1.34), mats.limestone, 0, 0.67, -0.1);
  addPart(g, new THREE.BoxGeometry(1.32, 0.46, 1.12), mats.darkConcrete, 0, 1.48, -0.1);
  // Blue civic emblem band & entrance canopy
  addPart(g, new THREE.BoxGeometry(1.62, 0.12, 1.4), mats.patrolBlue, 0, 1.24, -0.1);
  addPart(g, new THREE.BoxGeometry(0.76, 0.08, 0.42), mats.darkMetal, 0, 0.64, 0.72);
  addPart(g, new THREE.BoxGeometry(0.58, 0.5, 0.06), mats.windowGlass, 0, 0.36, 0.57);
  // Flanking illuminated windows
  for (const wx of [-0.5, 0.5]) {
    addPart(g, new THREE.BoxGeometry(0.24, 0.36, 0.06), mats.windowGlowWarm, wx, 0.84, 0.57);
  }
  // Rooftop communications mast
  addPart(g, new THREE.CylinderGeometry(0.025, 0.045, 0.9, 8), mats.brushedSteel, 0.42, 2.12, -0.24);
  addPart(g, new THREE.SphereGeometry(0.055, 8, 8), mats.patrolBlue, 0.42, 2.58, -0.24, 0, 0, 0, false, false);
  return g;
}

// 23. Public Library (2x2)
function buildLibrary(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.85);
  // Stepped reading amphitheater plaza
  addPart(g, new THREE.BoxGeometry(3.75, 0.12, 3.75), mats.paving, 0, 0.06, 0);
  addPart(g, new THREE.BoxGeometry(2.6, 0.14, 0.9), mats.limestone, 0, 0.18, 1.15);
  addPart(g, new THREE.BoxGeometry(2.2, 0.14, 0.5), mats.limestone, 0, 0.32, 0.95);
  // Ground glass reading atrium
  addPart(g, new THREE.BoxGeometry(2.75, 0.92, 1.85), mats.curtainGlass, 0, 0.58, -0.35);
  // Cantilevered upper timber-and-glass hall
  addPart(g, new THREE.BoxGeometry(3.35, 0.96, 2.35), mats.stucco, 0, 1.52, -0.15);
  addPart(g, new THREE.BoxGeometry(3.42, 0.14, 2.42), mats.timber, 0, 1.06, -0.15);
  // Vertical architectural brise-soleil timber louvers along front
  for (let i = -5; i <= 5; i++) {
    addPart(g, new THREE.BoxGeometry(0.06, 0.86, 0.14), mats.timber, i * 0.28, 1.52, 1.04);
  }
  addPart(g, new THREE.BoxGeometry(3.12, 0.72, 0.08), mats.windowGlowWarm, 0, 1.52, 0.99);
  // Green sedum roof garden & skylight
  addPart(g, new THREE.BoxGeometry(3.15, 0.08, 2.15), mats.foliageOak, 0, 2.04, -0.15);
  addPart(g, new THREE.BoxGeometry(1.15, 0.24, 0.85), mats.windowGlass, 0, 2.16, -0.15);
  return g;
}

// 24. Boutique Hotel (1x1)
function buildHotel(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.98);
  addPart(g, new THREE.BoxGeometry(1.82, 0.1, 1.82), mats.paving, 0, 0.05, 0);
  // Art-deco limestone base & setback tower
  addPart(g, new THREE.BoxGeometry(1.56, 0.66, 1.52), mats.darkConcrete, 0, 0.43, -0.05);
  addPart(g, new THREE.BoxGeometry(1.42, 2.55, 1.38), mats.limestone, 0, 2.02, -0.05);
  addPart(g, new THREE.BoxGeometry(1.06, 0.85, 1.06), mats.limestone, 0, 3.72, -0.05);
  // Vertical brass deco pilasters & illuminated window bands
  for (const px of [-0.54, -0.18, 0.18, 0.54]) {
    addPart(g, new THREE.BoxGeometry(0.06, 2.6, 1.42), mats.brassGold, px, 2.02, -0.05);
  }
  for (const wx of [-0.36, 0, 0.36]) {
    addPart(g, new THREE.BoxGeometry(0.2, 2.35, 1.4), mats.windowGlowWarm, wx, 2.02, -0.05);
  }
  // Illuminated marquee entrance canopy & red carpet strip
  addPart(g, new THREE.BoxGeometry(0.74, 0.12, 0.44), mats.brassGold, 0, 0.72, 0.82);
  addPart(g, new THREE.BoxGeometry(0.42, 0.02, 0.48), mats.medicalRed, 0, 0.11, 0.78, 0, 0, 0, false, true);
  // Rooftop brass crown spire
  addPart(g, new THREE.BoxGeometry(1.12, 0.1, 1.12), mats.brassGold, 0, 4.18, -0.05);
  addPart(g, new THREE.CylinderGeometry(0.025, 0.06, 0.75, 8), mats.brassGold, 0, 4.6, -0.05);
  return g;
}

// 25. Market Hall (2x2)
function buildMarketHall(mats: CityMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.85);
  addPart(g, new THREE.BoxGeometry(3.76, 0.1, 3.76), mats.paving, 0, 0.05, 0);
  // Brick side arcades
  addPart(g, new THREE.BoxGeometry(3.2, 0.92, 0.35), mats.brick, 0, 0.56, -1.15);
  addPart(g, new THREE.BoxGeometry(3.2, 0.92, 0.35), mats.brick, 0, 0.56, 0.55);
  // Vaulted timber-and-glass greenhouse roof
  addPart(
    g,
    new THREE.CylinderGeometry(1.05, 1.05, 3.25, 16, 1, true, 0, Math.PI),
    mats.windowGlass,
    0,
    0.96,
    -0.3,
    Math.PI / 2,
    Math.PI / 2,
    0
  );
  // Steel structural arch ribs
  for (const rx of [-1.52, -0.76, 0, 0.76, 1.52]) {
    addPart(
      g,
      new THREE.TorusGeometry(1.06, 0.04, 8, 18, Math.PI),
      mats.darkMetal,
      rx,
      0.96,
      -0.3,
      0,
      Math.PI / 2,
      0
    );
  }
  // Glowing interior market floor
  addPart(g, new THREE.BoxGeometry(3.0, 0.74, 1.45), mats.windowGlowWarm, 0, 0.47, -0.3);
  // Outdoor colorful market stalls along front plaza
  for (const sx of [-1.1, 0, 1.1]) {
    addPart(g, new THREE.BoxGeometry(0.76, 0.26, 0.46), mats.timber, sx, 0.23, 1.24);
    addPart(g, new THREE.BoxGeometry(0.84, 0.06, 0.54), mats.awning, sx, 0.62, 1.24, 0.2, 0, 0);
    addPart(g, new THREE.CylinderGeometry(0.02, 0.02, 0.52, 6), mats.darkMetal, sx - 0.34, 0.36, 1.04);
    addPart(g, new THREE.CylinderGeometry(0.02, 0.02, 0.52, 6), mats.darkMetal, sx + 0.34, 0.36, 1.04);
  }
  return g;
}

export function buildCatalogMesh(
  typeId: string,
  mats: CityMaterialLibrary,
  roadMask = 0
): THREE.Group {
  switch (typeId) {
    case 'bld_townhouse':
      return buildTownhouse(mats);
    case 'bld_cafe':
      return buildCafe(mats);
    case 'bld_apartment':
      return buildApartment(mats);
    case 'bld_office':
      return buildGlassTower(mats);
    case 'bld_civic':
      return buildCivicHall(mats);
    case 'bld_tech':
      return buildSolarCampus(mats);
    case 'bld_hospital':
      return buildHospital(mats);
    case 'bld_school':
      return buildSchool(mats);
    case 'bld_firestation':
      return buildFireStation(mats);
    case 'bld_police':
      return buildPoliceStation(mats);
    case 'bld_library':
      return buildLibrary(mats);
    case 'bld_hotel':
      return buildHotel(mats);
    case 'bld_market':
      return buildMarketHall(mats);
    case 'nat_oak':
      return buildOakTree(mats);
    case 'nat_pine':
      return buildPineTree(mats);
    case 'nat_cherry':
      return buildCherryTree(mats);
    case 'nat_park':
      return buildFountainPark(mats);
    case 'nat_pond':
      return buildBotanicalPond(mats);
    case 'inf_turbine':
      return buildWindTurbine(mats);
    case 'inf_water_tower':
      return buildWaterTower(mats);
    case 'inf_clocktower':
      return buildClockTower(mats);
    case 'inf_metro':
      return buildMetroPavilion(mats);
    case 'road_plaza':
      return buildStonePlaza(mats);
    case 'road_roundabout':
      return buildRoundabout(mats);
    case 'road_street':
      return buildAutoRoadMesh(mats, roadMask, false);
    case 'road_avenue':
      return buildAutoRoadMesh(mats, roadMask, true);
    default:
      return buildTownhouse(mats);
  }
}
