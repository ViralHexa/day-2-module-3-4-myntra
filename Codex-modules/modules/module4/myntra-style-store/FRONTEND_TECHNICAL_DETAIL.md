# Frontend Technical Detail Specification

## 1. Purpose

This document describes the frontend implementation of `myntra-style-store` from a technical engineering perspective. It covers the current module layout, rendering flow, API integration, UI state handling, dependency boundaries, and the recommended evolution path to support the planned Myntra-style shopping experience.

The future enhancements requested for this project are included throughout this document:

- shopping cart
- searching and product filters
- unit tests and end-to-end tests
- authentication and registration pages
- attractive catalogues for season sales and offers
- a more Myntra-style user-facing shopping experience
- PostgreSQL-backed data instead of in-memory catalog data

## 2. Current Frontend Scope

The frontend is a Vite + React single-page application located in `frontend/`.

Current responsibilities:

- bootstrap the React application
- fetch catalog data from the backend
- store API data in component state
- derive categories from the catalog response
- render a storefront landing page with hero, category, product, and documentation-oriented content
- display status feedback for loading, ready, and error states

Current limitations:

- there is no routing layer
- there is no dedicated API client module
- there is no reusable state management layer
- there is no authentication flow
- there is no cart state
- there is no search/filter UI
- there is no test coverage yet

## 3. Frontend Directory and Entry Modules

```text
frontend/
|-- index.html
|-- vite.config.js
|-- package.json
`-- src/
    |-- main.jsx
    |-- App.jsx
    |-- App.css
    `-- index.css
```

### `index.html`

This is the HTML shell served by Vite. It defines the root node:

- `<div id="root"></div>`

It loads the frontend JavaScript entry point:

- `/src/main.jsx`

### `src/main.jsx`

This is the React bootstrap module.

Responsibilities:

- import global styles
- import `App`
- initialize the React root using `createRoot`
- render `<App />` inside `StrictMode`

Technical behavior:

- Vite transforms and serves this file during development
- React mounts into `#root`
- any app-wide providers would eventually be attached here, such as router, auth provider, query client, or feature flag provider

### `src/App.jsx`

This is the main UI module and currently acts as both:

- the page composition layer
- the data-fetching container

That means it holds both presentational logic and application state, which is fine for a small training app but should be separated as the project grows.

## 4. Current Module Responsibilities

### Static data modules inside `App.jsx`

The file currently declares static arrays:

- `navLinks`
- `architecturePillars`

These are view-only configuration blocks used for repeated rendering.

### `ProductCard`

`ProductCard` is a presentational component.

Inputs:

- `product`

Expected product fields:

- `id`
- `badge`
- `name`
- `priceFormatted`
- `description`
- `category`
- `delivery`

Responsibilities:

- render one product card
- show backend-prepared pricing and product metadata
- keep card rendering isolated from the main page container

Observation:

- the component is cleanly presentation-focused
- it does not own any fetch or mutation logic
- this is a good pattern to continue for future reusable UI blocks

### `App`

`App` is the top-level stateful module.

State managed today:

- `products`
- `banner`
- `status`

Responsibilities today:

- fetch catalog data from the backend
- store and derive UI state
- render the main layout
- conditionally render loading and error indicators
- derive unique categories through `useMemo`

Architectural observation:

- `App` currently combines container logic and page composition
- in a larger app, this should be split into page modules, API modules, and reusable UI sections

## 5. Data Interaction Flow

### Current interaction with backend

The frontend fetches data directly using:

```js
fetch("http://localhost:5174/api/products")
```

This happens once in a `useEffect` hook on component mount.

Success path:

1. request `GET /api/products`
2. parse JSON response
3. store `banner`
4. store `curated` in `products`
5. set `status` to `ready`

Error path:

1. if `res.ok` is false, throw an error
2. if fetch fails, catch the error
3. log it using `console.error`
4. set `status` to `error`

### UI interaction with data

The frontend uses backend data in three major ways:

- `banner` feeds the hero highlights section
- `products` feed the product spotlight grid
- `products` also feed derived category extraction

Derived category generation:

- map categories from product list
- deduplicate using `Set`
- limit to first four categories

Fallback behavior:

- if there are no products yet, hardcoded placeholder categories are shown

## 6. Frontend State Model

Current state model is simple and local to `App`.

### Current local state

- `products: []`
- `banner: ""`
- `status: "loading" | "ready" | "error"`

### Strengths

- easy to understand
- good for a small demo
- state transitions are explicit

### Weaknesses

- no shared state for future cart/auth features
- no persistent state
- no URL-driven state for search or filters
- no normalization or caching strategy

## 7. Rendering Structure

Current page sections:

- header
- hero section
- category panel
- product spotlight section
- technical architecture panel
- footer

The current design already resembles a branded storefront landing page, but it is still more like a concept page than a full shopping website.

To move closer to a true Myntra-style shopping experience, the frontend should evolve toward:

- category-first browsing pages
- product listing pages with grids and banners
- rich promotional sections for season sales and offers
- product detail pages
- cart and checkout flow
- login and registration pages
- saved wishlists and personalized recommendations later

## 8. Dependency Boundaries

From `frontend/package.json`:

### Runtime dependencies

- `react`
- `react-dom`

These are the actual browser runtime libraries.

### Build and quality dependencies

- `vite`
- `@vitejs/plugin-react`
- `eslint`
- `@eslint/js`
- `eslint-plugin-react-hooks`
- `eslint-plugin-react-refresh`
- `globals`
- `@types/react`
- `@types/react-dom`

These support:

- development server
- JSX transformation
- linting
- editor and tooling support

## 9. Recommended Frontend Refactor Plan

To support the requested future enhancements, the frontend should be reorganized into feature-oriented modules.

### Recommended target structure

```text
frontend/src/
|-- app/
|   |-- App.jsx
|   |-- routes.jsx
|   `-- providers.jsx
|-- api/
|   |-- client.js
|   |-- products.js
|   |-- auth.js
|   `-- cart.js
|-- components/
|   |-- layout/
|   |-- product/
|   |-- cart/
|   |-- auth/
|   `-- common/
|-- features/
|   |-- catalog/
|   |-- search/
|   |-- cart/
|   |-- auth/
|   `-- offers/
|-- pages/
|   |-- HomePage.jsx
|   |-- CatalogPage.jsx
|   |-- ProductPage.jsx
|   |-- CartPage.jsx
|   |-- LoginPage.jsx
|   `-- RegisterPage.jsx
|-- styles/
`-- test/
```

### Why this structure helps

- separates routing from rendering
- isolates API concerns from view concerns
- makes cart/auth/search independently testable
- supports multiple pages and future growth
- aligns better with an e-commerce frontend architecture

## 10. Planned Feature Expansion

### 10.1 Shopping cart

Current state:

- no cart exists

Frontend requirements:

- cart icon in header
- add-to-cart CTA on product cards and product detail pages
- cart drawer or dedicated cart page
- quantity updates
- remove item capability
- subtotal display
- empty cart state
- cart persistence across refreshes

Recommended implementation approach:

- start with client state using React Context or Zustand
- sync with backend cart APIs when authentication is introduced
- store guest cart in local storage before login

### 10.2 Searching and product filters

Current state:

- no search or filter capability exists

Frontend requirements:

- search bar in the header or catalog page
- filters for category, price range, badge, delivery window, and offer tags
- sort by relevance, newest, price low-to-high, and popularity later
- URL query parameter synchronization

Recommended implementation approach:

- build a dedicated catalog page
- maintain filter state in URL params
- debounce search input
- request filtered results from backend rather than filtering large datasets entirely in the browser

### 10.3 Authentication and register pages

Current state:

- no authentication UI exists

Frontend requirements:

- login page
- registration page
- validation and error messaging
- session-aware header state
- protected routes for account/cart/order history later

Recommended implementation approach:

- create `LoginPage.jsx` and `RegisterPage.jsx`
- use form validation library if needed, such as `react-hook-form` with schema validation
- introduce auth context/provider in `main.jsx`

### 10.4 Attractive seasonal catalogues and offers

Current state:

- hero and category sections are static and illustrative

Frontend requirements:

- promotional banners
- sale campaign modules
- festive and seasonal landing sections
- offer badges and time-bound labels
- curated catalogue experiences that visually resemble Myntra-style commerce

Recommended implementation approach:

- separate promotional content into reusable section modules
- support backend-driven campaign payloads
- use CMS-like API fields later for banners, sale collections, and promotional cards

### 10.5 Myntra-style user-facing experience

Desired direction:

- vibrant storefront visuals
- richer product imagery
- campaign-led discovery
- strong merchandising hierarchy
- fashion-first browsing experience
- polished cart and authentication flow

Frontend implications:

- stronger design system
- reusable card, carousel, banner, filter, and merchandising components
- improved typography and responsive layout fidelity
- accessible interactions across desktop and mobile

## 11. Frontend Testing Strategy

Current state:

- no unit tests
- no integration tests
- no end-to-end tests

### Unit test recommendations

Suggested tools:

- `vitest`
- `@testing-library/react`
- `@testing-library/jest-dom`

Suggested frontend unit test coverage:

- `ProductCard` renders expected product fields
- loading, ready, and error state rendering in `App`
- category derivation behavior
- auth form validation
- cart item calculations and reducers/store logic
- filter state transformations

### End-to-end test recommendations

Suggested tool:

- `playwright`

Suggested scenarios:

- load homepage and fetch products successfully
- show error state when backend is unavailable
- add product to cart
- filter catalog by category
- search products by keyword
- register and login flows
- seasonal sale page renders promoted inventory

## 12. Frontend Interaction with PostgreSQL-backed Future Backend

The frontend will not talk to PostgreSQL directly. It will continue to talk to backend APIs, but the backend response model will become more dynamic and durable.

Expected frontend changes once PostgreSQL replaces in-memory data:

- products will become database-backed and potentially paginated
- filters and search should be delegated to API query parameters
- offers and seasonal catalogues can become backend-managed content
- cart and authentication flows can persist user data properly

Recommended API-friendly frontend contract evolution:

- `GET /api/products?search=&category=&sort=&page=`
- `GET /api/products/:id`
- `GET /api/offers`
- `POST /api/cart/items`
- `GET /api/cart`
- `POST /api/auth/register`
- `POST /api/auth/login`

## 13. Engineering Notes for Onboarding

An engineer joining the frontend should understand these boundaries first:

1. `main.jsx` is the runtime bootstrap point
2. `App.jsx` currently owns both layout and data-fetching
3. the only backend dependency today is `GET /api/products`
4. display-ready pricing currently comes from the backend
5. the app is ready for modularization before new commerce features are added

When the codebase grows, the most important frontend principle should be:

- keep page composition, API access, and feature state separate

## 14. Summary

The current frontend is a compact React storefront demo with a clean bootstrap path and a simple API integration. It is a good foundation, but not yet a complete commerce frontend.

To deliver the requested Myntra-style experience, the frontend should next evolve into a multi-page feature-oriented application with:

- catalog browsing
- cart workflows
- search and filtering
- authentication
- promotional seasonal landing sections
- test automation
- backend-driven dynamic data from PostgreSQL
