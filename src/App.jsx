import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import RoleProvider, { useRole } from './contexts/RoleContext';
import { ToastProvider } from './contexts/ToastContext';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CatalogPage from './pages/CatalogPage';
import MemberPage from './pages/MemberPage';
import LoanPage from './pages/LoanPage';
import HoldPage from './pages/HoldPage';
import FinePage from './pages/FinePage';
import ReportsPage from './pages/ReportsPage';

/**
 * Redirects unauthenticated users (no role selected) to /login.
 * When a role is present, renders the child routes via <Outlet />.
 */
function ProtectedRoute() {
  const { role } = useRole();
  if (!role) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function App() {
  return (
    <BrowserRouter>
      <RoleProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/members" element={<MemberPage />} />
                <Route path="/loans" element={<LoanPage />} />
                <Route path="/holds" element={<HoldPage />} />
                <Route path="/fines" element={<FinePage />} />
                <Route path="/reports" element={<ReportsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </ToastProvider>
      </RoleProvider>
    </BrowserRouter>
  );
}

export default App;
