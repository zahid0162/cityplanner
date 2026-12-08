import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { CityPlannerHUD } from './components/CityPlannerHUD';
import {
  CITY_PRESETS,
  canPlaceAt,
  computeCityStats,
  getCatalogItem,
  nextUid,
} from './data/catalog';
import { CitySceneManager } from './three/CitySceneManager';
import {
  CameraPreset,
  CatalogItem,
  ComponentCategory,
  GRID_SIZE,
  InteractionMode,
  PlacedItem,
  TimeOfDay,
} from './types/city';

const STORAGE_KEY = 'terragrid_city_layout_v1';

function loadInitialItems(): PlacedItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return CITY_PRESETS[0].items.map((item) => ({ ...item }));
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<CitySceneManager | null>(null);

  const [items, setItems] = useState<PlacedItem[]>(loadInitialItems);
  const [history, setHistory] = useState<PlacedItem[][]>([]);
  const [future, setFuture] = useState<PlacedItem[][]>([]);

  const [mode, setMode] = useState<InteractionMode>('select');
  const [activeTypeId, setActiveTypeId] = useState<string | null>(null);
  const [activeRotation, setActiveRotation] = useState<0 | 1 | 2 | 3>(0);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [hoverCell, setHoverCell] = useState<{ gx: number; gz: number } | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<'all' | ComponentCategory>('all');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [gridVisible, setGridVisible] = useState<boolean>(true);
  const [muted, setMuted] = useState<boolean>(false);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [presetsOpen, setPresetsOpen] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const [draggingCard, setDraggingCard] = useState<{
    item: CatalogItem;
    clientX: number;
    clientY: number;
    valid: boolean | null;
  } | null>(null);

  // Refs so Three.js callbacks always invoke latest handlers without re-mounting WebGL
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const activeRotationRef = useRef(activeRotation);
  activeRotationRef.current = activeRotation;
  const selectedUidRef = useRef(selectedUid);
  selectedUidRef.current = selectedUid;
  const suppressNextClickRef = useRef(false);

  const commitItems = useCallback((updater: (prev: PlacedItem[]) => PlacedItem[]) => {
    setItems((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setHistory((h) => [...h.slice(-39), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handlePlaceItem = useCallback(
    (typeId: string, gx: number, gz: number, rotation: 0 | 1 | 2 | 3) => {
      const spec = getCatalogItem(typeId);
      if (!spec) return;
      commitItems((prev) => {
        if (!canPlaceAt(prev, typeId, gx, gz)) return prev;
        const created: PlacedItem = {
          uid: nextUid(spec.category.slice(0, 3)),
          typeId,
          gx,
          gz,
          rotation,
        };
        soundEngine.playPlace(spec.category === 'roads');
        return [...prev, created];
      });
    },
    [commitItems]
  );

  const handleMoveItem = useCallback(
    (uid: string, gx: number, gz: number) => {
      commitItems((prev) => {
        const target = prev.find((i) => i.uid === uid);
        if (!target) return prev;
        if (!canPlaceAt(prev, target.typeId, gx, gz, uid)) return prev;
        soundEngine.playPlace(false);
        return prev.map((i) => (i.uid === uid ? { ...i, gx, gz } : i));
      });
    },
    [commitItems]
  );

  const handleDeleteItem = useCallback(
    (uid: string) => {
      commitItems((prev) => {
        if (!prev.some((i) => i.uid === uid)) return prev;
        soundEngine.playDelete();
        return prev.filter((i) => i.uid !== uid);
      });
      setSelectedUid((curr) => (curr === uid ? null : curr));
    },
    [commitItems]
  );

  const handleRotateAction = useCallback(() => {
    soundEngine.playRotate();
    if (selectedUidRef.current) {
      const uid = selectedUidRef.current;
      commitItems((prev) =>
        prev.map((i) =>
          i.uid === uid ? { ...i, rotation: ((i.rotation + 1) % 4) as 0 | 1 | 2 | 3 } : i
        )
      );
    } else {
      setActiveRotation((r) => ((r + 1) % 4) as 0 | 1 | 2 | 3);
    }
  }, [commitItems]);

  const handleDuplicateSelected = useCallback(() => {
    if (!selectedUid) return;
    const target = items.find((i) => i.uid === selectedUid);
    if (!target) return;
    const spec = getCatalogItem(target.typeId);
    const fp = spec?.footprint ?? 1;

    // Find nearest open spot around target
    const offsets = [
      [fp, 0],
      [0, fp],
      [-fp, 0],
      [0, -fp],
      [fp, fp],
      [-fp, fp],
    ];
    for (const [dx, dz] of offsets) {
      const nx = target.gx + dx;
      const nz = target.gz + dz;
      if (nx >= 0 && nz >= 0 && nx + fp <= GRID_SIZE && nz + fp <= GRID_SIZE) {
        if (canPlaceAt(items, target.typeId, nx, nz)) {
          const dup: PlacedItem = {
            uid: nextUid('dup'),
            typeId: target.typeId,
            gx: nx,
            gz: nz,
            rotation: target.rotation,
          };
          commitItems((prev) => [...prev, dup]);
          setSelectedUid(dup.uid);
          soundEngine.playPlace(spec?.category === 'roads');
          return;
        }
      }
    }
  }, [items, selectedUid, commitItems]);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setFuture((f) => [itemsRef.current, ...f]);
      setItems(previous);
      setSelectedUid(null);
      soundEngine.playRotate();
      return h.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setHistory((h) => [...h, itemsRef.current]);
      setItems(next);
      setSelectedUid(null);
      soundEngine.playRotate();
      return f.slice(1);
    });
  }, []);

  // Initialize Three.js CitySceneManager once
  const callbacksRef = useRef({
    onPlaceItem: handlePlaceItem,
    onMoveItem: handleMoveItem,
    onDeleteItem: handleDeleteItem,
    onSelectItem: setSelectedUid,
    onHoverCellChange: setHoverCell,
    onContextLost: setContextLost,
  });
  callbacksRef.current = {
    onPlaceItem: handlePlaceItem,
    onMoveItem: handleMoveItem,
    onDeleteItem: handleDeleteItem,
    onSelectItem: setSelectedUid,
    onHoverCellChange: setHoverCell,
    onContextLost: setContextLost,
  };

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const manager = new CitySceneManager(mount, {
      onPlaceItem: (t, x, z, r) => callbacksRef.current.onPlaceItem(t, x, z, r),
      onMoveItem: (u, x, z) => callbacksRef.current.onMoveItem(u, x, z),
      onDeleteItem: (u) => callbacksRef.current.onDeleteItem(u),
      onSelectItem: (u) => callbacksRef.current.onSelectItem(u),
      onHoverCellChange: (c) => callbacksRef.current.onHoverCellChange(c),
      onContextLost: (lost) => callbacksRef.current.onContextLost(lost),
    });

    sceneRef.current = manager;
    manager.syncItems(itemsRef.current);

    return () => {
      manager.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Sync items & persistence
  useEffect(() => {
    sceneRef.current?.syncItems(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items]);

  // Sync interaction mode/brush/selection
  useEffect(() => {
    sceneRef.current?.setInteractionState(mode, activeTypeId, activeRotation, selectedUid);
  }, [mode, activeTypeId, activeRotation, selectedUid]);

  // Sync lighting, grid, audio
  useEffect(() => {
    sceneRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  useEffect(() => {
    sceneRef.current?.setGridVisible(gridVisible);
  }, [gridVisible]);

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        handleRotateAction();
      } else if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((v) => !v);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedUidRef.current) {
          handleDeleteItem(selectedUidRef.current);
        }
      } else if (e.key === 'Escape') {
        setSelectedUid(null);
        setMode('select');
        setActiveTypeId(null);
        setPresetsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDeleteItem, handleRedo, handleRotateAction, handleUndo]);

  // Pointer Drag-and-Drop from Bottom Component Dock into 3D Scene
  const handleStartCardDrag = useCallback((item: CatalogItem, startEvent: React.PointerEvent) => {
    if (startEvent.button !== 0) return;
    const startX = startEvent.clientX;
    const startY = startEvent.clientY;
    let dragActive = false;

    const onMove = (moveEvent: PointerEvent) => {
      const dist = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY);
      if (!dragActive && dist > 8) {
        dragActive = true;
        suppressNextClickRef.current = true;
      }
      if (dragActive) {
        const hit = sceneRef.current?.updateExternalDrag(
          moveEvent.clientX,
          moveEvent.clientY,
          item.id,
          activeRotationRef.current
        );
        setDraggingCard({
          item,
          clientX: moveEvent.clientX,
          clientY: moveEvent.clientY,
          valid: hit ? hit.valid : null,
        });
      }
    };

    const onUp = (upEvent: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (dragActive) {
        sceneRef.current?.commitExternalDrag(
          upEvent.clientX,
          upEvent.clientY,
          item.id,
          activeRotationRef.current
        );
        setDraggingCard(null);
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 40);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, []);

  const handleClickCatalogCard = useCallback((typeId: string) => {
    if (suppressNextClickRef.current) return;
    setSelectedUid(null);
    setMode('place');
    setActiveTypeId((prev) => {
      if (prev === typeId) {
        setMode('select');
        return null;
      }
      return typeId;
    });
  }, []);

  const handleSelectToolMode = useCallback((nextMode: InteractionMode) => {
    setMode(nextMode);
    if (nextMode !== 'place') {
      setActiveTypeId(null);
    }
    if (nextMode !== 'select') {
      setSelectedUid(null);
    }
  }, []);

  const handleLoadPreset = useCallback(
    (presetId: string) => {
      const preset = CITY_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      commitItems(() => preset.items.map((item) => ({ ...item, uid: nextUid('pre') })));
      setSelectedUid(null);
      setPresetsOpen(false);
      soundEngine.playPreset();
    },
    [commitItems]
  );

  const handleExportPng = useCallback(() => {
    if (!sceneRef.current) return;
    const dataUrl = sceneRef.current.captureScreenshot();
    const link = document.createElement('a');
    link.download = `terragrid-city-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }, []);

  const handleExportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `terragrid-layout-${Date.now()}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    setPresetsOpen(false);
  }, [items]);

  const handleImportJson = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed)) {
            const sanitized: PlacedItem[] = parsed
              .filter(
                (i) =>
                  i &&
                  typeof i.typeId === 'string' &&
                  typeof i.gx === 'number' &&
                  typeof i.gz === 'number'
              )
              .map((i) => ({
                uid: nextUid('imp'),
                typeId: i.typeId,
                gx: Math.max(0, Math.min(GRID_SIZE - 1, Math.floor(i.gx))),
                gz: Math.max(0, Math.min(GRID_SIZE - 1, Math.floor(i.gz))),
                rotation: ([0, 1, 2, 3].includes(i.rotation) ? i.rotation : 0) as 0 | 1 | 2 | 3,
              }));
            commitItems(() => sanitized);
            setSelectedUid(null);
            setPresetsOpen(false);
            soundEngine.playPreset();
          }
        } catch {
          // Ignore invalid JSON file
        }
      };
      reader.readAsText(file);
    },
    [commitItems]
  );

  const stats = useMemo(() => computeCityStats(items), [items]);
  const selectedItem = useMemo(
    () => (selectedUid ? items.find((i) => i.uid === selectedUid) ?? null : null),
    [items, selectedUid]
  );

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#d6e6f2]">
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        className={`absolute inset-0 h-full w-full ${
          mode === 'place' ? 'cursor-crosshair' : mode === 'erase' ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
        }`}
      />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/90 text-white">
          <div className="rounded-xl border border-slate-700 bg-slate-800 px-6 py-5 text-center">
            <h2 className="font-display text-lg font-semibold">3D Viewport Suspended</h2>
            <p className="mt-1 text-sm text-slate-300">
              Graphics context was interrupted. Reload the page to restore the 3D canvas.
            </p>
          </div>
        </div>
      )}

      {/* Semantic Overlay HUD */}
      <CityPlannerHUD
        stats={stats}
        mode={mode}
        activeTypeId={activeTypeId}
        activeRotation={activeRotation}
        selectedItem={selectedItem}
        hoverCell={hoverCell}
        categoryFilter={categoryFilter}
        timeOfDay={timeOfDay}
        cameraPreset={cameraPreset}
        gridVisible={gridVisible}
        muted={muted}
        hudCollapsed={hudCollapsed}
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        presetsOpen={presetsOpen}
        draggingCard={draggingCard}
        onSetCategoryFilter={setCategoryFilter}
        onSelectToolMode={handleSelectToolMode}
        onClickCatalogCard={handleClickCatalogCard}
        onStartCardDrag={handleStartCardDrag}
        onRotateAction={handleRotateAction}
        onDuplicateSelected={handleDuplicateSelected}
        onDeleteSelected={() => selectedUid && handleDeleteItem(selectedUid)}
        onDeselect={() => setSelectedUid(null)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSetTimeOfDay={setTimeOfDay}
        onSetCameraPreset={(preset) => {
          setCameraPreset(preset);
          sceneRef.current?.setCameraPreset(preset);
        }}
        onToggleGrid={() => setGridVisible((v) => !v)}
        onToggleMute={() => setMuted((v) => !v)}
        onToggleHudCollapsed={() => setHudCollapsed((v) => !v)}
        onTogglePresets={() => setPresetsOpen((v) => !v)}
        onLoadPreset={handleLoadPreset}
        onExportPng={handleExportPng}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
      />
    </main>
  );
}
