import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import LoginPage from './pages/LoginPage';
import AuctionListPage from './pages/AuctionListPage';
import AuctionPage from './pages/AuctionPage';
import AuctionResultPage from './pages/AuctionResultPage';
import MyBidsPage from './pages/MyBidsPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  const { token } = useAuth();

  if (!token) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<AuctionListPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/history" element={<MyBidsPage />} />
      <Route path="/auctions/:id" element={<AuctionPage />} />
      <Route path="/auctions/:id/result" element={<AuctionResultPage />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
