import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  ClipboardList,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  UtensilsCrossed,
} from 'lucide-react';
import { ModalDialog } from './ModalDialog.jsx';
import { ProductGlyph, SqueezeBottleIcon } from './RolaIcons.jsx';
import { api } from '../lib/api.js';
import { assetUrl, formatOrderDate, formatPrice } from '../lib/format.js';

const EMPTY_PRODUCT = {
  name: '',
  categoryId: '',
  description: '',
  price: '',
  image: '',
  iconType: 'sandwich',
  includesFries: false,
  allowAderezos: false,
  allowExtras: false,
  isAddon: false,
  featured: false,
  available: true,
};

const EMPTY_BRANCH = {
  name: '',
  address: '',
  city: 'Salta',
  whatsapp: '5493876623597',
  phoneDisplay: '3876-623597',
  hours: 'Mié a Dom · 20:00 a 00:30 hs',
  deliveryFee: 1000,
  hasDelivery: true,
  hasPickup: true,
  mapsUrl: '',
  active: true,
};

const ORDER_STATUSES = [
  { value: 'nuevo', label: 'Nuevo', tone: 'pill-tag--amber' },
  { value: 'preparando', label: 'En preparación', tone: 'pill-tag--amber' },
  { value: 'enviado', label: 'Listo / En camino', tone: 'pill-tag--green' },
  { value: 'entregado', label: 'Entregado', tone: 'pill-tag--green' },
  { value: 'cancelado', label: 'Cancelado', tone: 'pill-tag--red' },
];

export function AdminPanel({ admin, onLogout, onBackToStore, onCatalogChanged, onNotify }) {
  const [tab, setTab] = useState('dashboard');
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Products filtering & modal
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('all');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [saving, setSaving] = useState(false);

  // Category & Aderezo quick forms
  const [catName, setCatName] = useState('');
  const [catSubtitle, setCatSubtitle] = useState('');
  const [aderezoName, setAderezoName] = useState('');

  // Branch modal
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState(null);
  const [branchForm, setBranchForm] = useState(EMPTY_BRANCH);

  // Settings & Password forms
  const [settingsForm, setSettingsForm] = useState(null);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [pwFeedback, setPwFeedback] = useState({ type: '', text: '' });

  // Delete confirmation modal
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadState = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api.getAdminState();
      setState(data);
      setSettingsForm(data.settings);
    } catch (err) {
      if (err.status === 401) {
        onLogout();
        return;
      }
      setLoadError(err.message || 'No se pudo cargar el panel.');
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const syncAll = async (message) => {
    await loadState();
    await onCatalogChanged?.();
    if (message) onNotify?.(message);
  };

  const categoriesMap = useMemo(() => {
    const map = new Map();
    for (const c of state?.categories || []) map.set(c.id, c);
    return map;
  }, [state?.categories]);

  const filteredProducts = useMemo(() => {
    const list = state?.products || [];
    const q = productSearch.trim().toLowerCase();
    return list.filter((p) => {
      if (productCatFilter !== 'all' && p.categoryId !== productCatFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    });
  }, [state?.products, productCatFilter, productSearch]);

  const openNewProduct = () => {
    setEditingProductId(null);
    setProductForm({
      ...EMPTY_PRODUCT,
      categoryId: state?.categories?.[0]?.id || '',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingProductId(prod.id);
    setProductForm({
      name: prod.name,
      categoryId: prod.categoryId,
      description: prod.description || '',
      price: String(prod.price),
      image: prod.image || '',
      iconType: prod.iconType || 'sandwich',
      includesFries: Boolean(prod.includesFries),
      allowAderezos: Boolean(prod.allowAderezos),
      allowExtras: Boolean(prod.allowExtras),
      isAddon: Boolean(prod.isAddon),
      featured: Boolean(prod.featured),
      available: prod.available !== false,
    });
    setProductModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3.5 * 1024 * 1024) {
      onNotify?.('La imagen es muy pesada (máximo 3.5 MB).');
      return;
    }
    setUploadingImg(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
        reader.readAsDataURL(file);
      });
      const res = await api.uploadImage(dataUrl);
      setProductForm((prev) => ({ ...prev, image: res.url }));
      onNotify?.('Foto subida correctamente.');
    } catch (err) {
      onNotify?.(err.message || 'No se pudo subir la foto.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price || 0),
      };
      if (editingProductId) {
        await api.updateProduct(editingProductId, payload);
        setProductModalOpen(false);
        await syncAll('Producto actualizado.');
      } else {
        await api.createProduct(payload);
        setProductModalOpen(false);
        await syncAll('Producto agregado al menú.');
      }
    } catch (err) {
      onNotify?.(err.message || 'Error al guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  const toggleProductStock = async (prod) => {
    try {
      await api.updateProduct(prod.id, { available: !prod.available });
      await syncAll(prod.available ? `${prod.name} marcado sin stock.` : `${prod.name} disponible nuevamente.`);
    } catch (err) {
      onNotify?.(err.message);
    }
  };

  const handleToggleStoreOpen = async () => {
    if (!state?.settings) return;
    try {
      const next = !state.settings.isOpen;
      await api.updateSettings({ isOpen: next });
      await syncAll(next ? 'El local ahora figura ABIERTO.' : 'El local ahora figura CERRADO.');
    } catch (err) {
      onNotify?.(err.message);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.createCategory({ name: catName.trim(), subtitle: catSubtitle.trim() });
      setCatName('');
      setCatSubtitle('');
      await syncAll('Categoría creada.');
    } catch (err) {
      onNotify?.(err.message);
    }
  };

  const handleToggleCategory = async (cat) => {
    try {
      await api.updateCategory(cat.id, { active: !cat.active });
      await syncAll('Categoría actualizada.');
    } catch (err) {
      onNotify?.(err.message);
    }
  };

  const handleAddAderezo = async (e) => {
    e.preventDefault();
    if (!aderezoName.trim()) return;
    try {
      await api.createAderezo({ name: aderezoName.trim() });
      setAderezoName('');
      await syncAll('Aderezo agregado.');
    } catch (err) {
      onNotify?.(err.message);
    }
  };

  const handleToggleAderezo = async (ad) => {
    try {
      await api.updateAderezo(ad.id, { active: !ad.active });
      await syncAll('Aderezo actualizado.');
    } catch (err) {
      onNotify?.(err.message);
    }
  };

  const openNewBranch = () => {
    setEditingBranchId(null);
    setBranchForm({
      ...EMPTY_BRANCH,
      whatsapp: state?.settings?.whatsappNumber || '5493876623597',
      phoneDisplay: state?.settings?.whatsappDisplay || '3876-623597',
    });
    setBranchModalOpen(true);
  };

  const openEditBranch = (branch) => {
    setEditingBranchId(branch.id);
    setBranchForm({
      name: branch.name,
      address: branch.address,
      city: branch.city || '',
      whatsapp: branch.whatsapp || '',
      phoneDisplay: branch.phoneDisplay || '',
      hours: branch.hours || '',
      deliveryFee: branch.deliveryFee ?? 0,
      hasDelivery: branch.hasDelivery !== false,
      hasPickup: branch.hasPickup !== false,
      mapsUrl: branch.mapsUrl || '',
      active: branch.active !== false,
    });
    setBranchModalOpen(true);
  };

  const handleSaveBranch = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingBranchId) {
        await api.updateBranch(editingBranchId, branchForm);
        setBranchModalOpen(false);
        await syncAll('Sucursal actualizada.');
      } else {
        await api.createBranch(branchForm);
        setBranchModalOpen(false);
        await syncAll('Nueva sucursal creada.');
      }
    } catch (err) {
      onNotify?.(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateSettings(settingsForm);
      await syncAll('Configuración guardada.');
    } catch (err) {
      onNotify?.(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwFeedback({ type: '', text: '' });
    try {
      const res = await api.changePassword(pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '' });
      setPwFeedback({ type: 'success', text: res.message || 'Contraseña actualizada.' });
    } catch (err) {
      setPwFeedback({ type: 'error', text: err.message });
    }
  };

  const executeConfirmedDelete = async () => {
    if (!confirmDelete) return;
    const { type, id, label } = confirmDelete;
    setConfirmDelete(null);
    try {
      if (type === 'product') await api.deleteProduct(id);
      if (type === 'category') await api.deleteCategory(id);
      if (type === 'aderezo') await api.deleteAderezo(id);
      if (type === 'branch') await api.deleteBranch(id);
      if (type === 'order') await api.deleteOrder(id);
      await syncAll(`"${label}" eliminado.`);
    } catch (err) {
      onNotify?.(err.message || 'No se pudo eliminar.');
    }
  };

  const newOrdersCount = (state?.orders || []).filter((o) => o.status === 'nuevo').length;

  if (loading && !state) {
    return (
      <main className="admin-login-page">
        <p style={{ color: 'var(--cream-muted)' }}>Cargando panel de Rola Sanguchería...</p>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="admin-login-page">
        <div className="admin-login-card" style={{ textAlign: 'center' }}>
          <p className="alert alert--error">{loadError}</p>
          <button type="button" className="btn btn--cream" onClick={loadState}>
            Reintentar
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="brand-lockup">
          <img
            src={assetUrl('/images/rola-logo.png')}
            alt="Rola Sanguchería"
            width="42"
            height="42"
            className="brand-lockup__logo"
          />
          <span>
            <span className="brand-lockup__name">ROLA ADMIN</span>
            <span className="brand-lockup__sub">{admin?.email}</span>
          </span>
        </div>

        <nav className="admin-nav" aria-label="Secciones de administración">
          <button
            type="button"
            className={`admin-nav__btn ${tab === 'dashboard' ? 'admin-nav__btn--active' : ''}`}
            onClick={() => setTab('dashboard')}
          >
            <LayoutDashboard size={17} />
            Resumen
          </button>
          <button
            type="button"
            className={`admin-nav__btn ${tab === 'products' ? 'admin-nav__btn--active' : ''}`}
            onClick={() => setTab('products')}
          >
            <UtensilsCrossed size={17} />
            Productos y Menú
          </button>
          <button
            type="button"
            className={`admin-nav__btn ${tab === 'taxonomy' ? 'admin-nav__btn--active' : ''}`}
            onClick={() => setTab('taxonomy')}
          >
            <FolderKanban size={17} />
            Categorías y Aderezos
          </button>
          <button
            type="button"
            className={`admin-nav__btn ${tab === 'branches' ? 'admin-nav__btn--active' : ''}`}
            onClick={() => setTab('branches')}
          >
            <Building2 size={17} />
            Sucursales
          </button>
          <button
            type="button"
            className={`admin-nav__btn ${tab === 'orders' ? 'admin-nav__btn--active' : ''}`}
            onClick={() => setTab('orders')}
          >
            <ClipboardList size={17} />
            Pedidos
            {newOrdersCount > 0 ? <span className="admin-nav__badge">{newOrdersCount}</span> : null}
          </button>
          <button
            type="button"
            className={`admin-nav__btn ${tab === 'settings' ? 'admin-nav__btn--active' : ''}`}
            onClick={() => setTab('settings')}
          >
            <Settings size={17} />
            Local y Seguridad
          </button>
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button type="button" className="btn btn--outline btn--sm btn--block" onClick={onBackToStore}>
            <ExternalLink size={15} />
            Ver página pública
          </button>
          <button type="button" className="btn btn--danger btn--sm btn--block" onClick={onLogout}>
            <LogOut size={15} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1 className="admin-topbar__title">
              {tab === 'dashboard' && 'Resumen General'}
              {tab === 'products' && 'Productos, Bebidas y Extras'}
              {tab === 'taxonomy' && 'Categorías y Aderezos'}
              {tab === 'branches' && 'Sucursales (Escalable)'}
              {tab === 'orders' && 'Pedidos Web'}
              {tab === 'settings' && 'Configuración y Cuenta'}
            </h1>
            <p style={{ margin: '0.2rem 0 0', color: 'var(--cream-muted)', fontSize: '0.88rem' }}>
              {api.isStaticMode()
                ? 'Modo GitHub Pages (estático): los cambios se guardan localmente en este navegador.'
                : 'Todos los cambios se publican al instante en la página de Rola Sanguchería.'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`status-pill ${
                state.settings.isOpen ? 'status-pill--open' : 'status-pill--closed'
              }`}
              style={{ cursor: 'pointer' }}
              onClick={handleToggleStoreOpen}
              title="Cambiar estado del local"
            >
              <span className="status-dot" />
              {state.settings.isOpen ? 'Local Abierto (clic para cerrar)' : 'Local Cerrado (clic para abrir)'}
            </button>
            <button type="button" className="btn btn--cream btn--sm" onClick={openNewProduct}>
              <Plus size={16} />
              Nuevo Producto
            </button>
          </div>
        </div>

        {/* DASHBOARD TAB */}
        {tab === 'dashboard' ? (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-card__label">Productos Activos</div>
                <div className="stat-card__value">
                  {state.products.filter((p) => p.available).length} / {state.products.length}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-card__label">Categorías</div>
                <div className="stat-card__value">{state.categories.length}</div>
              </div>
              <div className="stat-card">
                <div className="stat-card__label">Aderezos Activos</div>
                <div className="stat-card__value">
                  {state.aderezos.filter((a) => a.active).length}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-card__label">Sucursales</div>
                <div className="stat-card__value">{state.branches.length}</div>
              </div>
              <div className="stat-card">
                <div className="stat-card__label">Pedidos Recibidos</div>
                <div className="stat-card__value">{state.orders.length}</div>
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-card__head">
                <h2 className="panel-card__title">Accesos Rápidos</h2>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem' }}>
                <button type="button" className="btn btn--cream btn--sm" onClick={openNewProduct}>
                  <Plus size={15} />
                  Agregar sánguche, bebida o extra
                </button>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => setTab('taxonomy')}
                >
                  <FolderKanban size={15} />
                  Gestionar categorías y aderezos
                </button>
                <button type="button" className="btn btn--outline btn--sm" onClick={openNewBranch}>
                  <Building2 size={15} />
                  Sumar nueva sucursal
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setTab('settings')}
                >
                  <Settings size={15} />
                  Editar WhatsApp / Instagram / Email
                </button>
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-card__head">
                <h2 className="panel-card__title">Últimos Pedidos</h2>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setTab('orders')}
                >
                  Ver todos
                </button>
              </div>
              {state.orders.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--cream-muted)', fontSize: '0.92rem' }}>
                  Todavía no entraron pedidos desde la web. Cuando un cliente arme su carrito y
                  confirme para WhatsApp, aparecerá registrado acá.
                </p>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Cliente</th>
                        <th>Modalidad</th>
                        <th>Total</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id}>
                          <td><strong>{ord.orderNumber}</strong></td>
                          <td>{ord.customerName}</td>
                          <td>{ord.deliveryMode === 'delivery' ? 'Delivery' : 'Retiro'}</td>
                          <td><strong>{formatPrice(ord.total)}</strong></td>
                          <td>
                            <span className="pill-tag">{ord.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : null}

        {/* PRODUCTS TAB */}
        {tab === 'products' ? (
          <div className="panel-card">
            <div className="panel-card__head">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', flex: 1 }}>
                <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
                  <Search
                    size={16}
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--cream-muted)',
                    }}
                  />
                  <input
                    type="search"
                    className="input"
                    style={{ paddingLeft: '2.2rem' }}
                    placeholder="Buscar producto..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                </div>
                <select
                  aria-label="Filtrar por categoría"
                  className="select"
                  style={{ width: 'auto', minWidth: 180 }}
                  value={productCatFilter}
                  onChange={(e) => setProductCatFilter(e.target.value)}
                >
                  <option value="all">Todas las categorías</option>
                  {state.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" className="btn btn--cream btn--sm" onClick={openNewProduct}>
                <Plus size={15} />
                Agregar producto
              </button>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Opciones</th>
                    <th>Stock</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          {prod.image ? (
                            <img src={assetUrl(prod.image)} alt="" className="thumb-sm" />
                          ) : (
                            <span className="thumb-sm">
                              <ProductGlyph type={prod.iconType} size={22} />
                            </span>
                          )}
                          <div>
                            <div style={{ fontWeight: 700 }}>{prod.name}</div>
                            {prod.description ? (
                              <div
                                style={{
                                  fontSize: '0.76rem',
                                  color: 'var(--cream-muted)',
                                  maxWidth: 200,
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {prod.description}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td>{categoriesMap.get(prod.categoryId)?.name || 'Sin categoría'}</td>
                      <td><strong>{formatPrice(prod.price)}</strong></td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                          {prod.includesFries ? <span className="pill-tag">Con papas</span> : null}
                          {prod.allowAderezos ? <span className="pill-tag">Aderezos</span> : null}
                          {prod.isAddon ? <span className="pill-tag pill-tag--amber">Extra/Agregado</span> : null}
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`pill-tag ${
                            prod.available ? 'pill-tag--green' : 'pill-tag--red'
                          }`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => toggleProductStock(prod)}
                        >
                          {prod.available ? 'Disponible' : 'Sin stock'}
                        </button>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            aria-label={`Editar ${prod.name}`}
                            onClick={() => openEditProduct(prod)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            aria-label={`Eliminar ${prod.name}`}
                            onClick={() =>
                              setConfirmDelete({ type: 'product', id: prod.id, label: prod.name })
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--cream-muted)' }}>
                        No se encontraron productos con ese filtro.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* CATEGORIES & ADEREZOS TAB */}
        {tab === 'taxonomy' ? (
          <div className="form-grid-2" style={{ alignItems: 'start' }}>
            <div className="panel-card">
              <div className="panel-card__head">
                <h2 className="panel-card__title">Categorías del Menú</h2>
              </div>
              <form onSubmit={handleAddCategory} style={{ marginBottom: '1.1rem' }}>
                <div className="field">
                  <label htmlFor="new-cat-name">Nueva categoría (ej: Promos, Postres, Empanadas)</label>
                  <input
                    id="new-cat-name"
                    type="text"
                    required
                    className="input"
                    placeholder="Nombre de la categoría"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="new-cat-sub">Subtítulo corto (opcional)</label>
                  <input
                    id="new-cat-sub"
                    type="text"
                    className="input"
                    placeholder="Ej: Ideales para compartir"
                    value={catSubtitle}
                    onChange={(e) => setCatSubtitle(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn--cream btn--sm">
                  <Plus size={15} />
                  Crear categoría
                </button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {state.categories.map((cat) => (
                  <div
                    key={cat.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.7rem',
                      padding: '0.7rem 0.9rem',
                      borderRadius: 10,
                      border: '1px solid var(--cream-line)',
                      background: 'var(--bg-2)',
                    }}
                  >
                    <div>
                      <strong>{cat.name}</strong>
                      {cat.subtitle ? (
                        <div style={{ fontSize: '0.78rem', color: 'var(--cream-muted)' }}>
                          {cat.subtitle}
                        </div>
                      ) : null}
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        className={`pill-tag ${cat.active ? 'pill-tag--green' : 'pill-tag--red'}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleToggleCategory(cat)}
                      >
                        {cat.active ? 'Visible' : 'Oculta'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        aria-label={`Eliminar categoría ${cat.name}`}
                        onClick={() =>
                          setConfirmDelete({ type: 'category', id: cat.id, label: cat.name })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-card__head">
                <h2 className="panel-card__title" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <SqueezeBottleIcon size={22} />
                  Aderezos
                </h2>
              </div>
              <form
                onSubmit={handleAddAderezo}
                style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.1rem' }}
              >
                <input
                  aria-label="Nuevo aderezo"
                  type="text"
                  required
                  className="input"
                  placeholder="Ej: Barbacoa, Alioli, Criolla..."
                  value={aderezoName}
                  onChange={(e) => setAderezoName(e.target.value)}
                />
                <button type="submit" className="btn btn--cream btn--sm">
                  <Plus size={15} />
                  Agregar
                </button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {state.aderezos.map((ad) => (
                  <div
                    key={ad.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.62rem 0.9rem',
                      borderRadius: 10,
                      border: '1px solid var(--cream-line)',
                      background: 'var(--bg-2)',
                    }}
                  >
                    <span style={{ fontWeight: 700 }}>{ad.name}</span>
                    <div className="row-actions">
                      <button
                        type="button"
                        className={`pill-tag ${ad.active ? 'pill-tag--green' : 'pill-tag--red'}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleToggleAderezo(ad)}
                      >
                        {ad.active ? 'Activo' : 'Pausado'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        aria-label={`Eliminar aderezo ${ad.name}`}
                        onClick={() =>
                          setConfirmDelete({ type: 'aderezo', id: ad.id, label: ad.name })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* BRANCHES TAB */}
        {tab === 'branches' ? (
          <div className="panel-card">
            <div className="panel-card__head">
              <div>
                <h2 className="panel-card__title">Sucursales de Rola Sanguchería</h2>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem', color: 'var(--cream-muted)' }}>
                  Actualmente operás en El Galpón. Cuando abras otra sucursal, agregala acá y el
                  selector aparecerá automáticamente en la tienda.
                </p>
              </div>
              <button type="button" className="btn btn--cream btn--sm" onClick={openNewBranch}>
                <Plus size={15} />
                Nueva Sucursal
              </button>
            </div>

            <div className="info-grid">
              {state.branches.map((branch) => (
                <div key={branch.id} className="info-card" style={{ background: 'var(--bg-2)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span className={`pill-tag ${branch.active ? 'pill-tag--green' : 'pill-tag--red'}`}>
                      {branch.active ? 'Activa' : 'Inactiva'}
                    </span>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => openEditBranch(branch)}
                      >
                        <Pencil size={14} />
                        Editar
                      </button>
                      {state.branches.length > 1 ? (
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() =>
                            setConfirmDelete({ type: 'branch', id: branch.id, label: branch.name })
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <h3 className="info-card__title">{branch.name}</h3>
                  <p className="info-card__text">
                    {branch.address} — {branch.city}
                  </p>
                  <p className="info-card__text" style={{ color: 'var(--cream-muted)', fontSize: '0.84rem' }}>
                    WhatsApp: {branch.phoneDisplay} · Envío: {formatPrice(branch.deliveryFee)}
                    <br />
                    Horarios: {branch.hours}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* ORDERS TAB */}
        {tab === 'orders' ? (
          <div className="panel-card">
            <div className="panel-card__head">
              <h2 className="panel-card__title">Historial de Pedidos Web</h2>
              <span className="pill-tag">{state.orders.length} registrados</span>
            </div>
            {state.orders.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--cream-muted)' }}>
                Aún no hay pedidos registrados. Probá armar un carrito en la tienda para verlo acá.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {state.orders.map((ord) => (
                  <div
                    key={ord.id}
                    style={{
                      border: '1px solid var(--cream-line)',
                      borderRadius: 12,
                      padding: '1rem',
                      background: 'var(--bg-2)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        marginBottom: '0.65rem',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '1.05rem' }}>{ord.orderNumber}</strong> ·{' '}
                        <strong>{ord.customerName}</strong>{' '}
                        <span style={{ color: 'var(--cream-muted)', fontSize: '0.84rem' }}>
                          ({formatOrderDate(ord.createdAt)} · {ord.branchName})
                        </span>
                      </div>
                      <div className="row-actions">
                        <select
                          aria-label={`Estado pedido ${ord.orderNumber}`}
                          className="select"
                          style={{ width: 'auto', padding: '0.38rem 0.65rem', fontSize: '0.84rem' }}
                          value={ord.status}
                          onChange={async (e) => {
                            await api.updateOrderStatus(ord.id, e.target.value);
                            await loadState();
                            onNotify?.(`Estado de ${ord.orderNumber} actualizado.`);
                          }}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st.value} value={st.value}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          aria-label={`Eliminar pedido ${ord.orderNumber}`}
                          onClick={() =>
                            setConfirmDelete({
                              type: 'order',
                              id: ord.id,
                              label: `Pedido ${ord.orderNumber}`,
                            })
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.88rem', color: 'var(--cream-2)', marginBottom: '0.5rem' }}>
                      {ord.deliveryMode === 'delivery'
                        ? `Delivery: ${ord.address}`
                        : 'Retiro por el local'}{' '}
                      · Pago: {ord.paymentMethod}
                      {ord.customerPhone ? ` · Tel: ${ord.customerPhone}` : ''}
                    </div>

                    <ul style={{ margin: '0.4rem 0', paddingLeft: '1.2rem', fontSize: '0.88rem' }}>
                      {ord.items.map((item, idx) => (
                        <li key={idx}>
                          <strong>
                            {item.quantity}x {item.name}
                          </strong>{' '}
                          ({formatPrice(item.lineTotal)})
                          {item.aderezos?.length ? ` · Aderezos: ${item.aderezos.join(', ')}` : ''}
                          {item.extras?.length
                            ? ` · Extras: ${item.extras.map((ex) => ex.name).join(', ')}`
                            : ''}
                          {item.note ? ` · Nota: ${item.note}` : ''}
                        </li>
                      ))}
                    </ul>

                    {ord.notes ? (
                      <div style={{ fontSize: '0.84rem', color: 'var(--cream-muted)', marginTop: '0.35rem' }}>
                        Aclaración: {ord.notes}
                      </div>
                    ) : null}

                    <div
                      style={{
                        marginTop: '0.55rem',
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.35rem',
                        fontWeight: 800,
                      }}
                    >
                      Total: {formatPrice(ord.total)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* SETTINGS & SECURITY TAB */}
        {tab === 'settings' && settingsForm ? (
          <div className="form-grid-2" style={{ alignItems: 'start' }}>
            <div className="panel-card">
              <div className="panel-card__head">
                <h2 className="panel-card__title">Datos del Negocio y Redes</h2>
              </div>
              <form onSubmit={handleSaveSettings}>
                <div className="field">
                  <label htmlFor="set-brand">Nombre del local</label>
                  <input
                    id="set-brand"
                    className="input"
                    value={settingsForm.brandName}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, brandName: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-slogan">Slogan principal</label>
                  <input
                    id="set-slogan"
                    className="input"
                    value={settingsForm.slogan}
                    onChange={(e) => setSettingsForm({ ...settingsForm, slogan: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-footnote">Banner al pie del menú</label>
                  <input
                    id="set-footnote"
                    className="input"
                    value={settingsForm.menuFootnote}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, menuFootnote: e.target.value })
                    }
                  />
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="set-ig">Instagram (@usuario)</label>
                    <input
                      id="set-ig"
                      className="input"
                      value={settingsForm.instagramHandle}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, instagramHandle: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="set-ig-url">Link de Instagram</label>
                    <input
                      id="set-ig-url"
                      type="url"
                      className="input"
                      value={settingsForm.instagramUrl}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="set-wa">WhatsApp (con código país)</label>
                    <input
                      id="set-wa"
                      className="input"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="set-wa-disp">Teléfono visible</label>
                    <input
                      id="set-wa-disp"
                      className="input"
                      value={settingsForm.whatsappDisplay}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, whatsappDisplay: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="set-email">Email de contacto</label>
                  <input
                    id="set-email"
                    type="email"
                    className="input"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-hours">Horarios de atención</label>
                  <input
                    id="set-hours"
                    className="input"
                    value={settingsForm.scheduleSummary}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, scheduleSummary: e.target.value })
                    }
                  />
                </div>
                <button type="submit" disabled={saving} className="btn btn--cream">
                  {saving ? 'Guardando...' : 'Guardar configuración'}
                </button>
              </form>
            </div>

            <div className="panel-card">
              <div className="panel-card__head">
                <h2 className="panel-card__title" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <KeyRound size={20} />
                  Cambiar Contraseña Admin
                </h2>
              </div>
              <form onSubmit={handleChangePassword}>
                <div className="field">
                  <label htmlFor="pw-current">Contraseña actual</label>
                  <div className="input-password-wrap">
                    <input
                      id="pw-current"
                      type={showPw ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      className="input"
                      value={pwForm.currentPassword}
                      onChange={(e) =>
                        setPwForm({ ...pwForm, currentPassword: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="input-password-toggle"
                      aria-label={showPw ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}
                      onClick={() => setShowPw((p) => !p)}
                    >
                      {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="pw-new">Nueva contraseña (mínimo 6 caracteres)</label>
                  <input
                    id="pw-new"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={6}
                    required
                    className="input"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  />
                </div>
                {pwFeedback.text ? (
                  <div
                    className={`alert ${
                      pwFeedback.type === 'success' ? 'alert--success' : 'alert--error'
                    }`}
                  >
                    {pwFeedback.text}
                  </div>
                ) : null}
                <button type="submit" className="btn btn--outline">
                  Actualizar contraseña
                </button>
              </form>
            </div>
          </div>
        ) : null}
      </main>

      {/* PRODUCT EDITOR MODAL */}
      <ModalDialog
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProductId ? 'Editar Producto' : 'Nuevo Producto'}
        subtitle="Podés cargar sánguches, bebidas, papas o extras."
        size="lg"
      >
        <form onSubmit={handleSaveProduct}>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="prod-name">Nombre *</label>
              <input
                id="prod-name"
                type="text"
                required
                autoFocus
                className="input"
                placeholder="Ej: Lomito Completo / Coca-Cola 1.5L"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="prod-cat">Categoría *</label>
              <select
                id="prod-cat"
                className="select"
                value={productForm.categoryId}
                onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
              >
                {state.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="prod-price">Precio ($ ARS) *</label>
              <input
                id="prod-price"
                type="number"
                inputMode="numeric"
                min="0"
                step="50"
                required
                className="input"
                placeholder="Ej: 11500"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="prod-icon">Ícono ilustrado (si no subís foto)</label>
              <select
                id="prod-icon"
                className="select"
                value={productForm.iconType}
                onChange={(e) => setProductForm({ ...productForm, iconType: e.target.value })}
              >
                <option value="sandwich">Sánguche / Lomito / Milanesa</option>
                <option value="burger">Hamburguesa</option>
                <option value="plate">Plato (Napolitana)</option>
                <option value="drink">Bebida</option>
                <option value="fries">Papas fritas</option>
                <option value="extra">Extra / Agregado</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="prod-desc">Descripción</label>
            <textarea
              id="prod-desc"
              className="textarea"
              placeholder="Ingredientes o aclaración (ej: Sale con papas fritas)"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="prod-image-url">Foto del producto (URL o subir desde tu equipo)</label>
            <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
              <input
                id="prod-image-url"
                type="text"
                className="input"
                style={{ flex: '1 1 220px' }}
                placeholder="/images/... o https://..."
                value={productForm.image}
                onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
              />
              <label className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                {uploadingImg ? 'Subiendo...' : 'Subir foto'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="visually-hidden"
                  disabled={uploadingImg}
                  onChange={handleFileUpload}
                />
              </label>
            </div>
            {productForm.image ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                <img
                  src={assetUrl(productForm.image)}
                  alt="Vista previa"
                  style={{
                    width: 86,
                    height: 64,
                    objectFit: 'cover',
                    borderRadius: 8,
                    border: '1px solid var(--cream-line)',
                  }}
                />
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setProductForm({ ...productForm, image: '' })}
                >
                  Quitar foto
                </button>
              </div>
            ) : null}
          </div>

          <div className="check-grid" style={{ marginBottom: '1.2rem' }}>
            <label className="check-chip">
              <input
                type="checkbox"
                checked={productForm.available}
                onChange={(e) => setProductForm({ ...productForm, available: e.target.checked })}
              />
              <span>Disponible</span>
            </label>
            <label className="check-chip">
              <input
                type="checkbox"
                checked={productForm.includesFries}
                onChange={(e) =>
                  setProductForm({ ...productForm, includesFries: e.target.checked })
                }
              />
              <span>Sale con papas</span>
            </label>
            <label className="check-chip">
              <input
                type="checkbox"
                checked={productForm.allowAderezos}
                onChange={(e) =>
                  setProductForm({ ...productForm, allowAderezos: e.target.checked })
                }
              />
              <span>Permite aderezos</span>
            </label>
            <label className="check-chip">
              <input
                type="checkbox"
                checked={productForm.allowExtras}
                onChange={(e) => setProductForm({ ...productForm, allowExtras: e.target.checked })}
              />
              <span>Permite extras</span>
            </label>
            <label className="check-chip">
              <input
                type="checkbox"
                checked={productForm.isAddon}
                onChange={(e) => setProductForm({ ...productForm, isAddon: e.target.checked })}
              />
              <span>Es agregado/extra</span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setProductModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn btn--cream">
              {saving ? 'Guardando...' : editingProductId ? 'Guardar cambios' : 'Crear producto'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* BRANCH EDITOR MODAL */}
      <ModalDialog
        open={branchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        title={editingBranchId ? 'Editar Sucursal' : 'Nueva Sucursal'}
        size="md"
      >
        <form onSubmit={handleSaveBranch}>
          <div className="field">
            <label htmlFor="br-name">Nombre de la sucursal *</label>
            <input
              id="br-name"
              required
              autoFocus
              className="input"
              placeholder="Ej: Sucursal Metán"
              value={branchForm.name}
              onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
            />
          </div>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="br-addr">Dirección *</label>
              <input
                id="br-addr"
                required
                className="input"
                placeholder="Calle y esquina"
                value={branchForm.address}
                onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="br-city">Localidad</label>
              <input
                id="br-city"
                className="input"
                placeholder="El Galpón, Salta"
                value={branchForm.city}
                onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
              />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="br-wa">WhatsApp (solo números con 549)</label>
              <input
                id="br-wa"
                className="input"
                value={branchForm.whatsapp}
                onChange={(e) => setBranchForm({ ...branchForm, whatsapp: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="br-phone">Teléfono visible</label>
              <input
                id="br-phone"
                className="input"
                value={branchForm.phoneDisplay}
                onChange={(e) => setBranchForm({ ...branchForm, phoneDisplay: e.target.value })}
              />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="br-hours">Horarios</label>
              <input
                id="br-hours"
                className="input"
                value={branchForm.hours}
                onChange={(e) => setBranchForm({ ...branchForm, hours: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="br-fee">Costo Delivery ($ ARS)</label>
              <input
                id="br-fee"
                type="number"
                min="0"
                className="input"
                value={branchForm.deliveryFee}
                onChange={(e) => setBranchForm({ ...branchForm, deliveryFee: e.target.value })}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="br-maps">Link de Google Maps (opcional)</label>
            <input
              id="br-maps"
              type="url"
              className="input"
              placeholder="https://maps.google.com/..."
              value={branchForm.mapsUrl}
              onChange={(e) => setBranchForm({ ...branchForm, mapsUrl: e.target.value })}
            />
          </div>
          <div className="check-grid" style={{ marginBottom: '1.1rem' }}>
            <label className="check-chip">
              <input
                type="checkbox"
                checked={branchForm.active}
                onChange={(e) => setBranchForm({ ...branchForm, active: e.target.checked })}
              />
              <span>Activa</span>
            </label>
            <label className="check-chip">
              <input
                type="checkbox"
                checked={branchForm.hasDelivery}
                onChange={(e) => setBranchForm({ ...branchForm, hasDelivery: e.target.checked })}
              />
              <span>Delivery</span>
            </label>
            <label className="check-chip">
              <input
                type="checkbox"
                checked={branchForm.hasPickup}
                onChange={(e) => setBranchForm({ ...branchForm, hasPickup: e.target.checked })}
              />
              <span>Retiro local</span>
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setBranchModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn btn--cream">
              Guardar sucursal
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* DESTRUCTIVE CONFIRMATION MODAL */}
      <ModalDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Confirmar eliminación"
        size="sm"
      >
        <p style={{ marginTop: 0, color: 'var(--cream-2)' }}>
          ¿Seguro que querés eliminar <strong>{confirmDelete?.label}</strong>? Esta acción no se
          puede deshacer.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <button
            type="button"
            autoFocus
            className="btn btn--ghost"
            onClick={() => setConfirmDelete(null)}
          >
            Cancelar
          </button>
          <button type="button" className="btn btn--danger" onClick={executeConfirmedDelete}>
            Sí, eliminar
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
