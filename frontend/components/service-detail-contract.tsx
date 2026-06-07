'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { FakePaymentForm } from '@/components/fake-payment-form';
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

type StoredBooking = {
  serviceId: string;
  startsAt: string;
  endsAt: string;
  notes: string;
  date: string;
  startTime: string;
  endTime: string;
};

function bookingStorageKey(serviceId: string) {
  return `booking:${serviceId}`;
}

function readBooking(serviceId: string): StoredBooking | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const raw = sessionStorage.getItem(bookingStorageKey(serviceId));
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as StoredBooking;
  } catch {
    return null;
  }
}

function writeBooking(serviceId: string, booking: StoredBooking) {
  sessionStorage.setItem(bookingStorageKey(serviceId), JSON.stringify(booking));
}

function clearBooking(serviceId: string) {
  sessionStorage.removeItem(bookingStorageKey(serviceId));
}

export function ServiceDetailContract({ serviceId }: ServiceDetailContractProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentSectionRef = useRef<HTMLDivElement>(null);
  const isPaymentStep = searchParams.get('step') === 'payment';

  const [service, setService] = useState<ServiceDetail | null>(null);
  const [booking, setBooking] = useState<StoredBooking | null>(null);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/client/services/${serviceId}`);
      if (res.ok) {
        setService(await res.json());
      }
    }
    load();
  }, [serviceId]);

  useEffect(() => {
    const stored = readBooking(serviceId);
    if (stored) {
      setBooking(stored);
      setDate(stored.date);
      setStartTime(stored.startTime);
      setEndTime(stored.endTime);
      setNotes(stored.notes);
    }
  }, [serviceId]);

  useEffect(() => {
    if (isPaymentStep && booking && paymentSectionRef.current) {
      paymentSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [isPaymentStep, booking]);

  function buildBookingSlot(): StoredBooking {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    const startsAt = new Date(date);
    startsAt.setHours(sh, sm, 0, 0);
    const endsAt = new Date(date);
    endsAt.setHours(eh, em, 0, 0);
    return {
      serviceId,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      notes,
      date,
      startTime,
      endTime,
    };
  }

  function handleContinue(event: FormEvent) {
    event.preventDefault();
    setError('');

    const slot = buildBookingSlot();
    if (new Date(slot.endsAt) <= new Date(slot.startsAt)) {
      setError('Horário final deve ser após o inicial');
      return;
    }

    writeBooking(serviceId, slot);
    setBooking(slot);
    router.replace(`/cliente/servicos/${serviceId}?step=payment`);
  }

  function handleBack() {
    router.replace(`/cliente/servicos/${serviceId}`);
  }

  async function handleConfirmPayment() {
    if (!booking || !service) {
      throw new Error('Dados do agendamento não encontrados');
    }

    const createRes = await fetch('/api/client/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceId,
        startsAt: booking.startsAt,
        endsAt: booking.endsAt,
        notes: booking.notes || undefined,
      }),
    });
    const created = await createRes.json();
    if (!createRes.ok) {
      throw new Error(parseApiError(created));
    }
    if (!created.id) {
      throw new Error('Resposta inválida ao criar solicitação');
    }

    const confirmRes = await fetch(
      `/api/client/requests/${created.id}/confirm-payment`,
      { method: 'POST' },
    );
    const confirmed = await confirmRes.json();
    if (!confirmRes.ok) {
      throw new Error(parseApiError(confirmed));
    }

    clearBooking(serviceId);
  }

  if (!service) {
    return <p className="text-[var(--color-text-muted)]">Carregando...</p>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-2 text-sm">
        <span
          className={`rounded-full px-3 py-1 font-medium ${
            !isPaymentStep
              ? 'bg-[var(--color-primary)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
          }`}
        >
          1. Agendamento
        </span>
        <span className="text-[var(--color-text-muted)]">→</span>
        <span
          className={`rounded-full px-3 py-1 font-medium ${
            isPaymentStep
              ? 'bg-[var(--color-primary)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
          }`}
        >
          2. Pagamento
        </span>
      </div>

      {!isPaymentStep ? (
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
            onSubmit={handleContinue}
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
              <button type="submit" className={primaryButtonClassName}>
                Continuar para pagamento
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {isPaymentStep && !booking ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[var(--color-secondary)]">
            Sessão expirada
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Os dados do agendamento não foram encontrados. Volte e preencha
            novamente.
          </p>
          <Link
            href={`/cliente/servicos/${serviceId}`}
            className="mt-4 inline-block text-sm font-semibold text-[var(--color-secondary)]"
          >
            Recomeçar agendamento
          </Link>
        </div>
      ) : null}

      {isPaymentStep && booking ? (
        <FakePaymentForm
          paymentSectionRef={paymentSectionRef}
          summary={{
            startsAt: booking.startsAt,
            endsAt: booking.endsAt,
            service: {
              title: service.title,
              price: service.price,
            },
            provider: {
              name: service.provider.name,
              city: service.provider.city,
            },
          }}
          onConfirm={handleConfirmPayment}
          onBack={handleBack}
        />
      ) : null}
    </div>
  );
}
