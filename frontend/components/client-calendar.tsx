'use client';

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { refreshNotifications } from '@/components/nav-notification-bell';
import { ReviewForm } from '@/components/review-form';
import { ClientRequest } from '@/lib/client-types';
import { requestOnDay } from '@/lib/request-day';
import {
  requestStatusLegendClass,
  statusBadgeClass,
  statusDayChipClass,
  statusLabel,
} from '@/lib/request-status-styles';

type ClientCalendarProps = {
  successMessage?: string | null;
  highlightRequestId?: string;
  focusDate?: string;
};

export function ClientCalendar({
  successMessage,
  highlightRequestId,
  focusDate,
}: ClientCalendarProps) {
  const initialMonth = focusDate ? parseISO(focusDate) : new Date();
  const [currentMonth, setCurrentMonth] = useState(initialMonth);
  const [selectedDay, setSelectedDay] = useState<Date | null>(
    focusDate ? parseISO(focusDate) : null,
  );
  const [requests, setRequests] = useState<ClientRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const highlightRef = useRef<HTMLDivElement>(null);
  const [focusedRequestId, setFocusedRequestId] = useState<
    string | undefined
  >(highlightRequestId);

  const range = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return { start, end, days: eachDayOfInterval({ start, end }) };
  }, [currentMonth]);

  const load = useCallback(async () => {
    setLoading(true);
    const from = range.start.toISOString();
    const to = range.end.toISOString();
    const res = await fetch(`/api/client/requests?from=${from}&to=${to}`);
    if (res.ok) {
      setRequests(await res.json());
    }
    setLoading(false);
  }, [range.start, range.end]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setFocusedRequestId(highlightRequestId);
  }, [highlightRequestId]);

  useEffect(() => {
    if (!focusedRequestId || loading || requests.length === 0) {
      return;
    }
    const target = requests.find((r) => r.id === focusedRequestId);
    if (!target) {
      return;
    }
    const daySource =
      target.status === 'TIME_PROPOSED' && target.proposedStartsAt
        ? target.proposedStartsAt
        : target.startsAt;
    const day = parseISO(daySource);
    setCurrentMonth(day);
    setSelectedDay(day);
  }, [focusedRequestId, loading, requests]);

  const dayRequests = useMemo(() => {
    if (!selectedDay) {
      return [];
    }
    return requests.filter((req) => requestOnDay(req, selectedDay));
  }, [requests, selectedDay]);

  useEffect(() => {
    if (!focusedRequestId || !highlightRef.current) {
      return;
    }
    highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [focusedRequestId, selectedDay, dayRequests]);

  function eventsOnDay(day: Date) {
    return requests.filter((r) => requestOnDay(r, day));
  }

  async function respondProposal(id: string, accept: boolean) {
    await fetch(`/api/client/requests/${id}/proposal`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accept }),
    });
    load();
    refreshNotifications();
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--color-secondary)]">
        Minha agenda
      </h1>

      {successMessage ? (
        <p className="mb-4 rounded-xl bg-[var(--color-tertiary)]/15 px-4 py-3 text-sm">
          {successMessage}
        </p>
      ) : null}

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        {(
          [
            'AWAITING_PAYMENT',
            'PENDING',
            'TIME_PROPOSED',
            'ACCEPTED',
            'REFUSED',
            'COMPLETED',
          ] as const
        ).map((key) => (
          <span
            key={key}
            className={`rounded-full px-2 py-1 ${requestStatusLegendClass[key]}`}
          >
            {statusLabel(key)}
          </span>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="calendar-nav-btn"
            >
              Anterior
            </button>
            <span className="font-semibold capitalize">
              {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
            </span>
            <button
              type="button"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="calendar-nav-btn"
            >
              Próximo
            </button>
          </div>

          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-[var(--color-text-muted)]">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm">Carregando...</p>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {range.days.map((day) => {
                const dayEvents = eventsOnDay(day);
                const inMonth = isSameMonth(day, currentMonth);
                const selected = selectedDay && isSameDay(day, selectedDay);
                const hasRefused = dayEvents.some((e) => e.status === 'REFUSED');
                const hasAccepted = dayEvents.some(
                  (e) => e.status === 'ACCEPTED' || e.status === 'COMPLETED',
                );
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`min-h-[72px] rounded-lg border p-1 text-left text-xs ${
                      selected
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                        : 'border-transparent hover:border-[var(--color-border)]'
                    } ${inMonth ? '' : 'opacity-40'}`}
                  >
                    <span className="font-medium">{format(day, 'd')}</span>
                    {dayEvents.length > 0 ? (
                      <div className="mt-1 space-y-0.5">
                        {hasAccepted ? (
                          <span
                            className={`block truncate rounded px-1 ${statusDayChipClass('ACCEPTED')}`}
                          >
                            {dayEvents.filter(
                              (e) =>
                                e.status === 'ACCEPTED' ||
                                e.status === 'COMPLETED',
                            ).length}{' '}
                            agend.
                          </span>
                        ) : null}
                        {hasRefused ? (
                          <span
                            className={`block truncate rounded px-1 ${statusDayChipClass('REFUSED')}`}
                          >
                            recusado
                          </span>
                        ) : null}
                        {dayEvents.some((e) => e.status === 'AWAITING_PAYMENT') ? (
                          <span
                            className={`block truncate rounded px-1 ${statusDayChipClass('AWAITING_PAYMENT')}`}
                          >
                            pagamento
                          </span>
                        ) : null}
                        {dayEvents.some((e) => e.status === 'PENDING') ? (
                          <span
                            className={`block truncate rounded px-1 ${statusDayChipClass('PENDING')}`}
                          >
                            pendente
                          </span>
                        ) : null}
                        {dayEvents.some((e) => e.status === 'TIME_PROPOSED') ? (
                          <span
                            className={`block truncate rounded px-1 ${statusDayChipClass('TIME_PROPOSED')}`}
                          >
                            novo horário
                          </span>
                        ) : null}
                        {dayEvents.some((e) => e.status === 'COMPLETED') ? (
                          <span
                            className={`block truncate rounded px-1 ${statusDayChipClass('COMPLETED')}`}
                          >
                            concluído
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-sm">
          {selectedDay ? (
            <>
              <h2 className="mb-4 font-semibold">
                {format(selectedDay, "d 'de' MMMM", { locale: ptBR })}
              </h2>
              {dayRequests.length === 0 ? (
                <p className="text-sm text-[var(--color-text-muted)]">
                  Nenhum serviço neste dia
                </p>
              ) : (
                <div className="space-y-4">
                  {dayRequests.map((req) => (
                    <div
                      key={req.id}
                      ref={req.id === focusedRequestId ? highlightRef : undefined}
                      className={`rounded-lg border p-3 text-sm ${
                        req.id === focusedRequestId
                          ? 'border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]'
                          : 'border-[var(--color-border)]'
                      }`}
                    >
                      <p className="font-medium">
                        {req.service?.title ?? 'Serviço'}
                      </p>
                      <p className="text-[var(--color-text-muted)]">
                        {req.provider?.name} · {req.provider?.city}
                      </p>
                      <p className="text-xs">
                        {format(parseISO(req.startsAt), 'dd/MM HH:mm')} –{' '}
                        {format(parseISO(req.endsAt), 'HH:mm')}
                      </p>
                      {req.status === 'TIME_PROPOSED' &&
                      req.proposedStartsAt &&
                      req.proposedEndsAt ? (
                        <p className="mt-1 text-xs font-medium text-purple-700">
                          Prestador sugere:{' '}
                          {format(
                            parseISO(req.proposedStartsAt),
                            'dd/MM HH:mm',
                          )}{' '}
                          – {format(parseISO(req.proposedEndsAt), 'HH:mm')}
                        </p>
                      ) : null}
                      <span
                        className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusBadgeClass(req.status)}`}
                      >
                        {statusLabel(req.status)}
                      </span>
                      {req.status === 'AWAITING_PAYMENT' ? (
                        <Link
                          href={`/cliente/solicitacoes/${req.id}/pagamento`}
                          className="mt-2 inline-block rounded-lg bg-orange-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Concluir pagamento
                        </Link>
                      ) : null}
                      {req.status === 'TIME_PROPOSED' ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => respondProposal(req.id, true)}
                            className="rounded-lg bg-[var(--color-tertiary)] px-2 py-1 text-xs font-semibold text-white"
                          >
                            Aceitar horário
                          </button>
                          <button
                            type="button"
                            onClick={() => respondProposal(req.id, false)}
                            className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-600"
                          >
                            Recusar horário
                          </button>
                        </div>
                      ) : null}
                      {req.status === 'COMPLETED' && !req.review ? (
                        <ReviewForm requestId={req.id} onSubmitted={load} />
                      ) : null}
                      {req.review ? (
                        <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                          Avaliado: {req.review.rating} estrelas
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-[var(--color-text-muted)]">
              Selecione um dia no calendário
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
