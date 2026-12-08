import React, { useRef } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eraser,
  FolderOpen,
  Grid3x3,
  MousePointer,
  Redo2,
  RotateCw,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CATALOG, CITY_PRESETS, getCatalogItem } from '../data/catalog';
import {
  CameraPreset,
  CatalogItem,
  CityStats,
  ComponentCategory,
  InteractionMode,
  PlacedItem,
  TimeOfDay,
} from '../types/city';
import { ComponentIcon } from './ComponentIcon';

interface DraggingCatalogState {
  item: CatalogItem;
  clientX: number;
  clientY: number;
  valid: boolean | null;
}

interface CityPlannerHUDProps {
  stats: CityStats;
  mode: InteractionMode;
  activeTypeId: string | null;
  activeRotation: 0 | 1 | 2 | 3;
  selectedItem: PlacedItem | null;
  hoverCell: { gx: number; gz: number } | null;
  categoryFilter: 'all' | ComponentCategory;
  timeOfDay: TimeOfDay;
  cameraPreset: CameraPreset;
  gridVisible: boolean;
  muted: boolean;
  hudCollapsed: boolean;
  canUndo: boolean;
  canRedo: boolean;
  presetsOpen: boolean;
  draggingCard: DraggingCatalogState | null;
  onSetCategoryFilter: (cat: 'all' | ComponentCategory) => void;
  onSelectToolMode: (mode: InteractionMode) => void;
  onClickCatalogCard: (typeId: string) => void;
  onStartCardDrag: (item: CatalogItem, e: React.PointerEvent) => void;
  onRotateAction: () => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onDeselect: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSetTimeOfDay: (t: TimeOfDay) => void;
  onSetCameraPreset: (c: CameraPreset) => void;
  onToggleGrid: () => void;
  onToggleMute: () => void;
  onToggleHudCollapsed: () => void;
  onTogglePresets: () => void;
  onLoadPreset: (presetId: string) => void;
  onExportPng: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
}

const CATEGORY_TABS: { id: 'all' | ComponentCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'buildings', label: 'Buildings' },
  { id: 'roads', label: 'Roads' },
  { id: 'nature', label: 'Nature' },
  { id: 'infrastructure', label: 'Utilities' },
];

const TIME_OPTIONS: { id: TimeOfDay; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'morning', label: 'Morning', Icon: Sunrise },
  { id: 'day', label: 'Day', Icon: Sun },
  { id: 'golden', label: 'Dusk', Icon: Sunset },
  { id: 'night', label: 'Night', Icon: Moon },
];

const CAMERA_OPTIONS: { id: CameraPreset; label: string }[] = [
  { id: 'isometric', label: 'Iso' },
  { id: 'aerial', label: 'Aerial' },
  { id: 'street', label: 'Street' },
  { id: 'top', label: 'Plan' },
];

export const CityPlannerHUD: React.FC<CityPlannerHUDProps> = ({
  stats,
  mode,
  activeTypeId,
  activeRotation,
  selectedItem,
  hoverCell,
  categoryFilter,
  timeOfDay,
  cameraPreset,
  gridVisible,
  muted,
  hudCollapsed,
  canUndo,
  canRedo,
  presetsOpen,
  draggingCard,
  onSetCategoryFilter,
  onSelectToolMode,
  onClickCatalogCard,
  onStartCardDrag,
  onRotateAction,
  onDuplicateSelected,
  onDeleteSelected,
  onDeselect,
  onUndo,
  onRedo,
  onSetTimeOfDay,
  onSetCameraPreset,
  onToggleGrid,
  onToggleMute,
  onToggleHudCollapsed,
  onTogglePresets,
  onLoadPreset,
  onExportPng,
  onExportJson,
  onImportJson,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isDarkSurface = timeOfDay === 'night';

  const surfaceCls = isDarkSurface
    ? 'bg-[#141a24]/95 text-slate-100 border-slate-700/80'
    : 'bg-[#f8fafc]/95 text-slate-900 border-slate-300/90';

  const subSurfaceCls = isDarkSurface
    ? 'bg-slate-800/90 text-slate-200 border-slate-700'
    : 'bg-slate-100 text-slate-700 border-slate-200';

  const mutedTextCls = isDarkSurface ? 'text-slate-400' : 'text-slate-500';

  const filteredCatalog =
    categoryFilter === 'all' ? CATALOG : CATALOG.filter((c) => c.category === categoryFilter);

  const selectedSpec = selectedItem ? getCatalogItem(selectedItem.typeId) : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4">
      {/* Top Minimal Architectural Bar */}
      <header
        className={`pointer-events-auto mx-auto flex w-full max-w-[1380px] items-center justify-between gap-4 rounded-xl border px-4 py-2.5 shadow-sm transition-colors duration-200 ${surfaceCls}`}
      >
        {/* Brand + Quiet Unboxed Telemetry */}
        <div className="flex items-center gap-5 min-w-0">
          <span className="font-display text-base font-bold tracking-tight whitespace-nowrap shrink-0">
            TerraGrid
          </span>
          <div className={`hidden lg:flex items-center gap-2.5 text-xs ${mutedTextCls} whitespace-nowrap`}>
            <span className="font-mono">
              <strong className={isDarkSurface ? 'text-slate-100' : 'text-slate-900'}>{stats.buildings}</strong> Buildings
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">
              <strong className={isDarkSurface ? 'text-slate-100' : 'text-slate-900'}>{stats.roads}</strong> Roads
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">
              <strong className={isDarkSurface ? 'text-slate-100' : 'text-slate-900'}>{stats.nature}</strong> Greenery
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">
              <strong className={isDarkSurface ? 'text-slate-100' : 'text-slate-900'}>
                {stats.population.toLocaleString()}
              </strong>{' '}
              Est. Pop
            </span>
          </div>
        </div>

        {/* Lighting, Camera & Utility Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Time of day segmented control */}
          <div className={`hidden sm:flex items-center gap-0.5 rounded-lg border p-0.5 ${subSurfaceCls}`}>
            {TIME_OPTIONS.map(({ id, label, Icon }) => {
              const active = timeOfDay === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSetTimeOfDay(id)}
                  title={`Switch lighting to ${label}`}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? isDarkSurface
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-slate-900 shadow-xs'
                      : isDarkSurface
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Camera view segmented control */}
          <div className={`hidden md:flex items-center gap-0.5 rounded-lg border p-0.5 ${subSurfaceCls}`}>
            {CAMERA_OPTIONS.map(({ id, label }) => {
              const active = cameraPreset === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSetCameraPreset(id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? isDarkSurface
                        ? 'bg-slate-700 text-white'
                        : 'bg-white text-slate-900 shadow-xs'
                      : isDarkSurface
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Grid & Audio toggles */}
          <button
            type="button"
            onClick={onToggleGrid}
            title={gridVisible ? 'Hide Grid Lines' : 'Show Grid Lines'}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              gridVisible
                ? isDarkSurface
                  ? 'border-blue-500/60 bg-blue-600/20 text-blue-300'
                  : 'border-blue-300 bg-blue-50 text-blue-700'
                : subSurfaceCls
            }`}
          >
            <Grid3x3 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${subSurfaceCls}`}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          {/* Presets & Save Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={onTogglePresets}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${subSurfaceCls}`}
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Districts</span>
            </button>

            {presetsOpen && (
              <div
                className={`absolute right-0 top-10 z-30 w-64 rounded-xl border p-2 shadow-lg ${surfaceCls}`}
              >
                <div className={`px-2 py-1 text-xs font-semibold ${mutedTextCls}`}>Load City Layout</div>
                <div className="mt-1 flex flex-col gap-1">
                  {CITY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onLoadPreset(preset.id)}
                      className={`flex flex-col items-start rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        isDarkSurface ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-xs font-semibold">{preset.name}</span>
                      <span className={`text-[11px] ${mutedTextCls}`}>{preset.description}</span>
                    </button>
                  ))}
                </div>
                <div className={`my-2 h-px ${isDarkSurface ? 'bg-slate-700' : 'bg-slate-200'}`} />
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={onExportJson}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isDarkSurface ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                    }`}
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Layout JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isDarkSurface ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                    }`}
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>Import Layout JSON</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onImportJson(file);
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onExportPng}
            title="Capture High-Res PNG Snapshot"
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Snapshot</span>
          </button>
        </div>
      </header>

      {/* Bottom Dock Stack (Zero Side-Panel Occlusion) */}
      <div className="relative mx-auto flex w-full max-w-[960px] flex-col items-center gap-2">
        {/* Contextual Selected Object Action Bar */}
        {selectedItem && selectedSpec && !hudCollapsed && (
          <div
            className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-3.5 py-2 shadow-sm ${surfaceCls}`}
          >
            <div className="flex items-center gap-2.5 pr-2">
              <ComponentIcon typeId={selectedItem.typeId} className="h-7 w-7 shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold leading-tight">{selectedSpec.name}</span>
                <span className={`font-mono text-[11px] ${mutedTextCls}`}>
                  Cell {selectedItem.gx + 1}, {selectedItem.gz + 1} · {selectedItem.rotation * 90}°
                </span>
              </div>
            </div>
            <div className={`h-5 w-px ${isDarkSurface ? 'bg-slate-700' : 'bg-slate-200'}`} />
            <button
              type="button"
              onClick={onRotateAction}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isDarkSurface ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Rotate</span>
            </button>
            <button
              type="button"
              onClick={onDuplicateSelected}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isDarkSurface ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
              }`}
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Duplicate</span>
            </button>
            <button
              type="button"
              onClick={onDeleteSelected}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-500/10 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
            <button
              type="button"
              onClick={onDeselect}
              title="Deselect"
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                isDarkSurface ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
              }`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Collapse / Expand Handle */}
        <button
          type="button"
          onClick={onToggleHudCollapsed}
          className={`pointer-events-auto flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium shadow-xs transition-transform duration-200 cursor-pointer ${surfaceCls}`}
        >
          {hudCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show Dock</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Dock</span>
            </>
          )}
        </button>

        {/* Collapsible Unified Bottom Control & Drag-and-Drop Component Dock */}
        <section
          className={`pointer-events-auto w-full rounded-2xl border p-3 shadow-md transition-transform duration-200 ease-out ${surfaceCls} ${
            hudCollapsed ? 'translate-y-[120%] pointer-events-none opacity-0' : 'translate-y-0 opacity-100'
          }`}
          style={{ willChange: 'transform, opacity' }}
        >
          {/* Dock Toolbar Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
            {/* Category Tabs */}
            <div className={`flex items-center gap-0.5 rounded-lg border p-0.5 ${subSurfaceCls}`}>
              {CATEGORY_TABS.map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSetCategoryFilter(tab.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? isDarkSurface
                          ? 'bg-slate-700 text-white'
                          : 'bg-white text-slate-900 shadow-xs'
                        : isDarkSurface
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Active Tool Controls + Undo/Redo + Coords */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectToolMode('select')}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'select'
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : subSurfaceCls
                }`}
              >
                <MousePointer className="h-3.5 w-3.5" />
                <span>Select / Move</span>
              </button>

              <button
                type="button"
                onClick={onRotateAction}
                title="Rotate 90° (R)"
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${subSurfaceCls}`}
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span className="font-mono">{activeRotation * 90}°</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectToolMode('erase')}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'erase'
                    ? 'border-red-600 bg-red-600 text-white'
                    : subSurfaceCls
                }`}
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>Demolish</span>
              </button>

              <div className={`mx-0.5 h-5 w-px ${isDarkSurface ? 'bg-slate-700' : 'bg-slate-300'}`} />

              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${subSurfaceCls}`}
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                title="Redo (Ctrl+Y)"
                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${subSurfaceCls}`}
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>

              <span className={`hidden sm:inline-block min-w-[68px] text-right font-mono text-xs ${mutedTextCls}`}>
                {hoverCell ? `${String(hoverCell.gx + 1).padStart(2, '0')}, ${String(hoverCell.gz + 1).padStart(2, '0')}` : '--, --'}
              </span>
            </div>
          </div>

          {/* Draggable Component Tray */}
          <div className="no-scrollbar flex items-stretch gap-2 overflow-x-auto pt-1 pb-0.5">
            {filteredCatalog.map((item) => {
              const isArmed = mode === 'place' && activeTypeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onPointerDown={(e) => onStartCardDrag(item, e)}
                  onClick={() => onClickCatalogCard(item.id)}
                  title={`${item.name} (${item.footprint}×${item.footprint}) — Drag onto 3D terrain or click to paint`}
                  className={`group flex w-[104px] shrink-0 flex-col items-center justify-between rounded-xl border px-2 py-2 text-center transition-colors cursor-grab active:cursor-grabbing ${
                    isArmed
                      ? isDarkSurface
                        ? 'border-blue-500 bg-blue-600/20 text-white'
                        : 'border-blue-600 bg-blue-50 text-slate-900'
                      : isDarkSurface
                        ? 'border-slate-700/80 bg-slate-800/70 hover:border-slate-500 text-slate-200'
                        : 'border-slate-200 bg-white hover:border-slate-400 text-slate-800'
                  }`}
                >
                  <ComponentIcon
                    typeId={item.id}
                    className="h-10 w-10 transition-transform duration-150 group-hover:scale-105"
                  />
                  <div className="mt-1.5 w-full">
                    <div className="truncate text-xs font-medium leading-tight">{item.name}</div>
                    <div className={`mt-0.5 font-mono text-[10px] ${mutedTextCls}`}>
                      {item.footprint}×{item.footprint}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quiet Interaction Hint Line */}
          <div className={`mt-2 flex items-center justify-between text-[11px] ${mutedTextCls}`}>
            <span>
              Drag any component onto the 3D terrain, or click to paint · Drag placed items in Select mode to move
            </span>
            <span className="hidden sm:inline font-mono">
              Right-drag Orbit · Scroll Zoom · R Rotate · H Hide Dock
            </span>
          </div>
        </section>
      </div>

      {/* Floating Cursor Badge while Dragging a Card from the Dock */}
      {draggingCard && (
        <div
          className={`pointer-events-none fixed z-50 flex items-center gap-2 rounded-xl border px-2.5 py-1.5 shadow-lg ${surfaceCls}`}
          style={{
            left: draggingCard.clientX + 14,
            top: draggingCard.clientY + 14,
          }}
        >
          <ComponentIcon typeId={draggingCard.item.id} className="h-7 w-7" />
          <div className="flex flex-col">
            <span className="text-xs font-semibold leading-tight">{draggingCard.item.name}</span>
            <span
              className={`font-mono text-[10px] ${
                draggingCard.valid === false
                  ? 'text-red-500'
                  : draggingCard.valid === true
                    ? 'text-emerald-600'
                    : mutedTextCls
              }`}
            >
              {draggingCard.valid === false
                ? 'Blocked cell'
                : draggingCard.valid === true
                  ? 'Release to place'
                  : 'Move over terrain'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
