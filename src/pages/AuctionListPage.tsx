import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import type { Auction } from '../types';
import AppShell from '../components/AppShell';
import Select from '../components/Select';
import AuctionCard from '../components/AuctionCard';
import { type Phase, phaseOf } from '../lib/format';

type SortValue = 'start-asc' | 'start-desc' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc';

const STATUS_OPTIONS: Array<{ value: 'all' | Phase; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'open', label: 'Open' },
  { value: 'live', label: 'Live' },
  { value: 'ended', label: 'Ended' },
];

const SORT_OPTIONS: Array<{ value: SortValue; label: string }> = [
  { value: 'start-asc', label: 'Start time ↑' },
  { value: 'start-desc', label: 'Start time ↓' },
  { value: 'price-asc', label: 'Price ↑' },
  { value: 'price-desc', label: 'Price ↓' },
  { value: 'name-asc', label: 'Name A–Z' },
  { value: 'name-desc', label: 'Name Z–A' },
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
  const [sort, setSort] = useState<SortValue>('start-asc');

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
    const [key, dirRaw] = sort.split('-');
    const dir = dirRaw === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (key === 'name') return a.product.name.localeCompare(b.product.name) * dir;
      if (key === 'price') return (priceOf(a) - priceOf(b)) * dir;
      return (new Date(a.start_at).getTime() - new Date(b.start_at).getTime()) * dir;
    });
  }, [auctions, query, status, sort]);

  return (
    <AppShell>
      <div className="list-card">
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
            <Select
              value={sort}
              options={SORT_OPTIONS}
              onChange={(v) => setSort(v as SortValue)}
              ariaLabel="Sort auctions"
            />
            <button type="button" className="search-btn" onClick={applyFilters}>
              Search
            </button>
          </div>
        </div>

        <div className="gallery-grid">
          {loaded &&
            rows.map((a) => <AuctionCard key={a.id} auction={a} onEnter={(id) => navigate(`/auctions/${id}`)} />)}
          {loaded && rows.length === 0 && <div className="empty-state">No auctions match your filters</div>}
          {!loaded &&
            [1, 2, 3].map((n) => (
              <div key={n} className="skeleton-card" aria-hidden="true">
                <div className="skeleton-art" />
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            ))}
        </div>
      </div>
    </AppShell>
  );
}
