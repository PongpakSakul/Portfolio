import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface ContainerProps {
  children: ReactNode;
  /** รับได้เฉพาะ utility ของ layout (width/margin/flex) ห้ามส่งสีเข้ามา */
  className?: string;
}

export function Container({ children, className }: ContainerProps) {
  return <div className={cn('mx-auto w-full max-w-6xl px-5 md:px-8', className)}>{children}</div>;
}
