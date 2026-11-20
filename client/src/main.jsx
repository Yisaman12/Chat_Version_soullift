import React, { Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Home from './pages/Home.jsx';
import './styles.css';

// Lightweight path router: no additional routing package is required.
// Public pages share Home; the admin area is loaded only on /admin routes.
const Admin = lazy(() => import('./pages/Admin.jsx'));

function normalizePath(path) {
  if (!path || path === '/') return '/';
  return path.replace(/\/+$/, '') || '/';
}

function App() {
  // Keep old links such as /#/admin working by upgrading them to the new URL.
  useEffect(() => {
    if (window.location.hash.startsWith('#/admin')) {
      const legacyPath = window.location.hash.slice(1);
      window.history.replaceState({}, '', legacyPath);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, []);

  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onLocationChange = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onLocationChange);
    return () => window.removeEventListener('popstate', onLocationChange);
  }, []);

  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');

  return isAdminRoute ? (
    <Suspense fallback={<p style={{ padding: '2rem' }}>Loading admin area…</p>}>
      <Admin />
    </Suspense>
  ) : (
    <Home />
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
