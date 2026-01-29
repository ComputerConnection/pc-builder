'use client';

import { motion } from 'framer-motion';
import { useCanvasStore } from '@/lib/stores/canvasStore';
import { PCSlot } from './PCSlot';
import { springs } from '@/lib/utils/animations';

// Isometric PC case visualization
export function IsometricCanvas() {
  const zoom = useCanvasStore((state) => state.zoom);
  const panX = useCanvasStore((state) => state.panX);
  const panY = useCanvasStore((state) => state.panY);

  // Define slot positions in the isometric view
  // Positions are relative to the case visualization center
  const slots = [
    // Motherboard area (background, large)
    { id: 'motherboard-slot', type: 'motherboard' as const, label: 'Motherboard', position: { x: 100, y: 80 }, size: { width: 200, height: 200 } },
    // CPU on motherboard
    { id: 'cpu-slot', type: 'cpu' as const, label: 'CPU', position: { x: 180, y: 100 }, size: { width: 60, height: 60 } },
    // CPU Cooler above CPU
    { id: 'cooling-slot', type: 'cooling' as const, label: 'Cooler', position: { x: 175, y: 35 }, size: { width: 70, height: 70 } },
    // RAM slots next to CPU
    { id: 'ram-slot', type: 'ram' as const, label: 'RAM', position: { x: 260, y: 95 }, size: { width: 35, height: 80 } },
    // GPU below CPU area
    { id: 'gpu-slot', type: 'gpu' as const, label: 'GPU', position: { x: 120, y: 200 }, size: { width: 180, height: 50 } },
    // Storage drives
    { id: 'storage-slot', type: 'storage' as const, label: 'Storage', position: { x: 20, y: 100 }, size: { width: 70, height: 50 } },
    // PSU at bottom
    { id: 'psu-slot', type: 'psu' as const, label: 'PSU', position: { x: 20, y: 260 }, size: { width: 100, height: 60 } },
    // Case (represented differently - more of a background)
    { id: 'case-slot', type: 'case' as const, label: 'Case', position: { x: 320, y: 180 }, size: { width: 70, height: 100 } },
  ];

  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Grid pattern background */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(148, 163, 184, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Isometric grid lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-5">
        <defs>
          <pattern id="iso-grid" width="80" height="46" patternUnits="userSpaceOnUse">
            <path
              d="M 0 23 L 40 0 L 80 23 L 40 46 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-slate-400"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#iso-grid)" />
      </svg>

      {/* Canvas container with zoom and pan */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`,
        }}
        transition={springs.gentle}
      >
        {/* PC Case outline */}
        <div className="relative" style={{ width: 450, height: 400 }}>
          {/* Case background - isometric box shape */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 450 400"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Back panel */}
            <path
              d="M 50 50 L 400 50 L 400 350 L 50 350 Z"
              fill="rgba(30, 41, 59, 0.5)"
              stroke="rgba(71, 85, 105, 0.5)"
              strokeWidth="2"
            />
            {/* Side panel (isometric effect) */}
            <path
              d="M 400 50 L 430 30 L 430 330 L 400 350 Z"
              fill="rgba(51, 65, 85, 0.4)"
              stroke="rgba(71, 85, 105, 0.5)"
              strokeWidth="1"
            />
            {/* Top panel (isometric effect) */}
            <path
              d="M 50 50 L 80 30 L 430 30 L 400 50 Z"
              fill="rgba(71, 85, 105, 0.3)"
              stroke="rgba(100, 116, 139, 0.5)"
              strokeWidth="1"
            />
            {/* Decorative vent lines */}
            <g stroke="rgba(100, 116, 139, 0.2)" strokeWidth="1">
              <line x1="70" y1="70" x2="120" y2="70" />
              <line x1="70" y1="80" x2="120" y2="80" />
              <line x1="70" y1="90" x2="120" y2="90" />
            </g>
            {/* Power button */}
            <circle cx="90" cy="55" r="5" fill="rgba(59, 130, 246, 0.3)" stroke="rgba(59, 130, 246, 0.6)" strokeWidth="1" />
          </svg>

          {/* Component slots */}
          {slots.map((slot) => (
            <PCSlot
              key={slot.id}
              id={slot.id}
              type={slot.type}
              label={slot.label}
              position={slot.position}
              size={slot.size}
            />
          ))}

          {/* Visual labels */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs text-slate-600 font-medium uppercase tracking-widest">
            PC Builder
          </div>
        </div>
      </motion.div>

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2" role="group" aria-label="Canvas zoom controls">
        <motion.button
          className="w-8 h-8 rounded-lg bg-slate-800/80 backdrop-blur-sm border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => useCanvasStore.getState().setZoom(zoom + 0.1)}
          aria-label="Zoom in"
        >
          +
        </motion.button>
        <motion.button
          className="w-8 h-8 rounded-lg bg-slate-800/80 backdrop-blur-sm border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => useCanvasStore.getState().setZoom(zoom - 0.1)}
          aria-label="Zoom out"
        >
          -
        </motion.button>
        <motion.button
          className="w-8 h-8 rounded-lg bg-slate-800/80 backdrop-blur-sm border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => useCanvasStore.getState().resetView()}
          aria-label="Reset zoom to 100%"
        >
          ↺
        </motion.button>
      </div>

      {/* Zoom indicator */}
      <div className="absolute bottom-4 left-4 text-xs text-slate-600">
        {Math.round(zoom * 100)}%
      </div>
    </div>
  );
}
