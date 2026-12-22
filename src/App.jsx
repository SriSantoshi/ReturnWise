import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import AppLayout from './layouts/AppLayout';
import Overview from './pages/Overview';
import Orders from './pages/Orders';
import ProductDetails from './pages/ProductDetails';
import Returns from './pages/Returns';
import Refunds from './pages/Refunds';
import Warranty from './pages/Warranty';
import SmartAssist from './pages/SmartAssist';
import Invoices from './pages/Invoices';
import Repairs from './pages/Repairs';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Overview />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<ProductDetails />} />
        <Route path="returns" element={<Returns />} />
        <Route path="refunds" element={<Refunds />} />
        <Route path="warranty" element={<Warranty />} />
        <Route path="assist" element={<SmartAssist />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="repairs" element={<Repairs />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
