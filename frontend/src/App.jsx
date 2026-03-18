import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

// Layouts
import DashboardLayout from '@/layouts/DashboardLayout';
import AuthLayout from '@/layouts/AuthLayout';

// Pages
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';

import TenantDashboard from '@/pages/tenant/TenantDashboard';
import CreateTicketPage from '@/pages/tenant/CreateTicketPage';

import ManagerDashboard from '@/pages/manager/ManagerDashboard';
import PropertiesPage from '@/pages/manager/PropertiesPage';
import UsersPage from '@/pages/manager/UsersPage';

import ContractorDashboard from '@/pages/contractor/ContractorDashboard';

import TicketDetailPage from '@/pages/tickets/TicketDetailPage';
import TicketsListPage from '@/pages/tickets/TicketsListPage';

import NotFoundPage from '@/pages/NotFoundPage';

// Guards
const ProtectedRoute = ({ children, roles }) => {
  const { user, token } = useAuthStore();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { token } = useAuthStore();
  if (token) return <Navigate to="/dashboard" replace />;
  return children;
};

const DashboardRedirect = () => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  const dashboardMap = {
    tenant: '/tenant/dashboard',
    manager: '/manager/dashboard',
    contractor: '/contractor/dashboard',
  };
  return <Navigate to={dashboardMap[user.role] || '/login'} replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicRoute><AuthLayout><LoginPage /></AuthLayout></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><AuthLayout><SignupPage /></AuthLayout></PublicRoute>} />

        {/* Dashboard redirect */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />

        {/* Tenant routes */}
        <Route path="/tenant" element={<ProtectedRoute roles={['tenant']}><DashboardLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<TenantDashboard />} />
          <Route path="tickets" element={<TicketsListPage />} />
          <Route path="tickets/new" element={<CreateTicketPage />} />
          <Route path="tickets/:id" element={<TicketDetailPage />} />
        </Route>

        {/* Manager routes */}
        <Route path="/manager" element={<ProtectedRoute roles={['manager']}><DashboardLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<ManagerDashboard />} />
          <Route path="tickets" element={<TicketsListPage />} />
          <Route path="tickets/:id" element={<TicketDetailPage />} />
          <Route path="properties" element={<PropertiesPage />} />
          <Route path="users" element={<UsersPage />} />
        </Route>

        {/* Contractor routes */}
        <Route path="/contractor" element={<ProtectedRoute roles={['contractor']}><DashboardLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<ContractorDashboard />} />
          <Route path="tickets" element={<TicketsListPage />} />
          <Route path="tickets/:id" element={<TicketDetailPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
