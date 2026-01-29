'use client';

import { useCallback, useState, useEffect } from 'react';
import {
  DndContext,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';

import { IsometricCanvas } from '@/components/configurator/IsometricCanvas';
import { ComponentSelector } from '@/components/configurator/ComponentSelector';
import { BuildSummary } from '@/components/configurator/BuildSummary';
import { DragOverlay } from '@/components/configurator/DragOverlay';
import { ParticleSystem } from '@/components/feedback/ParticleSystem';
import { Header } from '@/components/layout/Header';
import { PresetsModal } from '@/components/modals/PresetsModal';
import { ShareModal } from '@/components/modals/ShareModal';
import { ErrorBoundary, PanelErrorFallback } from '@/components/ErrorBoundary';
import { useBuildStore, useIsBuildComplete } from '@/lib/stores/buildStore';
import { useCanvasStore } from '@/lib/stores/canvasStore';
import { useCompatibility } from '@/lib/hooks/useCompatibility';
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
import { useBuildUrl } from '@/lib/hooks/useBuildUrl';
import { springs } from '@/lib/utils/animations';
import type { Component, ComponentType } from '@/server/schemas';

export default function BuilderPage() {
  const [activeComponent, setActiveComponent] = useState<Component | null>(null);
  const [mounted, setMounted] = useState(false);
  const [showPresetsModal, setShowPresetsModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ComponentType>('cpu');
  // Mobile panel state: 'components' | 'canvas' | 'summary'
  const [mobilePanel, setMobilePanel] = useState<'components' | 'canvas' | 'summary'>('canvas');

  const buildStore = useBuildStore();
  const canvasStore = useCanvasStore();
  const isComplete = useIsBuildComplete();
  const { isCompatible } = useCompatibility();

  // Enable keyboard shortcuts
  useKeyboardShortcuts({
    onCategoryChange: setSelectedCategory,
    enabled: mounted,
  });

  // Enable build URL loading/sharing
  useBuildUrl();

  // Handle hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Trigger celebration when build is complete and compatible
  useEffect(() => {
    if (isComplete && isCompatible) {
      canvasStore.triggerCelebration();
    }
  }, [isComplete, isCompatible]);

  // Configure drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Handle drag start
  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const component = active.data.current?.component as Component | undefined;

    if (component) {
      setActiveComponent(component);
      canvasStore.startDrag(component.id, component.type);
    }
  }, [canvasStore]);

  // Handle drag over
  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { over, active } = event;

    if (!over || !active) {
      canvasStore.setDragOver(null, false);
      return;
    }

    const slotType = over.data.current?.type as ComponentType | undefined;
    const componentType = active.data.current?.component?.type as ComponentType | undefined;

    if (slotType && componentType) {
      const isValid = slotType === componentType;
      canvasStore.setDragOver(over.id as string, isValid);
    }
  }, [canvasStore]);

  // Handle drag end
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;

    setActiveComponent(null);
    canvasStore.endDrag();

    if (!over) return;

    const component = active.data.current?.component as Component | undefined;
    const slotType = over.data.current?.type as ComponentType | undefined;
    const slotId = over.id as string;

    if (!component || !slotType) return;

    // Check if drop is valid
    if (component.type !== slotType) {
      // Invalid drop - trigger error animation
      canvasStore.triggerErrorAnimation(slotId);
      return;
    }

    // Valid drop - add component to build
    if (component.type === 'ram' || component.type === 'storage') {
      buildStore.addMultiComponent(component.type, component.id);
    } else {
      buildStore.setComponent(component.type, component.id);
    }

    // Trigger success animation
    canvasStore.triggerInstallAnimation(slotId);
  }, [buildStore, canvasStore]);

  if (!mounted) {
    // Loading state during hydration
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950">
        <motion.div
          className="flex flex-col items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <span className="text-slate-400">Loading PC Builder...</span>
        </motion.div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col h-screen overflow-hidden bg-slate-950">
        {/* Header */}
        <Header
          onOpenPresets={() => setShowPresetsModal(true)}
          onExportBuild={() => setShowShareModal(true)}
        />

        {/* Mobile Navigation */}
        <div className="flex lg:hidden border-b border-slate-800 bg-slate-900/50">
          <button
            onClick={() => setMobilePanel('components')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              mobilePanel === 'components'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-white'
            }`}
            aria-label="Show component selector"
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              Components
            </span>
          </button>
          <button
            onClick={() => setMobilePanel('canvas')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              mobilePanel === 'canvas'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-white'
            }`}
            aria-label="Show build canvas"
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
              </svg>
              Build
            </span>
          </button>
          <button
            onClick={() => setMobilePanel('summary')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              mobilePanel === 'summary'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-white'
            }`}
            aria-label="Show build summary"
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Summary
            </span>
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Component Selector */}
        <motion.div
          className={`w-full lg:w-80 flex-shrink-0 h-full ${
            mobilePanel === 'components' ? 'block' : 'hidden lg:block'
          }`}
          initial={{ x: -320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ ...springs.gentle, delay: 0.1 }}
        >
          <ErrorBoundary fallback={<PanelErrorFallback title="Component Selector" />}>
            <ComponentSelector
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
          </ErrorBoundary>
        </motion.div>

        {/* Center - Canvas */}
        <motion.div
          className={`flex-1 relative ${
            mobilePanel === 'canvas' ? 'block' : 'hidden lg:block'
          }`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...springs.gentle, delay: 0.2 }}
        >
          <ErrorBoundary fallback={<PanelErrorFallback title="Build Canvas" />}>
            <IsometricCanvas />

          {/* Particle effects layer */}
          <ParticleSystem />

          {/* Build complete celebration overlay */}
          <AnimatePresence>
            {canvasStore.showCelebration && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-transparent bg-clip-text"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  transition={springs.superBouncy}
                >
                  <h1 className="text-4xl md:text-6xl font-bold">Build Complete!</h1>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Instructions overlay (shown when empty) */}
          <AnimatePresence>
            {!buildStore.hasComponent('cpu') && !buildStore.hasComponent('gpu') && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center pointer-events-none p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="bg-slate-800/80 backdrop-blur-sm rounded-xl p-4 md:p-6 max-w-md text-center">
                  <h2 className="text-lg md:text-xl font-semibold text-white mb-2">
                    Welcome to PC Builder
                  </h2>
                  <p className="text-sm md:text-base text-slate-400 mb-4">
                    <span className="hidden md:inline">Drag components from the left panel and drop them onto the slots in the case visualization.</span>
                    <span className="md:hidden">Select components from the Components tab and add them to your build.</span>
                  </p>
                  <div className="flex justify-center gap-3 md:gap-4 text-xs md:text-sm text-slate-500">
                    <div className="flex items-center gap-1 md:gap-2">
                      <span className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-green-500" />
                      <span>Compatible</span>
                    </div>
                    <div className="flex items-center gap-1 md:gap-2">
                      <span className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-yellow-500" />
                      <span>Warning</span>
                    </div>
                    <div className="flex items-center gap-1 md:gap-2">
                      <span className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-red-500" />
                      <span>Error</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </ErrorBoundary>
        </motion.div>

        {/* Right Panel - Build Summary */}
        <motion.div
          className={`w-full lg:w-80 flex-shrink-0 h-full ${
            mobilePanel === 'summary' ? 'block' : 'hidden lg:block'
          }`}
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ ...springs.gentle, delay: 0.1 }}
        >
          <ErrorBoundary fallback={<PanelErrorFallback title="Build Summary" />}>
            <BuildSummary />
          </ErrorBoundary>
        </motion.div>
        </div>
      </div>

      {/* Drag overlay */}
      <DragOverlay activeComponent={activeComponent} />

      {/* Modals */}
      <PresetsModal isOpen={showPresetsModal} onClose={() => setShowPresetsModal(false)} />
      <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} />
    </DndContext>
  );
}
