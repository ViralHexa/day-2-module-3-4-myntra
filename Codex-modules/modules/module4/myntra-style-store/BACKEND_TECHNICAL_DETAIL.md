# Backend Technical Detail Specification

## 1. Purpose

This document describes the backend implementation of `myntra-style-store` from a technical engineering perspective. It focuses on the Node.js/Express service design, API contract, data shaping, runtime behavior, operational characteristics, and the changes required to support the planned future roadmap.

The requested roadmap items are incorporated throughout this document:

- shopping cart
- searching and product filters
- unit tests and end-to-end tests
- authentication and registration pages
- attractive catalogues for season sales and offers
- a Myntra-style shopping experience on the frontend
- PostgreSQL as the local database instead of in-memory data

## 2. Current Backend Scope

The backend lives in `backend/` and is currently a single-file Express application.

Current responsibilities:

- initialize an HTTP API server
- enable CORS
- parse JSON requests
- hold in-memory product data
- serve a curated product catalog through `GET /api/products`
- format pricing server-side

Current limitations:

- no database
- no modular route structure
- no service/repository layer separation
- no validation middleware
- no authentication
- no shopping cart APIs
- no search/filter APIs
- no tests
- minimal logging and error handling

## 3. Backend Structure

```text
backend/
|-- index.js
`-- package.json
```

### `index.js`

This single module currently contains all backend responsibilities:

- dependency imports
- app creation
- middleware registration
- in-memory product definition
- route definition
- response transformation
- server startup

This is acceptable for a small learning project, but the file is already acting as:

- bootstrap layer
- route layer
- controller layer
- service layer
- data layer

In a production-oriented project, those responsibilities should be split.

## 4. Runtime Initialization

Initialization flow in `index.js`:

1. import `express`
2. import `cors`
3. create app instance with `express()`
4. resolve `PORT` from `process.env.PORT || 5174`
5. register `cors()` middleware
6. register `express.json()` middleware
7. define in-memory `products`
8. register `GET /api/products`
9. start server with `app.listen(PORT)`

Startup log:

- `Catalog API listening on http://localhost:5174`

## 5. Current API Contract

### `GET /api/products`

#### Purpose

Return the product catalog for the storefront.

#### Request

- Method: `GET`
- Path: `/api/products`
- Request body: none
- Auth required: no

#### Current response shape

```json
{
  "banner": "Festival Drop · Free COD · Express delivery",
  "curated": [
    {
      "id": 1,
      "name": "Anaya Chiffon Saree",
      "price": 4599,
      "currency": "INR",
      "badge": "New",
      "category": "Ethnic",
      "description": "Lightweight chiffon saree paired with subtle embroidery.",
      "delivery": "2-3 days",
      "priceFormatted": "?4,599.00"
    }
  ]
}
```

#### Response fields

Top-level:

- `banner: string`
- `curated: Product[]`

Product object fields:

- `id: number`
- `name: string`
- `price: number`
- `currency: string`
- `badge: string`
- `category: string`
- `description: string`
- `delivery: string`
- `priceFormatted: string`

## 6. Current Server-side Data Shaping

The backend stores a base product object and enriches it at request time.

### Base data currently stored in memory

- `id`
- `name`
- `price`
- `currency`
- `badge`
- `category`
- `description`
- `delivery`

### Computed response field

- `priceFormatted`

Implementation detail:

- generated through `Intl.NumberFormat("en-IN", { style: "currency", currency: product.currency })`

This means the backend currently owns presentation-friendly pricing formatting.

### Banner field

The `banner` field is also created server-side as a top-level response value.

Operationally, this means the backend already acts as a lightweight merchandising layer, not just a raw data source.

## 7. Current Operational Characteristics

### Middleware

Registered middleware:

- `cors()`
- `express.json()`

Behavior:

- cross-origin requests are broadly allowed
- JSON request parsing is enabled even though the current route is read-only

### Logging

Current logging is minimal.

Present now:

- startup console log only

Missing:

- request logs
- structured logs
- warning/error categorization
- trace IDs
- metrics

### Error handling

Current state:

- no centralized Express error middleware
- no custom 404 handling
- no route-level error classification
- no validation error responses

This is acceptable only because the app is tiny and reads static in-memory data.

### CORS

The backend currently uses permissive default CORS.

Implication:

- local frontend development works easily
- production usage would require explicit origin restrictions

## 8. Dependency Boundaries

From `backend/package.json`:

### Runtime dependencies

- `express`
- `cors`

These are API/runtime dependencies.

Responsibilities:

- HTTP server
- routing
- middleware
- response handling
- CORS policy handling

### Missing but likely future backend dependencies

As this project grows, the backend will likely need:

- `dotenv` for environment configuration
- `pg` for PostgreSQL connectivity
- `prisma` or another ORM/query layer
- `zod` or `joi` for request/response validation
- `pino` or `winston` for structured logging
- `jest` or `vitest` plus `supertest` for API tests
- `bcrypt` or `argon2` for password hashing
- `jsonwebtoken` or session middleware for auth

## 9. Recommended Backend Refactor Plan

To support commerce features, the backend should be split into layers.

### Recommended target structure

```text
backend/
|-- src/
|   |-- server.js
|   |-- app.js
|   |-- routes/
|   |   |-- products.routes.js
|   |   |-- auth.routes.js
|   |   |-- cart.routes.js
|   |   `-- offers.routes.js
|   |-- controllers/
|   |-- services/
|   |-- repositories/
|   |-- middleware/
|   |-- validation/
|   |-- db/
|   |   |-- client.js
|   |   `-- schema/
|   `-- config/
|-- tests/
`-- package.json
```

### Why this refactor matters

- separates HTTP concerns from business logic
- allows unit testing of services without the server process
- makes PostgreSQL integration manageable
- supports feature growth without a monolithic `index.js`

## 10. Planned API Expansion

### 10.1 Product listing with search and filters

Current state:

- `GET /api/products` returns the entire in-memory list

Future contract recommendation:

- `GET /api/products?search=&category=&minPrice=&maxPrice=&sort=&page=&limit=`

Suggested behavior:

- filter by category
- filter by price range
- filter by seasonal offer or badge
- search by product name and description
- paginate results for larger inventories
- return metadata such as total count and page info

Suggested future response shape:

```json
{
  "banner": "Summer Sale Live",
  "filters": {
    "category": "Ethnic",
    "search": "saree"
  },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 124
  },
  "items": []
}
```

### 10.2 Product details

Suggested endpoint:

- `GET /api/products/:id`

Purpose:

- retrieve a single detailed product record for product detail pages

Potential future fields:

- images
- available sizes
- colors
- brand
- rating
- review summary
- offer labels

### 10.3 Shopping cart

Current state:

- no cart API exists

Suggested endpoints:

- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:itemId`
- `DELETE /api/cart/items/:itemId`

Suggested responsibilities:

- add item to cart
- update quantity
- remove item
- compute totals
- persist cart by user account or guest session

### 10.4 Authentication and registration

Current state:

- no auth endpoints exist

Suggested endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Suggested responsibilities:

- create users
- validate credentials
- issue session or token
- return current user profile

### 10.5 Seasonal catalogues and offer campaigns

Current state:

- offer/banner content is static inside one response

Suggested endpoints:

- `GET /api/offers`
- `GET /api/catalogues/seasonal`
- `GET /api/homepage`

Suggested responsibilities:

- provide promotional banners
- provide curated sale sections
- support campaign-driven homepage content
- drive Myntra-style fashion-first merchandising experiences

## 11. PostgreSQL Migration Plan

The most important backend roadmap change is replacing in-memory catalog data with PostgreSQL.

### Why PostgreSQL

Benefits:

- persistent data storage
- realistic local development setup
- support for search/filter queries
- better support for users, carts, sessions, offers, and inventory relationships
- easier growth toward production-like architecture

### Recommended initial tables

- `users`
- `products`
- `categories`
- `product_images`
- `offers`
- `product_offers`
- `carts`
- `cart_items`
- `sessions` or token/session support depending on auth model

### Suggested product fields in database

- `id`
- `name`
- `slug`
- `description`
- `price`
- `currency`
- `badge`
- `category_id`
- `delivery_text`
- `is_active`
- `created_at`
- `updated_at`

### Backend implications of PostgreSQL

- move data access into repositories
- map DB rows into API response models
- make filtering/search query-driven
- implement migrations and seed data
- add environment-based connection management

## 12. Testing Strategy

Current state:

- no unit tests
- no API tests
- no end-to-end integration coverage

### Backend unit test recommendations

Suggested targets:

- price formatting utility
- catalog transformation service
- search/filter parsing logic
- cart total calculation logic
- auth service validation logic

Suggested tools:

- `vitest` or `jest`

### Backend API/integration test recommendations

Suggested tools:

- `supertest`
- test database or isolated PostgreSQL schema

Suggested coverage:

- `GET /api/products` returns expected shape
- filtering query params behave correctly
- cart operations update totals correctly
- registration and login responses validate properly
- seasonal catalogue endpoints return expected merchandising payloads

### End-to-end test alignment

The backend should support full user journeys validated through browser automation, such as:

- browse products
- search and filter results
- register and log in
- add to cart
- view seasonal offers and promotional collections

## 13. Security and Operational Evolution

For the current demo, security is intentionally minimal. For the future version, the backend should add:

- password hashing
- request validation
- rate limiting
- explicit CORS policies
- secure session or token handling
- environment-secret management
- structured logs and error reporting

This becomes especially important once authentication and cart persistence are introduced.

## 14. Backend Support for Myntra-style Experience

A Myntra-style frontend requires a richer merchandising backend than the current catalog-only response.

The backend will need to support:

- dynamic promotional content
- seasonal campaign collections
- category-driven product feeds
- personalized or prioritized sorting later
- cart persistence
- user accounts
- potentially inventory, reviews, and wishlist features later

In short, the backend should evolve from a single endpoint demo API into a small commerce platform service.

## 15. Engineering Notes for Onboarding

A backend engineer joining this project should understand these facts first:

1. the current backend is a single-file Express service
2. the only API today is `GET /api/products`
3. pricing display formatting is computed server-side
4. data is static and in-memory today
5. the next architectural milestone is modularization plus PostgreSQL integration

## 16. Summary

The current backend is intentionally simple and useful for demonstrating React-to-Express integration. It already owns response shaping and catalog formatting, which is a good starting point.

To meet the requested roadmap, the backend should next evolve into a layered service with:

- PostgreSQL persistence
- search and filter support
- cart APIs
- auth APIs
- promotional catalogue APIs
- unit and integration testing
- improved logging, validation, and error handling
