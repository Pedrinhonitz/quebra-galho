'use client';

import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  NotificationItem,
  NotificationListResponse,
} from '@/lib/notification-types';

type NavNotificationBellProps = {
  role: 'provider' | 'client';
};

const VISIBLE_POLL_MS = 5000;
const HIDDEN_POLL_MS = 30000;

function BellIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
      aria-hidden
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
      aria-hidden
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

function itemAccent(type: NotificationItem['type']) {
  if (type === 'time_proposal') {
    return {
      bar: 'bg-purple-500',
      icon: 'bg-purple-100 text-purple-700',
      card: 'hover:bg-purple-50/80',
    };
  }
  return {
    bar: 'bg-[var(--color-primary)]',
    icon: 'bg-[var(--color-primary)]/15 text-[var(--color-primary)]',
    card: 'hover:bg-orange-50/80',
  };
}

export function NavNotificationBell({ role }: NavNotificationBellProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [dismissingId, setDismissingId] = useState<string | null>(null);

  const listUrl =
    role === 'provider'
      ? '/api/provider/notifications'
      : '/api/client/notifications';
  const dismissUrl = (requestId: string) =>
    role === 'provider'
      ? `/api/provider/notifications/${requestId}/dismiss`
      : `/api/client/notifications/${requestId}/dismiss`;
  const agendaPath =
    role === 'provider' ? '/prestador/agenda' : '/cliente/agenda';

  const load = useCallback(async () => {
    try {
      const res = await fetch(listUrl);
      if (!res.ok) {
        return;
      }
      const data = (await res.json()) as NotificationListResponse;
      setItems(data.items ?? []);
    } catch {
      setItems([]);
    }
  }, [listUrl]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    load();

    const onRefresh = () => load();
    window.addEventListener('notifications-refresh', onRefresh);

    const schedule = () => {
      const ms =
        document.visibilityState === 'visible'
          ? VISIBLE_POLL_MS
          : HIDDEN_POLL_MS;
      return window.setInterval(load, ms);
    };

    let intervalId = schedule();

    const onVisibility = () => {
      clearInterval(intervalId);
      if (document.visibilityState === 'visible') {
        load();
      }
      intervalId = schedule();
    };

    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('notifications-refresh', onRefresh);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [load]);

  useEffect(() => {
    if (!open) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        containerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  async function handleDismiss(
    event: React.MouseEvent,
    requestId: string,
  ) {
    event.stopPropagation();
    const previous = items;
    setDismissingId(requestId);
    setItems((current) => current.filter((i) => i.requestId !== requestId));
    try {
      const res = await fetch(dismissUrl(requestId), { method: 'POST' });
      if (!res.ok) {
        setItems(previous);
      }
    } catch {
      setItems(previous);
    } finally {
      setDismissingId(null);
    }
  }

  function handleOpenNotification(item: NotificationItem) {
    setOpen(false);
    const focusDate =
      item.type === 'time_proposal' && item.proposedStartsAt
        ? item.proposedStartsAt
        : item.startsAt;
    const params = new URLSearchParams({
      requestId: item.requestId,
      focusDate,
    });
    router.push(`${agendaPath}?${params.toString()}`);
    refreshNotifications();
  }

  const count = items.length;
  const label = count > 9 ? '9+' : String(count);

  const panel =
    open && mounted
      ? createPortal(
          <>
            <button
              type="button"
              className="fixed inset-0 z-40 bg-black/30"
              aria-label="Fechar notificações"
              onClick={() => setOpen(false)}
            />
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="notification-panel-title"
              className="notification-panel-enter fixed left-4 right-4 top-[4.5rem] z-50 mx-auto flex max-h-[min(32rem,calc(100dvh-6rem))] max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-xl sm:left-auto sm:right-6 sm:mx-0"
            >
              <div className="flex items-start justify-between gap-3 bg-[var(--color-secondary)] px-4 py-4 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                    <BellIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p
                      id="notification-panel-title"
                      className="text-base font-semibold"
                    >
                      Notificações
                    </p>
                    <p className="text-xs text-white/80">
                      {count > 0
                        ? `${count} pendente${count > 1 ? 's' : ''}`
                        : 'Tudo em dia'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-white/90 transition hover:bg-white/15"
                  aria-label="Fechar"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-5 w-5"
                    aria-hidden
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto bg-[var(--color-surface)]">
                {items.length === 0 ? (
                  <div className="flex flex-col items-center px-6 py-12 text-center">
                    <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white text-[var(--color-text-muted)]">
                      <BellIcon className="h-7 w-7" />
                    </span>
                    <p className="text-sm font-medium text-[var(--color-text)]">
                      Nenhuma notificação no momento
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      Novos pedidos e propostas aparecerão aqui
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2 p-3">
                    {items.map((item) => {
                      const accent = itemAccent(item.type);
                      return (
                        <li key={item.requestId}>
                          <div
                            className={`overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm ${accent.card}`}
                          >
                            <button
                              type="button"
                              onClick={() => handleOpenNotification(item)}
                              className="flex w-full items-stretch text-left"
                            >
                              <span
                                className={`w-1 shrink-0 ${accent.bar}`}
                              />
                              <span className="flex flex-1 gap-3 p-3">
                                <span
                                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${accent.icon}`}
                                >
                                  {item.type === 'time_proposal' ? (
                                    <ClockIcon />
                                  ) : (
                                    <CalendarIcon />
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-start justify-between gap-2">
                                    <span className="text-sm font-semibold text-[var(--color-text)]">
                                      {item.title}
                                    </span>
                                    <span className="shrink-0 text-lg leading-none text-[var(--color-text-muted)]">
                                      ›
                                    </span>
                                  </span>
                                  <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                                    {item.summary}
                                  </span>
                                  <span className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[var(--color-secondary)]">
                                    <span>{item.counterpartName}</span>
                                    <span className="text-[var(--color-text-muted)]">
                                      ·{' '}
                                      {formatDistanceToNow(
                                        new Date(item.createdAt),
                                        {
                                          addSuffix: true,
                                          locale: ptBR,
                                        },
                                      )}
                                    </span>
                                  </span>
                                </span>
                              </span>
                            </button>
                            <div className="border-t border-[var(--color-border)] bg-white/80 px-3 py-2 text-right">
                              <button
                                type="button"
                                disabled={dismissingId === item.requestId}
                                onClick={(e) =>
                                  handleDismiss(e, item.requestId)
                                }
                                className="text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] disabled:opacity-50"
                              >
                                Ignorar
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {count > 0 ? (
                <div className="border-t border-[var(--color-border)] bg-white px-4 py-3">
                  <Link
                    href={agendaPath}
                    onClick={() => setOpen(false)}
                    className="block w-full rounded-xl bg-[var(--color-secondary)] py-2.5 text-center text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    Ver agenda completa
                  </Link>
                </div>
              ) : null}
            </div>
          </>,
          document.body,
        )
      : null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => {
            if (!v) {
              load();
            }
            return !v;
          });
        }}
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${
          open
            ? 'bg-[var(--color-secondary)]/15 text-[var(--color-secondary)]'
            : 'text-[var(--color-secondary)] hover:bg-[var(--color-secondary)]/10'
        }`}
        aria-label={
          count > 0
            ? `${count} notificação${count > 1 ? 'ões' : ''} pendente${count > 1 ? 's' : ''}`
            : 'Notificações'
        }
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <BellIcon className="h-5 w-5" />
        {count > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {label}
          </span>
        ) : null}
      </button>
      {panel}
    </div>
  );
}

export function refreshNotifications() {
  window.dispatchEvent(new CustomEvent('notifications-refresh'));
}
