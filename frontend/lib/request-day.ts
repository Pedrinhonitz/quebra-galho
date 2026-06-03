import { isSameDay, parseISO } from 'date-fns';

type RequestWithDates = {
  startsAt: string;
  status: string;
  proposedStartsAt?: string | null;
};

export function requestOnDay(req: RequestWithDates, day: Date): boolean {
  if (isSameDay(parseISO(req.startsAt), day)) {
    return true;
  }
  if (
    req.status === 'TIME_PROPOSED' &&
    req.proposedStartsAt &&
    isSameDay(parseISO(req.proposedStartsAt), day)
  ) {
    return true;
  }
  return false;
}
