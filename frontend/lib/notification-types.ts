export type NotificationItem = {
  requestId: string;
  type: 'pending_request' | 'time_proposal';
  title: string;
  summary: string;
  createdAt: string;
  startsAt: string;
  endsAt: string;
  proposedStartsAt: string | null;
  proposedEndsAt: string | null;
  counterpartName: string;
};

export type NotificationListResponse = {
  items: NotificationItem[];
};
