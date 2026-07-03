import type { Auction } from '../types';

export default function ProductShowcase({ auction }: { auction: Auction }) {
  const initial = auction.product.name.trim()[0]?.toUpperCase() ?? '?';

  return (
    <div className="showcase">
      <div className="showcase-art">
        {auction.product.image_url ? (
          <img src={auction.product.image_url} alt={auction.product.name} />
        ) : (
          <span className="showcase-initial">{initial}</span>
        )}
      </div>
      <div className="showcase-body">
        <span className="lot-label">Lot No. {auction.id}</span>
        <h1 className="showcase-title">{auction.product.name}</h1>
        {auction.product.description && <p className="showcase-desc">{auction.product.description}</p>}
      </div>
    </div>
  );
}
