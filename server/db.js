import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'kubreshwar.db');

let db = null;

export function saveDb() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

export function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function get(sql, params = []) {
  const rows = all(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function run(sql, params = []) {
  db.run(sql, params);
  const lastIdRow = get('SELECT last_insert_rowid() as id');
  saveDb();
  return { lastInsertRowid: lastIdRow ? lastIdRow.id : null };
}

export async function initDb() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      image_url TEXT DEFAULT '/images/cat-milk.jpg',
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      image_url TEXT NOT NULL,
      variants_json TEXT NOT NULL,
      stock_qty INTEGER DEFAULT 50,
      is_available INTEGER DEFAULT 1,
      is_featured INTEGER DEFAULT 0,
      is_bestseller INTEGER DEFAULT 0,
      is_special_offer INTEGER DEFAULT 0,
      offer_badge TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      items_json TEXT NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'Pending',
      notes TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      location TEXT DEFAULT '',
      rating INTEGER DEFAULT 5,
      comment TEXT NOT NULL,
      is_approved INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT DEFAULT '',
      message TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  migrateExistingSchema();
  seedIfEmpty();
  migrateUniqueProductImagesAndBanner();
  saveDb();
  return db;
}

function migrateExistingSchema() {
  const catCols = all('PRAGMA table_info(categories)').map((c) => c.name);
  if (!catCols.includes('image_url')) {
    db.run("ALTER TABLE categories ADD COLUMN image_url TEXT DEFAULT '/images/cat-milk.jpg'");
  }
}

function migrateUniqueProductImagesAndBanner() {
  const catImages = {
    'milk-products': '/images/cat-milk.jpg',
    'traditional-dairy-products': '/images/cat-traditional.jpg',
    'paneer-cheese': '/images/cat-paneer.jpg',
    'curd-other-products': '/images/cat-curd.jpg',
    'other-products': '/images/cat-other.jpg',
  };
  for (const [slug, img] of Object.entries(catImages)) {
    db.run(
      "UPDATE categories SET image_url = ? WHERE slug = ? AND (image_url IS NULL OR image_url = '' OR image_url = '/images/cat-milk.jpg')",
      [img, slug]
    );
  }

  // Upgrade legacy shared image paths to unique per-product images (preserving any /uploads/ custom images)
  const legacySet = new Set([
    '/images/hero-dairy.jpg',
    '/images/ghee.jpg',
    '/images/paneer.jpg',
    '/images/curd-lassi.jpg',
    '/images/sweets-cream.jpg',
  ]);
  const prods = all('SELECT id, slug, image_url FROM products');
  for (const p of prods) {
    if (legacySet.has(p.image_url)) {
      const uniquePath = `/images/products/${p.slug}.jpg`;
      db.run('UPDATE products SET image_url = ? WHERE id = ?', [uniquePath, p.id]);
    }
  }

  // Clear the old Freshness Promise / free delivery banner line if still set to the initial text
  const stripFreeDelivery = (value) =>
    String(value || '')
      .replace(/\s*Free home delivery on orders above ₹?299\.?/gi, '')
      .trim();
  for (const key of ['special_offer_banner', 'delivery_info']) {
    const setting = get('SELECT value FROM settings WHERE key = ?', [key]);
    if (!setting) continue;
    if (key === 'special_offer_banner' && setting.value.includes('Freshness Promise:')) {
      db.run("UPDATE settings SET value = '' WHERE key = 'special_offer_banner'");
      continue;
    }
    const cleaned = stripFreeDelivery(setting.value);
    if (cleaned !== setting.value) {
      db.run('UPDATE settings SET value = ? WHERE key = ?', [cleaned, key]);
    }
  }

  const ensureSettings = [
    ['hero_image_url', '/images/hero-dairy.jpg'],
    ['about_image_url', '/images/ghee.jpg'],
  ];
  for (const [k, v] of ensureSettings) {
    const exists = get('SELECT key FROM settings WHERE key = ?', [k]);
    if (!exists) {
      db.run('INSERT INTO settings (key, value) VALUES (?, ?)', [k, v]);
    }
  }
}

function seedIfEmpty() {
  const adminExists = get('SELECT id FROM admins LIMIT 1');
  if (!adminExists) {
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'kubreshwar@admin';
    const hash = bcrypt.hashSync(password, 10);
    db.run('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [username, hash]);
  }

  const catCount = get('SELECT COUNT(*) as cnt FROM categories');
  if (catCount && catCount.cnt === 0) {
    const categories = [
      ['Milk Products', 'milk-products', 'Farm-fresh daily milk sourced every morning and chilled hygienically.', '/images/cat-milk.jpg', 1],
      ['Traditional Dairy Products', 'traditional-dairy-products', 'Slow-crafted pure desi ghee, makkhan, fresh malai, and rich khoya.', '/images/cat-traditional.jpg', 2],
      ['Paneer & Cheese', 'paneer-cheese', 'Soft, protein-rich paneer and artisanal dairy cheese made fresh daily.', '/images/cat-paneer.jpg', 3],
      ['Curd & Other Products', 'curd-other-products', 'Thick creamy dahi, refreshing chaas, sweet lassi, flavoured milk, and shrikhand.', '/images/cat-curd.jpg', 4],
      ['Other Products', 'other-products', 'Traditional milk sweets, fresh cream, and seasonal dairy delicacies.', '/images/cat-other.jpg', 5],
    ];
    for (const [name, slug, desc, img, order] of categories) {
      db.run(
        'INSERT INTO categories (name, slug, description, image_url, display_order) VALUES (?, ?, ?, ?, ?)',
        [name, slug, desc, img, order]
      );
    }
  }

  const prodCount = get('SELECT COUNT(*) as cnt FROM products');
  if (prodCount && prodCount.cnt === 0) {
    const cats = all('SELECT id, slug FROM categories');
    const catMap = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

    const products = [
      // Milk Products
      {
        cat: 'milk-products',
        name: 'Fresh Cow Milk',
        slug: 'fresh-cow-milk',
        desc: 'Light, naturally sweet, and easily digestible farm-fresh cow milk ideal for daily family nutrition.',
        img: '/images/products/fresh-cow-milk.jpg',
        variants: [{ label: '500 ml', price: 32 }, { label: '1 Litre', price: 62 }],
        featured: 1,
        bestseller: 1,
        offer: 0,
        badge: '',
      },
      {
        cat: 'milk-products',
        name: 'Buffalo Milk',
        slug: 'buffalo-milk',
        desc: 'Rich, creamy high-fat buffalo milk perfect for thick curd, homemade paneer, and traditional sweets.',
        img: '/images/products/buffalo-milk.jpg',
        variants: [{ label: '500 ml', price: 38 }, { label: '1 Litre', price: 74 }],
        featured: 1,
        bestseller: 1,
        offer: 0,
        badge: '',
      },
      {
        cat: 'milk-products',
        name: 'Full Cream Milk',
        slug: 'full-cream-milk',
        desc: 'Wholesome full-cream milk with rich malai layer for tea, coffee, kheer, and growing children.',
        img: '/images/products/full-cream-milk.jpg',
        variants: [{ label: '500 ml', price: 35 }, { label: '1 Litre', price: 68 }],
        featured: 0,
        bestseller: 1,
        offer: 0,
        badge: '',
      },
      {
        cat: 'milk-products',
        name: 'Toned Milk',
        slug: 'toned-milk',
        desc: 'Balanced nutrition with moderate fat content, ideal for everyday cooking and fitness-conscious homes.',
        img: '/images/products/toned-milk.jpg',
        variants: [{ label: '500 ml', price: 28 }, { label: '1 Litre', price: 54 }],
        featured: 0,
        bestseller: 0,
        offer: 0,
        badge: '',
      },
      {
        cat: 'milk-products',
        name: 'Double Toned Milk',
        slug: 'double-toned-milk',
        desc: 'Low-fat, high-calcium milk crafted for light daily nourishment without compromising on purity.',
        img: '/images/products/double-toned-milk.jpg',
        variants: [{ label: '500 ml', price: 25 }, { label: '1 Litre', price: 48 }],
        featured: 0,
        bestseller: 0,
        offer: 0,
        badge: '',
      },

      // Traditional Dairy Products
      {
        cat: 'traditional-dairy-products',
        name: 'Pure Desi Ghee',
        slug: 'pure-desi-ghee',
        desc: 'Aromatic, granular golden desi ghee slow-simmered in small batches for authentic taste and nourishment.',
        img: '/images/products/pure-desi-ghee.jpg',
        variants: [{ label: '250 ml', price: 360 }, { label: '500 ml', price: 690 }, { label: '1 Litre', price: 1350 }],
        featured: 1,
        bestseller: 1,
        offer: 1,
        badge: 'Signature Purity',
      },
      {
        cat: 'traditional-dairy-products',
        name: 'White Butter',
        slug: 'white-butter',
        desc: 'Freshly churned unsalted white makkhan with a delicate creamy texture for parathas and rotis.',
        img: '/images/products/white-butter.jpg',
        variants: [{ label: '200 g', price: 140 }, { label: '500 g', price: 330 }],
        featured: 0,
        bestseller: 1,
        offer: 0,
        badge: '',
      },
      {
        cat: 'traditional-dairy-products',
        name: 'Yellow Butter',
        slug: 'yellow-butter',
        desc: 'Smooth, lightly salted golden butter crafted from pure cream for everyday breakfast and baking.',
        img: '/images/products/yellow-butter.jpg',
        variants: [{ label: '200 g', price: 135 }, { label: '500 g', price: 320 }],
        featured: 0,
        bestseller: 0,
        offer: 0,
        badge: '',
      },
      {
        cat: 'traditional-dairy-products',
        name: 'Fresh Malai',
        slug: 'fresh-malai',
        desc: 'Thick, velvety dairy malai skimmed fresh every morning—delicious with bread, fruits, or desserts.',
        img: '/images/products/fresh-malai.jpg',
        variants: [{ label: '200 g', price: 110 }, { label: '500 g', price: 260 }],
        featured: 0,
        bestseller: 0,
        offer: 0,
        badge: '',
      },
      {
        cat: 'traditional-dairy-products',
        name: 'Mawa / Khoya',
        slug: 'mawa-khoya',
        desc: 'Pure slow-reduced milk solids with zero starch or adulteration, ideal for festive mithai and halwas.',
        img: '/images/products/mawa-khoya.jpg',
        variants: [{ label: '250 g', price: 130 }, { label: '500 g', price: 250 }, { label: '1 kg', price: 480 }],
        featured: 0,
        bestseller: 0,
        offer: 1,
        badge: 'Festive Choice',
      },

      // Paneer & Cheese
      {
        cat: 'paneer-cheese',
        name: 'Fresh Paneer',
        slug: 'fresh-paneer',
        desc: 'Soft, firm, and non-rubbery fresh paneer made daily from pure milk without preservatives.',
        img: '/images/products/fresh-paneer.jpg',
        variants: [{ label: '200 g', price: 95 }, { label: '500 g', price: 230 }, { label: '1 kg', price: 440 }],
        featured: 1,
        bestseller: 1,
        offer: 0,
        badge: '',
      },
      {
        cat: 'paneer-cheese',
        name: 'Malai Paneer',
        slug: 'malai-paneer',
        desc: 'Extra-creamy, melt-in-mouth malai paneer crafted from rich full-cream milk for signature curries and tikkas.',
        img: '/images/products/malai-paneer.jpg',
        variants: [{ label: '200 g', price: 110 }, { label: '500 g', price: 265 }, { label: '1 kg', price: 510 }],
        featured: 1,
        bestseller: 1,
        offer: 1,
        badge: 'Chef Favorite',
      },
      {
        cat: 'paneer-cheese',
        name: 'Cheese',
        slug: 'cheese',
        desc: 'Freshly prepared dairy cheese block with smooth melt and mild savoury richness for sandwiches and dishes.',
        img: '/images/products/cheese.jpg',
        variants: [{ label: '200 g', price: 145 }, { label: '500 g', price: 350 }],
        featured: 0,
        bestseller: 0,
        offer: 0,
        badge: '',
      },

      // Curd & Other Products
      {
        cat: 'curd-other-products',
        name: 'Fresh Dahi',
        slug: 'fresh-dahi',
        desc: 'Naturally set, thick and creamy dahi with balanced mild tanginess and live probiotic cultures.',
        img: '/images/products/fresh-dahi.jpg',
        variants: [{ label: '250 g', price: 35 }, { label: '500 g', price: 65 }, { label: '1 kg', price: 125 }],
        featured: 1,
        bestseller: 1,
        offer: 0,
        badge: '',
      },
      {
        cat: 'curd-other-products',
        name: 'Sweet Lassi',
        slug: 'sweet-lassi',
        desc: 'Chilled, frothy Punjabi-style sweet lassi churned from fresh curd with a hint of cardamom.',
        img: '/images/products/sweet-lassi.jpg',
        variants: [{ label: '250 ml', price: 40 }, { label: '500 ml', price: 75 }],
        featured: 0,
        bestseller: 1,
        offer: 0,
        badge: '',
      },
      {
        cat: 'curd-other-products',
        name: 'Salted Chaas',
        slug: 'salted-chaas',
        desc: 'Refreshing spiced buttermilk seasoned with roasted cumin and rock salt for cool digestion.',
        img: '/images/products/salted-chaas.jpg',
        variants: [{ label: '250 ml', price: 25 }, { label: '500 ml', price: 45 }, { label: '1 Litre', price: 85 }],
        featured: 0,
        bestseller: 0,
        offer: 0,
        badge: '',
      },
      {
        cat: 'curd-other-products',
        name: 'Flavoured Milk',
        slug: 'flavoured-milk',
        desc: 'Chilled kesar-badam and elaichi flavoured pure milk served in hygienic glass bottles.',
        img: '/images/products/flavoured-milk.jpg',
        variants: [{ label: '200 ml', price: 35 }, { label: '500 ml', price: 80 }],
        featured: 0,
        bestseller: 0,
        offer: 0,
        badge: '',
      },
      {
        cat: 'curd-other-products',
        name: 'Shrikhand',
        slug: 'shrikhand',
        desc: 'Silky strained-curd dessert infused with saffron, cardamom, and crushed pistachios.',
        img: '/images/products/shrikhand.jpg',
        variants: [{ label: '250 g', price: 95 }, { label: '500 g', price: 180 }],
        featured: 1,
        bestseller: 0,
        offer: 1,
        badge: 'Kesar Special',
      },

      // Other Products
      {
        cat: 'other-products',
        name: 'Dairy Sweets',
        slug: 'dairy-sweets',
        desc: 'Assorted freshly made milk sweets including Kesar Peda, Kalakand, and Milk Cake prepared with pure mawa.',
        img: '/images/products/dairy-sweets.jpg',
        variants: [{ label: '250 g', price: 160 }, { label: '500 g', price: 310 }, { label: '1 kg', price: 600 }],
        featured: 1,
        bestseller: 1,
        offer: 1,
        badge: 'Fresh Batch',
      },
      {
        cat: 'other-products',
        name: 'Cream',
        slug: 'cream',
        desc: 'Pure fresh dairy cream with rich body for gravies, fruit salads, and desserts.',
        img: '/images/products/cream.jpg',
        variants: [{ label: '200 g', price: 90 }, { label: '500 g', price: 210 }],
        featured: 0,
        bestseller: 0,
        offer: 0,
        badge: '',
      },
      {
        cat: 'other-products',
        name: 'Seasonal Dairy Specials',
        slug: 'seasonal-dairy-specials',
        desc: 'Handcrafted seasonal treats such as Mango Shrikhand, Thandai Milk, and Rabri prepared fresh in season.',
        img: '/images/products/seasonal-dairy-specials.jpg',
        variants: [{ label: '250 g', price: 120 }, { label: '500 g', price: 230 }],
        featured: 0,
        bestseller: 0,
        offer: 1,
        badge: 'Seasonal',
      },
    ];

    for (const p of products) {
      db.run(
        `INSERT INTO products (
          category_id, name, slug, description, image_url, variants_json,
          stock_qty, is_available, is_featured, is_bestseller, is_special_offer, offer_badge
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          catMap[p.cat],
          p.name,
          p.slug,
          p.desc,
          p.img,
          JSON.stringify(p.variants),
          50,
          1,
          p.featured,
          p.bestseller,
          p.offer,
          p.badge,
        ]
      );
    }
  }

  const settingsCount = get('SELECT COUNT(*) as cnt FROM settings');
  if (settingsCount && settingsCount.cnt === 0) {
    const defaults = [
      ['whatsapp_number', '919876543210'],
      ['phone', '+91 98765 43210'],
      ['email', 'care@kubreshwardairy.com'],
      ['address', 'Kubreshwar Dairy Farm & Store, Main Market Road, Sehore, Madhya Pradesh 466001'],
      ['business_hours', 'Mon – Sun: 5:30 AM – 9:30 PM (Morning & Evening Fresh Batches)'],
      ['maps_embed_url', 'https://www.google.com/maps?q=Sehore,Madhya+Pradesh&output=embed'],
      ['maps_link', 'https://maps.google.com/?q=Sehore,Madhya+Pradesh'],
      ['instagram_url', 'https://instagram.com/'],
      ['facebook_url', 'https://facebook.com/'],
      ['delivery_info', 'Morning delivery: 6:00 AM – 8:30 AM • Evening delivery: 5:30 PM – 8:00 PM.'],
      ['special_offer_banner', ''],
      ['hero_image_url', '/images/hero-dairy.jpg'],
      ['about_image_url', '/images/ghee.jpg'],
    ];
    for (const [k, v] of defaults) {
      db.run('INSERT INTO settings (key, value) VALUES (?, ?)', [k, v]);
    }
  }

  const reviewCount = get('SELECT COUNT(*) as cnt FROM reviews');
  if (reviewCount && reviewCount.cnt === 0) {
    const reviews = [
      ['Rajesh Sharma', 'Local Resident', 5, 'The buffalo milk and fresh paneer from Kubreshwar Dairy are unmatched. The paneer stays soft even after cooking and tastes genuinely pure.'],
      ['Ananya Verma', 'Homemaker', 5, 'We switched to Kubreshwar Pure Desi Ghee and Fresh Dahi six months ago. The aroma of the ghee reminds us of homemade bilona ghee.'],
      ['Vikram Patel', 'Business Owner', 5, 'Ordering via WhatsApp is super quick and convenient. Morning delivery always arrives on time in clean packaging.'],
      ['Meera Joshi', 'Regular Customer', 5, 'Their Kesar Shrikhand and Sweet Lassi are family favourites. Consistent hygiene and courteous service every single day.'],
    ];
    for (const [name, loc, rating, comment] of reviews) {
      db.run(
        'INSERT INTO reviews (customer_name, location, rating, comment) VALUES (?, ?, ?, ?)',
        [name, loc, rating, comment]
      );
    }
  }
}
