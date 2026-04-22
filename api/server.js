require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// In-memory storage (replace with Supabase/Postgres in production)
let products = [
  { id: 1, name: 'Essential Tee', description: 'Premium heavyweight cotton. Screen-printed IAM logo.', price: 48.00, category: 'tops' },
  { id: 2, name: 'Oversize Hoodie', description: '380gsm fleece. Oversized fit. Embroidered.', price: 118.00, category: 'outerwear' },
  { id: 3, name: 'Camp Cap', description: '6-panel structured. Woven label.', price: 38.00, category: 'accessories' },
  { id: 4, name: 'Praying Hands Tee', description: 'Graphic print. 100% cotton.', price: 45.00, category: 'tops' },
  { id: 5, name: 'Cross Hoodie', description: 'Pullover hoodie. Cross embroidery.', price: 98.00, category: 'outerwear' },
  { id: 6, name: 'Scripture Tee', description: 'John 14:6 screen-printed on back.', price: 50.00, category: 'tops' }
];

let orders = [];

// Email transporter (using Ethereal for testing - replace with real SMTP in production)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: process.env.SMTP_PORT || 587,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
});

// ========== PRODUCTS ==========

// GET /api/products - List all products
app.get('/products', (req, res) => {
  res.json(products);
});

// GET /api/products/:id - Get single product
app.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// POST /api/products - Create product
app.post('/products', (req, res) => {
  const { name, description, price, category } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Name and price required' });
  
  const newProduct = {
    id: products.length + 1,
    name,
    description: description || '',
    price: parseFloat(price),
    category: category || 'general',
    created_at: new Date()
  };
  products.push(newProduct);
  res.status(201).json(newProduct);
});

// PUT /api/products/:id - Update product
app.put('/products/:id', (req, res) => {
  const index = products.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  
  products[index] = { ...products[index], ...req.body, id: parseInt(req.params.id) };
  res.json(products[index]);
});

// DELETE /api/products/:id - Delete product
app.delete('/products/:id', (req, res) => {
  const index = products.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  
  products.splice(index, 1);
  res.json({ success: true });
});

// ========== ORDERS ==========

// GET /api/orders - List all orders
app.get('/orders', (req, res) => {
  res.json(orders);
});

// POST /api/orders - Create new order
app.post('/orders', async (req, res) => {
  const { client_email, client_name, shipping_address, items, total } = req.body;
  
  if (!client_email || !items || items.length === 0) {
    return res.status(400).json({ error: 'Email and items required' });
  }
  
  const newOrder = {
    id: orders.length + 1,
    client_email,
    client_name: client_name || '',
    shipping_address: shipping_address || '',
    items,
    total: parseFloat(total || 0),
    status: 'pending',
    tracking_id: null,
    created_at: new Date()
  };
  
  orders.push(newOrder);
  
  // Send confirmation email
  try {
    await transporter.sendMail({
      from: '"IAM Clothing" <orders@iam.com>',
      to: client_email,
      subject: 'Order Confirmation - IAM Clothing',
      text: `Your order #${newOrder.id} has been placed! We'll notify you when it ships.`
    });
  } catch (e) {
    console.log('Email notification failed (SMTP not configured)');
  }
  
  res.status(201).json(newOrder);
});

// GET /api/orders/:id - Get single order
app.get('/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

// PUT /api/orders/:id - Update order (status, tracking)
app.put('/orders/:id', (req, res) => {
  const index = orders.findIndex(o => o.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Order not found' });
  
  orders[index] = { ...orders[index], ...req.body };
  res.json(orders[index]);
});

// POST /api/orders/:id/scan - Scan & Ship order
app.post('/orders/:id/scan', async (req, res) => {
  const { tracking_id } = req.body;
  const index = orders.findIndex(o => o.id === parseInt(req.params.id));
  
  if (index === -1) return res.status(404).json({ error: 'Order not found' });
  if (!tracking_id) return res.status(400).json({ error: 'Tracking ID required' });
  
  // Update order status
  orders[index].status = 'shipped';
  orders[index].tracking_id = tracking_id;
  
  // Send shipping notification to client
  try {
    await transporter.sendMail({
      from: '"IAM Clothing" <orders@iam.com>',
      to: orders[index].client_email,
      subject: `Order #${orders[index].id} Shipped!`,
      text: `Great news! Your order #${orders[index].id} has shipped.\n\nTracking ID: ${tracking_id}\n\nTrack your package at the carrier's website.`
    });
  } catch (e) {
    console.log('Shipping notification email failed (SMTP not configured)');
  }
  
  res.json(orders[index]);
});

// ========== CLIENTS ==========

// GET /api/clients/:email/orders - Get orders by client email
app.get('/clients/:email/orders', (req, res) => {
  const clientOrders = orders.filter(o => o.client_email === req.params.email);
  res.json(clientOrders);
});

// ========== HEALTH CHECK ==========

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`IAM API running on port ${PORT}`);
});
