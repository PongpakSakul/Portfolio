import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

type BadgeTone = 'neutral' | 'accent' | 'success';

const TONE_CLASS: Record<BadgeTone, string> = {
  neutral: 'border-border bg-elevated text-muted',
  accent: 'border-accent/35 bg-accent/10 text-accent',
  success: 'border-success/35 bg-success/10 text-success',
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium',
        TONE_CLASS[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
