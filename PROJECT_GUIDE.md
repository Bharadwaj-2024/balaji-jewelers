# Balaji Jewellers Project Guide

This guide is the recommended reading order for the project. Read the files in
the order below instead of opening every file at once.

## 1. What the project does

Balaji Jewellers is a full-stack jewellery shop:

- **Frontend:** Next.js 16 + React 19 + TypeScript. It renders pages, stores small
  pieces of client state, and calls the API.
- **Backend:** Node.js + Express. It authenticates users, validates requests,
  applies business rules, and reads/writes MySQL.
- **Database:** MySQL. It stores users, products, carts, orders, reviews,
  addresses, coupons, gold rates, and audit/supporting data.

The basic request flow is:

```text
Browser page
  -> frontend/lib/api.ts
  -> Express route
  -> authentication middleware (when required)
  -> controller
  -> MySQL connection pool
  -> JSON response
  -> React page/context updates the UI
```

## 2. Important folders

```text
balaji-jewellers/
├── backend/
│   ├── server.js                 # Starts Express and registers middleware/routes
│   └── src/
│       ├── config/               # Database and Cloudinary setup
│       ├── controllers/          # Business logic and SQL queries
│       ├── middleware/           # Authentication and error handling
│       └── routes/               # Maps HTTP URLs to controller functions
├── database/
│   ├── schema.sql                # Main tables, keys, and relationships
│   ├── seed.sql                  # Initial/sample records
│   ├── advanced_features.sql     # Triggers, views, procedures, indexes
│   └── sql_topics_reference.sql  # SQL learning/reference examples
├── frontend/
│   ├── app/                      # Next.js App Router pages
│   ├── components/               # Reusable UI components
│   ├── context/                  # Auth, cart, and wishlist state
│   └── lib/api.ts                # One Axios client and API helper methods
├── package.json                  # Runs frontend and backend together
└── README.md                     # Setup and feature overview
```

`node_modules`, `.next`, and uploaded/build output are generated files. Do not
read or edit them when learning or changing application behavior.

## 3. Recommended reading order

### Step 1: Start with the backend entry point

Read [backend/server.js](./backend/server.js). It shows:

1. Environment variables are loaded.
2. Express security, CORS, logging, rate limiting, and body parsing are added.
3. Each `/api/...` URL prefix is connected to a route file.
4. The health check, 404 handler, and global error handler are registered.
5. The server starts on port `5000` by default.

### Step 2: Understand one complete backend feature

Use products as the example:

1. [backend/src/routes/products.js](./backend/src/routes/products.js) declares
   URLs and access rules.
2. [backend/src/middleware/auth.js](./backend/src/middleware/auth.js) explains
   `protect` (logged-in users) and `adminOnly` (administrator users).
3. [backend/src/controllers/productController.js](./backend/src/controllers/productController.js)
   performs filtering, pagination, SQL queries, and response formatting.
4. [backend/src/config/db.js](./backend/src/config/db.js) provides the reusable
   MySQL connection pool.

The same pattern is used for auth, cart, wishlist, orders, reviews, gold rates,
addresses, categories, coupons, and admin operations:

```text
route -> middleware -> controller -> database -> response
```

### Step 3: Understand authentication

Read [backend/src/controllers/authController.js](./backend/src/controllers/authController.js)
for registration/login. Passwords are hashed with `bcrypt`; a JWT is issued
and returned in the response and an HTTP-only cookie. Then read
[backend/src/middleware/auth.js](./backend/src/middleware/auth.js) to see how
that token is checked on later requests.

On the frontend, read [frontend/context/AuthContext.tsx](./frontend/context/AuthContext.tsx).
It stores the logged-in user in React state and persists the token/user in
`localStorage` so a browser refresh does not immediately lose the session.

### Step 4: Understand frontend startup and shared state

Read [frontend/app/layout.tsx](./frontend/app/layout.tsx). It is the shared
wrapper around every page. It adds global styles, navigation, footer, the gold
ticker, toast messages, and the three providers:

- `AuthProvider`: current user and login/logout.
- `CartProvider`: cart items and totals.
- `WishlistProvider`: saved product IDs.

Then read:

- [frontend/context/CartContext.tsx](./frontend/context/CartContext.tsx)
- [frontend/context/WishlistContext.tsx](./frontend/context/WishlistContext.tsx)
- [frontend/lib/api.ts](./frontend/lib/api.ts)

The contexts expose small hooks (`useAuth`, `useCart`, and `useWishlist`) so
components do not need to duplicate state logic.

### Step 5: Read pages and components

The `frontend/app` directory uses Next.js App Router. A folder containing
`page.tsx` becomes a URL:

| File | URL | Responsibility |
| --- | --- | --- |
| `app/page.tsx` | `/` | Home page sections |
| `app/products/page.tsx` | `/products` | Product catalogue |
| `app/product/[id]/page.tsx` | `/product/:id` | Product details |
| `app/cart/page.tsx` | `/cart` | Cart review |
| `app/checkout/page.tsx` | `/checkout` | Address, coupon, and order placement |
| `app/orders/page.tsx` | `/orders` | User order history |
| `app/orders/[id]/invoice/page.tsx` | `/orders/:id/invoice` | Printable invoice |
| `app/auth/page.tsx` | `/auth` | Login and registration |
| `app/wishlist/page.tsx` | `/wishlist` | Saved products |
| `app/admin/page.tsx` | `/admin` | Admin dashboard |

Reusable visual pieces live in `frontend/components`. Home sections are in
`components/home`, shared chrome is in `components/layout`, and product UI is
in `components/product`.

## 4. How to trace a feature

When changing a feature, search in this order:

1. Find the page or component that displays the feature.
2. Find its API helper in `frontend/lib/api.ts`.
3. Find the matching route in `backend/src/routes`.
4. Find the controller implementation in `backend/src/controllers`.
5. Check the related table and constraints in `database/schema.sql`.

For example, to change product filtering, start at
`frontend/app/products/ProductsClient.tsx`, continue to `productsAPI.getAll`,
then `routes/products.js`, `productController.getProducts`, and finally the
`products` table.

## 5. Database reading order

Start with `database/schema.sql` because it defines the source-of-truth tables
and foreign-key relationships. Read `database/seed.sql` after that to see the
shape of sample data. Read `database/advanced_features.sql` last; it builds
additional reporting, automation, and performance features on top of the core
schema.

Important pricing rule: product prices are calculated from the current gold
rate, gold weight, and making charges in the backend. Orders also save a
snapshot of the calculated values so an old invoice does not change when the
gold rate changes later.

## 6. Running the project

From the repository root:

```bash
npm run install:all
npm run dev
```

The root command starts both applications:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- API health check: `http://localhost:5000/health`

Before starting the backend, copy `backend/.env.example` to `backend/.env`.
Before starting the frontend, copy `frontend/.env.example` to
`frontend/.env.local`. Never commit real passwords, JWT secrets, or Cloudinary
credentials.

## 7. A simple change checklist

Before changing code, identify the page, API helper, route, controller, and
database table involved. After changing code:

1. Check that the backend route still has the correct auth middleware.
2. Check loading, empty, and error states in the frontend.
3. Check that SQL placeholders (`?`) are used for user-provided values.
4. Run the smallest relevant build/lint command.
5. Test the affected user flow in the browser.
