'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { forwardRef } from 'react';
import { springs } from '@/lib/utils/animations';

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'ref'> {
  variant?: 'default' | 'outlined' | 'elevated';
  interactive?: boolean;
  selected?: boolean;
  status?: 'default' | 'success' | 'warning' | 'error';
}

const variantStyles = {
  default: 'bg-slate-800/80 backdrop-blur-sm',
  outlined: 'bg-transparent border-2 border-slate-700',
  elevated: 'bg-slate-800 shadow-xl shadow-black/20',
};

const statusStyles = {
  default: '',
  success: 'ring-2 ring-green-500/50',
  warning: 'ring-2 ring-yellow-500/50',
  error: 'ring-2 ring-red-500/50',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      interactive = false,
      selected = false,
      status = 'default',
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <motion.div
        ref={ref}
        className={`
          rounded-xl overflow-hidden
          ${variantStyles[variant]}
          ${statusStyles[status]}
          ${selected ? 'ring-2 ring-blue-500' : ''}
          ${interactive ? 'cursor-pointer' : ''}
          ${className}
        `}
        initial={false}
        whileHover={interactive ? {
          scale: 1.02,
          y: -4,
          boxShadow: '0 20px 40px -10px rgba(0,0,0,0.3)',
        } : undefined}
        whileTap={interactive ? { scale: 0.98 } : undefined}
        transition={springs.gentle}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className = '' }: CardHeaderProps) {
  return (
    <div className={`px-4 py-3 border-b border-slate-700/50 ${className}`}>
      {children}
    </div>
  );
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function CardContent({ children, className = '' }: CardContentProps) {
  return <div className={`p-4 ${className}`}>{children}</div>;
}

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return (
    <div className={`px-4 py-3 border-t border-slate-700/50 bg-slate-900/30 ${className}`}>
      {children}
    </div>
  );
}
