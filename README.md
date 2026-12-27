# AuraMart

A full stack clothing store: a Next.js storefront, an Express and MongoDB API, customer accounts,
a working bag and checkout, and an admin area that runs the catalogue and the orders.

Live: https://auramart-studio.vercel.app

![Home page](docs/screenshots/home-desktop.jpg)

## What it does

**Storefront**

- Home page with new arrivals, current reductions, best sellers and a category index.
- Shop page with category, size, colour and price filters that stack, sorting, search and paging.
- Product page with an image gallery, colour and size selection, stock per size, sold-out sizes and
  related pieces.
- Bag that survives a refresh and a browser restart, with quantity changes, removal and promo codes.
- Checkout with a delivery address, three delivery methods and cash on delivery, then an order
  confirmation with an order number and a status timeline.
- Order lookup by number and email for anyone who checked out as a guest.

**Accounts**

- Register, sign in, sign out, sessions that survive a refresh, password change and password reset.
- Order history, order detail with tracking, saved addresses.

**Studio (admin)**

- Revenue, order count, units sold, average order value, recent orders and a low-stock list.
- Products: create, edit, delete, upload images, set colours and stock per size.
- Orders: list, filter, move through placed, packed, shipped and delivered, or cancel.

| Shop | Product |
| --- | --- |
| ![Shop](docs/screenshots/shop-desktop.jpg) | ![Product](docs/screenshots/product-desktop.jpg) |

| Bag | Studio |
| --- | --- |
| ![Bag](docs/screenshots/cart-desktop.jpg) | ![Studio](docs/screenshots/admin-overview.jpg) |

## Stack

| Layer | Choice |
| --- | --- |
| Client | Next.js 15 (App Router), React 19, JavaScript |
| Styling | Tailwind CSS 3 with a custom palette and type scale |
| State | Redux Toolkit, for the bag only |
| API | Node.js, Express 4 |
| Database | MongoDB with Mongoose 8 |
| Hosting | Vercel, two projects (app and API), free tier |

The app calls the API on its own origin. `client/app/api/[...path]/route.js` forwards `/api/*` to the
Express service and passes cookies both ways, so the session cookie stays first-party. That matters
on mobile Safari, where third-party cookies are blocked.

## How the pieces fit

- Pages are server components: they fetch their data on the server and render finished HTML. The shop,
  product, order and account pages all work this way.
- Interactive parts (filters, gallery, size picker, quantity, admin tables) are client components that
  call the same API from the browser.
- The API holds every rule that must not live in a browser: prices, stock, promo codes, who can see an
  order, who is an admin. When an order is placed the server re-reads each product, checks the size and
  the stock, takes the price from the database and recalculates the total, so a tampered bag cannot
  change what the customer pays.
- The session is a signed cookie: a payload of user id, role and expiry, signed with HMAC-SHA256,
  httpOnly, sameSite lax, thirty days. There is no session collection. Passwords are stored as bcrypt
  hashes.

## Running it locally

You need Node 20 or newer and a MongoDB database (a free Atlas cluster is fine).

```bash
npm install --prefix server
npm install --prefix client
```

Create `server/.env`:

```
MONGODB_URI=            # your connection string, ending in /auramart
SESSION_SECRET=         # any long random string
ADMIN_EMAIL=            # the email that signs into /admin
ADMIN_PASSWORD=         # its password
CLIENT_ORIGIN=http://localhost:3000
PORT=4000
```

Create `client/.env.local`:

```
API_URL=http://localhost:4000
SITE_URL=http://localhost:3000
```

Seed the database and start both processes:

```bash
npm run seed --prefix server
npm run dev --prefix server      # http://localhost:4000
npm run dev --prefix client      # http://localhost:3000
```

The seed clears products, categories and promo codes, inserts the catalogue, and creates the admin
account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. It does not touch customer accounts. The admin area is
at `/admin` and is not linked from the storefront.

## Project structure

```
client/
  app/            routes: home, shop, product, cart, checkout, order, account, admin, auth
  app/api/        the route handler that forwards /api/* to the Express service
  components/     header, footer, product card, product detail, account, studio
  lib/            fetch helper, Redux store
  public/img/     product and editorial photography
server/
  src/routes/     auth, catalog, orders, account, admin, media
  src/models/     Product, Category, User, Order, Promo, Media
  src/seed/       the catalogue and the seed script
  api/index.js    the serverless entry used on Vercel
```

## API

| Method | Path | What it does |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account and open a session |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Close the session |
| GET | `/api/auth/me` | The signed-in account, or null |
| PATCH | `/api/auth/me` | Change name and phone |
| POST | `/api/auth/password` | Change the password |
| POST | `/api/auth/forgot` | Create a reset token |
| POST | `/api/auth/reset` | Set a new password from that token |
| GET | `/api/products` | Filter, sort and page the catalogue |
| GET | `/api/products/:slug` | One piece, plus related |
| GET | `/api/facets` | Categories, sizes, colours and the price range |
| POST | `/api/promo` | Check a promo code against a subtotal |
| GET | `/api/shipping` | Delivery methods priced for a subtotal |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders` | The signed-in account's orders |
| GET | `/api/orders/:number` | One order, by number and email or session |
| GET/POST/PATCH/DELETE | `/api/account/addresses` | Saved addresses |
| GET | `/api/admin/stats` | The studio numbers |
| GET/POST/PATCH/DELETE | `/api/admin/products` | Product management |
| GET/PATCH | `/api/admin/orders` | Orders and their status |
| POST | `/api/admin/media` | Image upload, stored in MongoDB |

## Data

| Collection | Holds |
| --- | --- |
| `products` | slug, name, category, price, compare-at price, copy, composition, care, colours, sizes with stock, images, flags |
| `categories` | slug, name, blurb, order |
| `users` | name, email, bcrypt hash, role, phone, saved addresses, reset token and expiry |
| `orders` | number, account or guest email, items as bought, subtotal, shipping, discount, total, promo, delivery and payment method, address, status, timeline |
| `promos` | code, kind (percent or free shipping), value, minimum subtotal, active |
| `media` | uploaded image bytes with mime type and size |

## Notes

- Prices are in Egyptian pounds and include VAT. Standard delivery is EGP 60, free over EGP 2,000 in
  Cairo and Giza; express is EGP 110; collection from the studio is free.
- Promo codes seeded: `AURA10` (10% off over EGP 1,500) and `STUDIO` (free delivery).
- Payment is cash on delivery or at the studio. No card processing is connected.
- Password reset creates a real, expiring token, but no mail provider is connected: the reset link is
  shown on the page with a note saying email delivery is switched off.
- Photography is stock imagery (Pexels and Unsplash) downloaded into `client/public/img`, so nothing is
  hotlinked.

## Licence

All rights reserved. The code and the images may not be copied, redistributed or reused without
written permission.
