import { formatCurrency } from '../lib/format';
import { LiveDot } from './icons';

export interface TickerEntry {
  key: number;
  bidderId: number | null;
  amount: string | null;
  at: string;
}

interface Props {
  entries: TickerEntry[];
  myId: number | null;
}

export default function BidTicker({ entries, myId }: Props) {
  return (
    <div className="ticker">
      <div className="ticker-title">
        <LiveDot />
        Live activity
      </div>
      {entries.length === 0 && <div className="ticker-empty">Bids will appear here in real time</div>}
      {entries.map((e) => (
        <div key={e.key} className="ticker-item">
          <span>
            <strong>{e.bidderId !== null && e.bidderId === myId ? 'You' : `Bidder #${e.bidderId ?? '?'}`}</strong> bid{' '}
            <span className="ticker-amount">{formatCurrency(e.amount)}</span>
          </span>
          <span>{e.at}</span>
        </div>
      ))}
    </div>
  );
}
