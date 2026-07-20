import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const BudgetPage = lazy(() => import('./pages/BudgetPage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));
const ReportsPage = lazy(() => import('./pages/ReportsPage.jsx'));
const TransactionsPage = lazy(() => import('./pages/TransactionsPage.jsx'));

function App() {
  return (
    <Suspense fallback={<div className="route-loader"><span /><span /><span /></div>}><Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="budget" element={<BudgetPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></Suspense>
  );
}

export default App;
