# IAM — Christian Streetwear Brand

Premium e-commerce system with client portal and admin fulfillment.

## Project Structure

```
IAM/
├── index.html          → Landing page (no products)
├── shop.html           → Product catalog + cart + checkout
├── client-portal.html  → Client order tracking
├── admin.html          → Admin order management
├── api/
│   ├── server.js       → Backend API (Express)
│   └── package.json
├── supabase/
│   └── schema.sql      → Database schema
└── README.md
```

---

## Deploy to Netlify

### Frontend (HTML/CSS/JS)

1. Go to [Netlify](https://netlify.com) and sign up/login
2. Click **"Add new site"** → **"Deploy manually"**
3. Drag the entire `IAM` folder (except `api/` and `supabase/`)
4. Your site will be live at `https://yoursite.netlify.app`

### Alternative: GitHub Pages (Free)

1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Select branch `main` and folder `/`
4. Live at `https://xxdjhugoxx.github.io/IAM/`

---

## Backend API Setup

### Option A: Run Locally

```bash
cd IAM/api
npm install
npm start
# API runs on http://localhost:3001
```

### Option B: Deploy to Railway/Render (Free tier)

1. Create new project on [Railway](https://railway.app)
2. Connect GitHub repo
3. Set root directory to `api`
4. Click **Deploy**
5. Get your API URL (e.g., `https://iam-api.up.railway.app`)
6. Update `shop.html`, `client-portal.html`, `admin.html` — change `API_URL` to your Railway URL

### Option C: Run on Same Server as OpenClaw

```bash
cd ~/IAM/api
npm install
node server.js
# Runs on port 3001
```

Then update all HTML files to point to `http://YOUR_SERVER_IP:3001/api`

---

## Database Setup (Supabase)

1. Create project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor**
3. Paste contents of `supabase/schema.sql`
4. Click **Run**
5. Get your **Project URL** and **anon key** from Settings → API
6. Update `api/server.js` to use Supabase:

```javascript
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('YOUR_SUPABASE_URL', 'YOUR_SUPABASE_ANON_KEY');
```

---

## How It Works

### Shopping Flow
1. Client visits `shop.html`
2. Adds products to cart (localStorage)
3. Fills checkout form → order created via API
4. Confirmation email sent (if SMTP configured)

### Fulfillment Flow (Admin)
1. Admin visits `admin.html`
2. Logs in with `admin@iam.com` / `admin123`
3. Sees all pending orders
4. Clicks **"Scan & Ship"**
5. Enters tracking ID → order marked shipped
6. System sends email to client with tracking info

### Client Portal
1. Client visits `client-portal.html`
2. Enters email used at checkout
3. Sees all their orders with status + tracking

---

## SMTP Setup (for emails)

Create a `.env` file in `api/`:

```
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your@ethereal.email
SMTP_PASS=yourpassword
```

Or use Gmail, Resend, SendGrid, etc.

---

## Netlify Configuration

Create `netlify.toml` in root:

```toml
[build]
  command = ""
  publish = "."

[[redirects]]
  from = "/api/*"
  to = "http://YOUR-API-URL/*"
  status = 200
```

> Note: For full e-commerce, consider Netlify Functions + Supabase for the backend.

---

## Support

Need help? Contact: support@iam.com

---

*Faith In Every Thread.*
