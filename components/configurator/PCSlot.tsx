'use client';

import { memo, useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { springs, slotVariants, snapVariants, shakeVariants, getGlowColor } from '@/lib/utils/animations';
import { useCanvasStore } from '@/lib/stores/canvasStore';
import { useBuildStore } from '@/lib/stores/buildStore';
import { useComponent } from '@/lib/hooks/useComponents';
import { useComponentCompatibility } from '@/lib/hooks/useCompatibility';
import { GhostPreview } from './DragOverlay';
import type { ComponentType } from '@/server/schemas';

interface PCSlotProps {
  id: string;
  type: ComponentType;
  label: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

const slotLabels: Record<ComponentType, string> = {
  cpu: 'CPU',
  gpu: 'Graphics Card',
  motherboard: 'Motherboard',
  ram: 'Memory',
  storage: 'Storage',
  psu: 'Power Supply',
  cooling: 'CPU Cooler',
  case: 'Case',
};

const slotIcons: Record<ComponentType, string> = {
  cpu: '💻',
  gpu: '🎮',
  motherboard: '🔌',
  ram: '🧠',
  storage: '💾',
  psu: '⚡',
  cooling: '❄️',
  case: '🖥️',
};

function PCSlotInner({ id, type, label, position, size }: PCSlotProps) {
  const { isOver, setNodeRef, active } = useDroppable({
    id,
    data: { type, slotId: id },
  });

  // Use granular selectors to prevent unnecessary re-renders
  const draggedType = useCanvasStore((state) => state.draggedComponentType);
  const lastInstalledSlot = useCanvasStore((state) => state.lastInstalledSlot);
  const lastErrorSlot = useCanvasStore((state) => state.lastErrorSlot);

  // Only subscribe to the specific slot type we need
  const selectedComponentId = useBuildStore((state) =>
    type === 'ram' || type === 'storage'
      ? state[type][0] // Get first item for multi-slot types
      : state[type]
  );

  const { component: selectedComponent } = useComponent(selectedComponentId);
  const { status: compatibilityStatus, issues } = useComponentCompatibility(selectedComponentId || '');

  const isValidDrop = isOver && draggedType === type;
  const isInvalidDrop = isOver && draggedType !== type;
  const hasComponent = !!selectedComponent;
  const showInstallAnimation = lastInstalledSlot === id;
  const showErrorAnimation = lastErrorSlot === id;

  // Memoize slot state calculation
  const slotState = useMemo(() => {
    if (isValidDrop) return 'highlighted';
    if (isInvalidDrop) return 'invalid';
    if (hasComponent) return 'filled';
    return 'idle';
  }, [isValidDrop, isInvalidDrop, hasComponent]);

  const glowColor = useMemo(() => getGlowColor(type), [type]);

  return (
    <motion.div
      ref={setNodeRef}
      className="absolute"
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
      }}
      variants={slotVariants}
      initial="idle"
      animate={slotState}
      role="region"
      aria-label={`${slotLabels[type]} slot${hasComponent ? `: ${selectedComponent?.brand} ${selectedComponent?.model}` : ' - empty, drag a component here'}`}
      aria-dropeffect={isOver ? 'move' : 'none'}
    >
      {/* Slot background */}
      <motion.div
        className={`
          w-full h-full rounded-lg
          border-2 border-dashed
          transition-colors duration-200
          ${hasComponent ? 'bg-slate-800/60' : 'bg-slate-900/40'}
          ${isValidDrop ? 'border-blue-500' : isInvalidDrop ? 'border-red-500' : hasComponent ? 'border-slate-600' : 'border-slate-700/50'}
        `}
        variants={showErrorAnimation ? shakeVariants : undefined}
        animate={showErrorAnimation ? 'shake' : undefined}
      >
        {/* Empty slot content */}
        {!hasComponent && !isOver && (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-2">
            <span className="text-2xl opacity-50">{slotIcons[type]}</span>
            <span className="text-xs font-medium uppercase tracking-wider">
              {label}
            </span>
          </div>
        )}

        {/* Ghost preview on drag over */}
        <AnimatePresence>
          {isOver && active && (
            <GhostPreview type={type} isValid={isValidDrop} />
          )}
        </AnimatePresence>

        {/* Installed component */}
        <AnimatePresence>
          {hasComponent && selectedComponent && (
            <motion.div
              className="absolute inset-2 rounded-md bg-slate-700/80 backdrop-blur-sm p-3 overflow-hidden"
              variants={snapVariants}
              initial="initial"
              animate={showInstallAnimation ? 'animate' : 'initial'}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              {/* Glow on install */}
              {showInstallAnimation && (
                <motion.div
                  className="absolute inset-0 pointer-events-none"
                  initial={{ opacity: 0.8 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  style={{
                    background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 70%)`,
                  }}
                />
              )}

              {/* Component info */}
              <div className="flex items-start gap-2 h-full">
                <span className="text-xl">{slotIcons[type]}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-400 truncate">
                    {selectedComponent.brand}
                  </p>
                  <p className="text-sm font-medium text-white truncate">
                    {selectedComponent.model}
                  </p>
                  {size.height > 80 && (
                    <p className="text-xs text-slate-500 mt-1">
                      ${selectedComponent.price}
                    </p>
                  )}
                </div>

                {/* Compatibility indicator */}
                {compatibilityStatus !== 'ok' && (
                  <motion.div
                    className={`
                      w-2 h-2 rounded-full flex-shrink-0
                      ${compatibilityStatus === 'error' ? 'bg-red-500' : 'bg-yellow-500'}
                    `}
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
              </div>

              {/* Compatibility issues tooltip trigger */}
              {issues.length > 0 && (
                <div className="absolute bottom-1 right-1">
                  <motion.button
                    className="text-xs px-2 py-0.5 rounded bg-slate-600/50 text-slate-400 hover:text-white"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    aria-label={`View ${issues.length} compatibility ${issues.length > 1 ? 'issues' : 'issue'} for ${selectedComponent?.model}`}
                  >
                    {issues.length} issue{issues.length > 1 ? 's' : ''}
                  </motion.button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Slot label below */}
      <div className="absolute -bottom-5 left-0 right-0 text-center">
        <span className="text-[10px] text-slate-600 uppercase tracking-wider font-medium">
          {slotLabels[type]}
        </span>
      </div>
    </motion.div>
  );
}

// Memoize PCSlot to prevent unnecessary re-renders
export const PCSlot = memo(PCSlotInner);

// Multi-slot variant for RAM
export function RAMSlots({ basePosition }: { basePosition: { x: number; y: number } }) {
  const ramSlots = [
    { id: 'ram-slot-1', offset: { x: 0, y: 0 } },
    { id: 'ram-slot-2', offset: { x: 25, y: 0 } },
  ];

  return (
    <>
      {ramSlots.map((slot) => (
        <PCSlot
          key={slot.id}
          id={slot.id}
          type="ram"
          label="RAM"
          position={{
            x: basePosition.x + slot.offset.x,
            y: basePosition.y + slot.offset.y,
          }}
          size={{ width: 20, height: 80 }}
        />
      ))}
    </>
  );
}
