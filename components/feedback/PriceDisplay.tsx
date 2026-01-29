'use client';

import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import { usePricing, formatPrice } from '@/lib/hooks/usePricing';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  className?: string;
  prefix?: string;
}

export function AnimatedCounter({
  value,
  duration = 0.6,
  className = '',
  prefix = '$',
}: AnimatedCounterProps) {
  const spring = useSpring(0, {
    stiffness: 100,
    damping: 30,
  });

  const display = useTransform(spring, (current) =>
    Math.round(current).toLocaleString()
  );

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return (
    <motion.span className={className}>
      {prefix}
      <motion.span>{display}</motion.span>
    </motion.span>
  );
}

interface PriceDeltaProps {
  delta: number;
  className?: string;
}

export function PriceDelta({ delta, className = '' }: PriceDeltaProps) {
  if (delta === 0) return null;

  const isPositive = delta > 0;

  return (
    <motion.span
      className={`
        inline-flex items-center text-sm font-medium
        ${isPositive ? 'text-red-400' : 'text-green-400'}
        ${className}
      `}
      initial={{ opacity: 0, y: isPositive ? 10 : -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {isPositive ? '+' : '-'}${Math.abs(delta).toLocaleString()}
    </motion.span>
  );
}

export function PriceDisplay() {
  const { subtotal, lowestTotal, savings, isLoading } = usePricing();

  if (isLoading) {
    return (
      <div className="space-y-2">
        <div className="h-8 bg-slate-700 rounded animate-pulse w-32" />
        <div className="h-4 bg-slate-700 rounded animate-pulse w-24" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm text-slate-400 mb-1">Build Total</p>
        <AnimatedCounter
          value={subtotal}
          className="text-3xl font-bold text-white"
        />
      </div>

      {savings > 0 && (
        <motion.div
          className="flex items-center gap-2"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <span className="text-sm text-slate-400">Best prices:</span>
          <span className="text-lg font-semibold text-green-400">
            {formatPrice(lowestTotal)}
          </span>
          <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">
            Save {formatPrice(savings)}
          </span>
        </motion.div>
      )}

      {subtotal === 0 && (
        <p className="text-slate-500 text-sm">Add components to see pricing</p>
      )}
    </div>
  );
}

interface ComponentPriceTagProps {
  price: number;
  lowestPrice?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function ComponentPriceTag({
  price,
  lowestPrice,
  size = 'md',
}: ComponentPriceTagProps) {
  const sizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const hasDiscount = lowestPrice && lowestPrice < price;

  return (
    <div className="flex items-center gap-2">
      <span className={`font-semibold text-white ${sizeStyles[size]}`}>
        {formatPrice(price)}
      </span>
      {hasDiscount && (
        <span className="text-xs text-green-400">
          {formatPrice(lowestPrice)} best
        </span>
      )}
    </div>
  );
}

// Mini price breakdown for build summary
export function PriceBreakdown() {
  const { componentPrices, subtotal } = usePricing();

  if (componentPrices.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {componentPrices.map((cp) => (
        <div
          key={cp.componentId}
          className="flex justify-between text-sm"
        >
          <span className="text-slate-400 truncate max-w-[150px]">
            {cp.componentId.split('-').slice(1).join(' ')}
          </span>
          <span className="text-white font-medium">
            {formatPrice(cp.basePrice)}
          </span>
        </div>
      ))}
      <div className="border-t border-slate-700 pt-2 mt-2">
        <div className="flex justify-between">
          <span className="font-medium text-slate-300">Total</span>
          <span className="font-bold text-white">{formatPrice(subtotal)}</span>
        </div>
      </div>
    </div>
  );
}
