import type { ReactNode } from 'react';
import { Container } from './Container';
import { cn } from '@/utils/cn';

interface SectionProps {
  /** anchor id — ต้องตรงกับ href ใน nav และคงที่ทั้ง 2 ภาษา */
  id: string;
  /** ข้อความ eyebrow ด้านบนหัวข้อ */
  eyebrow?: string;
  heading?: string;
  intro?: string;
  align?: 'center' | 'start';
  children: ReactNode;
  className?: string;
}

export function Section({
  id,
  eyebrow,
  heading,
  intro,
  align = 'center',
  children,
  className,
}: SectionProps) {
  const headingId = `${id}-heading`;
  const isCentered = align === 'center';

  return (
    <section
      id={id}
      // scroll-mt กัน header sticky ทับหัวข้อเวลากด anchor
      aria-labelledby={heading ? headingId : undefined}
      className={cn('scroll-mt-24 py-20 md:py-28', className)}
    >
      <Container>
        {heading && (
          <div className={cn('flex flex-col', isCentered && 'items-center text-center')}>
            {eyebrow && (
              <span className="text-xs font-semibold tracking-[0.15em] text-accent uppercase">
                {eyebrow}
              </span>
            )}
            <h2 id={headingId} className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {heading}
            </h2>
            {intro && <p className="mt-4 max-w-2xl text-muted">{intro}</p>}
          </div>
        )}

        <div className={cn(heading && 'mt-12')}>{children}</div>
      </Container>
    </section>
  );
}
