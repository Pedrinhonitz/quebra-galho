'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { ServiceDetail } from '@/lib/client-types';
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from '@/lib/form-styles';
import { parseApiError } from '@/lib/parse-api-error';

type ServiceDetailContractProps = {
  serviceId: string;
};

export function ServiceDetailContract({ serviceId }: ServiceDetailContractProps) {
  const router = useRouter();
  const [service, setService] = useState<ServiceDetail | null>(null);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/client/services/${serviceId}`);
      if (res.ok) {
        setService(await res.json());
      }
    }
    load();
  }, [serviceId]);

  async function handleContract(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    const startsAt = new Date(date);
    startsAt.setHours(sh, sm, 0, 0);
    const endsAt = new Date(date);
    endsAt.setHours(eh, em, 0, 0);

    try {
      const res = await fetch('/api/client/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId,
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          notes: notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(parseApiError(data));
        return;
      }
      router.push('/cliente/agenda?contrato=ok');
    } catch {
      setError('Não foi possível solicitar o serviço');
    } finally {
      setLoading(false);
    }
  }

  if (!service) {
    return <p className="text-[var(--color-text-muted)]">Carregando...</p>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[var(--color-secondary)]">
          {service.title}
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          {service.category} · R$ {Number(service.price).toFixed(2)}
        </p>
        <p className="mt-4 text-[var(--color-text)]">{service.description}</p>
        <div className="mt-6 border-t border-[var(--color-border)] pt-4">
          <p className="font-semibold">{service.provider.name}</p>
          <p className="text-sm text-[var(--color-text-muted)]">
            {service.provider.city}
          </p>
          <p className="mt-1 text-sm">
            {service.averageRating > 0
              ? `${service.averageRating} estrelas (${service.reviewCount} avaliações)`
              : 'Sem avaliações ainda'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleContract}
        className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm"
      >
        <h2 className="mb-4 text-lg font-bold">Contratar serviço</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="date" className={labelClassName}>
              Data
            </label>
            <input
              id="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="startTime" className={labelClassName}>
                Início
              </label>
              <input
                id="startTime"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor="endTime" className={labelClassName}>
                Fim
              </label>
              <input
                id="endTime"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className={inputClassName}
              />
            </div>
          </div>
          <div>
            <label htmlFor="notes" className={labelClassName}>
              Observações
            </label>
            <textarea
              id="notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputClassName}
            />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button type="submit" disabled={loading} className={primaryButtonClassName}>
            {loading ? 'Enviando...' : 'Solicitar serviço'}
          </button>
        </div>
      </form>
    </div>
  );
}
