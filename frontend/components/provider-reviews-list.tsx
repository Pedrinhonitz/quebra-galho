'use client';

import { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type ReviewItem = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  client: { id: string; name: string } | null;
  serviceTitle: string;
};

type ReviewsResponse = {
  averageRating: number;
  total: number;
  items: ReviewItem[];
};

export function ProviderReviewsList() {
  const [data, setData] = useState<ReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/provider/reviews');
      if (res.ok) {
        setData(await res.json());
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return <p className="text-[var(--color-text-muted)]">Carregando...</p>;
  }

  if (!data) {
    return <p className="text-red-600">Não foi possível carregar avaliações</p>;
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--color-secondary)]">
        Minhas avaliações
      </h1>

      <div className="mb-8 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-center shadow-sm">
        <p className="text-4xl font-bold text-[var(--color-primary)]">
          {data.averageRating > 0 ? data.averageRating.toFixed(1) : '—'}
        </p>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Média geral · {data.total} avaliação(ões)
        </p>
      </div>

      {data.items.length === 0 ? (
        <p className="text-center text-[var(--color-text-muted)]">
          Você ainda não recebeu avaliações.
        </p>
      ) : (
        <ul className="space-y-4">
          {data.items.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">{item.serviceTitle}</p>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {item.client?.name ?? 'Cliente'} ·{' '}
                    {format(parseISO(item.createdAt), "d MMM yyyy", {
                      locale: ptBR,
                    })}
                  </p>
                </div>
                <span className="text-lg font-bold text-[var(--color-primary)]">
                  {item.rating} ★
                </span>
              </div>
              {item.comment ? (
                <p className="mt-3 text-sm text-[var(--color-text)]">
                  {item.comment}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
