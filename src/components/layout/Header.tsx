import { Container } from '@/components/ui/Container';
import type { Dictionary } from '@/i18n/getDictionary';
import type { Locale } from '@/i18n/config';
import { LocaleToggle } from './LocaleToggle';
import { MobileNav } from './MobileNav';
import { ThemeToggle } from './ThemeToggle';
import { NAV_ITEMS, type ResolvedNavItem } from './navItems';

interface HeaderProps {
  locale: Locale;
  dict: Dictionary;
}

export function Header({ locale, dict }: HeaderProps) {
  const items: ResolvedNavItem[] = NAV_ITEMS.map((item) => ({
    href: item.href,
    label: dict.nav[item.id],
  }));

  return (
    <header className="sticky top-0 z-50 border-b border-border glass">
      <Container className="flex h-16 items-center justify-between gap-4">
        <a
          href="#home"
          className="flex items-center gap-2 text-base font-bold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-sm font-extrabold text-accent-foreground">
            {dict.nav.home.charAt(0).toUpperCase()}
          </span>
          <span>
            Portfolio<span className="text-accent">.</span>
          </span>
        </a>

        <nav aria-label={dict.a11y.mainNav} className="hidden md:block">
          <ul className="flex items-center gap-7 text-sm font-medium">
            {items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-muted transition-colors hover:text-foreground"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LocaleToggle current={locale} label={dict.a11y.languageNav} />
          <ThemeToggle label={dict.a11y.toggleTheme} />
          <a
            href="#contact"
            className="hidden h-10 items-center rounded-xl bg-accent px-4 text-xs font-semibold text-accent-foreground transition-colors hover:bg-accent/90 md:inline-flex"
          >
            {dict.nav.cta}
          </a>
          <MobileNav
            items={items}
            ctaLabel={dict.nav.cta}
            labels={{
              openMenu: dict.a11y.openMenu,
              closeMenu: dict.a11y.closeMenu,
              mainNav: dict.a11y.mainNav,
            }}
          />
        </div>
      </Container>
    </header>
  );
}
