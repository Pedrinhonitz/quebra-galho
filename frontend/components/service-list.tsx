'use client';

import { useCallback, useEffect, useState } from 'react';
import { ServiceFormModal } from '@/components/service-form-modal';
import { ServiceOffering } from '@/lib/provider-types';
import { primaryButtonClassName } from '@/lib/form-styles';

export function ServiceList() {
  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceOffering | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/provider/services');
    if (res.ok) {
      setServices(await res.json());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleActive(service: ServiceOffering) {
    await fetch(`/api/provider/services/${service.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !service.active }),
    });
    load();
  }

  async function remove(service: ServiceOffering) {
    if (!confirm(`Excluir o serviço "${service.title}"?`)) {
      return;
    }
    await fetch(`/api/provider/services/${service.id}`, { method: 'DELETE' });
    load();
  }

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(service: ServiceOffering) {
    setEditing(service);
    setModalOpen(true);
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-secondary)]">
          Meus serviços
        </h1>
        <button type="button" onClick={openCreate} className={primaryButtonClassName}>
          Novo serviço
        </button>
      </div>

      {loading ? (
        <p className="text-[var(--color-text-muted)]">Carregando...</p>
      ) : services.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--color-border)] bg-white p-8 text-center text-[var(--color-text-muted)]">
          Nenhum serviço cadastrado. Clique em Novo serviço para começar.
        </p>
      ) : (
        <ul className="space-y-4">
          {services.map((service) => (
            <li
              key={service.id}
              className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-[var(--color-text)]">
                      {service.title}
                    </h2>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        service.active
                          ? 'bg-[var(--color-tertiary)]/20 text-[var(--color-tertiary)]'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {service.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {service.category} · R${' '}
                    {Number(service.price).toFixed(2)}
                  </p>
                  <p className="mt-2 text-sm text-[var(--color-text)]">
                    {service.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(service)}
                    className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-sm font-medium"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(service)}
                    className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-sm font-medium"
                  >
                    {service.active ? 'Inativar' : 'Reativar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(service)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ServiceFormModal
        open={modalOpen}
        service={editing}
        onClose={() => setModalOpen(false)}
        onSaved={load}
      />
    </div>
  );
}
