import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import type { MyBid } from '../types';
import AppShell from '../components/AppShell';
import { formatCurrency } from '../lib/format';

const RESULT: Record<MyBid['result'], { label: string; cls: string }> = {
  won: { label: 'Won', cls: 'badge-won' },
  lost: { label: 'Lost', cls: 'badge-lost' },
  leading: { label: 'Leading', cls: 'badge-leading' },
  outbid: { label: 'Outbid', cls: 'badge-outbid' },
};

export default function MyBidsPage() {
  const [bids, setBids] = useState<MyBid[]>([]);
  const [loaded, setLoaded] = useState(false);

  const fetchBids = useCallback(async () => {
    const res = await api.get<{ data: MyBid[] }>('/my-bids');
    setBids(res.data.data);
    setLoaded(true);
  }, []);

  useEffect(() => {
    fetchBids();
    const id = window.setInterval(fetchBids, 3000);
    return () => window.clearInterval(id);
  }, [fetchBids]);

  return (
    <AppShell>
      <div className="card" style={{ width: 'min(760px, 100%)' }}>
        <div className="page-card-head">
          <h2 className="card-title">My bids</h2>
          <Link to="/" className="back-btn">Back</Link>
        </div>

        <table className="auction-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Your bid</th>
              <th>Current price</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {bids.map((b) => (
              <tr key={b.auction_id}>
                <td>{b.product}</td>
                <td className="mono">{formatCurrency(String(b.my_max_bid))}</td>
                <td className="mono">{formatCurrency(b.current_price)}</td>
                <td>
                  <span className={`badge ${RESULT[b.result].cls}`}>{RESULT[b.result].label}</span>
                </td>
              </tr>
            ))}
            {loaded && bids.length === 0 && (
              <tr>
                <td colSpan={4} className="empty">
                  You haven't placed any bids yet
                </td>
              </tr>
            )}
            {!loaded && (
              <tr>
                <td colSpan={4} className="empty">
                  <div className="loading">
                    <span className="spinner" />
                    <span>Loading…</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
