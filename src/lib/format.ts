import type { Auction } from '../types';

export type Phase = 'upcoming' | 'open' | 'live' | 'ended';

export function phaseOf(a: Auction): Phase {
  if (a.status === 'ended') return 'ended';
  const started = new Date(a.server_now).getTime() >= new Date(a.start_at).getTime();
  if (!started) return 'upcoming';
  return a.status === 'active' ? 'live' : 'open';
}

export const PHASE_LABEL: Record<Phase, string> = {
  upcoming: 'Upcoming',
  open: 'Open',
  live: 'Live',
  ended: 'Ended',
};

export function formatCurrency(v: string | null): string {
  if (v === null) return '—';
  return '$ ' + Number(v).toLocaleString('en-US');
}
