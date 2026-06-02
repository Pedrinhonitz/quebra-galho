'use client';

import { FormEvent, useEffect, useState } from 'react';
import { SERVICE_CATEGORIES } from '@/lib/service-categories';
import { ServiceOffering } from '@/lib/provider-types';
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from '@/lib/form-styles';
import { parseApiError } from '@/lib/parse-api-error';

type ServiceFormModalProps = {
  open: boolean;
  service?: ServiceOffering | null;
  onClose: () => void;
  onSaved: () => void;
};

export function ServiceFormModal({
  open,
  service,
  onClose,
  onSaved,
}: ServiceFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(SERVICE_CATEGORIES[0]);
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (service) {
      setTitle(service.title);
      setDescription(service.description);
      setCategory(service.category as typeof category);
      setPrice(String(service.price));
    } else {
      setTitle('');
      setDescription('');
      setCategory(SERVICE_CATEGORIES[0]);
      setPrice('');
    }
    setError('');
  }, [service, open]);

  if (!open) {
    return null;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      title,
      description,
      category,
      price: parseFloat(price),
    };

    try {
      const url = service
        ? `/api/provider/services/${service.id}`
        : '/api/provider/services';
      const res = await fetch(url, {
        method: service ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(parseApiError(data));
        return;
      }
      onSaved();
      onClose();
    } catch {
      setError('Não foi possível salvar o serviço');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-lg">
        <h2 className="mb-6 text-lg font-bold text-[var(--color-text)]">
          {service ? 'Editar serviço' : 'Novo serviço'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className={labelClassName}>
              Título
            </label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="description" className={labelClassName}>
              Descrição
            </label>
            <textarea
              id="description"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="category" className={labelClassName}>
              Categoria
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className={inputClassName}
            >
              {SERVICE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="price" className={labelClassName}>
              Preço (R$)
            </label>
            <input
              id="price"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={inputClassName}
            />
          </div>
          {error ? (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-[var(--color-border)] py-3 text-sm font-semibold text-[var(--color-text-muted)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 ${primaryButtonClassName}`}
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
