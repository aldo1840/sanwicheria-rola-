import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function createSeedData() {
  return {
    version: 1,
    admins: [
      {
        id: 'admin-1',
        name: 'Admin Rola',
        email: 'admin@rolasangucheria.com',
        role: 'Administrador Principal',
        passwordHash: hashPassword('rola2026'),
        createdAt: new Date().toISOString(),
      },
    ],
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
        image: '/images/hamburguesa-clasica.jpg',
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
        image: '/images/lomito-completo.jpg',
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
        image: '/images/milanesa-completa.jpg',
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
        image: '/images/milanesa-napolitana.jpg',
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

let cache = null;

export function readDb() {
  if (cache) return cache;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedData();
    writeDb(seed);
    return seed;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  cache = JSON.parse(raw);
  return cache;
}

export function writeDb(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
  cache = data;
}

export function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
