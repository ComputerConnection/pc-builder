'use client';

import { motion } from 'framer-motion';
import { springs } from '@/lib/utils/animations';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'premium';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  pulse?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-slate-700 text-slate-300',
  success: 'bg-green-500/20 text-green-400 border border-green-500/30',
  warning: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  error: 'bg-red-500/20 text-red-400 border border-red-500/30',
  info: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  premium: 'bg-gradient-to-r from-purple-500/20 to-cyan-500/20 text-purple-300 border border-purple-500/30',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
};

export function Badge({
  children,
  variant = 'default',
  size = 'sm',
  pulse = false,
  className = '',
}: BadgeProps) {
  return (
    <motion.span
      className={`
        inline-flex items-center gap-1
        font-medium rounded-full
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={springs.bouncy}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className={`
            absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping
            ${variant === 'success' ? 'bg-green-400' : ''}
            ${variant === 'warning' ? 'bg-yellow-400' : ''}
            ${variant === 'error' ? 'bg-red-400' : ''}
            ${variant === 'info' ? 'bg-blue-400' : ''}
          `} />
          <span className={`
            relative inline-flex rounded-full h-2 w-2
            ${variant === 'success' ? 'bg-green-500' : ''}
            ${variant === 'warning' ? 'bg-yellow-500' : ''}
            ${variant === 'error' ? 'bg-red-500' : ''}
            ${variant === 'info' ? 'bg-blue-500' : ''}
          `} />
        </span>
      )}
      {children}
    </motion.span>
  );
}

// Compatibility status badge
export function CompatibilityBadge({
  status,
}: {
  status: 'compatible' | 'warning' | 'error' | 'checking';
}) {
  if (status === 'checking') {
    return (
      <Badge variant="default" size="sm">
        Checking...
      </Badge>
    );
  }

  if (status === 'compatible') {
    return (
      <Badge variant="success" size="sm" pulse>
        Compatible
      </Badge>
    );
  }

  if (status === 'warning') {
    return (
      <Badge variant="warning" size="sm" pulse>
        Warning
      </Badge>
    );
  }

  return (
    <Badge variant="error" size="sm" pulse>
      Incompatible
    </Badge>
  );
}

// Performance tier badge
export function TierBadge({ tier }: { tier: string }) {
  const tierColors: Record<string, BadgeVariant> = {
    'Ultimate': 'premium',
    'Enthusiast': 'info',
    'High-End': 'success',
    'Mid-Range': 'warning',
    'Budget': 'default',
    'Entry': 'default',
  };

  return (
    <Badge variant={tierColors[tier] || 'default'} size="md">
      {tier}
    </Badge>
  );
}
