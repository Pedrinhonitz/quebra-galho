'use client';

import { useEffect, useState } from 'react';
import { ProviderProfile } from '@/lib/provider-types';

export function ProfileCard() {
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/provider/profile');
      if (res.ok) {
        setProfile(await res.json());
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return <p className="text-[var(--color-text-muted)]">Carregando...</p>;
  }

  if (!profile) {
    return <p className="text-red-600">Não foi possível carregar o perfil</p>;
  }

  const { user, summary } = profile;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--color-secondary)]">
        Meu perfil
      </h1>
      <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
        <dl className="space-y-4">
          <div>
            <dt className="text-sm text-[var(--color-text-muted)]">Nome</dt>
            <dd className="font-semibold text-[var(--color-text)]">{user.name}</dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-text-muted)]">E-mail</dt>
            <dd className="font-semibold text-[var(--color-text)]">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-text-muted)]">Telefone</dt>
            <dd className="font-semibold text-[var(--color-text)]">
              {user.phone ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-text-muted)]">Cidade</dt>
            <dd className="font-semibold text-[var(--color-text)]">
              {user.city ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-text-muted)]">Papel</dt>
            <dd className="font-semibold text-[var(--color-text)]">Prestador</dd>
          </div>
        </dl>
        <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[var(--color-border)] pt-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-[var(--color-primary)]">
              {summary.activeCount}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">Ativos</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-[var(--color-text-muted)]">
              {summary.inactiveCount}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">Inativos</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-[var(--color-secondary)]">
              {summary.totalCount}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">Total</p>
          </div>
        </div>
      </div>
    </div>
  );
}
