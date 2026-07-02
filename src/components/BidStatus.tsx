import type { Auction } from '../types';

function formatCurrency(v: string | null): string {
  if (v === null) return '';
  return '$ ' + Number(v).toLocaleString('en-US');
}

interface Props {
  auction: Auction;
  myId: number | null;
}

export default function BidStatus({ auction, myId }: Props) {
  if (auction.status === 'pending') {
    return <div className="status status-before">Please `Bid` to Start</div>;
  }

  if (auction.status === 'active') {
    const byYou = auction.highest_bidder?.id === myId;
    return (
      <div className="status status-during">
        <div className="amount">{formatCurrency(auction.current_price)}</div>
        <div className="by">Current Bid {byYou ? 'by You' : 'by another bidder'}</div>
      </div>
    );
  }

  const iWon = auction.highest_bidder?.id === myId;
  return (
    <div className="status status-end">
      <div className="winner">{iWon ? 'You are the winner' : 'Auction ended'}</div>
    </div>
  );
}
