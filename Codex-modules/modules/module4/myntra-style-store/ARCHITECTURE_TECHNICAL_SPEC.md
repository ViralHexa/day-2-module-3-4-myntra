# Myntra Style Store Architecture and Technical Specification

## 1. Overview

`myntra-style-store` is a small full-stack sample application composed of:

- A Vite-powered React frontend in `frontend/`
- A Node.js + Express backend in `backend/`
- A simple HTTP integration where the frontend fetches a curated product catalog from the backend

The current implementation is intentionally lightweight:

- The backend serves in-memory product data
- The frontend renders a marketing-style storefront around that API response
- There is no database, authentication, server-side rendering, shared schema package, or test suite yet

This makes the repository a good teaching example for entry-point architecture, client/server data flow, and clean separation between UI and API concerns.

## 2. Repository Structure

```text
myntra-style-store/
|-- backend/
|   |-- index.js
|   `-- package.json
`-- frontend/
    |-- index.html
    |-- vite.config.js
    |-- package.json
    `-- src/
        |-- main.jsx
        |-- App.jsx
        |-- App.css
        `-- index.css
```

## 3. Architecture Summary

### High-level architecture

```mermaid
flowchart LR
    U["Browser User"] --> V["Vite Dev Server<br/>frontend/index.html"]
    V --> M["React Entry<br/>frontend/src/main.jsx"]
    M --> A["App Component<br/>frontend/src/App.jsx"]
    A -->|GET /api/products| E["Express API<br/>backend/index.js"]
    E --> P["In-memory Product Catalog"]
    P --> E
    E -->|JSON response| A
    A --> UI["Hero, Categories, Product Cards, Status UI"]
```

### Architectural style

- Frontend: client-side rendered single-page app
- Backend: single-process REST-style API server
- Data source: in-memory JavaScript array
- Integration style: direct browser-to-API fetch using a hardcoded local URL

## 4. Entry Point Architecture

### 4.1 Frontend entry

Frontend startup begins in `frontend/index.html`, which defines a root DOM node:

- `<div id="root"></div>`
- `<script type="module" src="/src/main.jsx"></script>`

Vite uses this HTML file as the application shell during development and production builds.

#### `frontend/src/main.jsx`

`main.jsx` is the React bootstrap file. Its responsibilities are:

- Import global CSS from `index.css`
- Import the root `App` component
- Create a React DOM root using `createRoot`
- Render `<App />` inside `React.StrictMode`

Effectively:

1. Vite serves `index.html`
2. The browser loads `/src/main.jsx`
3. React mounts into the `#root` element
4. `App.jsx` becomes the top-level UI container

#### Vite bootstrapping behavior

`frontend/vite.config.js` enables the React plugin only:

- `@vitejs/plugin-react` handles JSX transformation and React fast refresh
- There is no proxy configuration, alias configuration, environment-specific API mapping, or build customization yet

This means the frontend currently depends on an explicit backend URL:

- `http://localhost:5174/api/products`

That works for local development, but it also means the app is not yet environment-portable unless the backend remains on the same port.

### 4.2 Backend entry

Backend startup begins in `backend/index.js`.

The initialization flow is:

1. Import `express` and `cors`
2. Create an Express application with `express()`
3. Resolve `PORT` from `process.env.PORT` or default to `5174`
4. Register middleware:
   - `cors()`
   - `express.json()`
5. Define the in-memory `products` array
6. Register `GET /api/products`
7. Start the HTTP server with `app.listen(PORT, ...)`

#### Express catalog endpoint initialization

The only API route is:

- `GET /api/products`

When this route is hit, the backend:

1. Iterates over the in-memory `products` array
2. Creates a `curated` response array
3. Adds a computed `priceFormatted` field per product using `Intl.NumberFormat("en-IN", { style: "currency", currency })`
4. Returns JSON:

```json
{
  "banner": "Festival Drop · Free COD · Express delivery",
  "curated": [...]
}
```

The server logs startup readiness once:

- `Catalog API listening on http://localhost:5174`

## 5. Current Implementation

### 5.1 Frontend implementation

The frontend is implemented almost entirely inside `frontend/src/App.jsx`.

It contains:

- Static navigation metadata: `navLinks`
- Static system-description metadata: `architecturePillars`
- A reusable presentational component: `ProductCard`
- The root stateful component: `App`

#### `App` state model

`App` maintains three pieces of state:

- `products`: initialized as `[]`
- `banner`: initialized as `""`
- `status`: initialized as `"loading"`

#### Client fetch lifecycle

Inside `useEffect`, `App` performs a one-time fetch on mount:

1. `fetch("http://localhost:5174/api/products")`
2. If the HTTP response is not OK, throw an error
3. Parse the response JSON
4. Store `data.banner` in `banner`
5. Store `data.curated` in `products`
6. Set `status` to `"ready"`
7. On failure, log the error and set `status` to `"error"`

#### Derived UI data

`useMemo` derives a `categories` list from `products` by:

- Mapping product categories
- Deduplicating via `Set`
- Slicing to the first four categories

If the fetch has not completed, the UI falls back to a static category list:

- `Ethnic`
- `Western`
- `Gadgets`
- `Beauty`

#### Presentational behavior

The page is organized into several visual sections:

- Header/navigation
- Hero section
- Category panel
- Product spotlight grid
- Architecture/tech panel
- Footer

`ProductCard` expects a product object that already contains display-ready fields such as:

- `badge`
- `name`
- `priceFormatted`
- `description`
- `category`
- `delivery`

This is an important architectural choice: price formatting is performed server-side rather than in the UI.

### 5.2 Backend implementation

The backend is a single-file Express server with:

- In-memory seed data
- One GET endpoint
- No service layer, route module split, controller abstraction, or persistence layer

Each product record contains:

- `id`
- `name`
- `price`
- `currency`
- `badge`
- `category`
- `description`
- `delivery`

The server enriches this base model with:

- `priceFormatted`

There is no mutation path, no validation layer, and no pagination/filtering/search yet.

## 6. Data Flow and API Contract

### 6.1 End-to-end data flow

```mermaid
flowchart TD
    A["App mounts"] --> B["useEffect runs fetchCatalog()"]
    B --> C["GET http://localhost:5174/api/products"]
    C --> D["Express route /api/products"]
    D --> E["Map in-memory products"]
    E --> F["Annotate each item with priceFormatted"]
    F --> G["Return { banner, curated }"]
    G --> H["Frontend parses JSON"]
    H --> I["setBanner(data.banner)"]
    H --> J["setProducts(data.curated)"]
    I --> K["setStatus('ready')"]
    J --> K
    K --> L["Hero, category panel, and product cards re-render"]
```

### 6.2 API contract

#### Request

- Method: `GET`
- URL: `/api/products`
- Full local development URL: `http://localhost:5174/api/products`
- Request body: none
- Auth: none

#### Response

- Content type: JSON
- Status: `200 OK` on success

Example shape:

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

### 6.3 Server-side annotations

The backend annotates raw product records with display-ready data.

#### Added server-side

- `priceFormatted`
  - Derived from `price` + `currency`
  - Formatted using Indian locale conventions via `Intl.NumberFormat("en-IN", ...)`

#### Passed through as-is

- `delivery`
  - The delivery text already exists in the seed data
  - It is not computed dynamically, but it is effectively curated server-owned display content

#### Banner content

- `banner`
  - A top-level response field, not part of each product
  - Used by the frontend hero section

### 6.4 Client state population and UI binding

After the fetch succeeds:

- `banner` populates the hero highlights section
- `products` drives:
  - the product card grid
  - the derived categories list
  - the ready-state count in multiple status widgets

After the fetch fails:

- `status` changes to `"error"`
- The UI shows:
  - `Catalog unreachable` in the hero status card
  - `Please start the backend (npm start).` in the product section

### 6.5 Status indicators and readiness signals

The frontend uses `status` as a coarse readiness state machine.

#### `loading`

Signals:

- Hero status card shows `Loading catalog...`
- Product grid shows `Loading products…`
- Product section pill shows `Waiting for catalog`

#### `ready`

Signals:

- Hero status card shows `<n> curated picks`
- Product section pill shows `Serving <n> unique SKUs`
- Product cards render from `products`

#### `error`

Signals:

- Hero status card shows `Catalog unreachable`
- Product section keeps the waiting pill text
- Error guidance appears telling the engineer to start the backend

## 7. Sequence Diagram

```mermaid
sequenceDiagram
    participant User as Browser User
    participant Vite as Vite Frontend
    participant App as React App
    participant API as Express API
    participant Catalog as In-memory Products

    User->>Vite: Open frontend app
    Vite->>App: Load index.html and main.jsx
    App->>App: Mount App component
    App->>API: GET /api/products
    API->>Catalog: Read products array
    Catalog-->>API: Raw product objects
    API->>API: Add priceFormatted via Intl.NumberFormat
    API-->>App: 200 OK { banner, curated }
    App->>App: setBanner, setProducts, setStatus("ready")
    App-->>User: Render hero, categories, status, and product cards
```

## 8. Layer Separation

### 8.1 Frontend dependency boundary

From `frontend/package.json`:

#### Rendering/runtime dependencies

- `react`
- `react-dom`

These belong to the UI runtime layer:

- component rendering
- DOM reconciliation
- hooks/state management

#### Frontend build and quality tooling

- `vite`
- `@vitejs/plugin-react`
- `eslint`
- `@eslint/js`
- `eslint-plugin-react-hooks`
- `eslint-plugin-react-refresh`
- `globals`
- `@types/react`
- `@types/react-dom`

These are not part of application runtime behavior in the browser. They belong to:

- build/dev server tooling
- JSX transformation
- linting
- editor/type support

### 8.2 Backend dependency boundary

From `backend/package.json`:

#### API/runtime dependencies

- `express`
- `cors`

These belong to the API layer:

- HTTP server creation
- routing
- middleware
- cross-origin policy handling

There are no backend-only development dependencies yet, such as:

- `nodemon`
- testing libraries
- schema validation tools
- logging frameworks

### 8.3 Current separation of concerns

The codebase already shows a reasonable first-step boundary:

- Frontend owns rendering, interaction state, and status messaging
- Backend owns catalog payload creation and response shaping

However, some responsibilities are still tightly coupled:

- The frontend hardcodes the backend origin and port
- The API contract is implicit, not schema-validated
- The backend mixes seed data, transformation logic, routing, and server bootstrap in one file

### 8.4 How to extend when the project grows

If this project grows into a larger production-style system, the cleanest next steps are:

#### Frontend extensions

- Add a configuration layer using Vite environment variables such as `import.meta.env.VITE_API_BASE_URL`
- Introduce a dedicated API client module, for example `src/api/catalog.js`
- Add routing with `react-router-dom` if multiple pages emerge
- Add data-fetching/caching with `@tanstack/react-query` when APIs multiply
- Add UI testing with `vitest` + `@testing-library/react`
- Add feature flags with a client SDK or a simple config provider layer

#### Backend extensions

- Split `index.js` into:
  - `server.js`
  - `routes/products.js`
  - `controllers/productsController.js`
  - `services/catalogService.js`
  - `data/products.js`
- Add validation with `zod`, `joi`, or `express-validator`
- Add structured logging with `pino` or `winston`
- Add environment configuration with `dotenv`
- Add persistence via PostgreSQL, MongoDB, or SQLite
- Add an ORM/query layer such as Prisma, Sequelize, or Knex
- Add feature flags with LaunchDarkly, ConfigCat, or an internal config service

#### Shared-contract extensions

For a team-scaled codebase, a shared schema package is worth adding early:

- shared TypeScript types or JSON schema for API contracts
- reusable validation between client and server
- documented versioning for response shape changes

## 9. Operational Notes

### 9.1 Logging

Current logging is minimal.

Present today:

- A single startup log in `app.listen(...)`
- `console.error(error)` in the frontend fetch failure path

Missing today:

- per-request access logging
- correlation IDs
- structured logs
- log levels
- error context metadata
- metrics/tracing

For onboarding, describe this backend as:

> A minimal Express process with startup logging only. It is suitable for local learning, but not yet instrumented for production diagnostics.

### 9.2 Error handling

Current error handling is basic.

Backend:

- No explicit `try/catch` inside routes
- No centralized Express error middleware
- No 404 handler
- No typed error responses
- No resilience around data loading because data is static and in-memory

Frontend:

- Detects non-OK HTTP responses
- Catches network/request failures
- Switches `status` to `"error"`
- Shows a recovery hint to start the backend

For a larger repository, describe it as:

> Failure handling exists only at the client fetch boundary. The API has no shared error envelope, operational error taxonomy, or server-side error middleware yet.

### 9.3 CORS policy

The backend enables:

- `app.use(cors())`

That is a permissive default configuration. In practice this means:

- all origins are allowed unless the library default is overridden
- common local frontend/backend cross-origin development works without extra setup

This is convenient for demos but broad for production. In a larger codebase, onboarding notes should call out:

- which origins are allowed in each environment
- whether credentials are supported
- where CORS config is sourced from
- how local development differs from staging/production

### 9.4 Middleware posture

Registered middleware:

- `cors()`
- `express.json()`

Operational observation:

- `express.json()` is currently unused for the only GET endpoint, but it is a reasonable default if future POST/PUT endpoints are added

### 9.5 Scaling guidance for onboarding

If this repository were three times larger, the onboarding guidance should explain the system in layers:

1. Bootstrap layer
   - How frontend and backend start
   - Which ports they use
   - Which environment variables matter

2. API layer
   - Where routes live
   - How request validation works
   - How responses are shaped and versioned

3. Domain/data layer
   - Where product/catalog logic lives
   - Whether data is static, file-based, or database-backed

4. Observability layer
   - Logging conventions
   - Error reporting
   - Metrics/tracing

5. Delivery layer
   - Local development commands
   - Build outputs
   - Deployment assumptions

In this repository, layers 1 and 2 are present in minimal form, while layers 3 to 5 are still emerging.

## 10. Risks and Improvement Opportunities

The main technical limitations in the current implementation are:

- Hardcoded API base URL couples the frontend to a fixed local port
- No API schema validation or shared types
- No server-side error middleware
- No request logging or metrics
- In-memory catalog means no persistence or admin workflow
- Business logic and bootstrap logic are combined in single files

Recommended near-term improvements:

1. Move API origin into Vite environment configuration
2. Extract backend route and service layers
3. Add a shared response schema and lightweight validation
4. Add request logging and centralized error handling
5. Add tests for:
   - `/api/products`
   - frontend loading/ready/error states

## 11. Local Run Model

### Frontend

From `frontend/`:

```bash
npm run dev
```

Default Vite URL:

- `http://localhost:5173`

### Backend

From `backend/`:

```bash
npm start
```

Default API URL:

- `http://localhost:5174/api/products`

## 12. Final Assessment

This codebase is a clean training example of a split frontend/backend application:

- Vite bootstraps a React SPA from `main.jsx` into `App.jsx`
- Express exposes a single catalog endpoint from `index.js`
- The backend enriches raw product data with formatted pricing
- The frontend treats the API response as a display-ready catalog and uses status state to communicate readiness

For onboarding, the most important takeaway is that the repository already has a sensible UI/API boundary, but it is still operating at demo scale. The next wave of engineering maturity would focus on configuration, observability, validation, modularization, and persistence.
