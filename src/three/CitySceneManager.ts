import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { canPlaceAt, findItemAtCell, getCatalogItem } from '../data/catalog';
import {
  CELL_SIZE,
  CameraPreset,
  GRID_SIZE,
  HALF_GRID_WORLD,
  InteractionMode,
  PlacedItem,
  TimeOfDay,
} from '../types/city';
import { buildCatalogMesh, buildVehicleMesh } from './builders';
import { CityMaterialLibrary, createMaterialLibrary } from './materials';
import { ProceduralTextures, createProceduralTextures } from './textures';

export interface SceneCallbacks {
  onPlaceItem: (typeId: string, gx: number, gz: number, rotation: 0 | 1 | 2 | 3) => void;
  onMoveItem: (uid: string, gx: number, gz: number) => void;
  onSelectItem: (uid: string | null) => void;
  onDeleteItem: (uid: string) => void;
  onHoverCellChange?: (cell: { gx: number; gz: number } | null) => void;
  onContextLost?: (lost: boolean) => void;
}

interface PlacedMeshEntry {
  item: PlacedItem;
  group: THREE.Group;
  roadMask: number;
  spawnAnim: number; // 0..1
}

interface VehicleAgent {
  mesh: THREE.Group;
  currGx: number;
  currGz: number;
  prevGx: number;
  prevGz: number;
  nextGx: number;
  nextGz: number;
  progress: number;
  speed: number;
}

interface LightingTarget {
  bg: THREE.Color;
  fog: THREE.Color;
  fogDensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  sunPos: THREE.Vector3;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  nightFactor: number;
  exposure: number;
}

const TIME_PRESETS: Record<TimeOfDay, LightingTarget> = {
  morning: {
    bg: new THREE.Color(0xdbe8f4),
    fog: new THREE.Color(0xdbe8f4),
    fogDensity: 0.0055,
    sunColor: new THREE.Color(0xfff1d6),
    sunIntensity: 2.1,
    sunPos: new THREE.Vector3(34, 24, 26),
    hemiSky: new THREE.Color(0xb8d8f8),
    hemiGround: new THREE.Color(0x889977),
    hemiIntensity: 0.85,
    nightFactor: 0.08,
    exposure: 1.05,
  },
  day: {
    bg: new THREE.Color(0xd6e6f2),
    fog: new THREE.Color(0xd6e6f2),
    fogDensity: 0.0045,
    sunColor: new THREE.Color(0xfffaf0),
    sunIntensity: 2.35,
    sunPos: new THREE.Vector3(24, 42, 22),
    hemiSky: new THREE.Color(0xc5e1fa),
    hemiGround: new THREE.Color(0x8da17c),
    hemiIntensity: 0.95,
    nightFactor: 0.0,
    exposure: 1.08,
  },
  golden: {
    bg: new THREE.Color(0xeec9a5),
    fog: new THREE.Color(0xeec9a5),
    fogDensity: 0.0062,
    sunColor: new THREE.Color(0xffa95c),
    sunIntensity: 2.25,
    sunPos: new THREE.Vector3(-36, 14, 24),
    hemiSky: new THREE.Color(0xf7c59f),
    hemiGround: new THREE.Color(0x6e5f58),
    hemiIntensity: 0.72,
    nightFactor: 0.55,
    exposure: 1.04,
  },
  night: {
    bg: new THREE.Color(0x131d2c),
    fog: new THREE.Color(0x131d2c),
    fogDensity: 0.0068,
    sunColor: new THREE.Color(0x7aa2d6),
    sunIntensity: 0.78,
    sunPos: new THREE.Vector3(-22, 34, -20),
    hemiSky: new THREE.Color(0x2c4268),
    hemiGround: new THREE.Color(0x19202b),
    hemiIntensity: 0.52,
    nightFactor: 1.0,
    exposure: 1.15,
  },
};

const CAMERA_PRESETS: Record<CameraPreset, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  isometric: { pos: new THREE.Vector3(26, 23, 28), target: new THREE.Vector3(0, 0.5, 0) },
  aerial: { pos: new THREE.Vector3(0, 34, 32), target: new THREE.Vector3(0, 0, 0) },
  street: { pos: new THREE.Vector3(14, 5.2, 16), target: new THREE.Vector3(-2, 2.2, -2) },
  top: { pos: new THREE.Vector3(0.01, 44, 0.01), target: new THREE.Vector3(0, 0, 0) },
};

// Reusable math temporaries (zero per-frame GC)
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _hitPoint = new THREE.Vector3();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _tmpColor = new THREE.Color();

export function gridToWorld(gx: number, gz: number, footprint = 1): { x: number; z: number } {
  const offset = (footprint * CELL_SIZE) / 2;
  return {
    x: -HALF_GRID_WORLD + gx * CELL_SIZE + offset,
    z: -HALF_GRID_WORLD + gz * CELL_SIZE + offset,
  };
}

export function worldToGrid(wx: number, wz: number, footprint = 1): { gx: number; gz: number } {
  const halfSpan = (footprint * CELL_SIZE) / 2;
  const gx = Math.round((wx + HALF_GRID_WORLD - halfSpan) / CELL_SIZE);
  const gz = Math.round((wz + HALF_GRID_WORLD - halfSpan) / CELL_SIZE);
  return {
    gx: Math.max(0, Math.min(GRID_SIZE - footprint, gx)),
    gz: Math.max(0, Math.min(GRID_SIZE - footprint, gz)),
  };
}

export class CitySceneManager {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private textures: ProceduralTextures;
  private materials: CityMaterialLibrary;
  private isSoftwareGl: boolean;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private fog: THREE.FogExp2;
  private gridHelper: THREE.GridHelper;

  private cityGroup: THREE.Group;
  private previewGroup: THREE.Group;
  private previewFootprintMesh: THREE.Mesh;
  private selectionFrame: THREE.LineSegments;
  private vehicleGroup: THREE.Group;

  private placedEntries = new Map<string, PlacedMeshEntry>();
  private currentItems: PlacedItem[] = [];
  private vehicles: VehicleAgent[] = [];
  private roadCellSet = new Set<string>();

  private activeMode: InteractionMode = 'select';
  private activeTypeId: string | null = null;
  private activeRotation: 0 | 1 | 2 | 3 = 0;
  private selectedUid: string | null = null;

  private currentTime: TimeOfDay = 'day';
  private currentNightFactor = 0;

  private cameraTransitionActive = false;
  private targetCamPos = new THREE.Vector3();
  private targetCamLook = new THREE.Vector3();

  // Pointer & drag state
  private isPointerDown = false;
  private pointerDownPos = { x: 0, y: 0 };
  private draggingExistingUid: string | null = null;
  private dragStartCell: { gx: number; gz: number } | null = null;
  private isStrokePainting = false;
  private lastPaintedCellKey = '';
  private lastHoveredCellKey = '';

  private frameId = 0;
  private clock = new THREE.Clock();
  private disposed = false;
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, callbacks: SceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const dayPreset = TIME_PRESETS.day;
    this.scene.background = dayPreset.bg.clone();
    this.fog = new THREE.FogExp2(dayPreset.fog.getHex(), dayPreset.fogDensity);
    this.scene.fog = this.fog;

    // Studio IBL environment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.2, 280);
    this.camera.position.copy(CAMERA_PRESETS.isometric.pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
    this.controls.minPolarAngle = 0.12;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 68;
    this.controls.target.copy(CAMERA_PRESETS.isometric.target);
    this.controls.addEventListener('start', () => {
      this.cameraTransitionActive = false;
    });

    // Textures & Materials
    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.materials = createMaterialLibrary(this.textures, this.isSoftwareGl);

    // 3-Point Daylight Lighting Rig (<= 3 shadow casters: only sun casts shadows)
    this.hemiLight = new THREE.HemisphereLight(dayPreset.hemiSky, dayPreset.hemiGround, dayPreset.hemiIntensity);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(dayPreset.sunColor, dayPreset.sunIntensity);
    this.sunLight.position.copy(dayPreset.sunPos);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 115;
    const d = 26;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(0xc2dcff, 0.45);
    this.rimLight.position.set(-28, 18, -26);
    this.scene.add(this.rimLight);

    // Build Natural Landscape & City Plateau
    this.buildTerrainAndPerimeter();

    // Subtle architectural grid lines
    this.gridHelper = new THREE.GridHelper(GRID_SIZE * CELL_SIZE, GRID_SIZE, 0x64748b, 0x7c8ea0);
    this.gridHelper.position.y = 0.015;
    const gridMats = Array.isArray(this.gridHelper.material)
      ? this.gridHelper.material
      : [this.gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.24;
      m.depthWrite = false;
    });
    this.scene.add(this.gridHelper);

    // Groups
    this.cityGroup = new THREE.Group();
    this.scene.add(this.cityGroup);

    this.vehicleGroup = new THREE.Group();
    this.scene.add(this.vehicleGroup);

    // Preview Ghost Group & Footprint Marker
    this.previewGroup = new THREE.Group();
    this.previewGroup.visible = false;
    this.scene.add(this.previewGroup);

    const fpGeo = new THREE.PlaneGeometry(CELL_SIZE, CELL_SIZE);
    fpGeo.rotateX(-Math.PI / 2);
    const fpMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.previewFootprintMesh = new THREE.Mesh(fpGeo, fpMat);
    this.previewFootprintMesh.position.y = 0.025;
    this.previewFootprintMesh.visible = false;
    this.scene.add(this.previewFootprintMesh);

    // Selection Bounding Frame
    const selBox = new THREE.BoxGeometry(1, 0.12, 1);
    const selEdges = new THREE.EdgesGeometry(selBox);
    this.selectionFrame = new THREE.LineSegments(
      selEdges,
      new THREE.LineBasicMaterial({ color: 0x2563eb, linewidth: 2 })
    );
    this.selectionFrame.visible = false;
    this.scene.add(this.selectionFrame);

    // Pre-warm shaders on GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind events
    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    // Start animation loop
    this.tick();
  }

  private buildTerrainAndPerimeter() {
    // 1. Expansive rolling meadow terrain extending to horizon
    const outerGeo = new THREE.PlaneGeometry(280, 280, 48, 48);
    outerGeo.rotateX(-Math.PI / 2);
    const pos = outerGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distFromPlateau = Math.max(Math.abs(x) - 22, Math.abs(z) - 22, 0);
      if (distFromPlateau > 0) {
        const hill =
          Math.sin(x * 0.055) * Math.cos(z * 0.055) * 2.8 +
          Math.sin(x * 0.12 + z * 0.08) * 1.1;
        const riverDip = z < -32 ? -Math.min(4.2, (-z - 32) * 0.25) : 0;
        const blend = Math.min(1, distFromPlateau / 24);
        pos.setY(i, -0.4 + (hill + riverDip) * blend);
      } else {
        pos.setY(i, -0.4);
      }
    }
    outerGeo.computeVertexNormals();
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0x82ab6b,
      roughness: 0.94,
      metalness: 0.0,
    });
    const outerGround = new THREE.Mesh(outerGeo, outerMat);
    outerGround.receiveShadow = true;
    this.scene.add(outerGround);

    // Distant shimmering river/bay plane in the north horizon
    const waterGeo = new THREE.PlaneGeometry(280, 90);
    waterGeo.rotateX(-Math.PI / 2);
    const waterPlane = new THREE.Mesh(waterGeo, this.materials.water);
    waterPlane.position.set(0, -1.65, -75);
    this.scene.add(waterPlane);

    // 2. Elevated architectural city plateau (20x20 buildable zone + stone bevel skirt)
    const span = GRID_SIZE * CELL_SIZE;
    const plateauGeo = new THREE.BoxGeometry(span + 0.8, 0.42, span + 0.8);
    const plateau = new THREE.Mesh(plateauGeo, this.materials.limestone);
    plateau.position.y = -0.22;
    plateau.receiveShadow = true;
    this.scene.add(plateau);

    const turfGeo = new THREE.PlaneGeometry(span, span);
    turfGeo.rotateX(-Math.PI / 2);
    const turfMat = new THREE.MeshStandardMaterial({
      map: this.textures.turfMap,
      roughness: 0.92,
      metalness: 0.0,
    });
    const turf = new THREE.Mesh(turfGeo, turfMat);
    turf.position.y = 0.002;
    turf.receiveShadow = true;
    this.scene.add(turf);

    // 3. InstancedMesh perimeter woodland & rocks beyond buildable border
    const treeCount = 140;
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.18, 0.9, 7);
    trunkGeo.translate(0, 0.45, 0);
    const crownGeo = new THREE.ConeGeometry(0.75, 1.95, 8);
    crownGeo.translate(0, 1.6, 0);

    const trunkInst = new THREE.InstancedMesh(trunkGeo, this.materials.bark, treeCount);
    const crownInst = new THREE.InstancedMesh(crownGeo, this.materials.foliagePine, treeCount);
    crownInst.castShadow = !this.isSoftwareGl;
    crownInst.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    let placed = 0;
    let seed = 17;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    while (placed < treeCount) {
      const angle = rand() * Math.PI * 2;
      const dist = 25 + rand() * 38;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (z < -30) continue; // Keep river bank clear
      const sc = 0.82 + rand() * 0.48;
      dummy.position.set(x, -0.45, z);
      dummy.rotation.y = rand() * Math.PI * 2;
      dummy.scale.set(sc, sc * (0.9 + rand() * 0.25), sc);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(placed, dummy.matrix);
      crownInst.setMatrixAt(placed, dummy.matrix);
      tint.setHSL(0.36 + (rand() - 0.5) * 0.06, 0.36 + rand() * 0.14, 0.28 + rand() * 0.12);
      crownInst.setColorAt(placed, tint);
      placed++;
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    this.scene.add(trunkInst);
    this.scene.add(crownInst);
  }

  private bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointerleave', this.onPointerLeave);
    dom.addEventListener('webglcontextlost', this.onContextLost);
    dom.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private unbindEvents() {
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointerleave', this.onPointerLeave);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private onContextRestored = () => {
    this.callbacks.onContextLost?.(false);
  };

  private getGridHit(clientX: number, clientY: number, footprint = 1): { gx: number; gz: number } | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
      return null;
    }
    _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    _raycaster.setFromCamera(_ndc, this.camera);
    const hit = _raycaster.ray.intersectPlane(_groundPlane, _hitPoint);
    if (!hit) return null;
    if (
      Math.abs(_hitPoint.x) > HALF_GRID_WORLD + 0.5 ||
      Math.abs(_hitPoint.z) > HALF_GRID_WORLD + 0.5
    ) {
      return null;
    }
    return worldToGrid(_hitPoint.x, _hitPoint.z, footprint);
  }

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return; // Right/middle drag always orbits/pans
    this.isPointerDown = true;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };

    if (this.activeMode === 'place' && this.activeTypeId) {
      const spec = getCatalogItem(this.activeTypeId);
      const cell = this.getGridHit(e.clientX, e.clientY, spec?.footprint ?? 1);
      if (cell && spec?.strokePaintable) {
        this.controls.enabled = false;
        this.isStrokePainting = true;
        this.lastPaintedCellKey = `${cell.gx},${cell.gz}`;
        if (canPlaceAt(this.currentItems, this.activeTypeId, cell.gx, cell.gz)) {
          this.callbacks.onPlaceItem(this.activeTypeId, cell.gx, cell.gz, this.activeRotation);
        }
      }
      return;
    }

    if (this.activeMode === 'erase') {
      const cell = this.getGridHit(e.clientX, e.clientY, 1);
      if (cell) {
        this.controls.enabled = false;
        this.isStrokePainting = true;
        const target = findItemAtCell(this.currentItems, cell.gx, cell.gz);
        if (target) {
          this.callbacks.onDeleteItem(target.uid);
        }
      }
      return;
    }

    // Select mode: check if user pressed on an existing placed object to drag-relocate it
    if (this.activeMode === 'select') {
      const cell = this.getGridHit(e.clientX, e.clientY, 1);
      if (cell) {
        const hitItem = findItemAtCell(this.currentItems, cell.gx, cell.gz);
        if (hitItem) {
          this.draggingExistingUid = hitItem.uid;
          this.dragStartCell = { gx: hitItem.gx, gz: hitItem.gz };
          this.controls.enabled = false;
        }
      }
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.draggingExistingUid && this.isPointerDown) {
      const item = this.currentItems.find((i) => i.uid === this.draggingExistingUid);
      if (!item) return;
      const spec = getCatalogItem(item.typeId);
      const fp = spec?.footprint ?? 1;
      const cell = this.getGridHit(e.clientX, e.clientY, fp);
      if (cell) {
        const valid = canPlaceAt(this.currentItems, item.typeId, cell.gx, cell.gz, item.uid);
        this.showPreviewMesh(item.typeId, cell.gx, cell.gz, item.rotation, valid);
        this.callbacks.onHoverCellChange?.(cell);
      } else {
        this.clearPreview();
      }
      return;
    }

    if (this.isStrokePainting && this.isPointerDown) {
      if (this.activeMode === 'place' && this.activeTypeId) {
        const spec = getCatalogItem(this.activeTypeId);
        const cell = this.getGridHit(e.clientX, e.clientY, spec?.footprint ?? 1);
        if (cell) {
          const key = `${cell.gx},${cell.gz}`;
          if (key !== this.lastPaintedCellKey) {
            this.lastPaintedCellKey = key;
            if (canPlaceAt(this.currentItems, this.activeTypeId, cell.gx, cell.gz)) {
              this.callbacks.onPlaceItem(this.activeTypeId, cell.gx, cell.gz, this.activeRotation);
            }
          }
          this.showPreviewMesh(
            this.activeTypeId,
            cell.gx,
            cell.gz,
            this.activeRotation,
            canPlaceAt(this.currentItems, this.activeTypeId, cell.gx, cell.gz)
          );
        }
      } else if (this.activeMode === 'erase') {
        const cell = this.getGridHit(e.clientX, e.clientY, 1);
        if (cell) {
          const target = findItemAtCell(this.currentItems, cell.gx, cell.gz);
          if (target) {
            this.callbacks.onDeleteItem(target.uid);
          }
        }
      }
      return;
    }

    // Hover feedback
    if (this.activeMode === 'place' && this.activeTypeId) {
      const spec = getCatalogItem(this.activeTypeId);
      const fp = spec?.footprint ?? 1;
      const cell = this.getGridHit(e.clientX, e.clientY, fp);
      if (cell) {
        const valid = canPlaceAt(this.currentItems, this.activeTypeId, cell.gx, cell.gz);
        this.showPreviewMesh(this.activeTypeId, cell.gx, cell.gz, this.activeRotation, valid);
        const key = `${cell.gx},${cell.gz}`;
        if (key !== this.lastHoveredCellKey) {
          this.lastHoveredCellKey = key;
          this.callbacks.onHoverCellChange?.(cell);
        }
      } else {
        this.clearPreview();
      }
    } else if (this.activeMode === 'erase') {
      const cell = this.getGridHit(e.clientX, e.clientY, 1);
      if (cell) {
        const target = findItemAtCell(this.currentItems, cell.gx, cell.gz);
        this.showFootprintOnly(
          cell.gx,
          cell.gz,
          target ? (getCatalogItem(target.typeId)?.footprint ?? 1) : 1,
          false
        );
        this.callbacks.onHoverCellChange?.(cell);
      } else {
        this.clearPreview();
      }
    } else {
      const cell = this.getGridHit(e.clientX, e.clientY, 1);
      this.callbacks.onHoverCellChange?.(cell);
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.isPointerDown) return;
    this.isPointerDown = false;
    this.controls.enabled = true;

    const distMoved = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y
    );

    if (this.draggingExistingUid) {
      const uid = this.draggingExistingUid;
      const startCell = this.dragStartCell;
      this.draggingExistingUid = null;
      this.dragStartCell = null;
      this.clearPreview();

      const item = this.currentItems.find((i) => i.uid === uid);
      if (item) {
        if (distMoved < 6) {
          // Click selected the object
          this.callbacks.onSelectItem(uid);
        } else {
          const fp = getCatalogItem(item.typeId)?.footprint ?? 1;
          const cell = this.getGridHit(e.clientX, e.clientY, fp);
          if (
            cell &&
            startCell &&
            (cell.gx !== startCell.gx || cell.gz !== startCell.gz) &&
            canPlaceAt(this.currentItems, item.typeId, cell.gx, cell.gz, uid)
          ) {
            this.callbacks.onMoveItem(uid, cell.gx, cell.gz);
            this.callbacks.onSelectItem(uid);
          }
        }
      }
      return;
    }

    if (this.isStrokePainting) {
      this.isStrokePainting = false;
      this.lastPaintedCellKey = '';
      return;
    }

    // Non-stroke click placement (e.g. placing a 1x1 or 2x2 building)
    if (distMoved < 6 && e.button === 0) {
      if (this.activeMode === 'place' && this.activeTypeId) {
        const spec = getCatalogItem(this.activeTypeId);
        const cell = this.getGridHit(e.clientX, e.clientY, spec?.footprint ?? 1);
        if (cell && canPlaceAt(this.currentItems, this.activeTypeId, cell.gx, cell.gz)) {
          this.callbacks.onPlaceItem(this.activeTypeId, cell.gx, cell.gz, this.activeRotation);
        }
      } else if (this.activeMode === 'select') {
        const cell = this.getGridHit(e.clientX, e.clientY, 1);
        const hitItem = cell ? findItemAtCell(this.currentItems, cell.gx, cell.gz) : undefined;
        this.callbacks.onSelectItem(hitItem ? hitItem.uid : null);
      }
    }
  };

  private onPointerLeave = () => {
    this.clearPreview();
    this.callbacks.onHoverCellChange?.(null);
  };

  // External Drag-and-Drop API (dragging component card from bottom dock)
  public updateExternalDrag(
    clientX: number,
    clientY: number,
    typeId: string,
    rotation: 0 | 1 | 2 | 3
  ): { gx: number; gz: number; valid: boolean } | null {
    const spec = getCatalogItem(typeId);
    const fp = spec?.footprint ?? 1;
    const cell = this.getGridHit(clientX, clientY, fp);
    if (!cell) {
      this.clearPreview();
      return null;
    }
    const valid = canPlaceAt(this.currentItems, typeId, cell.gx, cell.gz);
    this.showPreviewMesh(typeId, cell.gx, cell.gz, rotation, valid);
    this.callbacks.onHoverCellChange?.(cell);
    return { gx: cell.gx, gz: cell.gz, valid };
  }

  public commitExternalDrag(
    clientX: number,
    clientY: number,
    typeId: string,
    rotation: 0 | 1 | 2 | 3
  ): boolean {
    const spec = getCatalogItem(typeId);
    const fp = spec?.footprint ?? 1;
    const cell = this.getGridHit(clientX, clientY, fp);
    this.clearPreview();
    if (cell && canPlaceAt(this.currentItems, typeId, cell.gx, cell.gz)) {
      this.callbacks.onPlaceItem(typeId, cell.gx, cell.gz, rotation);
      return true;
    }
    return false;
  }

  private previewCachedTypeId: string | null = null;
  private previewCachedModel: THREE.Group | null = null;

  private showFootprintOnly(gx: number, gz: number, footprint: number, valid: boolean) {
    const pos = gridToWorld(gx, gz, footprint);
    this.previewFootprintMesh.position.set(pos.x, 0.025, pos.z);
    this.previewFootprintMesh.scale.set(footprint, 1, footprint);
    const mat = this.previewFootprintMesh.material as THREE.MeshBasicMaterial;
    mat.color.setHex(valid ? 0x22c55e : 0xef4444);
    this.previewFootprintMesh.visible = true;
    this.previewGroup.visible = false;
  }

  private showPreviewMesh(
    typeId: string,
    gx: number,
    gz: number,
    rotation: 0 | 1 | 2 | 3,
    valid: boolean
  ) {
    const spec = getCatalogItem(typeId);
    const fp = spec?.footprint ?? 1;
    const pos = gridToWorld(gx, gz, fp);

    this.previewFootprintMesh.position.set(pos.x, 0.025, pos.z);
    this.previewFootprintMesh.scale.set(fp, 1, fp);
    const fpMat = this.previewFootprintMesh.material as THREE.MeshBasicMaterial;
    fpMat.color.setHex(valid ? 0x22c55e : 0xef4444);
    this.previewFootprintMesh.visible = true;

    if (this.previewCachedTypeId !== typeId || !this.previewCachedModel) {
      this.previewGroup.clear();
      const model = buildCatalogMesh(typeId, this.materials, 0);
      model.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.castShadow = false;
          m.receiveShadow = false;
          const clonedMat = (Array.isArray(m.material) ? m.material[0] : m.material).clone();
          clonedMat.transparent = true;
          clonedMat.opacity = 0.62;
          m.material = clonedMat;
        }
      });
      this.previewCachedTypeId = typeId;
      this.previewCachedModel = model;
      this.previewGroup.add(model);
    }

    this.previewGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (mat.emissive) {
          mat.emissive.setHex(valid ? 0x0d3b1e : 0x7f1d1d);
          mat.emissiveIntensity = valid ? 0.25 : 0.65;
        }
      }
    });

    this.previewGroup.position.set(pos.x, 0.03, pos.z);
    this.previewGroup.rotation.y = (rotation * Math.PI) / 2;
    this.previewGroup.visible = true;
  }

  public clearPreview() {
    this.previewGroup.visible = false;
    this.previewFootprintMesh.visible = false;
  }

  public setInteractionState(
    mode: InteractionMode,
    typeId: string | null,
    rotation: 0 | 1 | 2 | 3,
    selectedUid: string | null
  ) {
    this.activeMode = mode;
    this.activeTypeId = typeId;
    this.activeRotation = rotation;
    this.selectedUid = selectedUid;
    if (mode !== 'place') {
      this.clearPreview();
    }
    this.updateSelectionFrame();
  }

  private updateSelectionFrame() {
    if (!this.selectedUid) {
      this.selectionFrame.visible = false;
      return;
    }
    const item = this.currentItems.find((i) => i.uid === this.selectedUid);
    if (!item) {
      this.selectionFrame.visible = false;
      return;
    }
    const fp = getCatalogItem(item.typeId)?.footprint ?? 1;
    const pos = gridToWorld(item.gx, item.gz, fp);
    this.selectionFrame.position.set(pos.x, 0.08, pos.z);
    this.selectionFrame.scale.set(fp * CELL_SIZE + 0.14, 1, fp * CELL_SIZE + 0.14);
    this.selectionFrame.visible = true;
  }

  private computeRoadMask(items: PlacedItem[], gx: number, gz: number): number {
    const isRoadAt = (x: number, z: number): boolean => {
      if (x < 0 || z < 0 || x >= GRID_SIZE || z >= GRID_SIZE) return false;
      const found = findItemAtCell(items, x, z);
      if (!found) return false;
      return (
        found.typeId === 'road_street' ||
        found.typeId === 'road_avenue' ||
        found.typeId === 'road_roundabout'
      );
    };
    let mask = 0;
    if (isRoadAt(gx, gz - 1)) mask |= 1; // North
    if (isRoadAt(gx + 1, gz)) mask |= 2; // East
    if (isRoadAt(gx, gz + 1)) mask |= 4; // South
    if (isRoadAt(gx - 1, gz)) mask |= 8; // West
    return mask;
  }

  public syncItems(items: PlacedItem[]) {
    this.currentItems = items;
    const nextUids = new Set(items.map((i) => i.uid));

    // Remove deleted entries
    for (const [uid, entry] of this.placedEntries.entries()) {
      if (!nextUids.has(uid)) {
        this.cityGroup.remove(entry.group);
        this.disposeObject(entry.group);
        this.placedEntries.delete(uid);
      }
    }

    // Add or update entries
    for (const item of items) {
      const spec = getCatalogItem(item.typeId);
      const fp = spec?.footprint ?? 1;
      const isAutoRoad = Boolean(spec?.autoConnectRoad);
      const mask = isAutoRoad ? this.computeRoadMask(items, item.gx, item.gz) : 0;
      const existing = this.placedEntries.get(item.uid);

      const needsRebuild =
        !existing ||
        existing.item.typeId !== item.typeId ||
        (isAutoRoad && existing.roadMask !== mask);

      if (needsRebuild) {
        if (existing) {
          this.cityGroup.remove(existing.group);
          this.disposeObject(existing.group);
        }
        const group = buildCatalogMesh(item.typeId, this.materials, mask);
        const pos = gridToWorld(item.gx, item.gz, fp);
        group.position.set(pos.x, 0, pos.z);
        if (!isAutoRoad) {
          group.rotation.y = (item.rotation * Math.PI) / 2;
        }
        const spawnAnim = existing ? 1 : 0.15;
        group.scale.setScalar(spawnAnim);
        this.cityGroup.add(group);
        this.placedEntries.set(item.uid, {
          item: { ...item },
          group,
          roadMask: mask,
          spawnAnim,
        });
      } else if (existing) {
        const moved =
          existing.item.gx !== item.gx ||
          existing.item.gz !== item.gz ||
          existing.item.rotation !== item.rotation;
        if (moved) {
          const pos = gridToWorld(item.gx, item.gz, fp);
          existing.group.position.set(pos.x, 0, pos.z);
          if (!isAutoRoad) {
            existing.group.rotation.y = (item.rotation * Math.PI) / 2;
          }
          existing.item = { ...item };
          existing.spawnAnim = 0.65;
        }
      }
    }

    this.updateSelectionFrame();
    this.rebuildTrafficNetwork(items);
  }

  private rebuildTrafficNetwork(items: PlacedItem[]) {
    this.roadCellSet.clear();
    const roadCells: { gx: number; gz: number }[] = [];
    for (const item of items) {
      if (item.typeId === 'road_street' || item.typeId === 'road_avenue') {
        this.roadCellSet.add(`${item.gx},${item.gz}`);
        roadCells.push({ gx: item.gx, gz: item.gz });
      }
    }

    const desiredCount = Math.min(12, Math.floor(roadCells.length / 4));
    while (this.vehicles.length > desiredCount) {
      const removed = this.vehicles.pop()!;
      this.vehicleGroup.remove(removed.mesh);
      this.disposeObject(removed.mesh);
    }

    const carPalette = [0xd97706, 0x2563eb, 0xdc2626, 0xe2e8f0, 0x0d9488, 0xf59e0b];
    while (this.vehicles.length < desiredCount && roadCells.length >= 2) {
      const idx = (this.vehicles.length * 7) % roadCells.length;
      const start = roadCells[idx];
      const neighbors = this.getRoadNeighbors(start.gx, start.gz);
      if (neighbors.length === 0) break;
      const next = neighbors[0];
      const isBus = this.vehicles.length % 4 === 0;
      const mesh = buildVehicleMesh(
        this.materials,
        carPalette[this.vehicles.length % carPalette.length],
        isBus
      );
      this.vehicleGroup.add(mesh);
      this.vehicles.push({
        mesh,
        currGx: start.gx,
        currGz: start.gz,
        prevGx: start.gx,
        prevGz: start.gz,
        nextGx: next.gx,
        nextGz: next.gz,
        progress: (this.vehicles.length * 0.23) % 1,
        speed: isBus ? 0.55 : 0.78 + (this.vehicles.length % 3) * 0.12,
      });
    }

    // Relocate any vehicle that's no longer on a valid road cell
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      if (!this.roadCellSet.has(`${v.currGx},${v.currGz}`) || !this.roadCellSet.has(`${v.nextGx},${v.nextGz}`)) {
        if (roadCells.length >= 2) {
          const fallback = roadCells[i % roadCells.length];
          const n = this.getRoadNeighbors(fallback.gx, fallback.gz);
          if (n.length > 0) {
            v.currGx = fallback.gx;
            v.currGz = fallback.gz;
            v.prevGx = fallback.gx;
            v.prevGz = fallback.gz;
            v.nextGx = n[0].gx;
            v.nextGz = n[0].gz;
            v.progress = 0;
          }
        }
      }
    }
  }

  private getRoadNeighbors(gx: number, gz: number): { gx: number; gz: number }[] {
    const dirs = [
      { gx: gx, gz: gz - 1 },
      { gx: gx + 1, gz: gz },
      { gx: gx, gz: gz + 1 },
      { gx: gx - 1, gz: gz },
    ];
    return dirs.filter((d) => this.roadCellSet.has(`${d.gx},${d.gz}`));
  }

  private updateVehicles(delta: number) {
    for (const v of this.vehicles) {
      if (!this.roadCellSet.has(`${v.currGx},${v.currGz}`)) continue;
      v.progress += delta * v.speed;
      if (v.progress >= 1) {
        v.progress -= 1;
        v.prevGx = v.currGx;
        v.prevGz = v.currGz;
        v.currGx = v.nextGx;
        v.currGz = v.nextGz;
        const neighbors = this.getRoadNeighbors(v.currGx, v.currGz);
        if (neighbors.length > 0) {
          const forward = neighbors.filter((n) => !(n.gx === v.prevGx && n.gz === v.prevGz));
          const pool = forward.length > 0 ? forward : neighbors;
          const pick = pool[Math.floor(Math.random() * pool.length)];
          v.nextGx = pick.gx;
          v.nextGz = pick.gz;
        }
      }

      const fromW = gridToWorld(v.currGx, v.currGz, 1);
      const toW = gridToWorld(v.nextGx, v.nextGz, 1);
      const dx = toW.x - fromW.x;
      const dz = toW.z - fromW.z;
      const len = Math.hypot(dx, dz) || 1;
      // Right-hand lane offset
      const laneOff = 0.24;
      const perpX = (-dz / len) * laneOff;
      const perpZ = (dx / len) * laneOff;

      const x = THREE.MathUtils.lerp(fromW.x, toW.x, v.progress) + perpX;
      const z = THREE.MathUtils.lerp(fromW.z, toW.z, v.progress) + perpZ;
      v.mesh.position.set(x, 0.095, z);
      if (len > 0.01) {
        v.mesh.rotation.y = Math.atan2(dx, dz);
      }
    }
  }

  public setTimeOfDay(time: TimeOfDay) {
    this.currentTime = time;
  }

  public setCameraPreset(preset: CameraPreset) {
    const cfg = CAMERA_PRESETS[preset];
    this.targetCamPos.copy(cfg.pos);
    this.targetCamLook.copy(cfg.target);
    this.cameraTransitionActive = true;
  }

  public setGridVisible(visible: boolean) {
    this.gridHelper.visible = visible;
  }

  public captureScreenshot(): string {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  private handleResize() {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const rawDelta = this.clock.getDelta();
    const delta = Math.min(rawDelta, 0.1);
    const elapsed = this.clock.elapsedTime;

    // Smooth camera preset damping
    if (this.cameraTransitionActive) {
      const k = 6.5;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.targetCamPos.x, k, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.targetCamPos.y, k, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.targetCamPos.z, k, delta);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.targetCamLook.x, k, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.targetCamLook.y, k, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.targetCamLook.z, k, delta);
      if (this.camera.position.distanceToSquared(this.targetCamPos) < 0.02) {
        this.cameraTransitionActive = false;
      }
    }

    // Smooth time-of-day lighting interpolation
    const targetLight = TIME_PRESETS[this.currentTime];
    const lk = 4.2;
    const tAlpha = 1 - Math.exp(-lk * delta);

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(targetLight.bg, tAlpha);
    }
    this.fog.color.lerp(targetLight.fog, tAlpha);
    this.fog.density = THREE.MathUtils.damp(this.fog.density, targetLight.fogDensity, lk, delta);
    this.sunLight.color.lerp(targetLight.sunColor, tAlpha);
    this.sunLight.intensity = THREE.MathUtils.damp(this.sunLight.intensity, targetLight.sunIntensity, lk, delta);
    this.sunLight.position.lerp(targetLight.sunPos, tAlpha);
    this.hemiLight.color.lerp(targetLight.hemiSky, tAlpha);
    this.hemiLight.groundColor.lerp(targetLight.hemiGround, tAlpha);
    this.hemiLight.intensity = THREE.MathUtils.damp(this.hemiLight.intensity, targetLight.hemiIntensity, lk, delta);
    this.renderer.toneMappingExposure = THREE.MathUtils.damp(
      this.renderer.toneMappingExposure,
      targetLight.exposure,
      lk,
      delta
    );
    this.currentNightFactor = THREE.MathUtils.damp(
      this.currentNightFactor,
      targetLight.nightFactor,
      lk,
      delta
    );
    this.materials.setNightFactor(this.currentNightFactor);

    // Animate placed items (spawn bounce, turbine rotors, fountain shimmer)
    for (const entry of this.placedEntries.values()) {
      if (entry.spawnAnim < 0.999) {
        entry.spawnAnim = THREE.MathUtils.damp(entry.spawnAnim, 1, 14, delta);
        if (entry.spawnAnim > 0.996) entry.spawnAnim = 1;
        entry.group.scale.setScalar(entry.spawnAnim);
      }
      const rotor = entry.group.userData.rotor as THREE.Object3D | undefined;
      if (rotor) {
        rotor.rotation.z -= delta * 2.1;
      }
      const waterMesh = entry.group.userData.waterShimmer as THREE.Mesh | undefined;
      if (waterMesh) {
        waterMesh.position.y =
          (entry.item.typeId === 'nat_park' ? 0.25 : 0.15) + Math.sin(elapsed * 2.4) * 0.008;
      }
    }

    // Subtle selection pulse (subtle color oscillation on 3D frame, never DOM)
    if (this.selectionFrame.visible) {
      _tmpColor.setHex(0x2563eb).lerp(new THREE.Color(0x60a5fa), 0.35 + 0.35 * Math.sin(elapsed * 4));
      (this.selectionFrame.material as THREE.LineBasicMaterial).color.copy(_tmpColor);
    }

    // Live traffic on roads
    this.updateVehicles(delta);

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private disposeObject(obj: THREE.Object3D) {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).geometry?.dispose();
      }
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.unbindEvents();
    this.controls.dispose();
    this.disposeObject(this.cityGroup);
    this.disposeObject(this.vehicleGroup);
    this.disposeObject(this.previewGroup);
    this.materials.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
