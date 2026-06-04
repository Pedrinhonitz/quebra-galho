'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { SearchResult } from '@/lib/client-types';
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from '@/lib/form-styles';

export function ClientSearch() {
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSearch(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setSearched(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (city.trim()) params.set('city', city.trim());
    const res = await fetch(`/api/client/search?${params.toString()}`);
    if (res.ok) {
      setResults(await res.json());
    }
    setLoading(false);
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--color-secondary)]">
        Buscar serviços
      </h1>
      <form
        onSubmit={handleSearch}
        className="mb-8 grid gap-4 rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm sm:grid-cols-2"
      >
        <div>
          <label htmlFor="q" className={labelClassName}>
            Nome do serviço
          </label>
          <input
            id="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={inputClassName}
            placeholder="Ex.: elétrica, pintura..."
          />
        </div>
        <div>
          <label htmlFor="city" className={labelClassName}>
            Cidade
          </label>
          <input
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={inputClassName}
            placeholder="Ex.: Chapecó"
          />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={loading} className={primaryButtonClassName}>
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>
      </form>

      {searched && results.length === 0 ? (
        <p className="text-center text-[var(--color-text-muted)]">
          Nenhum serviço encontrado.
        </p>
      ) : null}

      <ul className="grid gap-4 sm:grid-cols-2">
        {results.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-sm"
          >
            <h2 className="font-semibold text-[var(--color-text)]">{item.title}</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              {item.category} · R$ {Number(item.price).toFixed(2)}
            </p>
            <p className="mt-2 text-sm">
              {item.provider.name} · {item.provider.city}
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {item.averageRating > 0
                ? `${item.averageRating} estrelas`
                : 'Sem avaliações'}
            </p>
            <Link
              href={`/cliente/servicos/${item.id}`}
              className="mt-4 inline-block text-sm font-semibold text-[var(--color-secondary)] hover:underline"
            >
              Ver detalhes e contratar
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
