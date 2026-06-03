'use client';

import { FormEvent, useState } from 'react';
import { primaryButtonClassName } from '@/lib/form-styles';
import { parseApiError } from '@/lib/parse-api-error';

type ReviewFormProps = {
  requestId: string;
  onSubmitted: () => void;
};

export function ReviewForm({ requestId, onSubmitted }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/client/requests/${requestId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment: comment || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(parseApiError(data));
        return;
      }
      onSubmitted();
    } catch {
      setError('Não foi possível enviar a avaliação');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-lg border border-[var(--color-border)] p-4">
      <p className="text-sm font-medium">Avaliar serviço concluído</p>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            className={`text-2xl ${star <= rating ? 'text-[var(--color-primary)]' : 'text-gray-300'}`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Comentário (opcional)"
        rows={2}
        className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm"
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button type="submit" disabled={loading} className={primaryButtonClassName}>
        {loading ? 'Enviando...' : 'Enviar avaliação'}
      </button>
    </form>
  );
}
