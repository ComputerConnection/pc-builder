'use client';

import { useEffect, useCallback } from 'react';
import { useBuildStore } from '@/lib/stores/buildStore';
import { useCanvasStore } from '@/lib/stores/canvasStore';
import type { ComponentType } from '@/server/schemas';

interface KeyboardShortcutsOptions {
  onCategoryChange?: (category: ComponentType) => void;
  enabled?: boolean;
}

// Category shortcuts (1-8 keys)
const CATEGORY_SHORTCUTS: Record<string, ComponentType> = {
  '1': 'cpu',
  '2': 'motherboard',
  '3': 'gpu',
  '4': 'ram',
  '5': 'storage',
  '6': 'psu',
  '7': 'cooling',
  '8': 'case',
};

export function useKeyboardShortcuts(options: KeyboardShortcutsOptions = {}) {
  const { onCategoryChange, enabled = true } = options;

  const buildStore = useBuildStore();
  const canvasStore = useCanvasStore();

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    // Don't trigger shortcuts when typing in inputs
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return;
    }

    const { key, ctrlKey, metaKey, shiftKey } = event;
    const modKey = ctrlKey || metaKey;

    // Undo: Ctrl+Z
    if (modKey && key === 'z' && !shiftKey) {
      event.preventDefault();
      buildStore.undo();
      return;
    }

    // Redo: Ctrl+Shift+Z or Ctrl+Y
    if ((modKey && shiftKey && key === 'z') || (modKey && key === 'y')) {
      event.preventDefault();
      buildStore.redo();
      return;
    }

    // Clear build: Ctrl+Shift+Delete or Ctrl+Shift+Backspace
    if (modKey && shiftKey && (key === 'Delete' || key === 'Backspace')) {
      event.preventDefault();
      buildStore.clearBuild();
      return;
    }

    // Zoom controls (without modifier keys)
    if (!modKey && !shiftKey) {
      // Zoom in: + or =
      if (key === '+' || key === '=') {
        event.preventDefault();
        canvasStore.setZoom(canvasStore.zoom + 0.1);
        return;
      }

      // Zoom out: -
      if (key === '-') {
        event.preventDefault();
        canvasStore.setZoom(canvasStore.zoom - 0.1);
        return;
      }

      // Reset zoom: 0
      if (key === '0') {
        event.preventDefault();
        canvasStore.resetView();
        return;
      }

      // Category shortcuts: 1-8
      if (CATEGORY_SHORTCUTS[key] && onCategoryChange) {
        event.preventDefault();
        onCategoryChange(CATEGORY_SHORTCUTS[key]);
        return;
      }
    }

    // Escape: Clear selection, cancel drag
    if (key === 'Escape') {
      canvasStore.setSelectedSlot(null);
      canvasStore.endDrag();
      return;
    }
  }, [enabled, buildStore, canvasStore, onCategoryChange]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

// Keyboard shortcuts help text
export const KEYBOARD_SHORTCUTS = [
  { keys: ['Ctrl', 'Z'], description: 'Undo last change' },
  { keys: ['Ctrl', 'Shift', 'Z'], description: 'Redo last change' },
  { keys: ['Ctrl', 'Y'], description: 'Redo last change' },
  { keys: ['1-8'], description: 'Switch component category' },
  { keys: ['+'], description: 'Zoom in' },
  { keys: ['-'], description: 'Zoom out' },
  { keys: ['0'], description: 'Reset zoom' },
  { keys: ['Esc'], description: 'Cancel / Clear selection' },
  { keys: ['Ctrl', 'Shift', 'Del'], description: 'Clear build' },
] as const;
