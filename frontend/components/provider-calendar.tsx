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
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { AvailabilitySlot, ServiceRequest } from '@/lib/provider-types';
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from '@/lib/form-styles';
import { refreshNotifications } from '@/components/nav-notification-bell';
import { parseApiError } from '@/lib/parse-api-error';
import { requestOnDay } from '@/lib/request-day';

export function ProviderCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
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

  const range = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return { start, end, days: eachDayOfInterval({ start, end }) };
  }, [currentMonth]);

  const load = useCallback(async () => {
    setLoading(true);
    const from = range.start.toISOString();
    const to = range.end.toISOString();
    const [availRes, reqRes] = await Promise.all([
      fetch(`/api/provider/availability?from=${from}&to=${to}`),
      fetch(`/api/provider/requests?from=${from}&to=${to}`),
    ]);
    if (availRes.ok) {
      setAvailability(await availRes.json());
    }
    if (reqRes.ok) {
      setRequests(await reqRes.json());
    }
    setLoading(false);
  }, [range.start, range.end]);

  useEffect(() => {
    load();
  }, [load]);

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

  function eventsOnDay(day: Date) {
    const avail = availability.filter((s) =>
      isSameDay(parseISO(s.startsAt), day),
    ).length;
    const reqs = requests.filter((r) => requestOnDay(r, day)).length;
    return { avail, reqs };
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

  const statusLabel: Record<string, string> = {
    PENDING: 'Pendente',
    TIME_PROPOSED: 'Aguardando resposta do cliente',
    ACCEPTED: 'Aceita',
    REFUSED: 'Recusada',
    CANCELLED: 'Cancelada',
    COMPLETED: 'Concluída',
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--color-secondary)]">
        Agenda
      </h1>

      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[var(--color-tertiary)]" />
          Disponível
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[var(--color-primary)]" />
          Solicitação pendente
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-purple-500" />
          Horário sugerido
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[var(--color-secondary)]" />
          Solicitação aceita
        </span>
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
                const { avail, reqs } = eventsOnDay(day);
                const inMonth = isSameMonth(day, currentMonth);
                const selected = selectedDay && isSameDay(day, selectedDay);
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
                        <span className="truncate rounded bg-[var(--color-tertiary)]/25 px-1 text-[10px]">
                          {avail} disp.
                        </span>
                      ) : null}
                      {reqs > 0 ? (
                        <span className="truncate rounded bg-[var(--color-primary)]/25 px-1 text-[10px]">
                          {reqs} ped.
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
                      className="rounded-lg border border-[var(--color-border)] p-3 text-sm"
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
                      <p className="mt-1 text-xs">
                        {statusLabel[req.status] ?? req.status}
                      </p>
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
