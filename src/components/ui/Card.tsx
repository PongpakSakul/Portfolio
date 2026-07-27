import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

type CardVariant = 'default' | 'interactive' | 'highlight';

const VARIANT_CLASS: Record<CardVariant, string> = {
  default: '',
  // ยกขึ้นเล็กน้อยตอน hover — motion-safe เพื่อเคารพ prefers-reduced-motion
  interactive:
    'transition-[transform,border-color,box-shadow] duration-300 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/10 motion-safe:hover:-translate-y-1',
  highlight: 'border-accent/40',
};

interface CardProps {
  children: ReactNode;
  variant?: CardVariant;
  as?: 'div' | 'article' | 'li';
  className?: string;
}

export function Card({ children, variant = 'default', as: Tag = 'div', className }: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-card border border-border bg-surface',
        VARIANT_CLASS[variant],
        className,
      )}
    >
      {children}
    </Tag>
  );
}
