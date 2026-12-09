import { formatPrice } from './format.js';

const STORAGE_KEY = 'rola_sangucheria_static_db_v1';
const SESSION_KEY = 'rola_sangucheria_static_session_v1';
// SHA-256("rola-static-salt:rola2026")
const DEFAULT_ADMIN_HASH = '152ae7149016bafc065af2ddedb4decedeeab7d41efeb7dad2ba15920cf5e4e7';

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function cleanPhoneDigits(value = '') {
  return String(value).replace(/\D/g, '');
}

async function sha256Hex(text) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Simple fallback if crypto.subtle is unavailable on non-HTTPS origins
  return text;
}

async function hashLocalPassword(password) {
  return sha256Hex(`rola-static-salt:${password}`);
}

function createInitialStaticDb() {
  return {
    version: 1,
    admin: {
      id: 'admin-1',
      name: 'Admin Rola',
      email: 'admin@rolasangucheria.com',
      role: 'Administrador Principal',
      passwordHash: DEFAULT_ADMIN_HASH,
    },
    settings: {
      brandName: 'ROLA SANGUCHERÍA',
      slogan: 'Sánguches con toda la onda.',
      menuFootnote: 'TODOS LOS PLATOS SALEN CON PAPAS',
      instagramHandle: '@rolasangucheria',
      instagramUrl: 'https://www.instagram.com/rolasangucheria',
      whatsappNumber: '5493876623597',
      whatsappDisplay: '3876-623597',
      email: 'hola@rolasangucheria.com',
      deliveryNote: 'Delivery o retiro por el local',
      scheduleSummary: 'Miércoles a Domingo · 20:00 a 00:30 hs',
      heroBadge: 'EL GALPÓN · SALTA',
      isOpen: true,
    },
    branches: [
      {
        id: 'branch-el-galpon',
        name: 'Sucursal El Galpón',
        address: 'Belgrano esq. Hipólito Yrigoyen',
        city: 'El Galpón, Salta',
        whatsapp: '5493876623597',
        phoneDisplay: '3876-623597',
        hours: 'Mié a Dom · 20:00 a 00:30 hs',
        deliveryFee: 1000,
        hasDelivery: true,
        hasPickup: true,
        mapsUrl:
          'https://www.google.com/maps/search/?api=1&query=Belgrano+y+Hipolito+Yrigoyen+El+Galpon+Salta',
        active: true,
        isPrimary: true,
      },
    ],
    categories: [
      {
        id: 'cat-platos',
        slug: 'platos',
        name: 'Menú Principal',
        subtitle: 'Todos los platos salen con papas fritas',
        order: 1,
        active: true,
      },
      {
        id: 'cat-bebidas',
        slug: 'bebidas',
        name: 'Bebidas',
        subtitle: 'Bien frías para acompañar tu pedido',
        order: 2,
        active: true,
      },
      {
        id: 'cat-extras',
        slug: 'extras',
        name: 'Extras & Papas',
        subtitle: 'Sumá agregados a tu sánguche o pedí aparte',
        order: 3,
        active: true,
      },
    ],
    aderezos: [
      { id: 'ad-mayo', name: 'Mayonesa', active: true, order: 1 },
      { id: 'ad-ketchup', name: 'Ketchup', active: true, order: 2 },
      { id: 'ad-mostaza', name: 'Mostaza', active: true, order: 3 },
      { id: 'ad-apio', name: 'Apio', active: true, order: 4 },
      { id: 'ad-aji', name: 'Ají', active: true, order: 5 },
      { id: 'ad-cheddar', name: 'Cheddar', active: true, order: 6 },
      { id: 'ad-salsagolf', name: 'Salsa Golf', active: true, order: 7 },
    ],
    products: [
      {
        id: 'prod-hamburguesa-clasica',
        categoryId: 'cat-platos',
        name: 'Hamburguesa Clásica',
        description:
          'Medallón casero a la plancha, queso, jamón, huevo, lechuga y tomate en pan artesanal tostado. Sale con papas.',
        price: 8500,
        image: './images/hamburguesa-clasica.jpg',
        iconType: 'burger',
        includesFries: true,
        allowAderezos: true,
        allowExtras: true,
        isAddon: false,
        featured: true,
        available: true,
        order: 1,
      },
      {
        id: 'prod-lomito-completo',
        categoryId: 'cat-platos',
        name: 'Lomito Completo',
        description:
          'Lomo tierno a la plancha, queso derretido, jamón, huevo, lechuga y tomate en pan sanguchero crocante. Sale con papas.',
        price: 11500,
        image: './images/lomito-completo.jpg',
        iconType: 'sandwich',
        includesFries: true,
        allowAderezos: true,
        allowExtras: true,
        isAddon: false,
        featured: true,
        available: true,
        order: 2,
      },
      {
        id: 'prod-milanesa-completa',
        categoryId: 'cat-platos',
        name: 'Milanesa Completa',
        description:
          'Milanesa casera bien crocante, queso, jamón, huevo, lechuga y tomate en pan francés tibio. Sale con papas.',
        price: 10500,
        image: './images/milanesa-completa.jpg',
        iconType: 'sandwich',
        includesFries: true,
        allowAderezos: true,
        allowExtras: true,
        isAddon: false,
        featured: true,
        available: true,
        order: 3,
      },
      {
        id: 'prod-milanesa-napolitana',
        categoryId: 'cat-platos',
        name: 'Milanesa Napolitana Completa',
        description:
          'Milanesa al plato cubierta con salsa de tomate casera, mozzarella fundida, jamón y orégano. Sale con papas.',
        price: 12500,
        image: './images/milanesa-napolitana.jpg',
        iconType: 'plate',
        includesFries: true,
        allowAderezos: true,
        allowExtras: true,
        isAddon: false,
        featured: true,
        available: true,
        order: 4,
      },
      {
        id: 'prod-coca-lata',
        categoryId: 'cat-bebidas',
        name: 'Coca-Cola Lata 354 ml',
        description: 'Sabor original o Sin Azúcar, bien helada.',
        price: 2500,
        image: '',
        iconType: 'drink',
        includesFries: false,
        allowAderezos: false,
        allowExtras: false,
        isAddon: false,
        featured: false,
        available: true,
        order: 1,
      },
      {
        id: 'prod-coca-15',
        categoryId: 'cat-bebidas',
        name: 'Coca-Cola 1.5 L',
        description: 'Botella familiar bien fría para compartir.',
        price: 4500,
        image: '',
        iconType: 'drink',
        includesFries: false,
        allowAderezos: false,
        allowExtras: false,
        isAddon: false,
        featured: false,
        available: true,
        order: 2,
      },
      {
        id: 'prod-sprite-15',
        categoryId: 'cat-bebidas',
        name: 'Sprite 1.5 L',
        description: 'Gaseosa lima-limón refrescante.',
        price: 4500,
        image: '',
        iconType: 'drink',
        includesFries: false,
        allowAderezos: false,
        allowExtras: false,
        isAddon: false,
        featured: false,
        available: true,
        order: 3,
      },
      {
        id: 'prod-agua-sab',
        categoryId: 'cat-bebidas',
        name: 'Agua Saborizada 500 ml',
        description: 'Pomelo, naranja o manzana bien fría.',
        price: 2200,
        image: '',
        iconType: 'drink',
        includesFries: false,
        allowAderezos: false,
        allowExtras: false,
        isAddon: false,
        featured: false,
        available: true,
        order: 4,
      },
      {
        id: 'prod-papas-extra',
        categoryId: 'cat-extras',
        name: 'Porción de Papas Fritas',
        description: 'Bandeja abundante de papas fritas crocantes.',
        price: 4500,
        image: '',
        iconType: 'fries',
        includesFries: false,
        allowAderezos: true,
        allowExtras: false,
        isAddon: false,
        featured: false,
        available: true,
        order: 1,
      },
      {
        id: 'prod-papas-cheddar',
        categoryId: 'cat-extras',
        name: 'Papas con Cheddar y Panceta',
        description: 'Papas crocantes bañadas en cheddar tibio y panceta dorada.',
        price: 6200,
        image: '',
        iconType: 'fries',
        includesFries: false,
        allowAderezos: true,
        allowExtras: false,
        isAddon: false,
        featured: false,
        available: true,
        order: 2,
      },
      {
        id: 'prod-extra-cheddar',
        categoryId: 'cat-extras',
        name: 'Extra Queso Cheddar',
        description: 'Agregado de cheddar fundido para tu sánguche o papas.',
        price: 1200,
        image: '',
        iconType: 'extra',
        includesFries: false,
        allowAderezos: false,
        allowExtras: false,
        isAddon: true,
        featured: false,
        available: true,
        order: 3,
      },
      {
        id: 'prod-extra-huevo',
        categoryId: 'cat-extras',
        name: 'Extra Huevo a la Plancha',
        description: 'Huevo recién hecho para sumar al sánguche.',
        price: 1000,
        image: '',
        iconType: 'extra',
        includesFries: false,
        allowAderezos: false,
        allowExtras: false,
        isAddon: true,
        featured: false,
        available: true,
        order: 4,
      },
      {
        id: 'prod-extra-panceta',
        categoryId: 'cat-extras',
        name: 'Extra Panceta Crocante',
        description: 'Tiras de panceta dorada a la plancha.',
        price: 1500,
        image: '',
        iconType: 'extra',
        includesFries: false,
        allowAderezos: false,
        allowExtras: false,
        isAddon: true,
        featured: false,
        available: true,
        order: 5,
      },
      {
        id: 'prod-extra-carne',
        categoryId: 'cat-extras',
        name: 'Doble Medallón / Extra Carne',
        description: 'Sumá un medallón o porción extra de carne.',
        price: 2800,
        image: '',
        iconType: 'extra',
        includesFries: false,
        allowAderezos: false,
        allowExtras: false,
        isAddon: true,
        featured: false,
        available: true,
        order: 6,
      },
    ],
    orders: [],
  };
}

function readDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fallback to seed
  }
  const seed = createInitialStaticDb();
  writeDb(seed);
  return seed;
}

function writeDb(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota exceeded
  }
}

function getSignedInAdmin(db) {
  try {
    if (localStorage.getItem(SESSION_KEY) === 'true') {
      const { id, name, email, role } = db.admin;
      return { id, name, email, role };
    }
  } catch {
    // ignore
  }
  return null;
}

function requireLocalAdmin(db) {
  const admin = getSignedInAdmin(db);
  if (!admin) {
    const err = new Error('Sesión requerida. Iniciá sesión como administrador.');
    err.status = 401;
    throw err;
  }
  return admin;
}

export const localApi = {
  async getCatalog() {
    const db = readDb();
    const categories = [...db.categories]
      .filter((c) => c.active)
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    const activeCatIds = new Set(categories.map((c) => c.id));
    const products = [...db.products]
      .filter((p) => activeCatIds.has(p.categoryId))
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    const aderezos = [...db.aderezos]
      .filter((a) => a.active)
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    const branches = [...db.branches].filter((b) => b.active);
    return { settings: db.settings, branches, categories, products, aderezos };
  },

  async createOrder(payload) {
    const db = readDb();
    const {
      branchId,
      customerName,
      customerPhone,
      deliveryMode,
      address,
      paymentMethod,
      notes,
      items,
    } = payload || {};

    if (!customerName || !String(customerName).trim()) {
      throw new Error('Ingresá tu nombre para armar el pedido.');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('El carrito está vacío.');
    }
    const mode = deliveryMode === 'delivery' ? 'delivery' : 'retiro';
    if (mode === 'delivery' && (!address || !String(address).trim())) {
      throw new Error('Ingresá la dirección para el delivery.');
    }

    const branch =
      db.branches.find((b) => b.id === branchId && b.active) ||
      db.branches.find((b) => b.active) ||
      db.branches[0];

    const normalizedItems = [];
    let subtotal = 0;

    for (const raw of items) {
      const product = db.products.find((p) => p.id === raw.productId);
      if (!product) continue;
      const qty = Math.max(1, Math.min(30, Number(raw.quantity) || 1));
      const extras = [];
      let extrasUnitTotal = 0;
      for (const extraId of raw.extraIds || []) {
        const extraProd = db.products.find((p) => p.id === extraId && p.available);
        if (extraProd) {
          extras.push({ id: extraProd.id, name: extraProd.name, price: Number(extraProd.price) });
          extrasUnitTotal += Number(extraProd.price);
        }
      }
      const aderezos = Array.isArray(raw.aderezos) ? raw.aderezos.filter(Boolean) : [];
      const lineTotal = (Number(product.price) + extrasUnitTotal) * qty;
      subtotal += lineTotal;
      normalizedItems.push({
        productId: product.id,
        name: product.name,
        quantity: qty,
        unitPrice: Number(product.price),
        extras,
        aderezos,
        note: String(raw.note || '').trim().slice(0, 160),
        lineTotal,
      });
    }

    const deliveryFee = mode === 'delivery' ? Number(branch?.deliveryFee || 0) : 0;
    const total = subtotal + deliveryFee;
    const orderNumber = `RL-${String(db.orders.length + 101).padStart(4, '0')}`;

    const order = {
      id: makeId('ord'),
      orderNumber,
      createdAt: new Date().toISOString(),
      status: 'nuevo',
      branchId: branch?.id || 'branch-el-galpon',
      branchName: branch?.name || 'Sucursal El Galpón',
      customerName: String(customerName).trim().slice(0, 80),
      customerPhone: String(customerPhone || '').trim().slice(0, 30),
      deliveryMode: mode,
      address: mode === 'delivery' ? String(address).trim().slice(0, 180) : '',
      paymentMethod: paymentMethod === 'transferencia' ? 'Transferencia' : 'Efectivo',
      notes: String(notes || '').trim().slice(0, 240),
      items: normalizedItems,
      subtotal,
      deliveryFee,
      total,
    };

    db.orders.unshift(order);
    writeDb(db);

    const lines = [
      `Hola *ROLA SANGUCHERÍA*! Quiero hacer un pedido (${order.orderNumber}):`,
      '',
      ...order.items.map((item) => {
        const parts = [`• ${item.quantity}x *${item.name}* (${formatPrice(item.lineTotal)})`];
        if (item.aderezos.length) parts.push(`   Aderezos: ${item.aderezos.join(', ')}`);
        if (item.extras.length) {
          parts.push(`   Extras: ${item.extras.map((e) => e.name).join(', ')}`);
        }
        if (item.note) parts.push(`   Nota: ${item.note}`);
        return parts.join('\n');
      }),
      '',
      `Sucursal: *${order.branchName}*`,
      `Modalidad: *${mode === 'delivery' ? 'Delivery' : 'Retiro por el local'}*`,
    ];

    if (mode === 'delivery') {
      lines.push(`Dirección: ${order.address}`);
      if (deliveryFee > 0) lines.push(`Envío estimado: ${formatPrice(deliveryFee)}`);
    }
    lines.push(`Cliente: ${order.customerName}`);
    if (order.customerPhone) lines.push(`Teléfono: ${order.customerPhone}`);
    lines.push(`Pago: ${order.paymentMethod}`);
    if (order.notes) lines.push(`Aclaraciones: ${order.notes}`);
    lines.push('');
    lines.push(`*TOTAL: ${formatPrice(order.total)}*`);

    const targetPhone = cleanPhoneDigits(branch?.whatsapp || db.settings.whatsappNumber);
    const whatsappUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
    return { order, whatsappUrl };
  },

  async getSession() {
    const db = readDb();
    const admin = getSignedInAdmin(db);
    return { authenticated: Boolean(admin), admin };
  },

  async login(email, password) {
    const db = readDb();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const hashed = await hashLocalPassword(String(password || ''));
    const plainFallbackOk =
      typeof crypto === 'undefined' || !crypto.subtle
        ? String(password || '') === 'rola2026' && db.admin.passwordHash === DEFAULT_ADMIN_HASH
        : false;

    if (
      cleanEmail !== db.admin.email.toLowerCase() ||
      (hashed !== db.admin.passwordHash && !plainFallbackOk)
    ) {
      const err = new Error('Email o contraseña incorrectos.');
      err.status = 401;
      throw err;
    }

    localStorage.setItem(SESSION_KEY, 'true');
    const { id, name, email: adminEmail, role } = db.admin;
    return { authenticated: true, admin: { id, name, email: adminEmail, role } };
  },

  async logout() {
    localStorage.removeItem(SESSION_KEY);
    return { ok: true };
  },

  async changePassword(currentPassword, newPassword) {
    const db = readDb();
    requireLocalAdmin(db);
    if (!currentPassword || !newPassword) {
      throw new Error('Completá la contraseña actual y la nueva.');
    }
    if (String(newPassword).length < 6) {
      throw new Error('La nueva contraseña debe tener al menos 6 caracteres.');
    }
    const currHash = await hashLocalPassword(String(currentPassword));
    if (currHash !== db.admin.passwordHash) {
      throw new Error('La contraseña actual no coincide.');
    }
    db.admin.passwordHash = await hashLocalPassword(String(newPassword));
    writeDb(db);
    return { ok: true, message: 'Contraseña actualizada en este navegador.' };
  },

  async getAdminState() {
    const db = readDb();
    const admin = requireLocalAdmin(db);
    return {
      admin,
      settings: db.settings,
      branches: db.branches,
      categories: [...db.categories].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
      products: [...db.products].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
      aderezos: [...db.aderezos].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
      orders: db.orders,
    };
  },

  async updateSettings(payload) {
    const db = readDb();
    requireLocalAdmin(db);
    db.settings = { ...db.settings, ...payload };
    writeDb(db);
    return { settings: db.settings };
  },

  async uploadImage(dataUrl) {
    const db = readDb();
    requireLocalAdmin(db);
    return { url: dataUrl };
  },

  async createProduct(body) {
    const db = readDb();
    requireLocalAdmin(db);
    const product = {
      id: makeId('prod'),
      categoryId: body.categoryId || db.categories[0]?.id || 'cat-platos',
      name: String(body.name || '').trim(),
      description: String(body.description || '').trim(),
      price: Math.max(0, Math.round(Number(body.price) || 0)),
      image: String(body.image || '').trim(),
      iconType: body.iconType || 'sandwich',
      includesFries: Boolean(body.includesFries),
      allowAderezos: Boolean(body.allowAderezos),
      allowExtras: Boolean(body.allowExtras),
      isAddon: Boolean(body.isAddon),
      featured: Boolean(body.featured),
      available: body.available !== false,
      order: db.products.length + 1,
    };
    db.products.push(product);
    writeDb(db);
    return { product };
  },

  async updateProduct(id, body) {
    const db = readDb();
    requireLocalAdmin(db);
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Producto no encontrado.');
    db.products[idx] = { ...db.products[idx], ...body };
    writeDb(db);
    return { product: db.products[idx] };
  },

  async deleteProduct(id) {
    const db = readDb();
    requireLocalAdmin(db);
    db.products = db.products.filter((p) => p.id !== id);
    writeDb(db);
    return { ok: true };
  },

  async createCategory(body) {
    const db = readDb();
    requireLocalAdmin(db);
    const name = String(body.name || '').trim();
    const category = {
      id: makeId('cat'),
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name,
      subtitle: String(body.subtitle || '').trim(),
      order: db.categories.length + 1,
      active: body.active !== false,
    };
    db.categories.push(category);
    writeDb(db);
    return { category };
  },

  async updateCategory(id, body) {
    const db = readDb();
    requireLocalAdmin(db);
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Categoría no encontrada.');
    db.categories[idx] = { ...db.categories[idx], ...body };
    writeDb(db);
    return { category: db.categories[idx] };
  },

  async deleteCategory(id) {
    const db = readDb();
    requireLocalAdmin(db);
    if (db.products.some((p) => p.categoryId === id)) {
      throw new Error('Esta categoría todavía tiene productos asociados.');
    }
    db.categories = db.categories.filter((c) => c.id !== id);
    writeDb(db);
    return { ok: true };
  },

  async createAderezo(body) {
    const db = readDb();
    requireLocalAdmin(db);
    const aderezo = {
      id: makeId('ad'),
      name: String(body.name || '').trim(),
      active: body.active !== false,
      order: db.aderezos.length + 1,
    };
    db.aderezos.push(aderezo);
    writeDb(db);
    return { aderezo };
  },

  async updateAderezo(id, body) {
    const db = readDb();
    requireLocalAdmin(db);
    const idx = db.aderezos.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Aderezo no encontrado.');
    db.aderezos[idx] = { ...db.aderezos[idx], ...body };
    writeDb(db);
    return { aderezo: db.aderezos[idx] };
  },

  async deleteAderezo(id) {
    const db = readDb();
    requireLocalAdmin(db);
    db.aderezos = db.aderezos.filter((a) => a.id !== id);
    writeDb(db);
    return { ok: true };
  },

  async createBranch(body) {
    const db = readDb();
    requireLocalAdmin(db);
    const branch = {
      id: makeId('branch'),
      name: String(body.name || '').trim(),
      address: String(body.address || '').trim(),
      city: String(body.city || 'Salta').trim(),
      whatsapp: cleanPhoneDigits(body.whatsapp || db.settings.whatsappNumber),
      phoneDisplay: String(body.phoneDisplay || body.whatsapp || db.settings.whatsappDisplay).trim(),
      hours: String(body.hours || db.settings.scheduleSummary).trim(),
      deliveryFee: Math.max(0, Math.round(Number(body.deliveryFee) || 0)),
      hasDelivery: body.hasDelivery !== false,
      hasPickup: body.hasPickup !== false,
      mapsUrl: String(body.mapsUrl || '').trim(),
      active: body.active !== false,
      isPrimary: false,
    };
    db.branches.push(branch);
    writeDb(db);
    return { branch };
  },

  async updateBranch(id, body) {
    const db = readDb();
    requireLocalAdmin(db);
    const idx = db.branches.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error('Sucursal no encontrada.');
    db.branches[idx] = { ...db.branches[idx], ...body };
    writeDb(db);
    return { branch: db.branches[idx] };
  },

  async deleteBranch(id) {
    const db = readDb();
    requireLocalAdmin(db);
    if (db.branches.length <= 1) {
      throw new Error('Debe quedar al menos una sucursal activa.');
    }
    db.branches = db.branches.filter((b) => b.id !== id);
    writeDb(db);
    return { ok: true };
  },

  async updateOrderStatus(id, status) {
    const db = readDb();
    requireLocalAdmin(db);
    const order = db.orders.find((o) => o.id === id);
    if (!order) throw new Error('Pedido no encontrado.');
    order.status = status;
    writeDb(db);
    return { order };
  },

  async deleteOrder(id) {
    const db = readDb();
    requireLocalAdmin(db);
    db.orders = db.orders.filter((o) => o.id !== id);
    writeDb(db);
    return { ok: true };
  },
};
