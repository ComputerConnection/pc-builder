'use client';

import { motion } from 'framer-motion';
import { easings, springs } from '@/lib/utils/animations';
import { usePerformance, getScoreColor, getScoreLabel, getTierColor } from '@/lib/hooks/usePerformance';
import { TierBadge } from '@/components/ui/Badge';

interface PerformanceBarProps {
  label: string;
  value: number;
  maxValue?: number;
  color?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function PerformanceBar({
  label,
  value,
  maxValue = 100,
  color = 'bg-blue-500',
  showLabel = true,
  size = 'md',
}: PerformanceBarProps) {
  const percentage = Math.min((value / maxValue) * 100, 100);

  const sizeStyles = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-sm text-slate-400">{label}</span>
        {showLabel && (
          <span className={`text-sm font-medium ${getScoreColor(value)}`}>
            {value}
          </span>
        )}
      </div>
      <div className={`w-full bg-slate-700 rounded-full overflow-hidden ${sizeStyles[size]}`}>
        <motion.div
          className={`h-full rounded-full ${color} relative overflow-hidden`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: easings.easeOutExpo }}
        >
          {/* Shimmer effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{
              duration: 1.5,
              delay: 0.3,
              repeat: 0,
            }}
          />
        </motion.div>
      </div>
    </div>
  );
}

interface FPSMeterProps {
  fps: number;
  resolution: string;
  gameName?: string;
}

export function FPSMeter({ fps, resolution, gameName }: FPSMeterProps) {
  const getColor = (fps: number) => {
    if (fps >= 144) return 'bg-purple-500';
    if (fps >= 100) return 'bg-cyan-500';
    if (fps >= 60) return 'bg-green-500';
    if (fps >= 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getTextColor = (fps: number) => {
    if (fps >= 144) return 'text-purple-400';
    if (fps >= 100) return 'text-cyan-400';
    if (fps >= 60) return 'text-green-400';
    if (fps >= 30) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="bg-slate-800/50 rounded-lg p-3 space-y-2">
      {gameName && (
        <p className="text-xs text-slate-400 truncate">{gameName}</p>
      )}
      <div className="flex items-baseline gap-2">
        <motion.span
          className={`text-2xl font-bold tabular-nums ${getTextColor(fps)}`}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={springs.bouncy}
        >
          {fps}
        </motion.span>
        <span className="text-sm text-slate-500">FPS</span>
        <span className="text-xs text-slate-600">@ {resolution}</span>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${getColor(fps)}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min((fps / 240) * 100, 100)}%` }}
          transition={{ duration: 0.6, ease: easings.easeOutExpo }}
        />
      </div>
    </div>
  );
}

export function GamingPerformancePanel() {
  const { gaming, isLoading } = usePerformance();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 bg-slate-700 rounded animate-pulse w-32" />
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-700 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!gaming) {
    return (
      <div className="text-center py-8 text-slate-500">
        <p>Add CPU and GPU to see gaming performance</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">Gaming Performance</h3>
        <TierBadge tier={gaming.tier} />
      </div>

      <PerformanceBar
        label="Gaming Score"
        value={gaming.score}
        color={`bg-gradient-to-r from-cyan-500 to-purple-500`}
        size="lg"
      />

      <p className="text-sm text-slate-400">
        Target: <span className="text-white font-medium">{gaming.targetResolution}</span>
      </p>

      <div className="grid grid-cols-2 gap-3">
        {gaming.games.slice(0, 4).map((game) => (
          <FPSMeter
            key={game.name}
            fps={
              gaming.targetResolution === '4K' ? game.fps4k :
              gaming.targetResolution === '1440p' ? game.fps1440p :
              game.fps1080p
            }
            resolution={gaming.targetResolution}
            gameName={game.name}
          />
        ))}
      </div>
    </div>
  );
}

export function ProductivityPerformancePanel() {
  const { productivity, isLoading } = usePerformance();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-8 bg-slate-700 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (!productivity) {
    return (
      <div className="text-center py-4 text-slate-500 text-sm">
        <p>Add components to see productivity scores</p>
      </div>
    );
  }

  const tasks = [
    { label: 'Video Editing', value: productivity.videoEditing, color: 'bg-pink-500' },
    { label: '3D Rendering', value: productivity.rendering3d, color: 'bg-orange-500' },
    { label: 'Streaming', value: productivity.streaming, color: 'bg-purple-500' },
    { label: 'Development', value: productivity.development, color: 'bg-green-500' },
  ];

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-white">Productivity</h3>
      <div className="space-y-3">
        {tasks.map((task) => (
          <PerformanceBar
            key={task.label}
            label={task.label}
            value={task.value}
            color={task.color}
            size="sm"
          />
        ))}
      </div>
      <div className="pt-2 border-t border-slate-700">
        <div className="flex justify-between items-center">
          <span className="text-sm text-slate-400">Overall</span>
          <span className={`font-semibold ${getScoreColor(productivity.overallScore)}`}>
            {getScoreLabel(productivity.overallScore)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function BottleneckIndicator() {
  const { bottleneck, isLoading } = usePerformance();

  if (isLoading || !bottleneck) {
    return null;
  }

  if (!bottleneck.exists) {
    return (
      <motion.div
        className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="w-2 h-2 rounded-full bg-green-500" />
        <span className="text-sm text-green-400">Well-balanced build</span>
      </motion.div>
    );
  }

  const componentLabels: Record<string, string> = {
    cpu: 'CPU',
    gpu: 'GPU',
    ram: 'RAM',
    storage: 'Storage',
  };

  return (
    <motion.div
      className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg space-y-2"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
        <span className="text-sm font-medium text-yellow-400">
          {bottleneck.percentage}% {componentLabels[bottleneck.component]} Bottleneck
        </span>
      </div>
      {bottleneck.recommendation && (
        <p className="text-xs text-slate-400">{bottleneck.recommendation}</p>
      )}
    </motion.div>
  );
}
