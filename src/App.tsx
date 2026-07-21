import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';

// Layout wrappers
const CustomerLayout = lazy(() => import('./components/layout/CustomerLayout'));

// Customer facing pages
const Home = lazy(() => import('./features/customer/Home'));
const CustomerMenu = lazy(() => import('./features/customer/CustomerMenu'));
const FoodDetails = lazy(() => import('./features/customer/FoodDetails'));
const Reservations = lazy(() => import('./features/customer/Reservations'));
const Checkout = lazy(() => import('./features/customer/Checkout'));
const LiveTracking = lazy(() => import('./features/customer/LiveTracking'));
const CustomerDashboard = lazy(() => import('./features/customer/CustomerDashboard'));
const CloudKitchen = lazy(() => import('./features/customer/CloudKitchen'));
const CateringGiftCards = lazy(() => import('./features/customer/CateringGiftCards'));
const ReviewsLocations = lazy(() => import('./features/customer/ReviewsLocations'));

// Admin facing pages
const Dashboard = lazy(() => import('./features/dashboard/Dashboard'));
const Orders = lazy(() => import('./features/orders/Orders'));
const KitchenDisplay = lazy(() => import('./features/kitchen/KitchenDisplay'));
const POS = lazy(() => import('./features/pos/POS'));
const MenuManagement = lazy(() => import('./features/menu/MenuManagement'));
const Login = lazy(() => import('./features/auth/Login'));
const PlaceholderPage = lazy(() => import('./features/placeholder/PlaceholderPage'));

const FinancePage = lazy(() => import('./features/finance/FinancePage'));
const ReportsPage = lazy(() => import('./features/reports/ReportsPage'));
const AnalyticsPage = lazy(() => import('./features/analytics/AnalyticsPage'));
const MarketingPage = lazy(() => import('./features/marketing/MarketingPage'));

// Wrapper components for lazy-loaded named exports
const TablesPage = lazy(() => import('./features/pages/FeaturePages').then(m => ({ default: m.Tables })));
const InventoryPage = lazy(() => import('./features/pages/FeaturePages').then(m => ({ default: m.Inventory })));
const EmployeesPage = lazy(() => import('./features/pages/FeaturePages').then(m => ({ default: m.Employees })));
const CustomersPage = lazy(() => import('./features/pages/FeaturePages').then(m => ({ default: m.Customers })));
const ReservationsPage = lazy(() => import('./features/pages/FeaturePages').then(m => ({ default: m.Reservations })));
const NotificationsPage = lazy(() => import('./features/pages/FeaturePages').then(m => ({ default: m.Notifications })));
const SettingsPage = lazy(() => import('./features/pages/FeaturePages').then(m => ({ default: m.SettingsPage })));
const NotFoundPage = lazy(() => import('./features/errors/ErrorPages').then(m => ({ default: m.NotFound })));

// Loading spinner fallback
const LoadingFallback = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: '100vh', background: 'var(--bg-primary)',
  }}>
    <div style={{
      width: 40, height: 40,
      border: '3px solid var(--border-primary)',
      borderTopColor: 'var(--primary)',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />
  </div>
);

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />

          {/* Customer Facing Site Portal */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<CustomerMenu />} />
            <Route path="/menu/:itemId" element={<FoodDetails />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/track/:orderId" element={<LiveTracking />} />
            <Route path="/user/dashboard" element={<CustomerDashboard />} />
            <Route path="/brands" element={<CloudKitchen />} />
            <Route path="/catering" element={<CateringGiftCards />} />
            <Route path="/gift-cards" element={<CateringGiftCards />} />
            <Route path="/wallet" element={<CateringGiftCards />} />
            <Route path="/locations" element={<ReviewsLocations />} />
            <Route path="/reviews" element={<ReviewsLocations />} />
          </Route>

          {/* Admin Management Dashboard Suite */}
          <Route element={<DashboardLayout />}>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/orders" element={<Orders />} />
            <Route path="/admin/kitchen" element={<KitchenDisplay />} />
            <Route path="/admin/pos" element={<POS />} />
            <Route path="/admin/menu" element={<MenuManagement />} />
            <Route path="/admin/tables" element={<TablesPage />} />
            <Route path="/admin/reservations" element={<ReservationsPage />} />
            <Route path="/admin/inventory" element={<InventoryPage />} />
            <Route path="/admin/employees" element={<EmployeesPage />} />
            <Route path="/admin/customers" element={<CustomersPage />} />
            <Route path="/admin/notifications" element={<NotificationsPage />} />
            <Route path="/admin/settings" element={<SettingsPage />} />

            {/* Admin placeholders */}
            <Route path="/admin/cloud-kitchen" element={<PlaceholderPage />} />
            <Route path="/admin/suppliers" element={<PlaceholderPage />} />
            <Route path="/admin/attendance" element={<PlaceholderPage />} />
            <Route path="/admin/loyalty" element={<PlaceholderPage />} />
            <Route path="/admin/finance" element={<FinancePage />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
            <Route path="/admin/analytics" element={<AnalyticsPage />} />
            <Route path="/admin/marketing" element={<MarketingPage />} />
            <Route path="/admin/delivery" element={<PlaceholderPage />} />
            <Route path="/admin/branches" element={<PlaceholderPage />} />
            <Route path="/admin/reviews" element={<PlaceholderPage />} />
            <Route path="/admin/help" element={<PlaceholderPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
