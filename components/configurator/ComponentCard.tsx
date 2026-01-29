'use client';

import { forwardRef, memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { springs, cardVariants, getGlowColor } from '@/lib/utils/animations';
import { ComponentPriceTag } from '@/components/feedback/PriceDisplay';
import type { Component, CPU, GPU, Motherboard, RAM, Storage, PSU, Cooling } from '@/server/schemas';

interface ComponentCardProps {
  component: Component;
  isSelected?: boolean;
  onSelect?: () => void;
  draggable?: boolean;
  compact?: boolean;
}

// Get component-specific details
function getComponentDetails(component: Component): string[] {
  switch (component.type) {
    case 'cpu': {
      const cpu = component as CPU;
      return [
        `${cpu.cores}C/${cpu.threads}T`,
        `${cpu.boostClock}GHz`,
        `${cpu.tdp}W TDP`,
      ];
    }
    case 'gpu': {
      const gpu = component as GPU;
      return [
        `${gpu.vram}GB ${gpu.vramType}`,
        `${gpu.tdp}W TDP`,
        `${gpu.length}mm`,
      ];
    }
    case 'motherboard': {
      const mb = component as Motherboard;
      return [
        mb.socket,
        mb.formFactor,
        mb.memoryType,
      ];
    }
    case 'ram': {
      const ram = component as RAM;
      return [
        `${ram.totalCapacity}GB (${ram.sticks}x${ram.capacity}GB)`,
        `${ram.ddrType}-${ram.speed}`,
        ram.latency,
      ];
    }
    case 'storage': {
      const storage = component as Storage;
      return [
        `${storage.capacity >= 1000 ? `${storage.capacity / 1000}TB` : `${storage.capacity}GB`}`,
        storage.storageType,
        `${storage.readSpeed}MB/s read`,
      ];
    }
    case 'psu': {
      const psu = component as PSU;
      return [
        `${psu.wattage}W`,
        psu.efficiency,
        psu.modular,
      ];
    }
    case 'cooling': {
      const cooling = component as Cooling;
      return [
        cooling.coolingType,
        cooling.coolingType === 'AIO' ? `${cooling.radiatorSize}mm` : `${cooling.height}mm`,
        `${cooling.maxTdp}W TDP`,
      ];
    }
    case 'case':
      return [
        component.formFactor.join(', '),
        `${component.maxGpuLength}mm GPU`,
        component.sidePanel,
      ];
    default:
      return [];
  }
}

const ComponentIcon = ({ type }: { type: string }) => {
  const icons: Record<string, string> = {
    cpu: '💻',
    gpu: '🎮',
    motherboard: '🔌',
    ram: '🧠',
    storage: '💾',
    psu: '⚡',
    cooling: '❄️',
    case: '🖥️',
  };
  return <span className="text-2xl">{icons[type] || '📦'}</span>;
};

const ComponentCardInner = forwardRef<HTMLDivElement, ComponentCardProps>(
  ({ component, isSelected, onSelect, draggable = true, compact = false }, ref) => {
    // Memoize expensive calculations
    const details = useMemo(() => getComponentDetails(component), [component]);
    const glowColor = useMemo(() => getGlowColor(component.type), [component.type]);

    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      isDragging,
    } = useDraggable({
      id: component.id,
      data: { component },
      disabled: !draggable,
    });

    const style = transform
      ? {
          transform: CSS.Translate.toString(transform),
          zIndex: isDragging ? 100 : undefined,
        }
      : undefined;

    const handleClick = () => {
      if (onSelect) {
        onSelect();
      }
    };

    if (compact) {
      return (
        <motion.div
          ref={(node) => {
            setNodeRef(node);
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
          }}
          style={style}
          className={`
            p-3 rounded-lg cursor-pointer
            bg-slate-800/80 backdrop-blur-sm
            border border-slate-700/50
            ${isSelected ? 'ring-2 ring-blue-500' : ''}
            ${isDragging ? 'opacity-50' : ''}
          `}
          variants={cardVariants}
          initial="initial"
          whileHover="hover"
          animate={isDragging ? 'dragging' : isSelected ? 'hover' : 'initial'}
          onClick={handleClick}
          {...attributes}
          {...listeners}
        >
          <div className="flex items-center gap-3">
            <ComponentIcon type={component.type} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{component.name}</p>
              <p className="text-xs text-slate-400">{details[0]}</p>
            </div>
            <span className="text-sm font-semibold text-white">${component.price}</span>
          </div>
        </motion.div>
      );
    }

    return (
      <motion.div
        ref={(node) => {
          setNodeRef(node);
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        style={style}
        className={`
          relative rounded-xl overflow-hidden cursor-pointer
          bg-slate-800/80 backdrop-blur-sm
          border border-slate-700/50
          ${isSelected ? 'ring-2 ring-blue-500' : ''}
          ${isDragging ? 'opacity-50' : ''}
        `}
        variants={cardVariants}
        initial="initial"
        whileHover="hover"
        animate={isDragging ? 'dragging' : isSelected ? 'hover' : 'initial'}
        onClick={handleClick}
        {...attributes}
        {...listeners}
      >
        {/* Glow effect on hover */}
        <motion.div
          className="absolute inset-0 opacity-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 70%)`,
          }}
          whileHover={{ opacity: 0.15 }}
          transition={springs.gentle}
        />

        <div className="p-4 space-y-3">
          {/* Header */}
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-slate-700/50">
              <ComponentIcon type={component.type} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-500 uppercase tracking-wider">
                {component.brand}
              </p>
              <h3 className="font-medium text-white truncate">
                {component.model}
              </h3>
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-wrap gap-2">
            {details.map((detail, i) => (
              <span
                key={i}
                className="px-2 py-1 text-xs rounded-full bg-slate-700/50 text-slate-300"
              >
                {detail}
              </span>
            ))}
          </div>

          {/* Price */}
          <div className="pt-2 border-t border-slate-700/50">
            <ComponentPriceTag price={component.price} size="md" />
          </div>
        </div>

        {/* Drag handle indicator */}
        {draggable && (
          <div className="absolute bottom-2 right-2 opacity-30">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="4" cy="4" r="1.5" />
              <circle cx="4" cy="12" r="1.5" />
              <circle cx="12" cy="4" r="1.5" />
              <circle cx="12" cy="12" r="1.5" />
            </svg>
          </div>
        )}
      </motion.div>
    );
  }
);

ComponentCardInner.displayName = 'ComponentCard';

// Memoize to prevent unnecessary re-renders when parent re-renders
export const ComponentCard = memo(ComponentCardInner);

// Skeleton for loading state
export function ComponentCardSkeleton({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="p-3 rounded-lg bg-slate-800/50 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-slate-700" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-slate-700 rounded w-3/4" />
            <div className="h-3 bg-slate-700 rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-slate-800/50 p-4 animate-pulse space-y-3">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-lg bg-slate-700" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-slate-700 rounded w-1/4" />
          <div className="h-4 bg-slate-700 rounded w-3/4" />
        </div>
      </div>
      <div className="flex gap-2">
        <div className="h-6 bg-slate-700 rounded-full w-16" />
        <div className="h-6 bg-slate-700 rounded-full w-20" />
      </div>
      <div className="h-6 bg-slate-700 rounded w-20" />
    </div>
  );
}
