import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

const CONTROL_CLASS =
  'w-full rounded-xl border border-border bg-elevated px-4 py-3 text-sm text-foreground placeholder:text-muted/70 transition-colors hover:border-accent/40 aria-invalid:border-red-500';

interface FieldWrapperProps {
  id: string;
  label: string;
  /** ข้อความ error ที่แปลแล้ว — ถ้ามีจะผูกกับ input ด้วย aria-describedby */
  error?: string;
}

type InputProps = FieldWrapperProps & Omit<ComponentProps<'input'>, 'id' | 'className'>;
type TextareaProps = FieldWrapperProps & Omit<ComponentProps<'textarea'>, 'id' | 'className'>;

const errorId = (id: string): string => `${id}-error`;

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={errorId(id)} className="text-xs text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}

export function InputField({ id, label, error, ...rest }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        className={CONTROL_CLASS}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? errorId(id) : undefined}
        {...rest}
      />
      {error && <FieldError id={id} message={error} />}
    </div>
  );
}

export function TextareaField({ id, label, error, rows = 5, ...rest }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        className={cn(CONTROL_CLASS, 'resize-y')}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? errorId(id) : undefined}
        {...rest}
      />
      {error && <FieldError id={id} message={error} />}
    </div>
  );
}
