import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore.js';
import { Login } from './pages/Login.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { NewFlag } from './pages/NewFlag.jsx';
import { FlagDetail } from './pages/FlagDetail.jsx';
import { Audit } from './pages/Audit.jsx';
import { Stale } from './pages/Stale.jsx';
import './index.css';

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }) => {
  const user = useAuthStore((state) => state.user);
  const [ready, setReady] = useState(false);
  useEffect(() => { setTimeout(() => setReady(true), 0); }, []);
  if (!ready) return <div className="min-h-screen bg-gray-950" />;
  return user ? children : <Navigate to="/login" />;
};

const NavLink = ({ to, children }) => {
  const location = useLocation();
  const active = location.pathname === to || location.pathname.startsWith(to + '/');
  return (
    <Link
      to={to}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
        active
          ? 'bg-indigo-600 text-white'
          : 'text-gray-400 hover:text-white hover:bg-gray-800'
      }`}
    >
      {children}
    </Link>
  );
};

const ROLE_COLORS = {
  admin: 'bg-red-950 text-red-400 border border-red-800',
  developer: 'bg-blue-950 text-blue-400 border border-blue-800',
  viewer: 'bg-green-950 text-green-400 border border-green-800',
};

const Layout = ({ children }) => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="flex items-center gap-2">
              <span className="text-xl">🚩</span>
              <span className="font-bold text-white text-lg">FFM</span>
            </Link>
            <div className="flex items-center gap-1">
              <NavLink to="/dashboard">Flags</NavLink>
              <NavLink to="/audit">Audit</NavLink>
              <NavLink to="/stale">Stale AI</NavLink>
            </div>
          </div>
          {user && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">{user.name}</span>
              <span className={`text-xs px-2 py-1 rounded-full font-semibold ${ROLE_COLORS[user.role] || ROLE_COLORS.viewer}`}>
                {user.role.toUpperCase()}
              </span>
              <button
                onClick={() => { logout(); window.location.href = '/login'; }}
                className="text-xs text-gray-500 hover:text-red-400 transition px-2 py-1 rounded hover:bg-gray-800"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </nav>
      <main className="max-w-7xl mx-auto">{children}</main>
    </div>
  );
};

function App() {
  const loadAuth = useAuthStore((state) => state.loadAuth);
  useEffect(() => { loadAuth(); }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
          <Route path="/flags/new" element={<ProtectedRoute><Layout><NewFlag /></Layout></ProtectedRoute>} />
          <Route path="/flags/:key" element={<ProtectedRoute><Layout><FlagDetail /></Layout></ProtectedRoute>} />
          <Route path="/audit" element={<ProtectedRoute><Layout><Audit /></Layout></ProtectedRoute>} />
          <Route path="/stale" element={<ProtectedRoute><Layout><Stale /></Layout></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;