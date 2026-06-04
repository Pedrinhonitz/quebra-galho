'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { UserRole } from '@/lib/auth';
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from '@/lib/form-styles';
import { parseApiError } from '@/lib/parse-api-error';

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('CLIENT');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, city, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(parseApiError(data));
        return;
      }
      router.push('/login?cadastro=ok');
    } catch {
      setError('Não foi possível conectar ao servidor');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <span className={labelClassName}>Tipo de conta</span>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('CLIENT')}
            className={`rounded-xl border-2 py-3 text-sm font-semibold transition ${
              role === 'CLIENT'
                ? 'border-[var(--color-secondary)] bg-[var(--color-secondary)] text-white'
                : 'border-[var(--color-border)] text-[var(--color-text-muted)]'
            }`}
          >
            Cliente
          </button>
          <button
            type="button"
            onClick={() => setRole('PROVIDER')}
            className={`rounded-xl border-2 py-3 text-sm font-semibold transition ${
              role === 'PROVIDER'
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                : 'border-[var(--color-border)] text-[var(--color-text-muted)]'
            }`}
          >
            Prestador
          </button>
        </div>
      </div>
      <div>
        <label htmlFor="name" className={labelClassName}>
          Nome completo
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClassName}
        />
      </div>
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
        />
      </div>
      <div>
        <label htmlFor="phone" className={labelClassName}>
          Telefone
        </label>
        <input
          id="phone"
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputClassName}
          placeholder="(00) 00000-0000"
        />
      </div>
      <div>
        <label htmlFor="city" className={labelClassName}>
          Cidade
        </label>
        <input
          id="city"
          type="text"
          required
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className={inputClassName}
          placeholder="Ex.: Chapecó"
        />
      </div>
      <div>
        <label htmlFor="password" className={labelClassName}>
          Senha
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClassName}
        />
      </div>
      <div>
        <label htmlFor="confirmPassword" className={labelClassName}>
          Confirmar senha
        </label>
        <input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={inputClassName}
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
        {loading ? 'Cadastrando...' : 'Criar conta'}
      </button>
    </form>
  );
}
