'use client';

import { useEffect, useState } from 'react';
import { ClientProfile } from '@/lib/client-types';

export function ClientProfileCard() {
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/client/profile');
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

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--color-secondary)]">
        Meu perfil
      </h1>
      <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
        <dl className="space-y-4">
          <div>
            <dt className="text-sm text-[var(--color-text-muted)]">Nome</dt>
            <dd className="font-semibold">{profile.name}</dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-text-muted)]">E-mail</dt>
            <dd className="font-semibold">{profile.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-text-muted)]">Telefone</dt>
            <dd className="font-semibold">{profile.phone ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-text-muted)]">Cidade</dt>
            <dd className="font-semibold">{profile.city}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
