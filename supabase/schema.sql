-- =============================================
-- IAM Clothing Brand - Supabase Schema
-- =============================================

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  image TEXT,
  category TEXT DEFAULT 'general',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  client_email TEXT NOT NULL,
  client_name TEXT,
  shipping_address TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'shipped', 'delivered', 'cancelled')),
  tracking_id TEXT,
  items JSONB NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_client_email ON orders(client_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(active) WHERE active = true;

-- =============================================
-- SEED DATA
-- =============================================

INSERT INTO products (name, description, price, category) VALUES
  ('Essential Tee', 'Premium heavyweight cotton. Screen-printed IAM logo. 100% cotton. Relaxed fit.', 48.00, 'tops'),
  ('Oversize Hoodie', '380gsm fleece. Oversized fit. Embroidered IAM logo on chest. Kangaroo pocket.', 118.00, 'outerwear'),
  ('Camp Cap', '6-panel structured. Woven IAM label. Adjustable strap. One size fits most.', 38.00, 'accessories'),
  ('Praying Hands Tee', 'Graphic print on back. 100% cotton. Regular fit.', 45.00, 'tops'),
  ('Cross Hoodie', 'Pullover hoodie. Cross embroidery on front. Fleece lined.', 98.00, 'outerwear'),
  ('Scripture Tee', 'John 14:6 screen-printed on back. Premium cotton. Relaxed fit.', 50.00, 'tops')
ON CONFLICT DO NOTHING;

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Products: Public read, authenticated write (for admin)
CREATE POLICY "Products are viewable by everyone" ON products
  FOR SELECT USING (active = true);

CREATE POLICY "Admins can insert products" ON products
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can update products" ON products
  FOR UPDATE USING (true);

-- Orders: Clients see only their own, Admin sees all
CREATE POLICY "Clients can view their own orders" ON orders
  FOR SELECT USING (client_email = current_user::text);

CREATE POLICY "Anyone can create orders" ON orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can update orders" ON orders
  FOR UPDATE USING (true);
