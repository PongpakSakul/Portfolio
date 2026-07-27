'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { CloseIcon, MenuIcon } from '@/components/ui/icons';
import type { ResolvedNavItem } from './navItems';

interface MobileNavProps {
  items: ResolvedNavItem[];
  ctaLabel: string;
  labels: { openMenu: string; closeMenu: string; mainNav: string };
}

export function MobileNav({ items, ctaLabel, labels }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setIsOpen(false);
    // คืน focus ให้ปุ่มที่เปิดเมนู เพื่อไม่ให้ตำแหน่ง focus หลุดไปต้นหน้า
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, close]);

  return (
    <div className="md:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? labels.closeMenu : labels.openMenu}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="inline-flex size-10 items-center justify-center rounded-xl border border-border text-muted transition-colors hover:border-accent/50 hover:text-foreground"
      >
        {isOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
      </button>

      {isOpen && (
        <nav
          id={panelId}
          aria-label={labels.mainNav}
          className="mt-3 border-t border-border pt-3"
        >
          <ul className="flex flex-col gap-1 text-sm font-medium">
            {items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={close}
                  className="block rounded-lg px-3 py-2.5 text-muted transition-colors hover:bg-surface hover:text-foreground"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="pt-2">
              <a
                href="#contact"
                onClick={close}
                className="flex items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-accent-foreground"
              >
                {ctaLabel}
              </a>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
