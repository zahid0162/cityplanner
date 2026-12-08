import * as THREE from 'three';
import { ProceduralTextures } from './textures';

export interface CityMaterialLibrary {
  limestone: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  darkConcrete: THREE.MeshStandardMaterial;
  brick: THREE.MeshStandardMaterial;
  stucco: THREE.MeshStandardMaterial;
  slateRoof: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  copperPatina: THREE.MeshStandardMaterial;
  timber: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  foliageOak: THREE.MeshStandardMaterial;
  foliageOakDark: THREE.MeshStandardMaterial;
  foliagePine: THREE.MeshStandardMaterial;
  foliageCherry: THREE.MeshStandardMaterial;
  foliageCherryLight: THREE.MeshStandardMaterial;
  brushedSteel: THREE.MeshPhysicalMaterial;
  darkMetal: THREE.MeshStandardMaterial;
  curtainGlass: THREE.MeshPhysicalMaterial;
  apartmentWall: THREE.MeshStandardMaterial;
  windowGlass: THREE.MeshPhysicalMaterial;
  windowGlowWarm: THREE.MeshStandardMaterial;
  streetLampBulb: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  laneMarking: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  paving: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshPhysicalMaterial;
  awning: THREE.MeshStandardMaterial;
  clockDial: THREE.MeshStandardMaterial;
  water: THREE.MeshPhysicalMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  medicalRed: THREE.MeshStandardMaterial;
  patrolBlue: THREE.MeshStandardMaterial;
  amberBeacon: THREE.MeshStandardMaterial;
  helipadYellow: THREE.MeshStandardMaterial;
  courtSurface: THREE.MeshStandardMaterial;
  brassGold: THREE.MeshPhysicalMaterial;
  setNightFactor: (factor: number) => void;
  dispose: () => void;
}

export function createMaterialLibrary(
  textures: ProceduralTextures,
  isSoftwareGl: boolean
): CityMaterialLibrary {
  const allMaterials: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    allMaterials.push(m);
    return m;
  };

  const limestone = track(
    new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.84, metalness: 0.03 })
  );
  const concrete = track(
    new THREE.MeshStandardMaterial({ color: 0xcbd0d6, roughness: 0.88, metalness: 0.04 })
  );
  const darkConcrete = track(
    new THREE.MeshStandardMaterial({ color: 0x5c6470, roughness: 0.85, metalness: 0.08 })
  );
  const brick = track(
    new THREE.MeshStandardMaterial({ map: textures.brickMap, roughness: 0.86, metalness: 0.02 })
  );
  const stucco = track(
    new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.8, metalness: 0.02 })
  );
  const slateRoof = track(
    new THREE.MeshStandardMaterial({ color: 0x3b4554, roughness: 0.72, metalness: 0.08 })
  );
  const terracotta = track(
    new THREE.MeshStandardMaterial({ color: 0xc86446, roughness: 0.78, metalness: 0.04 })
  );
  const copperPatina = track(
    new THREE.MeshStandardMaterial({ color: 0x4b9384, roughness: 0.45, metalness: 0.35 })
  );
  const timber = track(
    new THREE.MeshStandardMaterial({ color: 0x9b6b43, roughness: 0.76, metalness: 0.02 })
  );
  const bark = track(
    new THREE.MeshStandardMaterial({ color: 0x6b4c38, roughness: 0.92, metalness: 0.0 })
  );
  const foliageOak = track(
    new THREE.MeshStandardMaterial({ color: 0x4d8f4f, roughness: 0.82, metalness: 0.0 })
  );
  const foliageOakDark = track(
    new THREE.MeshStandardMaterial({ color: 0x3b7440, roughness: 0.84, metalness: 0.0 })
  );
  const foliagePine = track(
    new THREE.MeshStandardMaterial({ color: 0x2d6443, roughness: 0.85, metalness: 0.0 })
  );
  const foliageCherry = track(
    new THREE.MeshStandardMaterial({ color: 0xf19cb8, roughness: 0.78, metalness: 0.0 })
  );
  const foliageCherryLight = track(
    new THREE.MeshStandardMaterial({ color: 0xf8c3d5, roughness: 0.76, metalness: 0.0 })
  );

  const brushedSteel = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd6dce2,
      roughness: 0.24,
      metalness: 0.9,
      anisotropy: 0.7,
      clearcoat: 0.2,
    })
  );
  const darkMetal = track(
    new THREE.MeshStandardMaterial({ color: 0x252c36, roughness: 0.38, metalness: 0.78 })
  );

  const curtainGlass = track(
    new THREE.MeshPhysicalMaterial({
      map: textures.curtainWallMap,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textures.curtainWallEmissive,
      emissiveIntensity: 0.0,
      roughness: 0.14,
      metalness: 0.35,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    })
  );

  const apartmentWall = track(
    new THREE.MeshStandardMaterial({
      map: textures.apartmentMap,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textures.apartmentEmissive,
      emissiveIntensity: 0.0,
      roughness: 0.72,
      metalness: 0.08,
    })
  );

  const windowGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7cb0d8,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.35,
      transparent: true,
      opacity: isSoftwareGl ? 0.78 : 0.92,
      ior: 1.5,
    })
  );

  const windowGlowWarm = track(
    new THREE.MeshStandardMaterial({
      color: 0x5d7d99,
      emissive: new THREE.Color(0xffc778),
      emissiveIntensity: 0.0,
      roughness: 0.18,
      metalness: 0.2,
    })
  );

  const streetLampBulb = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: new THREE.Color(0xffd27d),
      emissiveIntensity: 0.2,
      roughness: 0.2,
      metalness: 0.0,
    })
  );

  const asphalt = track(
    new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.9, metalness: 0.04 })
  );
  const laneMarking = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.75,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const sidewalk = track(
    new THREE.MeshStandardMaterial({ color: 0xd4d6d8, roughness: 0.85, metalness: 0.02 })
  );
  const paving = track(
    new THREE.MeshStandardMaterial({ map: textures.pavingMap, roughness: 0.82, metalness: 0.03 })
  );

  const solarPanel = track(
    new THREE.MeshPhysicalMaterial({
      map: textures.solarMap,
      roughness: 0.16,
      metalness: 0.45,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    })
  );

  const awning = track(
    new THREE.MeshStandardMaterial({ map: textures.awningMap, roughness: 0.78, metalness: 0.02 })
  );

  const clockDial = track(
    new THREE.MeshStandardMaterial({
      map: textures.clockDialMap,
      emissive: new THREE.Color(0xfff1c9),
      emissiveIntensity: 0.05,
      roughness: 0.4,
      metalness: 0.05,
    })
  );

  const water = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x2b95bd,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.86,
      ior: 1.33,
    })
  );

  const contactShadow = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );

  const medicalRed = track(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: new THREE.Color(0xef4444),
      emissiveIntensity: 0.15,
      roughness: 0.35,
      metalness: 0.1,
    })
  );

  const patrolBlue = track(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: new THREE.Color(0x3b82f6),
      emissiveIntensity: 0.15,
      roughness: 0.32,
      metalness: 0.15,
    })
  );

  const amberBeacon = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: new THREE.Color(0xfbbf24),
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.15,
    })
  );

  const helipadYellow = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.72,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const courtSurface = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b7a8c,
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  const brassGold = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4a853,
      roughness: 0.22,
      metalness: 0.88,
      clearcoat: 0.35,
    })
  );

  return {
    limestone,
    concrete,
    darkConcrete,
    brick,
    stucco,
    slateRoof,
    terracotta,
    copperPatina,
    timber,
    bark,
    foliageOak,
    foliageOakDark,
    foliagePine,
    foliageCherry,
    foliageCherryLight,
    brushedSteel,
    darkMetal,
    curtainGlass,
    apartmentWall,
    windowGlass,
    windowGlowWarm,
    streetLampBulb,
    asphalt,
    laneMarking,
    sidewalk,
    paving,
    solarPanel,
    awning,
    clockDial,
    water,
    contactShadow,
    medicalRed,
    patrolBlue,
    amberBeacon,
    helipadYellow,
    courtSurface,
    brassGold,
    setNightFactor: (factor: number) => {
      curtainGlass.emissiveIntensity = factor * 1.15;
      apartmentWall.emissiveIntensity = factor * 1.1;
      windowGlowWarm.emissiveIntensity = factor * 1.05;
      streetLampBulb.emissiveIntensity = 0.2 + factor * 1.9;
      clockDial.emissiveIntensity = 0.05 + factor * 0.75;
      medicalRed.emissiveIntensity = 0.15 + factor * 1.15;
      patrolBlue.emissiveIntensity = 0.15 + factor * 1.15;
      amberBeacon.emissiveIntensity = 0.25 + factor * 1.25;
    },
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
