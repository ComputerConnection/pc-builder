'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useBuildStore, useCanUndo, useCanRedo } from '@/lib/stores/buildStore';
import { useCompatibility } from '@/lib/hooks/useCompatibility';
import { usePricing, formatPrice } from '@/lib/hooks/usePricing';
import { usePerformance } from '@/lib/hooks/usePerformance';
import { useComponent } from '@/lib/hooks/useComponents';
import { PriceDisplay, AnimatedCounter } from '@/components/feedback/PriceDisplay';
import { GamingPerformancePanel, ProductivityPerformancePanel, BottleneckIndicator } from '@/components/feedback/PerformanceMeter';
import { CompatibilityBadge, TierBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { springs, slideInVariants } from '@/lib/utils/animations';

interface SelectedComponentRowProps {
  type: string;
  label: string;
  componentId: string | null;
  onRemove: () => void;
}

function SelectedComponentRow({ type, label, componentId, onRemove }: SelectedComponentRowProps) {
  const { component } = useComponent(componentId);

  if (!component) {
    return (
      <div className="flex items-center justify-between py-2 border-b border-slate-800/50 last:border-0">
        <span className="text-sm text-slate-500">{label}</span>
        <span className="text-xs text-slate-600">Not selected</span>
      </div>
    );
  }

  return (
    <motion.div
      className="flex items-center justify-between py-2 border-b border-slate-800/50 last:border-0"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
    >
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm text-white truncate">{component.model}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-white">
          {formatPrice(component.price)}
        </span>
        <motion.button
          className="text-slate-500 hover:text-red-400 p-1"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onRemove}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </motion.button>
      </div>
    </motion.div>
  );
}

export function BuildSummary() {
  const buildStore = useBuildStore();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const { isCompatible, hasWarnings, issues, powerBudget, isLoading: compatLoading } = useCompatibility();
  const { subtotal, lowestTotal, savings } = usePricing();
  const { gamingTier, gamingScore } = usePerformance();
  const isComplete = buildStore.isComplete();

  // Build component rows, expanding RAM and Storage arrays
  const componentRows = [
    { type: 'cpu', label: 'CPU', id: buildStore.cpu },
    { type: 'motherboard', label: 'Motherboard', id: buildStore.motherboard },
    { type: 'gpu', label: 'Graphics Card', id: buildStore.gpu },
    // Expand all RAM sticks
    ...buildStore.ram.map((id, index) => ({
      type: 'ram' as const,
      label: `Memory ${buildStore.ram.length > 1 ? `#${index + 1}` : ''}`.trim(),
      id,
    })),
    // Show placeholder if no RAM
    ...(buildStore.ram.length === 0 ? [{ type: 'ram' as const, label: 'Memory', id: null }] : []),
    // Expand all storage drives
    ...buildStore.storage.map((id, index) => ({
      type: 'storage' as const,
      label: `Storage ${buildStore.storage.length > 1 ? `#${index + 1}` : ''}`.trim(),
      id,
    })),
    // Show placeholder if no storage
    ...(buildStore.storage.length === 0 ? [{ type: 'storage' as const, label: 'Storage', id: null }] : []),
    { type: 'psu', label: 'Power Supply', id: buildStore.psu },
    { type: 'cooling', label: 'CPU Cooler', id: buildStore.cooling },
    { type: 'case', label: 'Case', id: buildStore.case },
  ];

  // Count unique component types that have selections
  const selectedCount = [
    buildStore.cpu,
    buildStore.motherboard,
    buildStore.gpu,
    buildStore.ram.length > 0,
    buildStore.storage.length > 0,
    buildStore.psu,
    buildStore.cooling,
    buildStore.case,
  ].filter(Boolean).length;

  const getCompatibilityStatus = () => {
    if (compatLoading) return 'checking';
    if (!isCompatible) return 'error';
    if (hasWarnings) return 'warning';
    return 'compatible';
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 backdrop-blur-sm border-l border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-white">Build Summary</h2>
          <span className="text-xs text-slate-500">{selectedCount}/8 selected</span>
        </div>

        {/* Quick status */}
        <div className="flex items-center gap-2">
          <CompatibilityBadge status={getCompatibilityStatus()} />
          {gamingScore > 0 && <TierBadge tier={gamingTier} />}
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Component List */}
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-sm font-medium text-slate-400 mb-3">Components</h3>
          <AnimatePresence mode="popLayout">
            {componentRows.map((row) => (
              <SelectedComponentRow
                key={row.type}
                type={row.type}
                label={row.label}
                componentId={row.id}
                onRemove={() => {
                  if (row.type === 'ram' || row.type === 'storage') {
                    if (row.id) buildStore.removeMultiComponent(row.type as 'ram' | 'storage', row.id);
                  } else {
                    buildStore.setComponent(row.type as any, null);
                  }
                }}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Compatibility Issues */}
        {issues.length > 0 && (
          <motion.div
            className="p-4 border-b border-slate-800"
            variants={slideInVariants}
            initial="hidden"
            animate="visible"
          >
            <h3 className="text-sm font-medium text-slate-400 mb-3">
              Issues ({issues.length})
            </h3>
            <div className="space-y-2">
              {issues.slice(0, 3).map((issue) => (
                <motion.div
                  key={issue.id}
                  className={`
                    p-2 rounded-lg text-sm
                    ${issue.severity === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : ''}
                    ${issue.severity === 'warning' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : ''}
                    ${issue.severity === 'info' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : ''}
                  `}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="font-medium">{issue.message}</p>
                  {issue.suggestion && (
                    <p className="text-xs opacity-70 mt-1">{issue.suggestion}</p>
                  )}
                </motion.div>
              ))}
              {issues.length > 3 && (
                <p className="text-xs text-slate-500">+{issues.length - 3} more issues</p>
              )}
            </div>
          </motion.div>
        )}

        {/* Power Budget */}
        {powerBudget && powerBudget.psuWattage > 0 && (
          <div className="p-4 border-b border-slate-800">
            <h3 className="text-sm font-medium text-slate-400 mb-3">Power Budget</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Estimated TDP</span>
                <span className="text-white">{powerBudget.totalTDP}W</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">PSU Capacity</span>
                <span className="text-white">{powerBudget.psuWattage}W</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <motion.div
                  className={`h-full ${powerBudget.isAdequate ? 'bg-green-500' : 'bg-red-500'}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((powerBudget.totalTDP / powerBudget.psuWattage) * 100, 100)}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <p className={`text-xs ${powerBudget.isAdequate ? 'text-green-400' : 'text-red-400'}`}>
                {Math.round(powerBudget.headroom)}% headroom
              </p>
            </div>
          </div>
        )}

        {/* Bottleneck */}
        <div className="p-4 border-b border-slate-800">
          <BottleneckIndicator />
        </div>

        {/* Performance Preview */}
        {gamingScore > 0 && (
          <div className="p-4 border-b border-slate-800">
            <GamingPerformancePanel />
          </div>
        )}

        {/* Productivity */}
        <div className="p-4 border-b border-slate-800">
          <ProductivityPerformancePanel />
        </div>
      </div>

      {/* Footer - Price and Actions */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/80 backdrop-blur-sm">
        <div className="space-y-4">
          {/* Price */}
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-slate-400">Total</span>
              <AnimatedCounter
                value={subtotal}
                className="text-2xl font-bold text-white"
              />
            </div>
            {savings > 0 && (
              <motion.div
                className="flex justify-end gap-2 mt-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <span className="text-xs text-green-400">
                  Best prices: {formatPrice(lowestTotal)} (save {formatPrice(savings)})
                </span>
              </motion.div>
            )}
          </div>

          {/* Undo/Redo */}
          <div className="flex gap-1 justify-center">
            <motion.button
              className={`
                p-2 rounded-lg text-sm
                ${canUndo ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 cursor-not-allowed'}
              `}
              onClick={() => buildStore.undo()}
              disabled={!canUndo}
              whileHover={canUndo ? { scale: 1.05 } : undefined}
              whileTap={canUndo ? { scale: 0.95 } : undefined}
              aria-label="Undo last change"
              title="Undo (Ctrl+Z)"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
            </motion.button>
            <motion.button
              className={`
                p-2 rounded-lg text-sm
                ${canRedo ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 cursor-not-allowed'}
              `}
              onClick={() => buildStore.redo()}
              disabled={!canRedo}
              whileHover={canRedo ? { scale: 1.05 } : undefined}
              whileTap={canRedo ? { scale: 0.95 } : undefined}
              aria-label="Redo last change"
              title="Redo (Ctrl+Y)"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
              </svg>
            </motion.button>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="flex-1"
              onClick={() => buildStore.clearBuild()}
            >
              Clear
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={!isComplete || !isCompatible}
            >
              {isComplete ? (isCompatible ? 'Save Build' : 'Fix Issues') : 'Complete Build'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
