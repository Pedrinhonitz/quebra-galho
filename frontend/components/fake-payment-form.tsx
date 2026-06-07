'use client';

import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { FormEvent, RefObject, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from '@/lib/form-styles';
import { parseApiError } from '@/lib/parse-api-error';

export type FakePaymentSummary = {
  requestId?: string;
  startsAt: string;
  endsAt: string;
  service?: { title: string; price: string | number };
  provider?: { name: string; city?: string };
};

type FakePaymentFormProps = {
  summary: FakePaymentSummary;
  onConfirm: () => Promise<void>;
  onBack?: () => void;
  paymentSectionRef?: RefObject<HTMLDivElement | null>;
};

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function FakePaymentForm({
  summary,
  onConfirm,
  onBack,
  paymentSectionRef,
}: FakePaymentFormProps) {
  const router = useRouter();
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const price = summary.service?.price ?? 0;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');

    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length !== 16) {
      setError('Número do cartão deve ter 16 dígitos');
      return;
    }
    if (!cardName.trim()) {
      setError('Informe o nome no cartão');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      setError('Validade inválida (use MM/AA)');
      return;
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      setError('CVV inválido');
      return;
    }

    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    try {
      await onConfirm();
      router.push('/cliente/agenda?pago=ok');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível confirmar o pagamento',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div ref={paymentSectionRef} className="grid gap-8 lg:grid-cols-2">
      <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[var(--color-secondary)]">
          Pagamento
        </h1>
        <p className="mt-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Pagamento simulado — nenhuma cobrança real será feita.
        </p>

        <div className="mt-6 space-y-3 border-t border-[var(--color-border)] pt-6">
          <div>
            <p className="text-sm text-[var(--color-text-muted)]">Serviço</p>
            <p className="font-semibold">
              {summary.service?.title ?? 'Serviço'}
            </p>
          </div>
          <div>
            <p className="text-sm text-[var(--color-text-muted)]">Prestador</p>
            <p className="font-semibold">
              {summary.provider?.name ?? 'Prestador'}
              {summary.provider?.city ? ` · ${summary.provider.city}` : ''}
            </p>
          </div>
          <div>
            <p className="text-sm text-[var(--color-text-muted)]">
              Data e horário
            </p>
            <p className="font-semibold">
              {format(parseISO(summary.startsAt), "d 'de' MMMM 'de' yyyy", {
                locale: ptBR,
              })}{' '}
              · {format(parseISO(summary.startsAt), 'HH:mm')} –{' '}
              {format(parseISO(summary.endsAt), 'HH:mm')}
            </p>
          </div>
          <div className="border-t border-[var(--color-border)] pt-3">
            <p className="text-sm text-[var(--color-text-muted)]">Total</p>
            <p className="text-2xl font-bold text-[var(--color-secondary)]">
              R$ {Number(price).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm"
      >
        <h2 className="mb-4 text-lg font-bold">Dados do cartão</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="cardNumber" className={labelClassName}>
              Número do cartão
            </label>
            <input
              id="cardNumber"
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="0000 0000 0000 0000"
              required
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="cardName" className={labelClassName}>
              Nome no cartão
            </label>
            <input
              id="cardName"
              type="text"
              autoComplete="cc-name"
              placeholder="Como impresso no cartão"
              required
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="expiry" className={labelClassName}>
                Validade
              </label>
              <input
                id="expiry"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM/AA"
                required
                value={expiry}
                onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor="cvv" className={labelClassName}>
                CVV
              </label>
              <input
                id="cvv"
                type="text"
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder="123"
                required
                maxLength={4}
                value={cvv}
                onChange={(e) =>
                  setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                }
                className={inputClassName}
              />
            </div>
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <div className="flex flex-col gap-2 sm:flex-row">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                disabled={loading}
                className="w-full rounded-xl border border-[var(--color-border)] py-3 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface)] disabled:opacity-60 sm:flex-1"
              >
                Voltar
              </button>
            ) : null}
            <button
              type="submit"
              disabled={loading}
              className={`${primaryButtonClassName} ${onBack ? 'sm:flex-1' : ''}`}
            >
              {loading ? 'Processando pagamento...' : 'Confirmar pagamento'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
