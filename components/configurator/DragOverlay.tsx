'use client';

import { DragOverlay as DndKitDragOverlay } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { springs, getGlowColor } from '@/lib/utils/animations';
import type { Component } from '@/server/schemas';

interface DragOverlayProps {
  activeComponent: Component | null;
}

export function DragOverlay({ activeComponent }: DragOverlayProps) {
  if (!activeComponent) {
    return null;
  }

  const glowColor = getGlowColor(activeComponent.type);

  return (
    <DndKitDragOverlay dropAnimation={null}>
      <motion.div
        className="relative rounded-xl overflow-hidden bg-slate-800/95 backdrop-blur-md border border-slate-600 shadow-2xl"
        initial={{ scale: 0.95, opacity: 0.8 }}
        animate={{ scale: 1.1, opacity: 1 }}
        transition={springs.bouncy}
        style={{
          width: 280,
          boxShadow: `0 25px 50px -12px ${glowColor}, 0 0 40px ${glowColor}`,
        }}
      >
        {/* Glow effect */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 70%)`,
          }}
        />

        <div className="p-4 space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-2xl">
              {activeComponent.type === 'cpu' && '💻'}
              {activeComponent.type === 'gpu' && '🎮'}
              {activeComponent.type === 'motherboard' && '🔌'}
              {activeComponent.type === 'ram' && '🧠'}
              {activeComponent.type === 'storage' && '💾'}
              {activeComponent.type === 'psu' && '⚡'}
              {activeComponent.type === 'cooling' && '❄️'}
              {activeComponent.type === 'case' && '🖥️'}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-400 uppercase tracking-wider">
                {activeComponent.brand}
              </p>
              <p className="font-medium text-white truncate">
                {activeComponent.model}
              </p>
            </div>
          </div>
          <p className="text-lg font-semibold text-white">
            ${activeComponent.price}
          </p>
        </div>

        {/* Drag indicator */}
        <motion.div
          className="absolute -bottom-1 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="text-slate-400"
          >
            <path
              d="M12 16l-4-4h8l-4 4z"
              fill="currentColor"
            />
          </svg>
        </motion.div>
      </motion.div>
    </DndKitDragOverlay>
  );
}

// Ghost preview shown at drop target
export function GhostPreview({
  type,
  isValid,
}: {
  type: string;
  isValid: boolean;
}) {
  const glowColor = isValid ? getGlowColor(type) : 'rgba(239, 68, 68, 0.5)';

  return (
    <motion.div
      className={`
        absolute inset-0 rounded-lg
        ${isValid ? 'border-2 border-dashed border-blue-500/50' : 'border-2 border-dashed border-red-500/50'}
      `}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      style={{
        boxShadow: `inset 0 0 30px ${glowColor}`,
      }}
    >
      <motion.div
        className="absolute inset-0"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        style={{
          background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 70%)`,
        }}
      />
    </motion.div>
  );
}
