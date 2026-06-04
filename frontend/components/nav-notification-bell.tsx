'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

type NavNotificationBellProps = {
  role: 'provider' | 'client';
};

export function NavNotificationBell({ role }: NavNotificationBellProps) {
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  const href =
    role === 'provider' ? '/prestador/agenda' : '/cliente/agenda';
  const apiUrl =
    role === 'provider'
      ? '/api/provider/notifications/count'
      : '/api/client/notifications/count';

  const load = useCallback(async () => {
    try {
      const res = await fetch(apiUrl);
      if (!res.ok) {
        return;
      }
      const data = await res.json();
      const value =
        role === 'provider'
          ? (data.pending as number) ?? 0
          : (data.pendingProposal as number) ?? 0;
      setCount(value);
    } catch {
      setCount(0);
    }
  }, [apiUrl, role]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    const onRefresh = () => load();
    window.addEventListener('notifications-refresh', onRefresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener('notifications-refresh', onRefresh);
    };
  }, [load, pathname]);

  const label = count > 9 ? '9+' : String(count);

  return (
    <Link
      href={href}
      className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-secondary)] transition hover:bg-[var(--color-secondary)]/10"
      aria-label={
        count > 0
          ? `${count} notificação${count > 1 ? 'ões' : ''} pendente${count > 1 ? 's' : ''}`
          : 'Notificações'
      }
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden
      >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {count > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
          {label}
        </span>
      ) : null}
    </Link>
  );
}

export function refreshNotifications() {
  window.dispatchEvent(new CustomEvent('notifications-refresh'));
}
