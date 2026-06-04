'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/brand-logo';
import { LogoutButton } from '@/components/logout-button';
import { NavNotificationBell } from '@/components/nav-notification-bell';

const links = [
  { href: '/cliente/buscar', label: 'Buscar' },
  { href: '/cliente/agenda', label: 'Agenda' },
  { href: '/cliente/perfil', label: 'Perfil' },
];

export function ClientNav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-[var(--color-border)] bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/cliente/buscar" className="flex shrink-0 justify-center sm:justify-start">
          <BrandLogo compact />
        </Link>
        <nav className="flex flex-wrap items-center justify-center gap-2">
          <NavNotificationBell role="client" />
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={active ? 'nav-link nav-link-active' : 'nav-link'}
              >
                {link.label}
              </Link>
            );
          })}
          <LogoutButton />
        </nav>
      </div>
    </header>
  );
}
