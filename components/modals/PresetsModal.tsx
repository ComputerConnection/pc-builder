'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useBuildStore } from '@/lib/stores/buildStore';
import { springs, fadeInScaleVariants } from '@/lib/utils/animations';
import { Button } from '@/components/ui/Button';

interface PresetBuild {
  id: string;
  name: string;
  description: string;
  tier: 'Budget' | 'Mid-Range' | 'High-End' | 'Enthusiast';
  targetResolution: string;
  estimatedPrice: number;
  components: {
    cpu: string;
    gpu: string;
    motherboard: string;
    ram: string[];
    storage: string[];
    psu: string;
    cooling: string;
    case: string;
  };
}

const presets: PresetBuild[] = [
  {
    id: 'budget-gaming',
    name: 'Budget Gamer',
    description: 'Solid 1080p gaming performance without breaking the bank',
    tier: 'Budget',
    targetResolution: '1080p @ 60+ FPS',
    estimatedPrice: 850,
    components: {
      cpu: 'cpu-intel-12400f',
      gpu: 'gpu-nvidia-4060',
      motherboard: 'mb-asrock-b660-pro',
      ram: ['ram-gskill-ddr4-3200-16'],
      storage: ['storage-crucial-p5plus-1tb'],
      psu: 'psu-thermaltake-650',
      cooling: 'cooling-id-cooling-se226',
      case: 'case-phanteks-g500a',
    },
  },
  {
    id: 'midrange-gaming',
    name: 'Sweet Spot Build',
    description: 'Excellent 1440p gaming with room for upgrades',
    tier: 'Mid-Range',
    targetResolution: '1440p @ 100+ FPS',
    estimatedPrice: 1500,
    components: {
      cpu: 'cpu-amd-7600',
      gpu: 'gpu-amd-7800xt',
      motherboard: 'mb-gigabyte-b650-aorus',
      ram: ['ram-gskill-ddr5-6000-32'],
      storage: ['storage-wd-sn850x-1tb'],
      psu: 'psu-be-quiet-750',
      cooling: 'cooling-deepcool-ak620',
      case: 'case-nzxt-h7-flow',
    },
  },
  {
    id: 'highend-gaming',
    name: 'High-End Gaming',
    description: 'Premium 4K gaming experience with top-tier components',
    tier: 'High-End',
    targetResolution: '4K @ 60+ FPS',
    estimatedPrice: 2500,
    components: {
      cpu: 'cpu-amd-7800x3d',
      gpu: 'gpu-nvidia-4080',
      motherboard: 'mb-msi-b650-gaming',
      ram: ['ram-corsair-ddr5-6400-32'],
      storage: ['storage-samsung-990pro-2tb'],
      psu: 'psu-corsair-rm1000x',
      cooling: 'cooling-arctic-liquid-360',
      case: 'case-corsair-5000d',
    },
  },
  {
    id: 'enthusiast-gaming',
    name: 'Ultimate Build',
    description: 'No compromises - the best gaming PC money can buy',
    tier: 'Enthusiast',
    targetResolution: '4K @ 120+ FPS',
    estimatedPrice: 4500,
    components: {
      cpu: 'cpu-amd-9800x3d',
      gpu: 'gpu-nvidia-4090',
      motherboard: 'mb-asus-x670e-hero',
      ram: ['ram-kingston-ddr5-5600-64'],
      storage: ['storage-seagate-pcie5-2tb', 'storage-samsung-990pro-2tb'],
      psu: 'psu-seasonic-prime-1300',
      cooling: 'cooling-corsair-h150i',
      case: 'case-lian-li-o11d',
    },
  },
  {
    id: 'productivity-workstation',
    name: 'Creator Workstation',
    description: 'Optimized for video editing, 3D rendering, and development',
    tier: 'High-End',
    targetResolution: 'Productivity Focus',
    estimatedPrice: 3000,
    components: {
      cpu: 'cpu-intel-14900k',
      gpu: 'gpu-amd-7900xtx',
      motherboard: 'mb-asus-z790-hero',
      ram: ['ram-kingston-ddr5-5600-64'],
      storage: ['storage-seagate-pcie5-2tb', 'storage-samsung-870evo-1tb'],
      psu: 'psu-corsair-rm1000x',
      cooling: 'cooling-noctua-d15',
      case: 'case-fractal-north',
    },
  },
];

const tierColors = {
  Budget: 'text-slate-400 bg-slate-500/20',
  'Mid-Range': 'text-yellow-400 bg-yellow-500/20',
  'High-End': 'text-cyan-400 bg-cyan-500/20',
  Enthusiast: 'text-purple-400 bg-purple-500/20',
};

interface PresetsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PresetsModal({ isOpen, onClose }: PresetsModalProps) {
  const buildStore = useBuildStore();

  const applyPreset = (preset: PresetBuild) => {
    // Clear current build
    buildStore.clearBuild();

    // Apply preset components
    buildStore.setComponent('cpu', preset.components.cpu);
    buildStore.setComponent('gpu', preset.components.gpu);
    buildStore.setComponent('motherboard', preset.components.motherboard);
    buildStore.setComponent('psu', preset.components.psu);
    buildStore.setComponent('cooling', preset.components.cooling);
    buildStore.setComponent('case', preset.components.case);

    // Apply multi-slot components
    preset.components.ram.forEach((id) => {
      buildStore.addMultiComponent('ram', id);
    });
    preset.components.storage.forEach((id) => {
      buildStore.addMultiComponent('storage', id);
    });

    // Update build name
    buildStore.setBuildName(preset.name);

    onClose();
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
            className="fixed inset-4 md:inset-10 lg:inset-20 bg-slate-900 border border-slate-700 rounded-2xl z-50 overflow-hidden flex flex-col"
            variants={fadeInScaleVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <div>
                <h2 className="text-xl font-semibold text-white">Preset Builds</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Start with a pre-configured build optimized for different budgets and use cases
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

            {/* Presets Grid */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {presets.map((preset, index) => (
                  <motion.div
                    key={preset.id}
                    className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 flex flex-col"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05, ...springs.gentle }}
                    whileHover={{ scale: 1.02, borderColor: 'rgba(59, 130, 246, 0.5)' }}
                  >
                    {/* Tier badge */}
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${tierColors[preset.tier]}`}>
                        {preset.tier}
                      </span>
                      <span className="text-lg font-bold text-white">
                        ${preset.estimatedPrice.toLocaleString()}
                      </span>
                    </div>

                    {/* Name & Description */}
                    <h3 className="text-lg font-semibold text-white mb-1">{preset.name}</h3>
                    <p className="text-sm text-slate-400 mb-3">{preset.description}</p>

                    {/* Target Resolution */}
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span>{preset.targetResolution}</span>
                    </div>

                    {/* Component Summary */}
                    <div className="flex-1 space-y-1 mb-4">
                      <ComponentPreview label="CPU" value={preset.components.cpu.split('-').pop() || ''} />
                      <ComponentPreview label="GPU" value={preset.components.gpu.split('-').pop() || ''} />
                      <ComponentPreview label="RAM" value={preset.components.ram.length > 1 ? `${preset.components.ram.length} kits` : '1 kit'} />
                      <ComponentPreview label="Storage" value={preset.components.storage.length > 1 ? `${preset.components.storage.length} drives` : '1 drive'} />
                    </div>

                    {/* Apply Button */}
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full"
                      onClick={() => applyPreset(preset)}
                    >
                      Apply Build
                    </Button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ComponentPreview({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-xs">
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-300">{value}</span>
    </div>
  );
}
