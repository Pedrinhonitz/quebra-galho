import { ClientCalendar } from '@/components/client-calendar';

type PageProps = {
  searchParams: Promise<{
    contrato?: string;
    pago?: string;
    requestId?: string;
    focusDate?: string;
  }>;
};

export default async function ClienteAgendaPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const successMessage =
    params.pago === 'ok' || params.contrato === 'ok'
      ? 'Pagamento confirmado! Aguarde a confirmação do prestador.'
      : null;
  return (
    <ClientCalendar
      successMessage={successMessage}
      highlightRequestId={params.requestId}
      focusDate={params.focusDate}
    />
  );
}
