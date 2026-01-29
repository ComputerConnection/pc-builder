import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useCanvasStore } from '../canvasStore';
import { act } from '@testing-library/react';

describe('Canvas Store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Reset store to initial state
    act(() => {
      useCanvasStore.setState({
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
      });
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('View Controls', () => {
    describe('setZoom', () => {
      it('should set zoom level', () => {
        act(() => {
          useCanvasStore.getState().setZoom(1.5);
        });

        expect(useCanvasStore.getState().zoom).toBe(1.5);
      });

      it('should clamp zoom to minimum of 0.5', () => {
        act(() => {
          useCanvasStore.getState().setZoom(0.1);
        });

        expect(useCanvasStore.getState().zoom).toBe(0.5);
      });

      it('should clamp zoom to maximum of 2', () => {
        act(() => {
          useCanvasStore.getState().setZoom(3);
        });

        expect(useCanvasStore.getState().zoom).toBe(2);
      });
    });

    describe('setPan', () => {
      it('should set pan coordinates', () => {
        act(() => {
          useCanvasStore.getState().setPan(100, 50);
        });

        expect(useCanvasStore.getState().panX).toBe(100);
        expect(useCanvasStore.getState().panY).toBe(50);
      });
    });

    describe('resetView', () => {
      it('should reset zoom and pan to default', () => {
        act(() => {
          useCanvasStore.getState().setZoom(1.5);
          useCanvasStore.getState().setPan(100, 50);
          useCanvasStore.getState().resetView();
        });

        expect(useCanvasStore.getState().zoom).toBe(1);
        expect(useCanvasStore.getState().panX).toBe(0);
        expect(useCanvasStore.getState().panY).toBe(0);
      });
    });
  });

  describe('Selection', () => {
    describe('setSelectedSlot', () => {
      it('should set selected slot', () => {
        act(() => {
          useCanvasStore.getState().setSelectedSlot('cpu-slot');
        });

        expect(useCanvasStore.getState().selectedSlot).toBe('cpu-slot');
      });

      it('should clear selected slot when set to null', () => {
        act(() => {
          useCanvasStore.getState().setSelectedSlot('cpu-slot');
          useCanvasStore.getState().setSelectedSlot(null);
        });

        expect(useCanvasStore.getState().selectedSlot).toBeNull();
      });
    });

    describe('setHoveredSlot', () => {
      it('should set hovered slot', () => {
        act(() => {
          useCanvasStore.getState().setHoveredSlot('gpu-slot');
        });

        expect(useCanvasStore.getState().hoveredSlot).toBe('gpu-slot');
      });
    });
  });

  describe('Drag Handling', () => {
    describe('startDrag', () => {
      it('should set drag state and component info', () => {
        act(() => {
          useCanvasStore.getState().startDrag('cpu-1', 'cpu');
        });

        const state = useCanvasStore.getState();
        expect(state.dragState).toBe('dragging');
        expect(state.draggedComponentId).toBe('cpu-1');
        expect(state.draggedComponentType).toBe('cpu');
        expect(state.targetSlotId).toBeNull();
      });
    });

    describe('setDragOver', () => {
      it('should set valid drag over state', () => {
        act(() => {
          useCanvasStore.getState().startDrag('cpu-1', 'cpu');
          useCanvasStore.getState().setDragOver('cpu-slot', true);
        });

        const state = useCanvasStore.getState();
        expect(state.dragState).toBe('over-valid');
        expect(state.targetSlotId).toBe('cpu-slot');
      });

      it('should set invalid drag over state', () => {
        act(() => {
          useCanvasStore.getState().startDrag('cpu-1', 'cpu');
          useCanvasStore.getState().setDragOver('gpu-slot', false);
        });

        const state = useCanvasStore.getState();
        expect(state.dragState).toBe('over-invalid');
        expect(state.targetSlotId).toBe('gpu-slot');
      });

      it('should return to dragging state when leaving slot', () => {
        act(() => {
          useCanvasStore.getState().startDrag('cpu-1', 'cpu');
          useCanvasStore.getState().setDragOver('cpu-slot', true);
          useCanvasStore.getState().setDragOver(null, false);
        });

        const state = useCanvasStore.getState();
        expect(state.dragState).toBe('dragging');
        expect(state.targetSlotId).toBeNull();
      });
    });

    describe('endDrag', () => {
      it('should reset all drag state', () => {
        act(() => {
          useCanvasStore.getState().startDrag('cpu-1', 'cpu');
          useCanvasStore.getState().setDragOver('cpu-slot', true);
          useCanvasStore.getState().endDrag();
        });

        const state = useCanvasStore.getState();
        expect(state.dragState).toBe('idle');
        expect(state.draggedComponentId).toBeNull();
        expect(state.draggedComponentType).toBeNull();
        expect(state.targetSlotId).toBeNull();
      });
    });
  });

  describe('Animation Triggers', () => {
    describe('triggerInstallAnimation', () => {
      it('should set lastInstalledSlot and clear error', () => {
        act(() => {
          useCanvasStore.getState().triggerInstallAnimation('cpu-slot');
        });

        const state = useCanvasStore.getState();
        expect(state.lastInstalledSlot).toBe('cpu-slot');
        expect(state.lastErrorSlot).toBeNull();
      });

      it('should auto-clear after 500ms', () => {
        act(() => {
          useCanvasStore.getState().triggerInstallAnimation('cpu-slot');
        });

        expect(useCanvasStore.getState().lastInstalledSlot).toBe('cpu-slot');

        act(() => {
          vi.advanceTimersByTime(500);
        });

        expect(useCanvasStore.getState().lastInstalledSlot).toBeNull();
      });
    });

    describe('triggerErrorAnimation', () => {
      it('should set lastErrorSlot and clear installed', () => {
        act(() => {
          useCanvasStore.getState().triggerErrorAnimation('gpu-slot');
        });

        const state = useCanvasStore.getState();
        expect(state.lastErrorSlot).toBe('gpu-slot');
        expect(state.lastInstalledSlot).toBeNull();
      });

      it('should auto-clear after 600ms', () => {
        act(() => {
          useCanvasStore.getState().triggerErrorAnimation('gpu-slot');
        });

        expect(useCanvasStore.getState().lastErrorSlot).toBe('gpu-slot');

        act(() => {
          vi.advanceTimersByTime(600);
        });

        expect(useCanvasStore.getState().lastErrorSlot).toBeNull();
      });
    });

    describe('triggerCelebration', () => {
      it('should show celebration', () => {
        act(() => {
          useCanvasStore.getState().triggerCelebration();
        });

        expect(useCanvasStore.getState().showCelebration).toBe(true);
      });

      it('should auto-clear after 3000ms', () => {
        act(() => {
          useCanvasStore.getState().triggerCelebration();
        });

        expect(useCanvasStore.getState().showCelebration).toBe(true);

        act(() => {
          vi.advanceTimersByTime(3000);
        });

        expect(useCanvasStore.getState().showCelebration).toBe(false);
      });
    });

    describe('clearAnimations', () => {
      it('should clear all animation state', () => {
        act(() => {
          useCanvasStore.getState().triggerInstallAnimation('slot-1');
          useCanvasStore.getState().triggerCelebration();
          useCanvasStore.getState().clearAnimations();
        });

        const state = useCanvasStore.getState();
        expect(state.lastInstalledSlot).toBeNull();
        expect(state.lastErrorSlot).toBeNull();
        expect(state.showCelebration).toBe(false);
      });
    });
  });
});
