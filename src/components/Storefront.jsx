import { useMemo, useState } from 'react';
import {
  Bike,
  Clock,
  Lock,
  Mail,
  MapPin,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import {
  InstagramIcon,
  ProductGlyph,
  SqueezeBottleIcon,
  WhatsAppIcon,
} from './RolaIcons.jsx';
import { ProductModal } from './ProductModal.jsx';
import { CartModal } from './CartModal.jsx';
import { Hero3DCoin } from './Hero3DCoin.jsx';
import { Menu3DCarousel } from './Menu3DCarousel.jsx';
import { TiltCard3D } from './TiltCard3D.jsx';
import { assetUrl, cleanWhatsAppUrl, formatPrice } from '../lib/format.js';

export function Storefront({
  catalog,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onRemoveCartItem,
  onClearCart,
  onGoAdmin,
  isAdminLoggedIn,
}) {
  const { settings, branches, categories, products, aderezos } = catalog;
  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id || '');
  const [customizingProduct, setCustomizingProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  const activeBranch = useMemo(
    () => branches.find((b) => b.id === selectedBranchId) || branches[0] || null,
    [branches, selectedBranchId]
  );

  const addonExtras = useMemo(
    () => products.filter((p) => p.isAddon && p.available),
    [products]
  );

  const visibleCategories = useMemo(() => {
    if (activeCategoryId === 'all') return categories;
    return categories.filter((c) => c.id === activeCategoryId);
  }, [categories, activeCategoryId]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const extrasSum = (item.extras || []).reduce((a, ex) => a + Number(ex.price || 0), 0);
        return sum + (Number(item.unitPrice) + extrasSum) * item.quantity;
      }, 0),
    [cart]
  );

  const handleQuickAddOrCustomize = (product) => {
    if (!product.available) return;
    if (product.allowAderezos || product.allowExtras) {
      setCustomizingProduct(product);
      return;
    }
    onAddToCart({
      key: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      name: product.name,
      unitPrice: Number(product.price || 0),
      quantity: 1,
      aderezos: [],
      extras: [],
      note: '',
    });
  };

  const whatsappDirectUrl = cleanWhatsAppUrl(
    activeBranch?.whatsapp || settings.whatsappNumber,
    `Hola ${settings.brandName}! Quiero hacer una consulta sobre el menú.`
  );

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <a href="#inicio" className="brand-lockup">
            <img
              src={assetUrl('/images/rola-logo.png')}
              alt="Logo Rola Sanguchería"
              className="brand-lockup__logo"
              width="44"
              height="44"
            />
            <span>
              <span className="brand-lockup__name">ROLA</span>
              <span className="brand-lockup__sub">Sanguchería</span>
            </span>
          </a>

          <nav className="site-nav" aria-label="Navegación principal">
            <a href="#vitrina-3d">Vitrina 360°</a>
            <a href="#menu">Menú</a>
            <a href="#aderezos">Aderezos</a>
            <a href="#ubicacion">Ubicación y Contacto</a>
          </nav>

          <div className="site-header__actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onGoAdmin}
              title={isAdminLoggedIn ? 'Ir al Panel de Administración' : 'Acceso Administrador'}
            >
              <Lock size={15} />
              <span>{isAdminLoggedIn ? 'Panel Admin' : 'Admin'}</span>
            </button>

            <button
              type="button"
              className="btn btn--cream btn--sm cart-trigger"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={16} />
              <span>Pedido</span>
              {cartCount > 0 ? (
                <span className="cart-trigger__badge">{cartCount}</span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <main id="inicio">
        {/* HERO */}
        <section className="hero">
          <div className="container hero__grid">
            <div>
              <div className="hero__badges">
                <span
                  className={`status-pill ${
                    settings.isOpen ? 'status-pill--open' : 'status-pill--closed'
                  }`}
                >
                  <span className="status-dot" />
                  {settings.isOpen ? 'Abierto hoy' : 'Cerrado por ahora'}
                </span>
                {settings.heroBadge ? (
                  <span className="status-pill">{settings.heroBadge}</span>
                ) : null}
              </div>

              <h1 className="hero__title">{settings.slogan}</h1>
              <p className="hero__lead">
                Hamburguesas, lomitos y milanesas completas hechas en el momento.{' '}
                <strong>{settings.menuFootnote}.</strong> Armá tu pedido en segundos y
                mandalo directo por WhatsApp.
              </p>

              <div className="hero__meta">
                {activeBranch ? (
                  <span className="hero__meta-item">
                    <MapPin size={16} />
                    {activeBranch.address}, {activeBranch.city}
                  </span>
                ) : null}
                <span className="hero__meta-item">
                  <Bike size={16} />
                  {settings.deliveryNote}
                </span>
                <span className="hero__meta-item">
                  <Clock size={16} />
                  {activeBranch?.hours || settings.scheduleSummary}
                </span>
              </div>

              <div className="hero__actions">
                <a href="#menu" className="btn btn--cream">
                  Ver el Menú
                </a>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--whatsapp"
                >
                  <WhatsAppIcon size={18} />
                  WhatsApp {activeBranch?.phoneDisplay || settings.whatsappDisplay}
                </a>
                {settings.instagramUrl ? (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--outline"
                  >
                    <InstagramIcon size={18} />
                    {settings.instagramHandle}
                  </a>
                ) : null}
              </div>

              {branches.length > 1 ? (
                <div className="hero__branch-bar">
                  <Store size={15} />
                  <label htmlFor="branch-selector">Sucursal:</label>
                  <select
                    id="branch-selector"
                    className="hero__branch-select"
                    value={activeBranch?.id || ''}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                  >
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>

            <div className="hero__emblem-wrap">
              <Hero3DCoin
                slogan={settings.slogan}
                city={settings.heroBadge || activeBranch?.city || 'EL GALPÓN · SALTA'}
              />
            </div>
          </div>
        </section>

        {/* VITRINA 3D GIRATORIA 360° */}
        <Menu3DCarousel
          products={products}
          onSelectProduct={handleQuickAddOrCustomize}
        />

        {/* MENU */}
        <section id="menu" className="section">
          <div className="container">
            <div className="rola-pill-heading">
              <h2 className="rola-pill-heading__badge">MENÚ</h2>
            </div>

            <div className="category-tabs" role="tablist" aria-label="Categorías del menú">
              <button
                type="button"
                role="tab"
                aria-selected={activeCategoryId === 'all'}
                className={`cat-tab ${activeCategoryId === 'all' ? 'cat-tab--active' : ''}`}
                onClick={() => setActiveCategoryId('all')}
              >
                Todo el menú
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategoryId === cat.id}
                  className={`cat-tab ${activeCategoryId === cat.id ? 'cat-tab--active' : ''}`}
                  onClick={() => setActiveCategoryId(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {visibleCategories.map((category) => {
              const catProducts = products.filter((p) => p.categoryId === category.id);
              if (catProducts.length === 0) return null;
              return (
                <div key={category.id} className="menu-group">
                  <div className="menu-group__header">
                    <h3 className="menu-group__title">{category.name}</h3>
                    {category.subtitle ? (
                      <p className="menu-group__sub">{category.subtitle}</p>
                    ) : null}
                  </div>

                  <div className="products-grid">
                    {catProducts.map((product) => (
                      <TiltCard3D
                        key={product.id}
                        disabled={!product.available}
                        className={`product-card ${
                          !product.available ? 'product-card--unavailable' : ''
                        }`}
                      >
                        {product.image ? (
                          <div className="product-card__media">
                            <img
                              src={assetUrl(product.image)}
                              alt={product.name}
                              className="product-card__img"
                              width="480"
                              height="360"
                              loading="lazy"
                            />
                            {!product.available ? (
                              <span className="product-card__chip product-card__chip--soldout">
                                Sin stock
                              </span>
                            ) : product.includesFries ? (
                              <span className="product-card__chip">Sale con papas</span>
                            ) : null}
                          </div>
                        ) : (
                          <div className="product-card__glyph-box">
                            <div className="product-card__glyph-circle">
                              <ProductGlyph type={product.iconType} size={30} />
                            </div>
                            {!product.available ? (
                              <span className="pill-tag pill-tag--red">Sin stock</span>
                            ) : product.isAddon ? (
                              <span className="pill-tag">Agregado / Extra</span>
                            ) : null}
                          </div>
                        )}

                        <div className="product-card__body">
                          <h4 className="product-card__name">{product.name}</h4>
                          {product.description ? (
                            <p className="product-card__desc">{product.description}</p>
                          ) : null}

                          <div className="product-card__footer">
                            <span className="product-card__price">
                              {formatPrice(product.price)}
                            </span>
                            <button
                              type="button"
                              disabled={!product.available}
                              className="btn btn--cream btn--sm"
                              onClick={() => handleQuickAddOrCustomize(product)}
                            >
                              <Plus size={15} />
                              {product.allowAderezos || product.allowExtras
                                ? 'Elegir'
                                : 'Sumar'}
                            </button>
                          </div>
                        </div>
                      </TiltCard3D>
                    ))}
                  </div>
                </div>
              );
            })}

            {settings.menuFootnote ? (
              <div className="rola-pill-heading rola-pill-heading--sm" style={{ marginTop: '2.5rem' }}>
                <span className="rola-pill-heading__badge">
                  <Sparkles size={16} />
                  {settings.menuFootnote}
                </span>
              </div>
            ) : null}
          </div>
        </section>

        {/* ADEREZOS BOARD */}
        {aderezos.length > 0 ? (
          <section id="aderezos" className="section">
            <div className="container">
              <div className="aderezos-board">
                <div className="rola-pill-heading" style={{ marginBottom: '0.8rem' }}>
                  <h2 className="rola-pill-heading__badge">ADEREZOS</h2>
                </div>
                <p
                  style={{
                    textAlign: 'center',
                    margin: '0 auto 1.2rem',
                    color: 'var(--cream-muted)',
                    maxWidth: '50ch',
                    fontSize: '0.93rem',
                  }}
                >
                  Elegí los que quieras al armar tu hamburguesa, lomito o milanesa.
                </p>

                <div className="aderezos-grid">
                  {aderezos.map((aderezo) => (
                    <div key={aderezo.id} className="aderezo-item">
                      <SqueezeBottleIcon size={28} />
                      <span className="aderezo-item__name">{aderezo.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* UBICACIÓN Y CONTACTO */}
        <section id="ubicacion" className="section">
          <div className="container">
            <div className="rola-pill-heading">
              <h2 className="rola-pill-heading__badge">UBICACIÓN & CONTACTO</h2>
            </div>

            <div className="info-grid">
              {branches.map((branch) => (
                <div key={branch.id} className="info-card">
                  <span className="info-card__label">
                    <MapPin size={15} />
                    {branches.length > 1 ? 'Sucursal' : 'Nuestro Local'}
                  </span>
                  <h3 className="info-card__title">{branch.name}</h3>
                  <p className="info-card__text">
                    <strong>{branch.address}</strong>
                    <br />
                    {branch.city}
                  </p>
                  <p className="info-card__text" style={{ color: 'var(--cream-muted)' }}>
                    {branch.hours}
                  </p>
                  <div className="social-links">
                    {branch.mapsUrl ? (
                      <a
                        href={branch.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--outline btn--sm"
                      >
                        <MapPin size={15} />
                        Ver en Maps
                      </a>
                    ) : null}
                    <a
                      href={cleanWhatsAppUrl(
                        branch.whatsapp,
                        `Hola ${settings.brandName} (${branch.name})! Quiero hacer un pedido.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--whatsapp btn--sm"
                    >
                      <WhatsAppIcon size={15} />
                      {branch.phoneDisplay}
                    </a>
                  </div>
                </div>
              ))}

              <div className="info-card">
                <span className="info-card__label">
                  <Bike size={15} />
                  Modalidad
                </span>
                <h3 className="info-card__title">Delivery o Retiro</h3>
                <p className="info-card__text">
                  Pedí directo desde la carta online, elegí tus aderezos y extras, y envianos tu
                  pedido armado en un toque por WhatsApp.
                </p>
                <p className="info-card__text" style={{ color: 'var(--cream-muted)' }}>
                  Aceptamos efectivo y transferencia.
                </p>
              </div>

              <div className="info-card">
                <span className="info-card__label">
                  <InstagramIcon size={15} />
                  Redes & Contacto Directo
                </span>
                <h3 className="info-card__title">Seguinos y escribinos</h3>
                <p className="info-card__text">
                  Enterate de las novedades, promos y horarios en Instagram, o escribinos por
                  WhatsApp o email.
                </p>
                <div className="social-links">
                  {settings.instagramUrl ? (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--outline btn--sm"
                    >
                      <InstagramIcon size={15} />
                      {settings.instagramHandle}
                    </a>
                  ) : null}
                  {settings.email ? (
                    <a href={`mailto:${settings.email}`} className="btn btn--ghost btn--sm">
                      <Mail size={15} />
                      {settings.email}
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <img
              src={assetUrl('/images/rola-logo.png')}
              alt=""
              width="32"
              height="32"
              loading="lazy"
              style={{ borderRadius: '50%' }}
            />
            <span>
              <strong>{settings.brandName}</strong> · {activeBranch?.city || 'El Galpón, Salta'}
            </span>
          </div>

          <div className="site-footer__links">
            {settings.instagramUrl ? (
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
                Instagram ({settings.instagramHandle})
              </a>
            ) : null}
            <a href={whatsappDirectUrl} target="_blank" rel="noopener noreferrer">
              WhatsApp ({settings.whatsappDisplay})
            </a>
            {settings.email ? <a href={`mailto:${settings.email}`}>{settings.email}</a> : null}
            <button type="button" className="link-btn" onClick={onGoAdmin}>
              <Lock size={14} />
              Acceso Admin
            </button>
          </div>
        </div>
      </footer>

      {cartCount > 0 ? (
        <div className="floating-cart" role="region" aria-label="Resumen de tu pedido">
          <div className="floating-cart__meta">
            <span className="floating-cart__count">{cartCount}</span>
            <div>
              <div style={{ fontSize: '0.74rem', color: 'var(--cream-muted)', lineHeight: 1 }}>
                Tu pedido
              </div>
              <div className="floating-cart__total">{formatPrice(cartTotal)}</div>
            </div>
          </div>
          <button type="button" className="btn btn--cream btn--sm" onClick={() => setCartOpen(true)}>
            Ver pedido
          </button>
        </div>
      ) : null}

      <ProductModal
        product={customizingProduct}
        aderezos={aderezos}
        addonExtras={addonExtras}
        open={Boolean(customizingProduct)}
        onClose={() => setCustomizingProduct(null)}
        onAddToCart={onAddToCart}
      />

      <CartModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={onUpdateCartQty}
        onRemoveItem={onRemoveCartItem}
        onClearCart={onClearCart}
        branches={branches}
        selectedBranchId={selectedBranchId}
        onSelectBranch={setSelectedBranchId}
        isStoreOpen={settings.isOpen}
      />
    </>
  );
}
