export interface Bidder {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
}

export interface Auction {
  id: number;
  status: 'pending' | 'active' | 'ended';
  starting_price: string;
  current_price: string | null;
  start_at: string;
  ends_at: string | null;
  server_now: string;
  highest_bidder: Bidder | null;
  product: Product;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface MyBid {
  auction_id: number;
  product: string;
  my_max_bid: number;
  current_price: string | null;
  status: 'pending' | 'active' | 'ended';
  result: 'won' | 'lost' | 'leading' | 'outbid';
}
