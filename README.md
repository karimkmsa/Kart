<<<<<<< HEAD
# Kart: storefront for the e-commerce API

React + Vite + Tailwind CSS + React Router. Talks to the Express/MongoDB API in
`karimkmsa/e-commerce`.

## Run it

```bash
npm install
cp .env.example .env     # set VITE_API_URL to your API (default http://localhost:3000)
npm run dev
```

Start the API first (`npm start` inside the `e-commerce` folder).

## What it covers

- Browse products with search, category filter, sorting, and pages
- Product page with photo gallery, discount, and stock note
- Register, sign in, sign out (JWT kept in `localStorage`, sent in the `token` header)
- Cart: add, change quantity, remove, apply a coupon code
- Checkout: pay on delivery, or pay by card through Stripe Checkout
- Order history

The API returns products 4 at a time, so the app loads every page once and runs
search, filters and sorting in the browser.

## Backend changes needed

The frontend works without these, but each one fixes a real problem.

1. **Stripe return URLs.** In `order.controller.js`, `success_url` and `cancel_url` point to
   Google. Add `CLIENT_URL=http://localhost:5173` to the API's `.env` and use
   `` `${process.env.CLIENT_URL}/orders` `` and `` `${process.env.CLIENT_URL}/cart` ``.
2. **Lower quantity.** `updateCart` exists in `cart.controller.js` but has no route. Add
   `cartRouter.put("/", protectRoutes, cart.updateCart)` in `cart.routes.js`. Without it the "−"
   button shows an error.
3. **Stale totals.** `removeCartItem` calls `calcPrice(cart)` but never saves, so the stored total is
   out of date and `createCacheOrder` charges it. Add `await cart.save()` after `calcPrice(cart)`.
4. **Discounted price.** `createCart` copies `product.price`; use `priceAfterDiscount` when it is set,
   so the cart matches the price shown in the shop.
5. **Image links.** Set `BASE_URL=http://localhost:3000/` in the API's `.env`. Without it image
   URLs start with `undefined` (the frontend repairs them, but fix the source).
6. **Search.** `ApiFeatures.search()` uses `req.query`, which does not exist there. Use
   `this.queryString.keyword`. The frontend does not depend on it.

## Deploy

Build with `npm run build` and deploy `dist/` to Vercel. Set `VITE_API_URL` in the Vercel project
to your deployed API, and add a rewrite of all paths to `/index.html` so refreshing `/cart` works.
=======
# Kart
>>>>>>> c8635402be7bdee46c3dd9f968513802d7f09144
