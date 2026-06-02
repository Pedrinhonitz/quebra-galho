'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/brand-logo';
import { LogoutButton } from '@/components/logout-button';

const links = [
  { href: '/prestador/servicos', label: 'Serviços' },
  { href: '/prestador/agenda', label: 'Agenda' },
  { href: '/prestador/perfil', label: 'Perfil' },
];

export function ProviderNav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-[var(--color-border)] bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/prestador/servicos" className="flex shrink-0 justify-center sm:justify-start">
          <BrandLogo compact />
        </Link>
        <nav className="flex flex-wrap items-center justify-center gap-2">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-[var(--color-button)] text-white'
                    : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface)]'
                }`}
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
