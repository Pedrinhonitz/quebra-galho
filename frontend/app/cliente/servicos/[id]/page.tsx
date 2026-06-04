import { ServiceDetailContract } from '@/components/service-detail-contract';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClienteServicoPage({ params }: PageProps) {
  const { id } = await params;
  return <ServiceDetailContract serviceId={id} />;
}
