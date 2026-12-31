import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { BrandIntroduction } from './pages/BrandIntroduction';
import { MainMenu } from './pages/MainMenu';
import { CategoryMenu } from './pages/CategoryMenu';
import { CartPage } from './pages/CartPage';
import { OrderSuccess } from './pages/OrderSuccess';
import { OrderHistory } from './pages/OrderHistory';
import { AdminOrderManagement } from './pages/AdminOrderManagement';
import { ReadyAlertBanner } from './components/ReadyAlertBanner';

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ReadyAlertBanner />
        <Routes>
          <Route path="/" element={<BrandIntroduction />} />
          <Route path="/cafe/:cafeId" element={<BrandIntroduction />} />
          <Route path="/menu" element={<MainMenu />} />
          <Route path="/category" element={<CategoryMenu />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrderHistory />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/order-success/:orderId" element={<OrderSuccess />} />
          <Route path="/admin" element={<AdminOrderManagement />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
};

export default App;
