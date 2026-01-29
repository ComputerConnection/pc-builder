'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInScaleVariants, springs } from '@/lib/utils/animations';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/lib/hooks/usePricing';
import type { Component, CPU, GPU, RAM, Storage, Motherboard, PSU, Cooling, Case } from '@/server/schemas';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  components: Component[];
  onSelect: (componentId: string) => void;
  selectedId?: string | null;
}

export function CompareModal({ isOpen, onClose, components, onSelect, selectedId }: CompareModalProps) {
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  const toggleCompare = (id: string) => {
    setSelectedForCompare((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const compareComponents = components.filter((c) => selectedForCompare.includes(c.id));
  const type = components[0]?.type;

  const getSpecsForType = (component: Component): { label: string; value: string; highlight?: 'higher' | 'lower' }[] => {
    switch (component.type) {
      case 'cpu': {
        const cpu = component as CPU;
        return [
          { label: 'Cores', value: `${cpu.cores}C/${cpu.threads}T` },
          { label: 'Base Clock', value: `${cpu.baseClock} GHz` },
          { label: 'Boost Clock', value: `${cpu.boostClock} GHz` },
          { label: 'TDP', value: `${cpu.tdp}W` },
          { label: 'Cache', value: `${cpu.cacheL3} MB` },
          { label: 'Socket', value: cpu.socket },
          { label: 'Gaming Score', value: `${cpu.gamingScore}/100` },
          { label: 'Productivity', value: `${cpu.productivityScore}/100` },
        ];
      }
      case 'gpu': {
        const gpu = component as GPU;
        return [
          { label: 'VRAM', value: `${gpu.vram}GB ${gpu.vramType}` },
          { label: 'Core Clock', value: `${gpu.coreClock} MHz` },
          { label: 'Boost Clock', value: `${gpu.boostClock} MHz` },
          { label: 'TDP', value: `${gpu.tdp}W` },
          { label: 'Length', value: `${gpu.length}mm` },
          { label: 'Slots', value: `${gpu.slots}` },
          { label: '1080p FPS', value: `~${gpu.fps1080p}` },
          { label: '4K FPS', value: `~${gpu.fps4k}` },
        ];
      }
      case 'motherboard': {
        const mb = component as Motherboard;
        return [
          { label: 'Socket', value: mb.socket },
          { label: 'Chipset', value: mb.chipset },
          { label: 'Form Factor', value: mb.formFactor },
          { label: 'Memory Type', value: mb.memoryType },
          { label: 'Memory Slots', value: `${mb.memorySlots}` },
          { label: 'Max Memory', value: `${mb.maxMemory}GB` },
          { label: 'M.2 Slots', value: `${mb.m2Slots}` },
          { label: 'WiFi', value: mb.wifi ? 'Yes' : 'No' },
        ];
      }
      case 'ram': {
        const ram = component as RAM;
        return [
          { label: 'Capacity', value: `${ram.totalCapacity}GB (${ram.sticks}x${ram.capacity}GB)` },
          { label: 'Type', value: ram.ddrType },
          { label: 'Speed', value: `${ram.speed} MHz` },
          { label: 'Latency', value: ram.latency },
          { label: 'Voltage', value: `${ram.voltage}V` },
          { label: 'Height', value: `${ram.height}mm` },
          { label: 'RGB', value: ram.rgb ? 'Yes' : 'No' },
        ];
      }
      case 'storage': {
        const storage = component as Storage;
        return [
          { label: 'Capacity', value: storage.capacity >= 1000 ? `${storage.capacity / 1000}TB` : `${storage.capacity}GB` },
          { label: 'Type', value: storage.storageType },
          { label: 'Form Factor', value: storage.formFactor },
          { label: 'Interface', value: storage.interface },
          { label: 'Read Speed', value: `${storage.readSpeed} MB/s` },
          { label: 'Write Speed', value: `${storage.writeSpeed} MB/s` },
          { label: 'TBW', value: storage.tbw ? `${storage.tbw}` : 'N/A' },
        ];
      }
      case 'psu': {
        const psu = component as PSU;
        return [
          { label: 'Wattage', value: `${psu.wattage}W` },
          { label: 'Efficiency', value: psu.efficiency },
          { label: 'Modular', value: psu.modular },
          { label: 'Form Factor', value: psu.formFactor },
          { label: '12VHPWR', value: psu.connectors.pcie12vhpwr > 0 ? 'Yes' : 'No' },
          { label: 'PCIe 8-pin', value: `${psu.connectors.pcie8pin}` },
          { label: 'SATA', value: `${psu.connectors.sata}` },
        ];
      }
      case 'cooling': {
        const cooling = component as Cooling;
        return [
          { label: 'Type', value: cooling.coolingType },
          { label: 'Size', value: cooling.coolingType === 'AIO' ? `${cooling.radiatorSize}mm` : `${cooling.height}mm` },
          { label: 'Fan Size', value: `${cooling.fanSize}mm` },
          { label: 'Fan Count', value: `${cooling.fanCount}` },
          { label: 'Max TDP', value: `${cooling.maxTdp}W` },
          { label: 'Noise', value: `${cooling.noise} dBA` },
          { label: 'RGB', value: cooling.rgb ? 'Yes' : 'No' },
        ];
      }
      case 'case': {
        const pc = component as Case;
        return [
          { label: 'Form Factors', value: pc.formFactor.join(', ') },
          { label: 'Max GPU', value: `${pc.maxGpuLength}mm` },
          { label: 'Max Cooler', value: `${pc.maxCpuCoolerHeight}mm` },
          { label: 'Side Panel', value: pc.sidePanel },
          { label: 'Included Fans', value: `${pc.includedFans}` },
          { label: 'Drive Bays', value: `${pc.driveBays.internal35} x 3.5", ${pc.driveBays.internal25} x 2.5"` },
        ];
      }
      default:
        return [];
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-4 md:inset-10 bg-slate-900 border border-slate-700 rounded-2xl z-50 overflow-hidden flex flex-col"
            variants={fadeInScaleVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <div>
                <h2 className="text-xl font-semibold text-white">Compare Components</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Select up to 3 components to compare side by side
                </p>
              </div>
              <motion.button
                className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </motion.button>
            </div>

            {/* Content */}
            <div className="flex-1 flex overflow-hidden">
              {/* Component List */}
              <div className="w-64 border-r border-slate-800 overflow-y-auto p-4 space-y-2 flex-shrink-0">
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">
                  Select to Compare
                </p>
                {components.map((component) => (
                  <motion.button
                    key={component.id}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedForCompare.includes(component.id)
                        ? 'bg-blue-600/20 border-blue-500/50 text-white'
                        : 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                    }`}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => toggleCompare(component.id)}
                  >
                    <p className="font-medium text-sm truncate">{component.model}</p>
                    <p className="text-xs text-slate-500">{component.brand}</p>
                    <p className="text-sm font-semibold mt-1">{formatPrice(component.price)}</p>
                    {selectedForCompare.includes(component.id) && (
                      <span className="text-xs text-blue-400 mt-1 block">
                        #{selectedForCompare.indexOf(component.id) + 1} Selected
                      </span>
                    )}
                  </motion.button>
                ))}
              </div>

              {/* Comparison Table */}
              <div className="flex-1 overflow-auto p-6">
                {selectedForCompare.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-500">
                    <div className="text-center">
                      <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                      </svg>
                      <p>Select components from the left to compare</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Component Headers */}
                    <div className="grid gap-4" style={{ gridTemplateColumns: `200px repeat(${compareComponents.length}, 1fr)` }}>
                      <div />
                      {compareComponents.map((component) => (
                        <motion.div
                          key={component.id}
                          className="bg-slate-800/50 rounded-xl p-4 text-center"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          <p className="text-xs text-slate-500 uppercase">{component.brand}</p>
                          <p className="font-semibold text-white">{component.model}</p>
                          <p className="text-xl font-bold text-white mt-2">{formatPrice(component.price)}</p>
                          <Button
                            variant={selectedId === component.id ? 'secondary' : 'primary'}
                            size="sm"
                            className="mt-3 w-full"
                            onClick={() => {
                              onSelect(component.id);
                              onClose();
                            }}
                          >
                            {selectedId === component.id ? 'Selected' : 'Select'}
                          </Button>
                        </motion.div>
                      ))}
                    </div>

                    {/* Specs Comparison */}
                    {compareComponents.length > 0 && (
                      <div className="bg-slate-800/30 rounded-xl overflow-hidden">
                        {getSpecsForType(compareComponents[0]).map((spec, index) => (
                          <div
                            key={spec.label}
                            className={`grid gap-4 px-4 py-3 ${
                              index % 2 === 0 ? 'bg-slate-800/30' : ''
                            }`}
                            style={{ gridTemplateColumns: `200px repeat(${compareComponents.length}, 1fr)` }}
                          >
                            <span className="text-sm text-slate-400">{spec.label}</span>
                            {compareComponents.map((component) => {
                              const specs = getSpecsForType(component);
                              const value = specs.find((s) => s.label === spec.label)?.value || '-';
                              return (
                                <span key={component.id} className="text-sm text-white font-medium text-center">
                                  {value}
                                </span>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
