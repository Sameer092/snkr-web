# SNKR — Premium Sneaker Marketplace

A production-grade, full-stack sneaker e-commerce platform built with the MERN stack + Next.js. Inspired by Nike SNKRS, StockX, and GOAT — with enterprise-level architecture and premium UI/UX.

---

## Screens

Previews of the main pages in the dark theme. They are drawn from the app's own layouts and styles with demo data (invented brands, products and customers). They are not real captures of the running app.

<p align="center">
  <img src="docs/screens/home.png" width="49%" alt="Home page with the hero slider" />
  <img src="docs/screens/shop.png" width="49%" alt="Shop page with the filter panel open" />
</p>
<p align="center"><sub><b>Home</b>: hero slider, brands, featured drops &nbsp;·&nbsp; <b>Shop</b>: filters, sorting, grid and list views</sub></p>

<p align="center">
  <img src="docs/screens/search.png" width="49%" alt="Search modal with instant results" />
  <img src="docs/screens/product.png" width="49%" alt="Product detail page" />
</p>
<p align="center"><sub><b>Search</b>: debounced instant results &nbsp;·&nbsp; <b>Product</b>: gallery, size picker, wishlist</sub></p>

<p align="center">
  <img src="docs/screens/cart.png" width="49%" alt="Cart drawer" />
  <img src="docs/screens/checkout.png" width="49%" alt="Checkout payment step" />
</p>
<p align="center"><sub><b>Cart drawer</b>: quantities, shipping and tax &nbsp;·&nbsp; <b>Checkout</b>: shipping, then Stripe payment</sub></p>

<p align="center">
  <img src="docs/screens/order.png" width="49%" alt="Order detail page with tracking progress" />
  <img src="docs/screens/admin.png" width="49%" alt="Admin dashboard" />
</p>
<p align="center"><sub><b>Order tracking</b>: status timeline and summary &nbsp;·&nbsp; <b>Admin</b>: revenue chart, top products, orders</sub></p>

---

## Tech Stack

### Frontend
- **Next.js 14** (App Router, SSR, RSC)
- **TypeScript**, **Tailwind CSS**, **Framer Motion**
- **Zustand** (cart, auth, wishlist stores)
- **TanStack Query** (data fetching + caching)
- **React Hook Form + Zod** (form validation)
- **Stripe.js** (payment processing)
- **Socket.IO Client** (real-time updates)

### Backend
- **Node.js + Express.js**
- **MongoDB + Mongoose** (with indexing)
- **Redis** (caching + sessions)
- **Socket.IO** (real-time: order updates, stock alerts)
- **Cloudinary** (image upload + CDN)
- **Stripe** (payments + webhooks)
- **BullMQ** (job queues)
- **Winston** (structured logging)
- **Helmet + Rate Limiting** (security)
- **Swagger** (API documentation)

### DevOps
- **Docker + Docker Compose**
- **Nginx** (reverse proxy, SSL, rate limiting)
- **CI/CD ready** structure

---

## Quick Start

### Prerequisites
- Node.js 20+
- MongoDB Atlas account
- Redis (local or cloud)
- Cloudinary account
- Stripe account

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../web && npm install
```

### 2. Configure Environment

**Backend** — copy `.env` and fill in:
```bash
# MongoDB
MONGODB_URI=mongodb+srv://...

# JWT (generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=your_64_char_secret
JWT_REFRESH_SECRET=your_other_64_char_secret

# Redis
REDIS_URL=redis://localhost:6379

# Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email (Resend)
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@yourdomain.com

CLIENT_URL=http://localhost:3000
```

**Frontend** — copy `.env.local` and fill in:
```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXTAUTH_SECRET=your_secret
```

### 3. Run Development

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd web && npm run dev
```

Visit: `http://localhost:3000`  
API Docs: `http://localhost:5000/api/docs`

### 4. Create Admin User

After starting, register at `/register`, then in MongoDB:
```js
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

---

## Docker Deployment

```bash
# Build & run all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## Project Structure

```
sneakers-web/
├── backend/
│   ├── src/
│   │   ├── config/          # DB, Redis, Cloudinary
│   │   ├── controllers/     # Route handlers
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routers
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── services/        # Token service
│   │   ├── sockets/         # Socket.IO handlers
│   │   └── utils/           # Logger, email, response helpers
│   ├── server.js
│   └── Dockerfile
│
├── web/
│   ├── app/
│   │   ├── (auth)/          # Login, Register, Forgot/Reset password
│   │   ├── (shop)/          # Shop layout with navbar/footer
│   │   ├── admin/           # Admin dashboard
│   │   ├── product/[slug]/  # Product detail
│   │   ├── checkout/        # Multi-step checkout
│   │   ├── orders/          # Order history + detail
│   │   └── shop/            # Product listing + filters
│   ├── components/
│   │   ├── cart/            # Cart drawer
│   │   ├── filters/         # Filter panel
│   │   ├── home/            # Hero, BrandScroll, Categories, etc.
│   │   ├── layout/          # Navbar, Footer
│   │   ├── modals/          # Search modal
│   │   └── product/         # ProductCard, ReviewSection
│   ├── lib/                 # axios, utils, queryClient
│   ├── services/            # API service functions
│   ├── store/               # Zustand stores (auth, cart, wishlist)
│   └── types/               # TypeScript interfaces
│
├── nginx/nginx.conf
└── docker-compose.yml
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/logout` | User | Logout |
| POST | `/api/auth/refresh-token` | — | Refresh JWT |
| POST | `/api/auth/forgot-password` | — | Send reset email |
| POST | `/api/auth/reset-password` | — | Reset password |
| GET | `/api/products` | — | List products (filterable) |
| GET | `/api/products/:slug` | — | Product detail |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| GET | `/api/products/featured` | — | Featured products |
| GET | `/api/products/new-arrivals` | — | New arrivals |
| GET | `/api/products/best-sellers` | — | Best sellers |
| POST | `/api/orders/payment-intent` | User | Create Stripe payment intent |
| POST | `/api/orders` | User | Place order |
| GET | `/api/orders/my` | User | My orders |
| GET | `/api/orders/my/:id` | User | Order detail |
| PATCH | `/api/orders/my/:id/cancel` | User | Cancel order |
| GET | `/api/orders` | Admin | All orders |
| PATCH | `/api/orders/:id/status` | Admin | Update order status |
| GET | `/api/orders/admin/analytics` | Admin | Analytics data |
| POST | `/api/reviews` | User | Submit review |
| GET | `/api/reviews/product/:productId` | — | Product reviews |
| GET | `/api/users/wishlist` | User | Get wishlist |
| PATCH | `/api/users/wishlist/:productId` | User | Toggle wishlist |
| POST | `/api/coupons/validate` | User | Validate coupon |

---

## Key Features

### Storefront
- 🎬 Cinematic hero with auto-advancing slides + parallax
- 🔍 Debounced instant search with suggestions
- 🎛️ Advanced filtering (brand, size, price, category, gender)
- 🛍️ Persistent cart with coupon support
- 💳 Multi-step Stripe checkout (Apple Pay / Google Pay ready)
- ❤️ Wishlist with optimistic UI updates
- ⭐ Product reviews with rating breakdown
- 🔔 Flash sale countdown
- 📦 Order tracking with real-time updates

### Admin
- 📊 Revenue dashboard with Recharts area charts
- 📦 Product CRUD with multi-image upload
- 📋 Order management with status updates
- 👥 User management
- 🏷️ Coupon management
- 🖼️ Banner management
- 📈 Analytics with top products + daily revenue

### Technical
- JWT auth with refresh token rotation
- Account lockout after 5 failed attempts
- Redis caching (5min TTL on product queries)
- Socket.IO for real-time order/stock updates
- Cloudinary image optimization
- Winston structured logging
- Swagger API documentation at `/api/docs`

---

## Stripe Testing

Use Stripe test cards:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`

Use any future date for expiry, any 3-digit CVC.

---

## License

MIT
