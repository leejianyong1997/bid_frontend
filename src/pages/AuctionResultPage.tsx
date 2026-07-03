import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../lib/api';
import type { Auction } from '../types';
import { useAuth } from '../auth/AuthContext';
import { formatCurrency, phaseOf } from '../lib/format';
import AppShell from '../components/AppShell';
import { TrophyIcon } from '../components/icons';

const CONFETTI_COLORS = ['#10b981', '#818cf8', '#e8c66a', '#34d399', '#6366f1'];

function ConfettiBurst() {
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className="confetti"
          style={{
            left: `${6 + i * 6.5}%`,
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            animationDelay: `${(i % 5) * 0.18}s`,
          }}
        />
      ))}
    </>
  );
}

export default function AuctionResultPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [auction, setAuction] = useState<Auction | null>(null);

  const fetchAuction = useCallback(async () => {
    const res = await api.get<{ data: Auction }>(`/auctions/${id}`);
    setAuction(res.data.data);
  }, [id]);

  useEffect(() => {
    fetchAuction();
  }, [fetchAuction]);

  useEffect(() => {
    if (auction && phaseOf(auction) !== 'ended') {
      navigate(`/auctions/${id}`, { replace: true });
    }
  }, [auction, id, navigate]);

  if (!auction) {
    return (
      <AppShell>
        <div className="card">
          <div className="loading">
            <span className="spinner" />
            <span>Loading result…</span>
          </div>
        </div>
      </AppShell>
    );
  }

  const hadBids = auction.highest_bidder !== null;
  const iWon = hadBids && auction.highest_bidder?.id === user?.id;

  return (
    <AppShell>
      <div className="card result-card">
        <div className="result">
          {iWon && <ConfettiBurst />}

          <div className={iWon ? 'result-badge is-won' : 'result-badge is-lost'}>
            {iWon ? (
              <TrophyIcon size={40} />
            ) : (
              <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 12h12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            )}
          </div>

          <h2 className="result-title">
            {iWon ? 'You won the lot' : hadBids ? 'You didn’t win this time' : 'Auction ended'}
          </h2>
          <p className="result-sub">{auction.product.name}</p>

          {iWon && <div className="result-price">{formatCurrency(auction.current_price)}</div>}
          {!iWon && hadBids && (
            <p className="result-note">Better luck next time — more lots are waiting for you.</p>
          )}
          {!hadBids && <p className="result-note">This auction ended with no bids.</p>}

          <Link to="/" className="result-cta">
            Back to auctions
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
