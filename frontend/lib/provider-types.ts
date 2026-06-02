export type ServiceOffering = {
  id: string;
  providerId: string;
  title: string;
  description: string;
  category: string;
  price: string | number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AvailabilitySlot = {
  id: string;
  providerId: string;
  startsAt: string;
  endsAt: string;
};

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'REFUSED' | 'CANCELLED';

export type ServiceRequest = {
  id: string;
  clientId: string;
  providerId: string;
  serviceId: string;
  startsAt: string;
  endsAt: string;
  status: RequestStatus;
  notes: string | null;
  client?: { id: string; name: string; email: string };
  service?: { id: string; title: string };
};

export type ProviderProfile = {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    phone: string | null;
  };
  summary: { activeCount: number; inactiveCount: number; totalCount: number };
};
