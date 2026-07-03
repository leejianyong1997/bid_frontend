import type { Auction } from '../types';
import { PHASE_LABEL, formatCurrency, phaseOf } from '../lib/format';
import { ArrowRightIcon, ClockIcon, LiveDot } from './icons';

interface Props {
  auction: Auction;
  onEnter: (id: number) => void;
}

export default function AuctionCard({ auction, onEnter }: Props) {
  const phase = phaseOf(auction);
  const initial = auction.product.name.trim()[0]?.toUpperCase() ?? '?';

  return (
    <button type="button" className="auction-card" onClick={() => onEnter(auction.id)}>
      <div className="card-art">
        {auction.product.image_url ? (
          <img src={auction.product.image_url} alt={auction.product.name} loading="lazy" />
        ) : (
          <span className="card-art-initial">{initial}</span>
        )}
        <span className={`badge badge-${phase}`}>
          {phase === 'live' && <LiveDot />}
          {PHASE_LABEL[phase]}
        </span>
      </div>
      <div className="card-body">
        <h3 className="card-name">{auction.product.name}</h3>
        <div className="card-meta">
          <ClockIcon size={14} />
          <span>{new Date(auction.start_at).toLocaleString()}</span>
        </div>
        <div className="card-foot">
          <div>
            <div className="card-price-label">
              {auction.current_price === null ? 'Starting price' : 'Current bid'}
            </div>
            <div className="card-price">{formatCurrency(auction.current_price ?? auction.starting_price)}</div>
          </div>
          <span className="card-cta">
            Enter
            <ArrowRightIcon size={15} />
          </span>
        </div>
      </div>
    </button>
  );
}
