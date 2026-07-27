import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md';

const BASE_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-foreground hover:bg-accent/90',
  outline: 'border border-border bg-elevated text-foreground hover:border-accent/60 hover:bg-surface',
  ghost: 'text-muted hover:bg-surface hover:text-foreground',
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-xs',
  md: 'h-12 px-6 text-sm',
};

const buttonClass = (variant: ButtonVariant, size: ButtonSize, className?: string): string =>
  cn(BASE_CLASS, VARIANT_CLASS[variant], SIZE_CLASS[size], className);

interface ButtonProps extends Omit<ComponentProps<'button'>, 'className'> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

interface LinkButtonProps extends Omit<ComponentProps<typeof Link>, 'className'> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/** ลิงก์ที่หน้าตาเหมือนปุ่ม — ใช้เมื่อการกดคือ "ไปที่อื่น" ไม่ใช่ "ทำอะไร" */
export function LinkButton({
  children,
  variant = 'primary',
  size = 'md',
  className,
  ...rest
}: LinkButtonProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}
