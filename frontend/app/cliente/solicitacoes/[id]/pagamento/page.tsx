'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useCallback, useEffect, useState } from 'react';
import { FakePaymentForm } from '@/components/fake-payment-form';
import { PaymentRequestDetail } from '@/lib/client-types';
import { statusLabel } from '@/lib/request-status-styles';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function PagamentoPage({ params }: PageProps) {
  const { id: requestId } = use(params);
  const router = useRouter();
  const [request, setRequest] = useState<PaymentRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alreadyPaid, setAlreadyPaid] = useState(false);
  const [otherStatus, setOtherStatus] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setAlreadyPaid(false);
    setOtherStatus(null);
    setRequest(null);

    try {
      const res = await fetch(`/api/client/requests/${requestId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : (data.message ?? 'Solicitação não encontrada'),
        );
        return;
      }
      if (data.status === 'AWAITING_PAYMENT') {
        setRequest(data);
        return;
      }
      if (data.status === 'PENDING') {
        setAlreadyPaid(true);
        return;
      }
      setOtherStatus(data.status);
    } catch {
      setError('Não foi possível carregar a solicitação');
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <p className="text-[var(--color-text-muted)]">Carregando pagamento...</p>
    );
  }

  if (alreadyPaid) {
    return (
      <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-[var(--color-secondary)]">
          Pagamento já confirmado
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Esta solicitação já foi enviada ao prestador. Aguarde a confirmação na
          sua agenda.
        </p>
        <Link
          href="/cliente/agenda"
          className="mt-4 inline-block text-sm font-semibold text-[var(--color-secondary)]"
        >
          Ir para agenda
        </Link>
      </div>
    );
  }

  if (otherStatus) {
    return (
      <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-[var(--color-secondary)]">
          Pagamento indisponível
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Esta solicitação está com status{' '}
          <strong>{statusLabel(otherStatus)}</strong> e não pode ser paga.
        </p>
        <Link
          href="/cliente/agenda"
          className="mt-4 inline-block text-sm font-semibold text-[var(--color-secondary)]"
        >
          Ir para agenda
        </Link>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
        <p className="text-red-600">{error || 'Solicitação não encontrada'}</p>
        <div className="mt-4 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => load()}
            className="text-sm font-semibold text-[var(--color-secondary)]"
          >
            Tentar novamente
          </button>
          <button
            type="button"
            onClick={() => router.push('/cliente/agenda')}
            className="text-sm font-semibold text-[var(--color-text-muted)]"
          >
            Voltar para agenda
          </button>
        </div>
      </div>
    );
  }

  return (
    <FakePaymentForm
      summary={{
        requestId: request.id,
        startsAt: request.startsAt,
        endsAt: request.endsAt,
        service: request.service
          ? {
              title: request.service.title,
              price: request.service.price ?? 0,
            }
          : undefined,
        provider: request.provider,
      }}
      onConfirm={async () => {
        const res = await fetch(
          `/api/client/requests/${request.id}/confirm-payment`,
          { method: 'POST' },
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            Array.isArray(data.message)
              ? data.message.join(', ')
              : (data.message ?? 'Não foi possível confirmar o pagamento'),
          );
        }
      }}
    />
  );
}
