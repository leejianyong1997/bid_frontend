import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../lib/api';
import type { Auction } from '../types';
import { useAuth } from '../auth/AuthContext';
import { phaseOf } from '../lib/format';
import echo from '../lib/echo';
import CountdownTimer from '../components/CountdownTimer';
import BidStatus from '../components/BidStatus';
import ActionBar from '../components/ActionBar';
import AppShell from '../components/AppShell';

export default function AuctionPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchAuction = useCallback(async () => {
    const res = await api.get<{ data: Auction }>(`/auctions/${id}`);
    setAuction(res.data.data);
  }, [id]);

  useEffect(() => {
    fetchAuction();
    const t = window.setInterval(fetchAuction, 5000);
    return () => window.clearInterval(t);
  }, [fetchAuction]);

  useEffect(() => {
    if (auction && phaseOf(auction) === 'ended') {
      navigate(`/auctions/${id}/result`, { replace: true });
    }
  }, [auction, id, navigate]);

  useEffect(() => {
    const channel = echo.channel(`auction.${id}`);
    channel.listen('.bid.placed', (data: Auction) => setAuction(data));
    channel.listen('.auction.ended', (data: Auction) => setAuction(data));
    return () => {
      echo.leave(`auction.${id}`);
    };
  }, [id]);

  async function handleBid(amount: number) {
    setError(null);
    try {
      const res = await api.post<{ data: Auction }>(`/auctions/${id}/bids`, { amount });
      setAuction(res.data.data);
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } } };
      setError(err.response?.data?.message ?? 'Failed to place bid');
    }
  }

  if (!auction) {
    return (
      <AppShell>
        <div className="card">
          <div className="loading">
            <span className="spinner" />
            <span>Loading auction…</span>
          </div>
        </div>
      </AppShell>
    );
  }

  const phase = phaseOf(auction);
  const canBid = phase === 'open' || phase === 'live';

  return (
    <AppShell>
      <div className="card">
        <div className="topbar">
          <span className="clock">
            <CountdownTimer endsAt={auction.ends_at} serverNow={auction.server_now} />
          </span>
          <Link to="/" className="back-btn">
            Back
          </Link>
        </div>

        <div className="product">{auction.product.name}</div>

        {phase === 'upcoming' ? (
          <div className="status status-before">
            <div>Auction is about to start</div>
            <div className="startin">
              Starts in <CountdownTimer endsAt={auction.start_at} serverNow={auction.server_now} />
            </div>
          </div>
        ) : (
          <BidStatus auction={auction} myId={user?.id ?? null} />
        )}

        <ActionBar
          auction={auction}
          userName={user?.name ?? ''}
          disabled={!canBid}
          error={error}
          onBid={handleBid}
        />
      </div>
    </AppShell>
  );
}
