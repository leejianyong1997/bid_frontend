import { useEffect, useState } from 'react';
import type { Auction } from '../types';

interface Props {
  auction: Auction;
  userName: string;
  disabled: boolean;
  error: string | null;
  onBid: (amount: number) => Promise<void>;
}

function nextDefault(auction: Auction): number {
  return auction.current_price === null
    ? Number(auction.starting_price)
    : Number(auction.current_price) + 100;
}

export default function ActionBar({ auction, userName, disabled, error, onBid }: Props) {
  const [amount, setAmount] = useState<number>(nextDefault(auction));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setAmount(nextDefault(auction));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auction.current_price, auction.starting_price]);

  async function submit() {
    setSubmitting(true);
    try {
      await onBid(amount);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="actionbar">
      <div className="row">
        <input
          className="amount-input"
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          disabled={disabled || submitting}
        />
        <input className="name-input" value={userName} readOnly title="Bidder (current logged-in user)" />
        <button className="inc" onClick={() => setAmount((a) => a + 100)} disabled={disabled || submitting}>
          +100
        </button>
        <button className="bid" onClick={submit} disabled={disabled || submitting}>
          Bid
        </button>
      </div>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
