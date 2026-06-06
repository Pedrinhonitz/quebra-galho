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
import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AvailabilitySlot, ServiceRequest } from '@/lib/provider-types';
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from '@/lib/form-styles';
import { refreshNotifications } from '@/components/nav-notification-bell';
import { parseApiError } from '@/lib/parse-api-error';
import { requestOnDay } from '@/lib/request-day';
import {
  requestStatusLegendClass,
  statusBadgeClass,
  statusDayChipClass,
  statusLabel,
} from '@/lib/request-status-styles';

type ProviderCalendarProps = {
  highlightRequestId?: string;
  focusDate?: string;
};

export function ProviderCalendar({
  highlightRequestId,
  focusDate,
}: ProviderCalendarProps) {
  const initialMonth = focusDate ? parseISO(focusDate) : new Date();
  const [currentMonth, setCurrentMonth] = useState(initialMonth);
  const [selectedDay, setSelectedDay] = useState<Date | null>(
    focusDate ? parseISO(focusDate) : null,
  );
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('12:00');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [proposingId, setProposingId] = useState<string | null>(null);
  const [proposeStart, setProposeStart] = useState('10:00');
  const [proposeEnd, setProposeEnd] = useState('11:00');
  const [proposeDate, setProposeDate] = useState('');
  const highlightRef = useRef<HTMLDivElement>(null);
  const loadSeq = useRef(0);
  const [focusedRequestId, setFocusedRequestId] = useState<
    string | undefined
  >(highlightRequestId);

  const monthKey = format(currentMonth, 'yyyy-MM');

  const range = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return { start, end, days: eachDayOfInterval({ start, end }) };
  }, [monthKey]);

  const load = useCallback(async () => {
    const seq = ++loadSeq.current;
    setLoading(true);
    const month = parseISO(`${monthKey}-01`);
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
    const from = start.toISOString();
    const to = end.toISOString();
    const [availRes, reqRes] = await Promise.all([
      fetch(`/api/provider/availability?from=${from}&to=${to}`),
      fetch(`/api/provider/requests?from=${from}&to=${to}`),
    ]);
    if (seq !== loadSeq.current) {
      return;
    }
    if (availRes.ok) {
      setAvailability(await availRes.json());
    }
    if (reqRes.ok) {
      setRequests(await reqRes.json());
    }
    setLoading(false);
  }, [monthKey]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setFocusedRequestId(highlightRequestId);
  }, [highlightRequestId]);

  useEffect(() => {
    if (!focusDate) {
      return;
    }
    const day = parseISO(focusDate);
    setCurrentMonth((prev) => (isSameMonth(day, prev) ? prev : day));
    setSelectedDay((prev) => (prev && isSameDay(day, prev) ? prev : day));
  }, [focusDate]);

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
    setCurrentMonth((prev) => (isSameMonth(day, prev) ? prev : day));
    setSelectedDay((prev) => (prev && isSameDay(day, prev) ? prev : day));
  }, [focusedRequestId, loading, requests]);

  const dayAvailability = useMemo(() => {
    if (!selectedDay) {
      return [];
    }
    return availability.filter((slot) =>
      isSameDay(parseISO(slot.startsAt), selectedDay),
    );
  }, [availability, selectedDay]);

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
    const avail = availability.filter((s) =>
      isSameDay(parseISO(s.startsAt), day),
    ).length;
    const dayEvents = requests.filter((r) => requestOnDay(r, day));
    return { avail, dayEvents };
  }

  async function handleAddAvailability(event: FormEvent) {
    event.preventDefault();
    if (!selectedDay) {
      return;
    }
    setError('');
    setSaving(true);

    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    const startsAt = new Date(selectedDay);
    startsAt.setHours(sh, sm, 0, 0);
    const endsAt = new Date(selectedDay);
    endsAt.setHours(eh, em, 0, 0);

    try {
      const res = await fetch('/api/provider/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(parseApiError(data));
        return;
      }
      load();
      refreshNotifications();
    } catch {
      setError('Não foi possível criar disponibilidade');
    } finally {
      setSaving(false);
    }
  }

  async function removeSlot(id: string) {
    await fetch(`/api/provider/availability/${id}`, { method: 'DELETE' });
    load();
  }

  async function updateRequest(id: string, status: 'ACCEPTED' | 'REFUSED') {
    await fetch(`/api/provider/requests/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    load();
    refreshNotifications();
  }

  function startPropose(req: ServiceRequest) {
    setProposingId(req.id);
    setProposeDate(format(parseISO(req.startsAt), 'yyyy-MM-dd'));
    setProposeStart(format(parseISO(req.startsAt), 'HH:mm'));
    setProposeEnd(format(parseISO(req.endsAt), 'HH:mm'));
  }

  async function submitPropose(reqId: string) {
    if (!proposeDate) {
      return;
    }
    const [sh, sm] = proposeStart.split(':').map(Number);
    const [eh, em] = proposeEnd.split(':').map(Number);
    const [y, m, d] = proposeDate.split('-').map(Number);
    const proposedStartsAt = new Date(y, m - 1, d, sh, sm, 0, 0);
    const proposedEndsAt = new Date(y, m - 1, d, eh, em, 0, 0);

    const res = await fetch(`/api/provider/requests/${reqId}/propose`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        proposedStartsAt: proposedStartsAt.toISOString(),
        proposedEndsAt: proposedEndsAt.toISOString(),
      }),
    });
    if (res.ok) {
      setProposingId(null);
      load();
      refreshNotifications();
    }
  }

  async function completeRequest(id: string) {
    await fetch(`/api/provider/requests/${id}/complete`, { method: 'PATCH' });
    load();
    refreshNotifications();
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--color-secondary)]">
        Agenda
      </h1>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="flex items-center gap-1.5 rounded-full bg-[var(--color-tertiary)]/20 px-2 py-1 text-[var(--color-tertiary)]">
          <span className="h-2 w-2 rounded-full bg-[var(--color-tertiary)]" />
          Disponível
        </span>
        {(
          [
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
            <span className="font-semibold capitalize text-[var(--color-text)]">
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
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              Carregando...
            </p>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {range.days.map((day) => {
                const { avail, dayEvents } = eventsOnDay(day);
                const inMonth = isSameMonth(day, currentMonth);
                const selected = selectedDay && isSameDay(day, selectedDay);
                const hasPending = dayEvents.some((e) => e.status === 'PENDING');
                const hasProposed = dayEvents.some(
                  (e) => e.status === 'TIME_PROPOSED',
                );
                const hasAccepted = dayEvents.some(
                  (e) => e.status === 'ACCEPTED',
                );
                const hasCompleted = dayEvents.some(
                  (e) => e.status === 'COMPLETED',
                );
                const hasRefused = dayEvents.some((e) => e.status === 'REFUSED');
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`min-h-[72px] rounded-lg border p-1 text-left text-xs transition ${
                      selected
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                        : 'border-transparent hover:border-[var(--color-border)]'
                    } ${inMonth ? '' : 'opacity-40'}`}
                  >
                    <span className="font-medium">{format(day, 'd')}</span>
                    <div className="mt-1 flex flex-col gap-0.5">
                      {avail > 0 ? (
                        <span className="truncate rounded bg-[var(--color-tertiary)]/25 px-1 text-[10px] text-[var(--color-tertiary)]">
                          {avail} disp.
                        </span>
                      ) : null}
                      {hasPending ? (
                        <span
                          className={`truncate rounded px-1 text-[10px] ${statusDayChipClass('PENDING')}`}
                        >
                          {dayEvents.filter((e) => e.status === 'PENDING').length}{' '}
                          pend.
                        </span>
                      ) : null}
                      {hasProposed ? (
                        <span
                          className={`truncate rounded px-1 text-[10px] ${statusDayChipClass('TIME_PROPOSED')}`}
                        >
                          aguard.
                        </span>
                      ) : null}
                      {hasAccepted ? (
                        <span
                          className={`truncate rounded px-1 text-[10px] ${statusDayChipClass('ACCEPTED')}`}
                        >
                          {dayEvents.filter((e) => e.status === 'ACCEPTED').length}{' '}
                          aceito
                        </span>
                      ) : null}
                      {hasCompleted ? (
                        <span
                          className={`truncate rounded px-1 text-[10px] ${statusDayChipClass('COMPLETED')}`}
                        >
                          concluído
                        </span>
                      ) : null}
                      {hasRefused ? (
                        <span
                          className={`truncate rounded px-1 text-[10px] ${statusDayChipClass('REFUSED')}`}
                        >
                          recusado
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-sm">
          {selectedDay ? (
            <>
              <h2 className="mb-4 font-semibold text-[var(--color-text)]">
                {format(selectedDay, "d 'de' MMMM", { locale: ptBR })}
              </h2>

              <form onSubmit={handleAddAvailability} className="mb-6 space-y-3">
                <p className="text-sm font-medium text-[var(--color-text)]">
                  Nova disponibilidade
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={labelClassName}>Início</label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className={inputClassName}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClassName}>Fim</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className={inputClassName}
                      required
                    />
                  </div>
                </div>
                {error ? (
                  <p className="text-sm text-red-600">{error}</p>
                ) : null}
                <button
                  type="submit"
                  disabled={saving}
                  className={primaryButtonClassName}
                >
                  {saving ? 'Salvando...' : 'Adicionar'}
                </button>
              </form>

              <div className="mb-6 space-y-2">
                <p className="text-sm font-medium">Disponibilidades</p>
                {dayAvailability.length === 0 ? (
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Nenhum horário neste dia
                  </p>
                ) : (
                  dayAvailability.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between rounded-lg bg-[var(--color-tertiary)]/10 px-3 py-2 text-sm"
                    >
                      <span>
                        {format(parseISO(slot.startsAt), 'HH:mm')} –{' '}
                        {format(parseISO(slot.endsAt), 'HH:mm')}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSlot(slot.id)}
                        className="text-xs text-red-600"
                      >
                        Remover
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">Solicitações</p>
                {dayRequests.length === 0 ? (
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Nenhuma solicitação neste dia
                  </p>
                ) : (
                  dayRequests.map((req) => (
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
                        {req.client?.name ?? 'Cliente'} ·{' '}
                        {format(parseISO(req.startsAt), 'dd/MM HH:mm')} –{' '}
                        {format(parseISO(req.endsAt), 'HH:mm')}
                      </p>
                      {req.status === 'TIME_PROPOSED' &&
                      req.proposedStartsAt &&
                      req.proposedEndsAt ? (
                        <p className="mt-1 text-xs text-purple-700">
                          Sugerido:{' '}
                          {format(parseISO(req.proposedStartsAt), 'dd/MM HH:mm')}{' '}
                          – {format(parseISO(req.proposedEndsAt), 'HH:mm')}
                        </p>
                      ) : null}
                      <span
                        className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusBadgeClass(req.status)}`}
                      >
                        {statusLabel(req.status)}
                      </span>
                      {req.notes ? (
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {req.notes}
                        </p>
                      ) : null}
                      {req.status === 'PENDING' ? (
                        <div className="mt-2 space-y-2">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => updateRequest(req.id, 'ACCEPTED')}
                              className="rounded-lg bg-[var(--color-tertiary)] px-2 py-1 text-xs font-semibold text-white"
                            >
                              Aceitar
                            </button>
                            <button
                              type="button"
                              onClick={() => updateRequest(req.id, 'REFUSED')}
                              className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-600"
                            >
                              Recusar
                            </button>
                            <button
                              type="button"
                              onClick={() => startPropose(req)}
                              className="rounded-lg border border-[var(--color-secondary)] px-2 py-1 text-xs font-semibold text-[var(--color-secondary)]"
                            >
                              Sugerir horário
                            </button>
                          </div>
                          {proposingId === req.id ? (
                            <div className="space-y-2 rounded-lg bg-[var(--color-surface)] p-2">
                              <input
                                type="date"
                                value={proposeDate}
                                onChange={(e) => setProposeDate(e.target.value)}
                                className={inputClassName}
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="time"
                                  value={proposeStart}
                                  onChange={(e) =>
                                    setProposeStart(e.target.value)
                                  }
                                  className={inputClassName}
                                />
                                <input
                                  type="time"
                                  value={proposeEnd}
                                  onChange={(e) => setProposeEnd(e.target.value)}
                                  className={inputClassName}
                                />
                              </div>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => submitPropose(req.id)}
                                  className="rounded-lg bg-[var(--color-secondary)] px-2 py-1 text-xs font-semibold text-white"
                                >
                                  Enviar sugestão
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setProposingId(null)}
                                  className="rounded-lg border border-[var(--color-border)] px-2 py-1 text-xs"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                      {req.status === 'ACCEPTED' ? (
                        <button
                          type="button"
                          onClick={() => completeRequest(req.id)}
                          className="mt-2 rounded-lg bg-[var(--color-secondary)] px-2 py-1 text-xs font-semibold text-white"
                        >
                          Marcar como concluído
                        </button>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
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
