'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ComponentType } from '@/server/schemas';

// Snapshot of component state for undo/redo
interface BuildSnapshot {
  cpu: string | null;
  gpu: string | null;
  motherboard: string | null;
  ram: string[];
  storage: string[];
  psu: string | null;
  case: string | null;
  cooling: string | null;
}

const MAX_HISTORY_SIZE = 50;

export interface BuildState {
  // Component selections (by ID)
  cpu: string | null;
  gpu: string | null;
  motherboard: string | null;
  ram: string[];
  storage: string[];
  psu: string | null;
  case: string | null;
  cooling: string | null;

  // Build metadata
  buildId: string;
  buildName: string;

  // Undo/Redo history - using past/future stacks
  past: BuildSnapshot[];
  future: BuildSnapshot[];

  // Actions
  setComponent: (type: ComponentType, componentId: string | null) => void;
  addMultiComponent: (type: 'ram' | 'storage', componentId: string) => void;
  removeMultiComponent: (type: 'ram' | 'storage', componentId: string) => void;
  clearBuild: () => void;
  setBuildName: (name: string) => void;
  getComponentIds: () => {
    cpu?: string;
    gpu?: string;
    motherboard?: string;
    ram?: string[];
    storage?: string[];
    psu?: string;
    case?: string;
    cooling?: string;
  };
  getSelectedComponentIds: () => string[];
  hasComponent: (type: ComponentType) => boolean;
  isComplete: () => boolean;

  // Undo/Redo actions
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const generateBuildId = () => `build-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// Helper to create a snapshot of the current build state
const createSnapshot = (state: BuildState): BuildSnapshot => ({
  cpu: state.cpu,
  gpu: state.gpu,
  motherboard: state.motherboard,
  ram: [...state.ram],
  storage: [...state.storage],
  psu: state.psu,
  case: state.case,
  cooling: state.cooling,
});

// Helper to push current state to past before making changes
const pushToPast = (get: () => BuildState, set: (state: Partial<BuildState>) => void) => {
  const state = get();
  const snapshot = createSnapshot(state);

  // Add to past stack, clear future (new changes invalidate redo)
  const newPast = [...state.past, snapshot];

  // Limit history size
  while (newPast.length > MAX_HISTORY_SIZE) {
    newPast.shift();
  }

  set({
    past: newPast,
    future: [], // Clear redo stack when making new changes
  });
};

export const useBuildStore = create<BuildState>()(
  persist(
    (set, get) => ({
      // Initial state
      cpu: null,
      gpu: null,
      motherboard: null,
      ram: [],
      storage: [],
      psu: null,
      case: null,
      cooling: null,
      buildId: generateBuildId(),
      buildName: 'My Custom Build',

      // Undo/Redo history
      past: [],
      future: [],

      // Set a single component
      setComponent: (type, componentId) => {
        pushToPast(get, set);
        if (type === 'ram' || type === 'storage') {
          // For multi-slot components, replace all with single
          set({ [type]: componentId ? [componentId] : [] });
        } else {
          set({ [type]: componentId });
        }
      },

      // Add to multi-component slots
      addMultiComponent: (type, componentId) => {
        const current = get()[type];
        if (!current.includes(componentId)) {
          pushToPast(get, set);
          set({ [type]: [...current, componentId] });
        }
      },

      // Remove from multi-component slots
      removeMultiComponent: (type, componentId) => {
        const current = get()[type];
        if (current.includes(componentId)) {
          pushToPast(get, set);
          set({ [type]: current.filter(id => id !== componentId) });
        }
      },

      // Clear entire build
      clearBuild: () => {
        pushToPast(get, set);
        set({
          cpu: null,
          gpu: null,
          motherboard: null,
          ram: [],
          storage: [],
          psu: null,
          case: null,
          cooling: null,
          buildId: generateBuildId(),
          buildName: 'My Custom Build',
          past: [],
          future: [],
        });
      },

      setBuildName: (name) => set({ buildName: name }),

      // Undo: move current state to future, restore from past
      undo: () => {
        const state = get();
        if (state.past.length === 0) return;

        const previousState = state.past[state.past.length - 1];
        const currentSnapshot = createSnapshot(state);

        set({
          ...previousState,
          past: state.past.slice(0, -1),
          future: [currentSnapshot, ...state.future],
        });
      },

      // Redo: move current state to past, restore from future
      redo: () => {
        const state = get();
        if (state.future.length === 0) return;

        const nextState = state.future[0];
        const currentSnapshot = createSnapshot(state);

        set({
          ...nextState,
          past: [...state.past, currentSnapshot],
          future: state.future.slice(1),
        });
      },

      canUndo: () => get().past.length > 0,
      canRedo: () => get().future.length > 0,

      // Get component IDs for API calls
      getComponentIds: () => {
        const state = get();
        const ids: ReturnType<BuildState['getComponentIds']> = {};

        if (state.cpu) ids.cpu = state.cpu;
        if (state.gpu) ids.gpu = state.gpu;
        if (state.motherboard) ids.motherboard = state.motherboard;
        if (state.ram.length > 0) ids.ram = state.ram;
        if (state.storage.length > 0) ids.storage = state.storage;
        if (state.psu) ids.psu = state.psu;
        if (state.case) ids.case = state.case;
        if (state.cooling) ids.cooling = state.cooling;

        return ids;
      },

      // Get flat list of all selected component IDs
      getSelectedComponentIds: () => {
        const state = get();
        const ids: string[] = [];

        if (state.cpu) ids.push(state.cpu);
        if (state.gpu) ids.push(state.gpu);
        if (state.motherboard) ids.push(state.motherboard);
        ids.push(...state.ram);
        ids.push(...state.storage);
        if (state.psu) ids.push(state.psu);
        if (state.case) ids.push(state.case);
        if (state.cooling) ids.push(state.cooling);

        return ids;
      },

      hasComponent: (type) => {
        const state = get();
        if (type === 'ram' || type === 'storage') {
          return state[type].length > 0;
        }
        return state[type] !== null;
      },

      isComplete: () => {
        const state = get();
        return !!(
          state.cpu &&
          state.gpu &&
          state.motherboard &&
          state.ram.length > 0 &&
          state.storage.length > 0 &&
          state.psu &&
          state.case &&
          state.cooling
        );
      },
    }),
    {
      name: 'pc-build-storage',
      // Don't persist undo/redo history
      partialize: (state) => ({
        cpu: state.cpu,
        gpu: state.gpu,
        motherboard: state.motherboard,
        ram: state.ram,
        storage: state.storage,
        psu: state.psu,
        case: state.case,
        cooling: state.cooling,
        buildId: state.buildId,
        buildName: state.buildName,
      }),
    }
  )
);

// Selector hooks for specific components
export const useSelectedCpu = () => useBuildStore(state => state.cpu);
export const useSelectedGpu = () => useBuildStore(state => state.gpu);
export const useSelectedMotherboard = () => useBuildStore(state => state.motherboard);
export const useSelectedRam = () => useBuildStore(state => state.ram);
export const useSelectedStorage = () => useBuildStore(state => state.storage);
export const useSelectedPsu = () => useBuildStore(state => state.psu);
export const useSelectedCase = () => useBuildStore(state => state.case);
export const useSelectedCooling = () => useBuildStore(state => state.cooling);

// Inline computation to avoid calling isComplete() which creates new objects
export const useIsBuildComplete = () => useBuildStore(state =>
  !!(state.cpu && state.gpu && state.motherboard && state.ram.length > 0 &&
     state.storage.length > 0 && state.psu && state.case && state.cooling)
);

// Undo/Redo hooks
export const useCanUndo = () => useBuildStore(state => state.past.length > 0);
export const useCanRedo = () => useBuildStore(state => state.future.length > 0);
