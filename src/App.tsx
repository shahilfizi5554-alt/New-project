import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Payments from './pages/Payments';
import PlayerWallet from './pages/PlayerWallet';
import Register from './pages/Register';
import Settings from './pages/Settings';
import WalletSystem from './pages/WalletSystem';
import { useAuth } from './hooks/useAuth';
import { isAdminRole, type AuthUser } from './services/auth';

const adminRouteRedirects = [
  ['dashboard', '/admin/dashboard'],
  ['wallet', '/admin/wallet'],
  ['payments', '/admin/payments'],
  ['settings', '/admin/settings'],
] as const;

function ProtectedRoute({
  isAuthenticated,
  children,
}: {
  isAuthenticated: boolean;
  children: ReactNode;
}) {
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

function AdminRoute({
  isAuthenticated,
  user,
  children,
}: {
  isAuthenticated: boolean;
  user: AuthUser | null;
  children: ReactNode;
}) {
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (!isAdminRole(user?.role)) {
    return <Navigate to="/player/wallet" replace />;
  }

  return children;
}

function AppContent() {
  const auth = useAuth();
  const location = useLocation();
  const isPublicPage =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/admin/login' ||
    location.pathname.startsWith('/player/');

  if (auth.loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper px-6 text-ink">
        <div className="rounded-lg border border-line bg-white px-6 py-5 shadow-soft">
          <p className="text-sm font-medium">Loading MyApp...</p>
        </div>
      </div>
    );
  }

  const routes = (
    <Routes>
      <Route
        path="/"
        element={
          !auth.isAuthenticated ? (
            <Navigate to="/login" replace />
          ) : isAdminRole(auth.user?.role) ? (
            <Navigate to="/admin/dashboard" replace />
          ) : (
            <Navigate to="/player/wallet" replace />
          )
        }
      />
      <Route
        path="/player/wallet"
        element={
          auth.isAuthenticated && isAdminRole(auth.user?.role) ? (
            <Navigate to="/admin/dashboard" replace />
          ) : (
            <ProtectedRoute isAuthenticated={auth.isAuthenticated}>
              <PlayerWallet user={auth.user} />
            </ProtectedRoute>
          )
        }
      />
      <Route
        path="/login"
        element={
          <Login
            mode="user"
            user={auth.user}
            isAuthenticated={auth.isAuthenticated}
            isSupabaseConfigured={auth.isSupabaseConfigured}
            onLogin={auth.signIn}
          />
        }
      />
      <Route
        path="/admin/login"
        element={
          <Login
            mode="admin"
            user={auth.user}
            isAuthenticated={auth.isAuthenticated}
            isSupabaseConfigured={auth.isSupabaseConfigured}
            onLogin={auth.signIn}
          />
        }
      />
      <Route
        path="/register"
        element={
          <Register
            user={auth.user}
            isAuthenticated={auth.isAuthenticated}
            isSupabaseConfigured={auth.isSupabaseConfigured}
            onRegister={auth.signUp}
          />
        }
      />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute isAuthenticated={auth.isAuthenticated} user={auth.user}>
            <Dashboard />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/wallet"
        element={
          <AdminRoute isAuthenticated={auth.isAuthenticated} user={auth.user}>
            <WalletSystem />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/payments"
        element={
          <AdminRoute isAuthenticated={auth.isAuthenticated} user={auth.user}>
            <Payments />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <AdminRoute isAuthenticated={auth.isAuthenticated} user={auth.user}>
            <Settings />
          </AdminRoute>
        }
      />
      {adminRouteRedirects.map(([legacyPath, adminPath]) => (
        <Route
          key={legacyPath}
          path={`/${legacyPath}`}
          element={<Navigate to={adminPath} replace state={{ from: location }} />}
        />
      ))}
      <Route
        path="*"
        element={
          auth.isAuthenticated ? (
            <NotFound />
          ) : isAdminLikePath(location.pathname) ? (
            <Navigate to="/admin/login" replace state={{ from: location }} />
          ) : (
            <Navigate to="/login" replace state={{ from: location }} />
          )
        }
      />
    </Routes>
  );

  if (isPublicPage || !auth.isAuthenticated || !isAdminRole(auth.user?.role)) {
    return <div className="min-h-screen bg-paper text-ink">{routes}</div>;
  }

  return (
    <div className="min-h-screen bg-paper text-ink md:flex">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          isAuthenticated={auth.isAuthenticated}
          user={auth.user}
          onLogout={auth.signOut}
        />
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">{routes}</main>
        <Footer />
      </div>
    </div>
  );
}

function isAdminLikePath(pathname: string) {
  if (pathname.startsWith('/admin/')) {
    return true;
  }

  return adminRouteRedirects.some(([legacyPath]) => pathname === `/${legacyPath}`);
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
