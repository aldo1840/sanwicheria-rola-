import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import {
  COOKIE_NAME,
  buildClearCookie,
  buildSessionCookie,
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  hashPassword,
  parseCookies,
  recordFailedLogin,
  verifyPassword,
  verifySessionToken,
} from './auth.js';
import { makeId, readDb, writeDb } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '6mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

function getAdminFromRequest(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[COOKIE_NAME];
  const session = verifySessionToken(token);
  if (!session) return null;
  const db = readDb();
  const admin = db.admins.find((a) => a.id === session.sub);
  if (!admin) return null;
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };
}

function requireAdmin(req, res, next) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Sesión requerida. Iniciá sesión como administrador.' });
  }
  req.admin = admin;
  return next();
}

function cleanPhoneDigits(value = '') {
  return String(value).replace(/\D/g, '');
}

function formatArs(amount) {
  return `$${Number(amount || 0).toLocaleString('es-AR')}`;
}

// ---------- PUBLIC ENDPOINTS ----------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'rola-sangucheria-api' });
});

app.get('/api/public/catalog', (_req, res) => {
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

  res.json({
    settings: db.settings,
    branches,
    categories,
    products,
    aderezos,
  });
});

app.post('/api/public/orders', (req, res) => {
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
  } = req.body || {};

  if (!customerName || !String(customerName).trim()) {
    return res.status(400).json({ error: 'Ingresá tu nombre para armar el pedido.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'El carrito está vacío.' });
  }

  const mode = deliveryMode === 'delivery' ? 'delivery' : 'retiro';
  if (mode === 'delivery' && (!address || !String(address).trim())) {
    return res.status(400).json({ error: 'Ingresá la dirección para el delivery.' });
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
    if (Array.isArray(raw.extraIds)) {
      for (const extraId of raw.extraIds) {
        const extraProd = db.products.find((p) => p.id === extraId && p.available);
        if (extraProd) {
          extras.push({ id: extraProd.id, name: extraProd.name, price: Number(extraProd.price) });
          extrasUnitTotal += Number(extraProd.price);
        }
      }
    }

    const aderezos = Array.isArray(raw.aderezos)
      ? raw.aderezos
          .map((name) => String(name).trim())
          .filter(Boolean)
          .slice(0, 12)
      : [];

    const unitTotal = Number(product.price) + extrasUnitTotal;
    const lineTotal = unitTotal * qty;
    subtotal += lineTotal;

    normalizedItems.push({
      productId: product.id,
      name: product.name,
      quantity: qty,
      unitPrice: Number(product.price),
      extras,
      aderezos,
      note: raw.note ? String(raw.note).trim().slice(0, 160) : '',
      lineTotal,
    });
  }

  if (normalizedItems.length === 0) {
    return res.status(400).json({ error: 'No se encontraron productos válidos en el pedido.' });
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
  if (db.orders.length > 300) {
    db.orders = db.orders.slice(0, 300);
  }
  writeDb(db);

  // Build WhatsApp message
  const lines = [
    `Hola *ROLA SANGUCHERÍA*! Quiero hacer un pedido (${order.orderNumber}):`,
    '',
    ...order.items.map((item) => {
      const parts = [`• ${item.quantity}x *${item.name}* (${formatArs(item.lineTotal)})`];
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
    if (deliveryFee > 0) lines.push(`Envío estimado: ${formatArs(deliveryFee)}`);
  }
  lines.push(`Cliente: ${order.customerName}`);
  if (order.customerPhone) lines.push(`Teléfono: ${order.customerPhone}`);
  lines.push(`Pago: ${order.paymentMethod}`);
  if (order.notes) lines.push(`Aclaraciones: ${order.notes}`);
  lines.push('');
  lines.push(`*TOTAL: ${formatArs(order.total)}*`);

  const targetPhone = cleanPhoneDigits(branch?.whatsapp || db.settings.whatsappNumber || '5493876623597');
  const whatsappUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(lines.join('\n'))}`;

  res.status(201).json({ order, whatsappUrl });
});

// ---------- AUTH ENDPOINTS ----------

app.get('/api/auth/me', (req, res) => {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.json({ authenticated: false, admin: null });
  }
  return res.json({ authenticated: true, admin });
});

app.post('/api/auth/login', (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'local';
  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    return res.status(429).json({
      error: `Demasiados intentos fallidos. Probá de nuevo en ${rate.retryMinutes} min.`,
    });
  }

  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  if (!cleanEmail || !cleanPass) {
    return res.status(400).json({ error: 'Completá tu email y contraseña.' });
  }

  const db = readDb();
  const admin = db.admins.find((a) => a.email.toLowerCase() === cleanEmail);

  if (!admin || !verifyPassword(cleanPass, admin.passwordHash)) {
    recordFailedLogin(ip);
    return res.status(401).json({ error: 'Email o contraseña incorrectos.' });
  }

  clearFailedLogins(ip);
  const token = createSessionToken(admin);
  res.setHeader('Set-Cookie', buildSessionCookie(token));
  return res.json({
    authenticated: true,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
});

app.post('/api/auth/logout', (_req, res) => {
  res.setHeader('Set-Cookie', buildClearCookie());
  res.json({ ok: true });
});

app.post('/api/auth/change-password', requireAdmin, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Completá la contraseña actual y la nueva.' });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres.' });
  }
  const db = readDb();
  const admin = db.admins.find((a) => a.id === req.admin.id);
  if (!admin || !verifyPassword(String(currentPassword), admin.passwordHash)) {
    return res.status(400).json({ error: 'La contraseña actual no coincide.' });
  }
  admin.passwordHash = hashPassword(String(newPassword));
  writeDb(db);
  return res.json({ ok: true, message: 'Contraseña actualizada correctamente.' });
});

// ---------- ADMIN ENDPOINTS ----------

app.get('/api/admin/state', requireAdmin, (req, res) => {
  const db = readDb();
  res.json({
    admin: req.admin,
    settings: db.settings,
    branches: db.branches,
    categories: [...db.categories].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    products: [...db.products].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    aderezos: [...db.aderezos].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    orders: db.orders,
  });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const db = readDb();
  const allowedKeys = [
    'brandName',
    'slogan',
    'menuFootnote',
    'instagramHandle',
    'instagramUrl',
    'whatsappNumber',
    'whatsappDisplay',
    'email',
    'deliveryNote',
    'scheduleSummary',
    'heroBadge',
    'isOpen',
  ];
  for (const key of allowedKeys) {
    if (key in req.body) {
      db.settings[key] =
        key === 'isOpen'
          ? Boolean(req.body[key])
          : key === 'whatsappNumber'
            ? cleanPhoneDigits(req.body[key])
            : String(req.body[key] ?? '').trim();
    }
  }
  writeDb(db);
  res.json({ settings: db.settings });
});

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const { dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string') {
    return res.status(400).json({ error: 'No se recibió ninguna imagen.' });
  }
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return res.status(400).json({ error: 'Formato inválido. Usá PNG, JPG o WEBP.' });
  }
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 4 * 1024 * 1024) {
    return res.status(400).json({ error: 'La imagen supera el límite de 4 MB.' });
  }
  const filename = `prod-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  res.status(201).json({ url: `/uploads/${filename}` });
});

// Products CRUD
app.post('/api/admin/products', requireAdmin, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  const name = String(body.name || '').trim();
  const price = Number(body.price);
  if (!name) return res.status(400).json({ error: 'El nombre del producto es obligatorio.' });
  if (Number.isNaN(price) || price < 0) {
    return res.status(400).json({ error: 'Ingresá un precio válido.' });
  }
  const categoryId =
    db.categories.find((c) => c.id === body.categoryId)?.id || db.categories[0]?.id || 'cat-platos';

  const product = {
    id: makeId('prod'),
    categoryId,
    name,
    description: String(body.description || '').trim(),
    price: Math.round(price),
    image: String(body.image || '').trim(),
    iconType: ['burger', 'sandwich', 'plate', 'drink', 'fries', 'extra'].includes(body.iconType)
      ? body.iconType
      : 'sandwich',
    includesFries: Boolean(body.includesFries),
    allowAderezos: Boolean(body.allowAderezos),
    allowExtras: Boolean(body.allowExtras),
    isAddon: Boolean(body.isAddon),
    featured: Boolean(body.featured),
    available: body.available !== false,
    order: Number(body.order) || db.products.length + 1,
  };
  db.products.push(product);
  writeDb(db);
  res.status(201).json({ product });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Producto no encontrado.' });
  const existing = db.products[idx];
  const body = req.body || {};

  const updated = {
    ...existing,
    categoryId: body.categoryId ?? existing.categoryId,
    name: body.name !== undefined ? String(body.name).trim() : existing.name,
    description: body.description !== undefined ? String(body.description).trim() : existing.description,
    price: body.price !== undefined ? Math.max(0, Math.round(Number(body.price) || 0)) : existing.price,
    image: body.image !== undefined ? String(body.image).trim() : existing.image,
    iconType: body.iconType ?? existing.iconType,
    includesFries: body.includesFries !== undefined ? Boolean(body.includesFries) : existing.includesFries,
    allowAderezos: body.allowAderezos !== undefined ? Boolean(body.allowAderezos) : existing.allowAderezos,
    allowExtras: body.allowExtras !== undefined ? Boolean(body.allowExtras) : existing.allowExtras,
    isAddon: body.isAddon !== undefined ? Boolean(body.isAddon) : existing.isAddon,
    featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
    available: body.available !== undefined ? Boolean(body.available) : existing.available,
    order: body.order !== undefined ? Number(body.order) : existing.order,
  };

  if (!updated.name) return res.status(400).json({ error: 'El nombre no puede quedar vacío.' });

  db.products[idx] = updated;
  writeDb(db);
  res.json({ product: updated });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== req.params.id);
  if (db.products.length === before) {
    return res.status(404).json({ error: 'Producto no encontrado.' });
  }
  writeDb(db);
  res.json({ ok: true });
});

// Categories CRUD
app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const db = readDb();
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ error: 'El nombre de la categoría es obligatorio.' });
  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const category = {
    id: makeId('cat'),
    slug: slug || makeId('sec'),
    name,
    subtitle: String(req.body?.subtitle || '').trim(),
    order: Number(req.body?.order) || db.categories.length + 1,
    active: req.body?.active !== false,
  };
  db.categories.push(category);
  writeDb(db);
  res.status(201).json({ category });
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.categories.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Categoría no encontrada.' });
  const existing = db.categories[idx];
  const updated = {
    ...existing,
    name: req.body?.name !== undefined ? String(req.body.name).trim() : existing.name,
    subtitle: req.body?.subtitle !== undefined ? String(req.body.subtitle).trim() : existing.subtitle,
    order: req.body?.order !== undefined ? Number(req.body.order) : existing.order,
    active: req.body?.active !== undefined ? Boolean(req.body.active) : existing.active,
  };
  db.categories[idx] = updated;
  writeDb(db);
  res.json({ category: updated });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const inUse = db.products.some((p) => p.categoryId === req.params.id);
  if (inUse) {
    return res.status(400).json({
      error: 'Esta categoría todavía tiene productos asociados. Movelos o eliminalos primero.',
    });
  }
  db.categories = db.categories.filter((c) => c.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

// Aderezos CRUD
app.post('/api/admin/aderezos', requireAdmin, (req, res) => {
  const db = readDb();
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Ingresá el nombre del aderezo.' });
  const aderezo = {
    id: makeId('ad'),
    name,
    active: req.body?.active !== false,
    order: db.aderezos.length + 1,
  };
  db.aderezos.push(aderezo);
  writeDb(db);
  res.status(201).json({ aderezo });
});

app.put('/api/admin/aderezos/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.aderezos.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Aderezo no encontrado.' });
  db.aderezos[idx] = {
    ...db.aderezos[idx],
    name: req.body?.name !== undefined ? String(req.body.name).trim() : db.aderezos[idx].name,
    active: req.body?.active !== undefined ? Boolean(req.body.active) : db.aderezos[idx].active,
  };
  writeDb(db);
  res.json({ aderezo: db.aderezos[idx] });
});

app.delete('/api/admin/aderezos/:id', requireAdmin, (req, res) => {
  const db = readDb();
  db.aderezos = db.aderezos.filter((a) => a.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

// Branches (Sucursales) CRUD
app.post('/api/admin/branches', requireAdmin, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  const name = String(body.name || '').trim();
  const address = String(body.address || '').trim();
  if (!name || !address) {
    return res.status(400).json({ error: 'Completá el nombre y la dirección de la sucursal.' });
  }
  const branch = {
    id: makeId('branch'),
    name,
    address,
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
  res.status(201).json({ branch });
});

app.put('/api/admin/branches/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.branches.findIndex((b) => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Sucursal no encontrada.' });
  const existing = db.branches[idx];
  const body = req.body || {};
  db.branches[idx] = {
    ...existing,
    name: body.name !== undefined ? String(body.name).trim() : existing.name,
    address: body.address !== undefined ? String(body.address).trim() : existing.address,
    city: body.city !== undefined ? String(body.city).trim() : existing.city,
    whatsapp: body.whatsapp !== undefined ? cleanPhoneDigits(body.whatsapp) : existing.whatsapp,
    phoneDisplay: body.phoneDisplay !== undefined ? String(body.phoneDisplay).trim() : existing.phoneDisplay,
    hours: body.hours !== undefined ? String(body.hours).trim() : existing.hours,
    deliveryFee:
      body.deliveryFee !== undefined
        ? Math.max(0, Math.round(Number(body.deliveryFee) || 0))
        : existing.deliveryFee,
    hasDelivery: body.hasDelivery !== undefined ? Boolean(body.hasDelivery) : existing.hasDelivery,
    hasPickup: body.hasPickup !== undefined ? Boolean(body.hasPickup) : existing.hasPickup,
    mapsUrl: body.mapsUrl !== undefined ? String(body.mapsUrl).trim() : existing.mapsUrl,
    active: body.active !== undefined ? Boolean(body.active) : existing.active,
  };
  writeDb(db);
  res.json({ branch: db.branches[idx] });
});

app.delete('/api/admin/branches/:id', requireAdmin, (req, res) => {
  const db = readDb();
  if (db.branches.length <= 1) {
    return res.status(400).json({ error: 'Debe quedar al menos una sucursal activa.' });
  }
  db.branches = db.branches.filter((b) => b.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

// Orders management
app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Pedido no encontrado.' });
  const allowed = ['nuevo', 'preparando', 'enviado', 'entregado', 'cancelado'];
  if (!allowed.includes(req.body?.status)) {
    return res.status(400).json({ error: 'Estado de pedido inválido.' });
  }
  order.status = req.body.status;
  writeDb(db);
  res.json({ order });
});

app.delete('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const db = readDb();
  db.orders = db.orders.filter((o) => o.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

// Serve built frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get(/^\/(?!api|uploads).*/, (_req, res) => {
    res.sendFile('index.html', { root: DIST_DIR });
  });
}

app.listen(PORT, HOST, () => {
  // Ensure database is initialized on boot
  readDb();
  console.log(`Rola Sanguchería API corriendo en http://${HOST}:${PORT}`);
});
