import { useCallback, useEffect, useState } from 'react';
import { Storefront } from './components/Storefront.jsx';
import { AdminLogin } from './components/AdminLogin.jsx';
import { AdminPanel } from './components/AdminPanel.jsx';
import { api } from './lib/api.js';
import { assetUrl } from './lib/format.js';

function getInitialRoute() {
  if (window.location.hash.startsWith('#/admin')) return 'admin';
  if (window.location.pathname.endsWith('/admin') || window.location.pathname === '/admin') {
    return 'admin';
  }
  return 'store';
}

function shouldUseHashRouting() {
  return (
    api.isStaticMode() ||
    window.location.hostname.endsWith('github.io') ||
    window.location.hash.startsWith('#/') ||
    (window.location.pathname !== '/' && !window.location.pathname.startsWith('/admin'))
  );
}

export default function App() {
  const [route, setRoute] = useState(getInitialRoute);
  const [catalog, setCatalog] = useState(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [admin, setAdmin] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('rola_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState('');

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem('rola_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage quota issues
    }
  }, [cart]);

  const navigate = useCallback((nextRoute) => {
    if (shouldUseHashRouting()) {
      const nextHash = nextRoute === 'admin' ? '#/admin' : '#/';
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    } else {
      const nextPath = nextRoute === 'admin' ? '/admin' : '/';
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const syncRoute = () => setRoute(getInitialRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const loadCatalog = useCallback(async () => {
    try {
      const data = await api.getCatalog();
      setCatalog(data);
      setCatalogError('');
    } catch (err) {
      setCatalogError(err.message || 'No se pudo cargar el menú de Rola Sanguchería.');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
    api
      .getSession()
      .then((res) => setAdmin(res.authenticated ? res.admin : null))
      .catch(() => setAdmin(null))
      .finally(() => setCheckingSession(false));
  }, [loadCatalog]);

  const handleAddToCart = (newItem) => {
    setCart((prev) => [...prev, newItem]);
    showToast(`Sumaste ${newItem.quantity}x ${newItem.name} a tu pedido.`);
  };

  const handleUpdateCartQty = (key, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: Math.min(25, nextQty) } : item))
    );
  };

  const handleRemoveCartItem = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => setCart([]);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setAdmin(null);
    showToast('Sesión cerrada.');
  };

  return (
    <>
      {route === 'admin' ? (
        checkingSession ? (
          <main className="admin-login-page">
            <p style={{ color: 'var(--cream-muted)' }}>Verificando sesión...</p>
          </main>
        ) : admin ? (
          <AdminPanel
            admin={admin}
            onLogout={handleLogout}
            onBackToStore={() => navigate('store')}
            onCatalogChanged={loadCatalog}
            onNotify={showToast}
          />
        ) : (
          <AdminLogin
            onSuccess={(loggedAdmin) => {
              setAdmin(loggedAdmin);
              showToast(`Bienvenido, ${loggedAdmin.name}`);
            }}
            onBackToStore={() => navigate('store')}
          />
        )
      ) : loadingCatalog && !catalog ? (
        <main className="admin-login-page">
          <div style={{ textAlign: 'center' }}>
            <img
              src={assetUrl('/images/rola-logo.png')}
              alt="Rola Sanguchería"
              width="96"
              height="96"
              style={{ margin: '0 auto 0.8rem', borderRadius: '50%' }}
            />
            <p style={{ color: 'var(--cream-muted)', margin: 0 }}>Cargando menú de Rola...</p>
          </div>
        </main>
      ) : catalogError ? (
        <main className="admin-login-page">
          <div className="admin-login-card" style={{ textAlign: 'center' }}>
            <p className="alert alert--error">{catalogError}</p>
            <button type="button" className="btn btn--cream" onClick={loadCatalog}>
              Reintentar
            </button>
          </div>
        </main>
      ) : (
        <Storefront
          catalog={catalog}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateCartQty={handleUpdateCartQty}
          onRemoveCartItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
          onGoAdmin={() => navigate('admin')}
          isAdminLoggedIn={Boolean(admin)}
        />
      )}

      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </>
  );
}
