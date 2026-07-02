import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import type { Auction } from '../types';
import AppShell from '../components/AppShell';
import Select from '../components/Select';
import { PHASE_LABEL, type Phase, formatCurrency, phaseOf } from '../lib/format';

type SortKey = 'name' | 'start' | 'price';
type SortDir = 'asc' | 'desc';

const STATUS_OPTIONS: Array<{ value: 'all' | Phase; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'open', label: 'Open' },
  { value: 'live', label: 'Live' },
  { value: 'ended', label: 'Ended' },
];

function priceOf(a: Auction): number {
  return Number(a.current_price ?? a.starting_price);
}

export default function AuctionListPage() {
  const navigate = useNavigate();
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [statusInput, setStatusInput] = useState<'all' | Phase>('all');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | Phase>('all');
  const [sortKey, setSortKey] = useState<SortKey>('start');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  function applyFilters() {
    setQuery(searchInput);
    setStatus(statusInput);
  }

  const fetchList = useCallback(async () => {
    const res = await api.get<{ data: Auction[] }>('/auctions');
    setAuctions(res.data.data);
    setLoaded(true);
  }, []);

  useEffect(() => {
    fetchList();
    const id = window.setInterval(fetchList, 2000);
    return () => window.clearInterval(id);
  }, [fetchList]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = auctions.filter((a) => {
      if (status !== 'all' && phaseOf(a) !== status) return false;
      if (q && !a.product.name.toLowerCase().includes(q)) return false;
      return true;
    });
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortKey === 'name') return a.product.name.localeCompare(b.product.name) * dir;
      if (sortKey === 'price') return (priceOf(a) - priceOf(b)) * dir;
      return (new Date(a.start_at).getTime() - new Date(b.start_at).getTime()) * dir;
    });
  }, [auctions, query, status, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  function sortIndicator(key: SortKey) {
    if (sortKey !== key) return '';
    return sortDir === 'asc' ? ' ▲' : ' ▼';
  }

  return (
    <AppShell>
      <div className="card list-card">
        <div className="list-head">
          <h2 className="card-title">Auctions</h2>
          <div className="list-tools">
            <input
              className="list-search"
              type="search"
              placeholder="Search products…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyFilters();
              }}
            />
            <Select
              value={statusInput}
              options={STATUS_OPTIONS}
              onChange={(v) => setStatusInput(v as 'all' | Phase)}
              ariaLabel="Filter by status"
            />
            <button type="button" className="search-btn" onClick={applyFilters}>
              Search
            </button>
          </div>
        </div>

        <table className="auction-table">
          <thead>
            <tr>
              <th>
                <button className="th-sort" onClick={() => toggleSort('name')}>
                  Product{sortIndicator('name')}
                </button>
              </th>
              <th>Status</th>
              <th>
                <button className="th-sort" onClick={() => toggleSort('start')}>
                  Start time{sortIndicator('start')}
                </button>
              </th>
              <th>
                <button className="th-sort" onClick={() => toggleSort('price')}>
                  Current price{sortIndicator('price')}
                </button>
              </th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const phase = phaseOf(a);
              return (
                <tr key={a.id}>
                  <td>{a.product.name}</td>
                  <td>
                    <span className={`badge badge-${phase}`}>{PHASE_LABEL[phase]}</span>
                  </td>
                  <td>{new Date(a.start_at).toLocaleString()}</td>
                  <td>{formatCurrency(a.current_price ?? a.starting_price)}</td>
                  <td>
                    <button className="enter" onClick={() => navigate(`/auctions/${a.id}`)}>
                      Enter
                    </button>
                  </td>
                </tr>
              );
            })}
            {loaded && rows.length === 0 && (
              <tr>
                <td colSpan={5} className="empty">
                  No auctions match your filters
                </td>
              </tr>
            )}
            {!loaded && (
              <tr>
                <td colSpan={5} className="empty">
                  <div className="loading">
                    <span className="spinner" />
                    <span>Loading auctions…</span>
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
