import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { initDb, all, get, run, saveDb } from './db.js';
import { signAdminToken, requireAdmin } from './auth.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatProduct(row) {
  let variants = [];
  try {
    variants = JSON.parse(row.variants_json || '[]');
  } catch {
    variants = [];
  }
  return {
    ...row,
    variants,
    is_available: Boolean(row.is_available),
    is_featured: Boolean(row.is_featured),
    is_bestseller: Boolean(row.is_bestseller),
    is_special_offer: Boolean(row.is_special_offer),
  };
}

function getSettingsMap() {
  const rows = all('SELECT key, value FROM settings');
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/images', express.static(path.join(ROOT_DIR, 'public', 'images')));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, brand: 'Kubreshwar Dairy' });
});

// Storefront bootstrap
app.get('/api/storefront', (_req, res) => {
  try {
    const categories = all('SELECT * FROM categories ORDER BY display_order ASC, id ASC');
    const products = all(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE p.is_available = 1 AND p.stock_qty > 0
       ORDER BY p.is_featured DESC, p.is_bestseller DESC, p.id ASC`
    ).map(formatProduct);
    const settings = getSettingsMap();
    const reviews = all('SELECT * FROM reviews WHERE is_approved = 1 ORDER BY id DESC');
    res.json({ categories, products, settings, reviews });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load storefront data', details: err.message });
  }
});

// Create Order (saves to DB before WhatsApp redirect)
app.post('/api/orders', (req, res) => {
  try {
    const { customer_name, mobile, delivery_address, items, notes = '' } = req.body;

    if (!customer_name || !customer_name.trim()) {
      return res.status(400).json({ error: 'Customer name is required' });
    }
    if (!mobile || !/^[0-9+\-\s]{8,15}$/.test(mobile.trim())) {
      return res.status(400).json({ error: 'Please enter a valid mobile number' });
    }
    if (!delivery_address || !delivery_address.trim()) {
      return res.status(400).json({ error: 'Delivery address is required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    const totalAmount = items.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );
    const orderCode = `KD-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;

    const result = run(
      `INSERT INTO orders (order_code, customer_name, mobile, delivery_address, items_json, total_amount, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)`,
      [
        orderCode,
        customer_name.trim(),
        mobile.trim(),
        delivery_address.trim(),
        JSON.stringify(items),
        totalAmount,
        notes.trim(),
      ]
    );

    const created = get('SELECT * FROM orders WHERE id = ?', [result.lastInsertRowid]);
    const settings = getSettingsMap();
    res.status(201).json({
      order: { ...created, items },
      whatsapp_number: settings.whatsapp_number || '919876543210',
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to place order', details: err.message });
  }
});

// Contact Form Submission
app.post('/api/contact', (req, res) => {
  try {
    const { name, mobile, email = '', message } = req.body;
    if (!name?.trim() || !mobile?.trim() || !message?.trim()) {
      return res.status(400).json({ error: 'Name, mobile number, and message are required' });
    }
    run('INSERT INTO contact_messages (name, mobile, email, message) VALUES (?, ?, ?, ?)', [
      name.trim(),
      mobile.trim(),
      email.trim(),
      message.trim(),
    ]);
    res.status(201).json({ ok: true, message: 'Thank you! Our team will reach out shortly.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit message' });
  }
});

// Customer Review Submission
app.post('/api/reviews', (req, res) => {
  try {
    const { customer_name, location = 'Verified Customer', rating = 5, comment } = req.body;
    if (!customer_name?.trim() || !comment?.trim()) {
      return res.status(400).json({ error: 'Name and review comment are required' });
    }
    const cleanRating = Math.min(5, Math.max(1, Number(rating) || 5));
    const result = run(
      'INSERT INTO reviews (customer_name, location, rating, comment, is_approved) VALUES (?, ?, ?, ?, 1)',
      [customer_name.trim(), location.trim(), cleanRating, comment.trim()]
    );
    const created = get('SELECT * FROM reviews WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ review: created });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// ================= ADMIN AUTH =================
app.post('/api/admin/login', (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    const admin = get('SELECT * FROM admins WHERE username = ?', [username.trim()]);
    if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    const token = signAdminToken({ id: admin.id, username: admin.username });
    res.json({ token, admin: { id: admin.id, username: admin.username } });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

// ================= ADMIN DASHBOARD =================
app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  try {
    const categories = all('SELECT * FROM categories ORDER BY display_order ASC, id ASC');
    const products = all(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN categories c ON p.category_id = c.id
       ORDER BY p.id DESC`
    ).map(formatProduct);
    const orders = all('SELECT * FROM orders ORDER BY id DESC').map((o) => {
      let items = [];
      try {
        items = JSON.parse(o.items_json || '[]');
      } catch {
        items = [];
      }
      return { ...o, items };
    });
    const settings = getSettingsMap();
    const messages = all('SELECT * FROM contact_messages ORDER BY id DESC');
    res.json({ categories, products, orders, settings, messages });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load dashboard', details: err.message });
  }
});

// Upload Product Image
app.post('/api/admin/upload', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided' });
  }
  res.json({ url: `/uploads/${req.file.filename}` });
});

// Products CRUD
app.post('/api/admin/products', requireAdmin, (req, res) => {
  try {
    const {
      category_id,
      name,
      description = '',
      image_url = '/images/hero-dairy.jpg',
      variants = [],
      stock_qty = 50,
      is_available = true,
      is_featured = false,
      is_bestseller = false,
      is_special_offer = false,
      offer_badge = '',
    } = req.body;

    if (!category_id || !name?.trim() || !Array.isArray(variants) || variants.length === 0) {
      return res.status(400).json({ error: 'Category, product name, and at least one weight/price variant are required' });
    }

    const baseSlug = slugify(name);
    const existing = get('SELECT id FROM products WHERE slug = ?', [baseSlug]);
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const result = run(
      `INSERT INTO products (
        category_id, name, slug, description, image_url, variants_json,
        stock_qty, is_available, is_featured, is_bestseller, is_special_offer, offer_badge
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(category_id),
        name.trim(),
        finalSlug,
        description.trim(),
        image_url || '/images/hero-dairy.jpg',
        JSON.stringify(variants),
        Number(stock_qty) || 0,
        is_available ? 1 : 0,
        is_featured ? 1 : 0,
        is_bestseller ? 1 : 0,
        is_special_offer ? 1 : 0,
        offer_badge.trim(),
      ]
    );

    const created = get(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ?`,
      [result.lastInsertRowid]
    );
    res.status(201).json({ product: formatProduct(created) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product', details: err.message });
  }
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const current = get('SELECT * FROM products WHERE id = ?', [id]);
    if (!current) return res.status(404).json({ error: 'Product not found' });

    const {
      category_id = current.category_id,
      name = current.name,
      description = current.description,
      image_url = current.image_url,
      variants,
      stock_qty = current.stock_qty,
      is_available = Boolean(current.is_available),
      is_featured = Boolean(current.is_featured),
      is_bestseller = Boolean(current.is_bestseller),
      is_special_offer = Boolean(current.is_special_offer),
      offer_badge = current.offer_badge,
    } = req.body;

    const variantsJson = Array.isArray(variants) ? JSON.stringify(variants) : current.variants_json;

    run(
      `UPDATE products SET
        category_id = ?, name = ?, description = ?, image_url = ?, variants_json = ?,
        stock_qty = ?, is_available = ?, is_featured = ?, is_bestseller = ?, is_special_offer = ?, offer_badge = ?
       WHERE id = ?`,
      [
        Number(category_id),
        name.trim(),
        description.trim(),
        image_url,
        variantsJson,
        Number(stock_qty),
        is_available ? 1 : 0,
        is_featured ? 1 : 0,
        is_bestseller ? 1 : 0,
        is_special_offer ? 1 : 0,
        offer_badge.trim(),
        id,
      ]
    );

    const updated = get(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ?`,
      [id]
    );
    res.json({ product: formatProduct(updated) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product', details: err.message });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  try {
    run('DELETE FROM products WHERE id = ?', [Number(req.params.id)]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Categories CRUD
app.post('/api/admin/categories', requireAdmin, (req, res) => {
  try {
    const { name, description = '', image_url = '/images/cat-milk.jpg', display_order = 10 } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Category name is required' });
    const baseSlug = slugify(name);
    const existing = get('SELECT id FROM categories WHERE slug = ?', [baseSlug]);
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-3)}` : baseSlug;
    const result = run(
      'INSERT INTO categories (name, slug, description, image_url, display_order) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), finalSlug, description.trim(), image_url || '/images/cat-milk.jpg', Number(display_order) || 0]
    );
    const created = get('SELECT * FROM categories WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ category: created });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create category' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const current = get('SELECT * FROM categories WHERE id = ?', [id]);
    if (!current) return res.status(404).json({ error: 'Category not found' });
    const {
      name = current.name,
      description = current.description,
      image_url = current.image_url,
      display_order = current.display_order,
    } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Category name is required' });
    run('UPDATE categories SET name = ?, description = ?, image_url = ?, display_order = ? WHERE id = ?', [
      name.trim(),
      description.trim(),
      image_url || current.image_url || '/images/cat-milk.jpg',
      Number(display_order) || 0,
      id,
    ]);
    const updated = get('SELECT * FROM categories WHERE id = ?', [id]);
    res.json({ category: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const countRow = get('SELECT COUNT(*) as cnt FROM products WHERE category_id = ?', [id]);
    if (countRow && countRow.cnt > 0) {
      return res.status(400).json({ error: 'Move or delete products in this category before deleting it.' });
    }
    run('DELETE FROM categories WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// Orders status update
app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }
    run('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    const updated = get('SELECT * FROM orders WHERE id = ?', [id]);
    res.json({ order: { ...updated, items: JSON.parse(updated.items_json || '[]') } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Settings update
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  try {
    const updates = req.body || {};
    for (const [key, value] of Object.entries(updates)) {
      const existing = get('SELECT key FROM settings WHERE key = ?', [key]);
      if (existing) {
        run('UPDATE settings SET value = ? WHERE key = ?', [String(value), key]);
      } else {
        run('INSERT INTO settings (key, value) VALUES (?, ?)', [key, String(value)]);
      }
    }
    saveDb();
    res.json({ settings: getSettingsMap() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Serve built frontend in production
const DIST_DIR = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Kubreshwar Dairy server running on http://localhost:${PORT}`);
  });
});
