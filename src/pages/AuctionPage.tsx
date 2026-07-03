import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../lib/api';
import type { Auction } from '../types';
import { useAuth } from '../auth/AuthContext';
import { PHASE_LABEL, phaseOf } from '../lib/format';
import echo from '../lib/echo';
import AppShell from '../components/AppShell';
import ProductShowcase from '../components/ProductShowcase';
import CountdownTimer from '../components/CountdownTimer';
import BidStatus from '../components/BidStatus';
import ActionBar from '../components/ActionBar';
import BidTicker, { type TickerEntry } from '../components/BidTicker';
import { LiveDot } from '../components/icons';

export default function AuctionPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ticker, setTicker] = useState<TickerEntry[]>([]);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const [outbid, setOutbid] = useState(false);
  const prevRef = useRef<{ price: string | null; leaderId: number | null }>({ price: null, leaderId: null });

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
    channel.listen('.bid.placed', (data: Auction) => {
      setAuction(data);
      setTicker((t) =>
        [
          {
            key: Date.now() + Math.random(),
            bidderId: data.highest_bidder?.id ?? null,
            amount: data.current_price,
            at: new Date().toLocaleTimeString(),
          },
          ...t,
        ].slice(0, 20),
      );
    });
    channel.listen('.auction.ended', (data: Auction) => setAuction(data));
    return () => {
      channel.stopListening('.bid.placed');
      channel.stopListening('.auction.ended');
      echo.leave(`auction.${id}`);
    };
  }, [id]);

  useEffect(() => {
    if (!auction) return;
    const prev = prevRef.current;
    const price = auction.current_price;
    const leaderId = auction.highest_bidder?.id ?? null;
    if (prev.price !== null && price !== null && Number(price) !== Number(prev.price)) {
      const mine = leaderId !== null && leaderId === user?.id;
      setFlash(mine ? 'up' : 'down');
      window.setTimeout(() => setFlash(null), 650);
      if (!mine && prev.leaderId !== null && prev.leaderId === user?.id) setOutbid(true);
      if (mine) setOutbid(false);
    }
    prevRef.current = { price, leaderId };
  }, [auction, user?.id]);

  async function handleBid(amount: number) {
    setError(null);
    try {
      const res = await api.post<{ data: Auction }>(`/auctions/${id}/bids`, { amount });
      setAuction(res.data.data);
      setOutbid(false);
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
  const flashClass = flash === 'up' ? ' price-flash-up' : flash === 'down' ? ' price-flash-down' : '';

  return (
    <AppShell>
      <div className="room-wrap">
        <div className="room-nav">
          <span className="lot-label">Live auction room</span>
          <Link to="/" className="back-btn">
            Back
          </Link>
        </div>

        <div className="room">
          <ProductShowcase auction={auction} />

          <div className="bidpanel">
            <div className="panel-top">
              <CountdownTimer endsAt={auction.ends_at} serverNow={auction.server_now} />
              <span className={`badge badge-${phase}`}>
                {phase === 'live' && <LiveDot />}
                {PHASE_LABEL[phase]}
              </span>
            </div>

            <div className={`panel-main${flashClass}`}>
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
            </div>

            {outbid && canBid && <div className="outbid-alert">You've been outbid — raise your bid to stay in</div>}

            <ActionBar
              auction={auction}
              userName={user?.name ?? ''}
              disabled={!canBid}
              error={error}
              onBid={handleBid}
            />

            <BidTicker entries={ticker} myId={user?.id ?? null} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
