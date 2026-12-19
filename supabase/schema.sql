-- Jalankan SQL ini di Supabase SQL Editor untuk membuat tabel dan data awal

-- 1. Tabel Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'kasir' CHECK (role IN ('admin', 'kasir')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Umum',
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Transactions
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT UNIQUE NOT NULL,
  cashier_id UUID REFERENCES users(id) ON DELETE SET NULL,
  cashier_name TEXT NOT NULL,
  subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
  tax NUMERIC(12, 2) NOT NULL DEFAULT 0,
  discount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total NUMERIC(12, 2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  change_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'cash',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Transaction Items
CREATE TABLE IF NOT EXISTS transaction_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_sku TEXT,
  price NUMERIC(12, 2) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  subtotal NUMERIC(12, 2) NOT NULL
);

-- Index untuk performa query
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transaction_items_tx_id ON transaction_items(transaction_id);

-- Seed Admin Default (username: admin, password: password123)
-- Hash bcrypt untuk 'password123'
INSERT INTO users (username, name, password_hash, role)
VALUES (
  'admin',
  'Administrator',
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'admin'
)
ON CONFLICT (username) DO NOTHING;

-- Seed Kasir Default (username: kasir, password: password123)
INSERT INTO users (username, name, password_hash, role)
VALUES (
  'kasir',
  'Kasir Utama',
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'kasir'
)
ON CONFLICT (username) DO NOTHING;

-- Seed Produk Contoh
INSERT INTO products (sku, name, category, price, stock, image_url)
VALUES
  ('KOP-001', 'Kopi Susu Gula Aren', 'Minuman', 18000, 50, 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&q=80'),
  ('KOP-002', 'Americano Iced', 'Minuman', 15000, 40, 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400&q=80'),
  ('MKN-001', 'Croissant Butter', 'Makanan', 22000, 25, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80'),
  ('MKN-002', 'Nasi Goreng Spesial', 'Makanan', 28000, 30, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=80')
ON CONFLICT (sku) DO NOTHING;
