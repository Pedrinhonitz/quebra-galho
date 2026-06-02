'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from '@/lib/form-styles';
import { parseApiError } from '@/lib/parse-api-error';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [resetUrl, setResetUrl] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');
    setResetUrl(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(parseApiError(data));
        return;
      }
      setMessage(data.message ?? 'Solicitação enviada.');
      if (typeof data.resetUrl === 'string') {
        setResetUrl(data.resetUrl);
      }
    } catch {
      setError('Não foi possível conectar ao servidor');
    } finally {
      setLoading(false);
    }
  }

  if (message) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-[var(--color-text-muted)]">{message}</p>
        {resetUrl ? (
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left">
            <p className="mb-2 text-xs font-medium text-[var(--color-text-muted)]">
              Link para redefinir a senha (ambiente local):
            </p>
            <a
              href={resetUrl}
              className="break-all text-sm font-medium text-[var(--color-secondary)] hover:underline"
            >
              {resetUrl}
            </a>
          </div>
        ) : null}
        <Link
          href="/login"
          className="inline-block text-sm font-medium text-[var(--color-secondary)] hover:underline"
        >
          Voltar ao login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className={labelClassName}>
          E-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClassName}
          placeholder="seu@email.com"
        />
      </div>
      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className={primaryButtonClassName}
      >
        {loading ? 'Enviando...' : 'Enviar link de redefinição'}
      </button>
      <p className="text-center">
        <Link
          href="/login"
          className="text-sm font-medium text-[var(--color-secondary)] hover:underline"
        >
          Voltar ao login
        </Link>
      </p>
    </form>
  );
}
