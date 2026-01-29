'use client';

import { create } from 'zustand';

export type DragState = 'idle' | 'dragging' | 'over-valid' | 'over-invalid';

export interface CanvasState {
  // View controls
  zoom: number;
  panX: number;
  panY: number;

  // Selection
  selectedSlot: string | null;
  hoveredSlot: string | null;

  // Drag state
  dragState: DragState;
  draggedComponentId: string | null;
  draggedComponentType: string | null;
  targetSlotId: string | null;

  // Animation triggers
  lastInstalledSlot: string | null;
  lastErrorSlot: string | null;
  showCelebration: boolean;

  // Actions
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  resetView: () => void;

  setSelectedSlot: (slotId: string | null) => void;
  setHoveredSlot: (slotId: string | null) => void;

  startDrag: (componentId: string, componentType: string) => void;
  setDragOver: (slotId: string | null, isValid: boolean) => void;
  endDrag: () => void;

  triggerInstallAnimation: (slotId: string) => void;
  triggerErrorAnimation: (slotId: string) => void;
  triggerCelebration: () => void;
  clearAnimations: () => void;
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  // Initial view state
  zoom: 1,
  panX: 0,
  panY: 0,

  selectedSlot: null,
  hoveredSlot: null,

  dragState: 'idle',
  draggedComponentId: null,
  draggedComponentType: null,
  targetSlotId: null,

  lastInstalledSlot: null,
  lastErrorSlot: null,
  showCelebration: false,

  // View controls
  setZoom: (zoom) => set({ zoom: Math.max(0.5, Math.min(2, zoom)) }),

  setPan: (x, y) => set({ panX: x, panY: y }),

  resetView: () => set({
    zoom: 1,
    panX: 0,
    panY: 0,
  }),

  // Selection
  setSelectedSlot: (slotId) => set({ selectedSlot: slotId }),

  setHoveredSlot: (slotId) => set({ hoveredSlot: slotId }),

  // Drag handling
  startDrag: (componentId, componentType) => set({
    dragState: 'dragging',
    draggedComponentId: componentId,
    draggedComponentType: componentType,
    targetSlotId: null,
  }),

  setDragOver: (slotId, isValid) => set({
    targetSlotId: slotId,
    dragState: slotId ? (isValid ? 'over-valid' : 'over-invalid') : 'dragging',
  }),

  endDrag: () => set({
    dragState: 'idle',
    draggedComponentId: null,
    draggedComponentType: null,
    targetSlotId: null,
  }),

  // Animation triggers
  triggerInstallAnimation: (slotId) => {
    set({ lastInstalledSlot: slotId, lastErrorSlot: null });
    // Auto-clear after animation
    setTimeout(() => {
      if (get().lastInstalledSlot === slotId) {
        set({ lastInstalledSlot: null });
      }
    }, 500);
  },

  triggerErrorAnimation: (slotId) => {
    set({ lastErrorSlot: slotId, lastInstalledSlot: null });
    // Auto-clear after animation
    setTimeout(() => {
      if (get().lastErrorSlot === slotId) {
        set({ lastErrorSlot: null });
      }
    }, 600);
  },

  triggerCelebration: () => {
    set({ showCelebration: true });
    // Auto-clear celebration
    setTimeout(() => {
      set({ showCelebration: false });
    }, 3000);
  },

  clearAnimations: () => set({
    lastInstalledSlot: null,
    lastErrorSlot: null,
    showCelebration: false,
  }),
}));

// Selector hooks
export const useZoom = () => useCanvasStore(state => state.zoom);
export const usePan = () => useCanvasStore(state => ({ x: state.panX, y: state.panY }));
export const useDragState = () => useCanvasStore(state => ({
  state: state.dragState,
  componentId: state.draggedComponentId,
  componentType: state.draggedComponentType,
  targetSlot: state.targetSlotId,
}));
export const useAnimationTriggers = () => useCanvasStore(state => ({
  installedSlot: state.lastInstalledSlot,
  errorSlot: state.lastErrorSlot,
  showCelebration: state.showCelebration,
}));
