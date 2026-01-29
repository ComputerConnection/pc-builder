import { describe, it, expect, beforeEach } from 'vitest';
import { useBuildStore, useIsBuildComplete, useCanUndo, useCanRedo } from '../buildStore';
import { act, renderHook } from '@testing-library/react';

describe('Build Store', () => {
  beforeEach(() => {
    // Reset store before each test
    act(() => {
      useBuildStore.getState().clearBuild();
    });
  });

  describe('setComponent', () => {
    it('should set a single component', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
      });

      expect(useBuildStore.getState().cpu).toBe('cpu-1');
    });

    it('should replace existing component', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('cpu', 'cpu-2');
      });

      expect(useBuildStore.getState().cpu).toBe('cpu-2');
    });

    it('should clear component when set to null', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('cpu', null);
      });

      expect(useBuildStore.getState().cpu).toBeNull();
    });

    it('should handle RAM as array (single item)', () => {
      act(() => {
        useBuildStore.getState().setComponent('ram', 'ram-1');
      });

      expect(useBuildStore.getState().ram).toEqual(['ram-1']);
    });

    it('should handle storage as array (single item)', () => {
      act(() => {
        useBuildStore.getState().setComponent('storage', 'storage-1');
      });

      expect(useBuildStore.getState().storage).toEqual(['storage-1']);
    });
  });

  describe('addMultiComponent', () => {
    it('should add RAM to array', () => {
      act(() => {
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-2');
      });

      expect(useBuildStore.getState().ram).toEqual(['ram-1', 'ram-2']);
    });

    it('should not add duplicate RAM', () => {
      act(() => {
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
      });

      expect(useBuildStore.getState().ram).toEqual(['ram-1']);
    });

    it('should add storage to array', () => {
      act(() => {
        useBuildStore.getState().addMultiComponent('storage', 'ssd-1');
        useBuildStore.getState().addMultiComponent('storage', 'hdd-1');
      });

      expect(useBuildStore.getState().storage).toEqual(['ssd-1', 'hdd-1']);
    });
  });

  describe('removeMultiComponent', () => {
    it('should remove RAM from array', () => {
      act(() => {
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-2');
        useBuildStore.getState().removeMultiComponent('ram', 'ram-1');
      });

      expect(useBuildStore.getState().ram).toEqual(['ram-2']);
    });

    it('should handle removing non-existent item', () => {
      act(() => {
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().removeMultiComponent('ram', 'ram-999');
      });

      expect(useBuildStore.getState().ram).toEqual(['ram-1']);
    });
  });

  describe('clearBuild', () => {
    it('should reset all components to initial state', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().clearBuild();
      });

      const state = useBuildStore.getState();
      expect(state.cpu).toBeNull();
      expect(state.gpu).toBeNull();
      expect(state.motherboard).toBeNull();
      expect(state.ram).toEqual([]);
      expect(state.storage).toEqual([]);
      expect(state.psu).toBeNull();
      expect(state.case).toBeNull();
      expect(state.cooling).toBeNull();
    });

    it('should generate new build ID', () => {
      const oldId = useBuildStore.getState().buildId;

      act(() => {
        useBuildStore.getState().clearBuild();
      });

      expect(useBuildStore.getState().buildId).not.toBe(oldId);
    });

    it('should reset build name', () => {
      act(() => {
        useBuildStore.getState().setBuildName('Custom Build');
        useBuildStore.getState().clearBuild();
      });

      expect(useBuildStore.getState().buildName).toBe('My Custom Build');
    });
  });

  describe('setBuildName', () => {
    it('should update build name', () => {
      act(() => {
        useBuildStore.getState().setBuildName('Gaming Beast');
      });

      expect(useBuildStore.getState().buildName).toBe('Gaming Beast');
    });
  });

  describe('getComponentIds', () => {
    it('should return object with only selected component IDs', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
      });

      const ids = useBuildStore.getState().getComponentIds();

      expect(ids).toEqual({
        cpu: 'cpu-1',
        gpu: 'gpu-1',
        ram: ['ram-1'],
      });
      expect(ids.motherboard).toBeUndefined();
    });

    it('should return empty object when no components selected', () => {
      const ids = useBuildStore.getState().getComponentIds();

      expect(ids).toEqual({});
    });
  });

  describe('getSelectedComponentIds', () => {
    it('should return flat array of all component IDs', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-2');
      });

      const ids = useBuildStore.getState().getSelectedComponentIds();

      expect(ids).toContain('cpu-1');
      expect(ids).toContain('gpu-1');
      expect(ids).toContain('ram-1');
      expect(ids).toContain('ram-2');
      expect(ids).toHaveLength(4);
    });
  });

  describe('hasComponent', () => {
    it('should return true for selected single components', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
      });

      expect(useBuildStore.getState().hasComponent('cpu')).toBe(true);
      expect(useBuildStore.getState().hasComponent('gpu')).toBe(false);
    });

    it('should return true for non-empty RAM array', () => {
      act(() => {
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
      });

      expect(useBuildStore.getState().hasComponent('ram')).toBe(true);
    });

    it('should return false for empty RAM array', () => {
      expect(useBuildStore.getState().hasComponent('ram')).toBe(false);
    });
  });

  describe('isComplete', () => {
    it('should return false when components are missing', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
      });

      expect(useBuildStore.getState().isComplete()).toBe(false);
    });

    it('should return true when all components are selected', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().setComponent('motherboard', 'mb-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().addMultiComponent('storage', 'ssd-1');
        useBuildStore.getState().setComponent('psu', 'psu-1');
        useBuildStore.getState().setComponent('case', 'case-1');
        useBuildStore.getState().setComponent('cooling', 'cooling-1');
      });

      expect(useBuildStore.getState().isComplete()).toBe(true);
    });
  });

  describe('useIsBuildComplete hook', () => {
    it('should return reactive build completion status', () => {
      const { result } = renderHook(() => useIsBuildComplete());

      expect(result.current).toBe(false);

      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().setComponent('motherboard', 'mb-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().addMultiComponent('storage', 'ssd-1');
        useBuildStore.getState().setComponent('psu', 'psu-1');
        useBuildStore.getState().setComponent('case', 'case-1');
        useBuildStore.getState().setComponent('cooling', 'cooling-1');
      });

      expect(result.current).toBe(true);
    });
  });

  describe('Undo/Redo', () => {
    it('should undo the last component change', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
      });

      expect(useBuildStore.getState().cpu).toBe('cpu-1');

      act(() => {
        useBuildStore.getState().undo();
      });

      expect(useBuildStore.getState().cpu).toBeNull();
    });

    it('should redo an undone change', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().undo();
      });

      expect(useBuildStore.getState().cpu).toBeNull();

      act(() => {
        useBuildStore.getState().redo();
      });

      expect(useBuildStore.getState().cpu).toBe('cpu-1');
    });

    it('should track multiple changes for undo', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().setComponent('motherboard', 'mb-1');
      });

      expect(useBuildStore.getState().motherboard).toBe('mb-1');

      act(() => {
        useBuildStore.getState().undo();
      });

      expect(useBuildStore.getState().motherboard).toBeNull();
      expect(useBuildStore.getState().gpu).toBe('gpu-1');

      act(() => {
        useBuildStore.getState().undo();
      });

      expect(useBuildStore.getState().gpu).toBeNull();
      expect(useBuildStore.getState().cpu).toBe('cpu-1');
    });

    it('should report canUndo correctly', () => {
      expect(useBuildStore.getState().canUndo()).toBe(false);

      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
      });

      expect(useBuildStore.getState().canUndo()).toBe(true);

      act(() => {
        useBuildStore.getState().undo();
      });

      expect(useBuildStore.getState().canUndo()).toBe(false);
    });

    it('should report canRedo correctly', () => {
      expect(useBuildStore.getState().canRedo()).toBe(false);

      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
      });

      expect(useBuildStore.getState().canRedo()).toBe(false);

      act(() => {
        useBuildStore.getState().undo();
      });

      expect(useBuildStore.getState().canRedo()).toBe(true);

      act(() => {
        useBuildStore.getState().redo();
      });

      expect(useBuildStore.getState().canRedo()).toBe(false);
    });

    it('should clear redo history when making a new change after undo', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().undo();
      });

      expect(useBuildStore.getState().canRedo()).toBe(true);

      act(() => {
        useBuildStore.getState().setComponent('motherboard', 'mb-1');
      });

      // Redo should no longer be available since we made a new change
      expect(useBuildStore.getState().canRedo()).toBe(false);
    });

    it('should work with useCanUndo and useCanRedo hooks', () => {
      const { result: undoResult } = renderHook(() => useCanUndo());
      const { result: redoResult } = renderHook(() => useCanRedo());

      expect(undoResult.current).toBe(false);
      expect(redoResult.current).toBe(false);

      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
      });

      expect(undoResult.current).toBe(true);
      expect(redoResult.current).toBe(false);

      act(() => {
        useBuildStore.getState().undo();
      });

      expect(undoResult.current).toBe(false);
      expect(redoResult.current).toBe(true);
    });

    it('should clear history on clearBuild', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
      });

      expect(useBuildStore.getState().canUndo()).toBe(true);

      act(() => {
        useBuildStore.getState().clearBuild();
      });

      expect(useBuildStore.getState().canUndo()).toBe(false);
      expect(useBuildStore.getState().canRedo()).toBe(false);
    });
  });
});
