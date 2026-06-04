import { ProviderCalendar } from '@/components/provider-calendar';

type PageProps = {
  searchParams: Promise<{ requestId?: string; focusDate?: string }>;
};

export default async function PrestadorAgendaPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <ProviderCalendar
      highlightRequestId={params.requestId}
      focusDate={params.focusDate}
    />
  );
}
