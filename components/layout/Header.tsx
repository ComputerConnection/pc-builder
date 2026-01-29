'use client';

import { motion } from 'framer-motion';
import { useBuildStore } from '@/lib/stores/buildStore';
import { usePricing, formatPrice } from '@/lib/hooks/usePricing';
import { springs } from '@/lib/utils/animations';

interface HeaderProps {
  onOpenPresets?: () => void;
  onExportBuild?: () => void;
}

export function Header({ onOpenPresets, onExportBuild }: HeaderProps) {
  const buildName = useBuildStore((state) => state.buildName);
  const setBuildName = useBuildStore((state) => state.setBuildName);
  const clearBuild = useBuildStore((state) => state.clearBuild);
  const isComplete = useBuildStore((state) => state.isComplete());
  const { subtotal } = usePricing();

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm flex items-center px-4 gap-4 flex-shrink-0 z-50">
      {/* Logo & Brand */}
      <div className="flex items-center gap-3">
        <motion.div
          className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center"
          whileHover={{ scale: 1.05, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
        >
          <svg
            className="w-5 h-5 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
            />
          </svg>
        </motion.div>
        <div className="hidden sm:block">
          <h1 className="text-sm font-semibold text-white">PC Builder</h1>
          <p className="text-xs text-slate-500">Custom Configuration</p>
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-slate-700" />

      {/* Build Name (Editable) */}
      <div className="flex-1 flex items-center gap-2 min-w-0">
        <input
          type="text"
          value={buildName}
          onChange={(e) => setBuildName(e.target.value)}
          className="bg-transparent text-white font-medium text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/50 rounded px-2 py-1 min-w-0 max-w-[200px] truncate"
          placeholder="Build Name"
        />
        {subtotal > 0 && (
          <motion.span
            className="text-sm text-slate-400 hidden md:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {formatPrice(subtotal)}
          </motion.span>
        )}
        {isComplete && (
          <motion.span
            className="px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400 hidden sm:block"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={springs.bouncy}
          >
            Complete
          </motion.span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Presets Button */}
        <motion.button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-sm font-medium transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onOpenPresets}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            />
          </svg>
          <span className="hidden sm:inline">Presets</span>
        </motion.button>

        {/* Export Button */}
        <motion.button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-sm font-medium transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onExportBuild}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
          <span className="hidden sm:inline">Share</span>
        </motion.button>

        {/* New Build Button */}
        <motion.button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            if (subtotal > 0) {
              if (window.confirm('Start a new build? This will clear your current configuration.')) {
                clearBuild();
              }
            } else {
              clearBuild();
            }
          }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          <span className="hidden sm:inline">New</span>
        </motion.button>
      </div>
    </header>
  );
}
