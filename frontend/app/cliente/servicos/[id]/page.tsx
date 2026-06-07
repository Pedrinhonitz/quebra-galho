import { Suspense } from 'react';
import { ServiceDetailContract } from '@/components/service-detail-contract';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClienteServicoPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <p className="text-[var(--color-text-muted)]">Carregando serviço...</p>
      }
    >
      <ServiceDetailContract serviceId={id} />
    </Suspense>
  );
}
