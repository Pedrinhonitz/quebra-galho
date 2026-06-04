export type SearchResult = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: string | number;
  provider: { id: string; name: string; city: string };
  averageRating: number;
};

export type ServiceDetail = SearchResult & {
  reviewCount: number;
  provider: { id: string; name: string; city: string; email: string };
};

export type ClientRequest = {
  id: string;
  startsAt: string;
  endsAt: string;
  status:
    | 'PENDING'
    | 'TIME_PROPOSED'
    | 'ACCEPTED'
    | 'REFUSED'
    | 'CANCELLED'
    | 'COMPLETED';
  proposedStartsAt: string | null;
  proposedEndsAt: string | null;
  notes: string | null;
  service?: { id: string; title: string };
  provider?: { id: string; name: string; city: string };
  review?: { id: string; rating: number; comment: string | null } | null;
};

export type ClientProfile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  city: string;
  role: string;
};
