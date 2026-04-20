import { useEffect, useMemo, useState } from "react";
import "./App.css";

const PRODUCTS_API_URL = "http://localhost:5174/api/products";
const CART_API_URL = "http://localhost:5174/api/cart";
const CART_ITEMS_API_URL = "http://localhost:5174/api/cart/items";
const AUTH_REGISTER_URL = "http://localhost:5174/api/auth/register";
const AUTH_LOGIN_URL = "http://localhost:5174/api/auth/login";
const AUTH_ME_URL = "http://localhost:5174/api/auth/me";
const AUTH_LOGOUT_URL = "http://localhost:5174/api/auth/logout";
const AUTH_TOKEN_STORAGE_KEY = "myntra-auth-token-v1";
const SEARCH_DEBOUNCE_MS = 300;

const menuItems = ["Men", "Women", "Kids", "Home", "Beauty", "Studio"];

function toSvgDataUrl(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const mobileImage = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
  <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5f7ff"/><stop offset="1" stop-color="#ffe8ef"/></linearGradient></defs>
  <rect width="1200" height="800" fill="url(#g1)"/>
  <rect x="420" y="120" width="360" height="560" rx="36" fill="#1a1f2b"/>
  <rect x="450" y="170" width="300" height="430" rx="18" fill="#75b7ff"/>
  <circle cx="600" cy="635" r="18" fill="#f0f3ff"/>
  <rect x="500" y="260" width="200" height="18" rx="9" fill="#eaf4ff"/>
  <rect x="500" y="300" width="170" height="14" rx="7" fill="#dcecff"/>
  <rect x="500" y="330" width="150" height="14" rx="7" fill="#dcecff"/>
</svg>
`);

const beautyImage = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
  <defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff4f7"/><stop offset="1" stop-color="#ffe9cf"/></linearGradient></defs>
  <rect width="1200" height="800" fill="url(#g2)"/>
  <rect x="360" y="160" width="130" height="410" rx="24" fill="#f16c8f"/>
  <rect x="390" y="110" width="70" height="70" rx="12" fill="#292734"/>
  <rect x="560" y="210" width="260" height="360" rx="22" fill="#fff"/>
  <rect x="590" y="240" width="200" height="120" rx="16" fill="#ffdce8"/>
  <rect x="620" y="390" width="140" height="14" rx="7" fill="#f0b9c9"/>
  <rect x="620" y="420" width="110" height="14" rx="7" fill="#f0b9c9"/>
</svg>
`);

const kitchenImage = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
  <defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#edf6ff"/><stop offset="1" stop-color="#f4ffe9"/></linearGradient></defs>
  <rect width="1200" height="800" fill="url(#g3)"/>
  <rect x="300" y="500" width="600" height="80" rx="18" fill="#3b4f65"/>
  <ellipse cx="600" cy="470" rx="250" ry="90" fill="#283a4d"/>
  <ellipse cx="600" cy="458" rx="220" ry="68" fill="#4d6988"/>
  <rect x="820" y="300" width="80" height="180" rx="24" fill="#2d3f52"/>
  <rect x="760" y="280" width="180" height="30" rx="15" fill="#2d3f52"/>
  <circle cx="480" cy="445" r="14" fill="#e8f2ff"/>
  <circle cx="600" cy="438" r="14" fill="#e8f2ff"/>
  <circle cx="720" cy="445" r="14" fill="#e8f2ff"/>
</svg>
`);

const fashionImage = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
  <defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff8ef"/><stop offset="1" stop-color="#f0ecff"/></linearGradient></defs>
  <rect width="1200" height="800" fill="url(#g4)"/>
  <path d="M520 220l80-70 80 70 70 30-50 120-50-30v260h-100V340l-50 30-50-120z" fill="#2d2f72"/>
  <rect x="540" y="610" width="120" height="28" rx="12" fill="#1f2148"/>
  <circle cx="600" cy="130" r="26" fill="#f2c5a5"/>
</svg>
`);

const discountSlides = [
  {
    category: "Mobile Deals",
    discount: "Up to 40% OFF",
    title: "Flagship Mobile Phones",
    description: "Exchange bonus + no-cost EMI on top Android and iOS models.",
    cta: "Shop Mobiles",
    image: mobileImage,
  },
  {
    category: "Beauty Festival",
    discount: "Buy 2 Get 1",
    title: "Premium Beauty Essentials",
    description: "Trending skincare, fragrance, and glam picks with combo offers.",
    cta: "Explore Beauty",
    image: beautyImage,
  },
  {
    category: "Kitchen Savings",
    discount: "Flat 55% OFF",
    title: "Smart Kitchen Must-Haves",
    description: "Cookware, organizers, and appliances curated for modern homes.",
    cta: "Shop Kitchen",
    image: kitchenImage,
  },
  {
    category: "Fashion Flash",
    discount: "Starts at Rs 599",
    title: "Seasonal Fashion Drops",
    description: "Fresh styles for men, women, and kids with limited-time markdowns.",
    cta: "View Styles",
    image: fashionImage,
  },
];

const sortOptions = [
  { value: "relevance", label: "Relevance" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "name_desc", label: "Name: Z to A" },
];

const INITIAL_AUTH_FORM = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function ProductCard({ product, onAddToCart, cartQuantity, cartSyncing }) {
  return (
    <article className="product-card">
      <div className="product-badge">{product.badge}</div>
      <div className="product-image" aria-hidden="true"></div>
      <div className="product-body">
        <div className="product-heading">
          <h3>{product.name}</h3>
          <span className="product-price">{product.priceFormatted}</span>
        </div>
        <p>{product.description}</p>
        <div className="product-meta">
          <span className="chip">{product.category}</span>
          <span className="chip subtle">{product.delivery}</span>
        </div>
        <button className="add-cart-btn" disabled={cartSyncing} onClick={() => onAddToCart(product)}>
          {cartSyncing ? "Updating..." : `Add to Cart ${cartQuantity > 0 ? `(${cartQuantity})` : ""}`}
        </button>
      </div>
    </article>
  );
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

async function readJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function App() {
  const [products, setProducts] = useState([]);
  const [banner, setBanner] = useState("");
  const [status, setStatus] = useState("loading");
  const [searchInput, setSearchInput] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState("relevance");
  const [errorMessage, setErrorMessage] = useState("");

  const [cartItems, setCartItems] = useState([]);
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  const [cartSyncing, setCartSyncing] = useState(false);
  const [cartErrorMessage, setCartErrorMessage] = useState("");

  const [currentSlide, setCurrentSlide] = useState(0);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState(INITIAL_AUTH_FORM);
  const [authFieldErrors, setAuthFieldErrors] = useState({});
  const [authErrorMessage, setAuthErrorMessage] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [authToken, setAuthToken] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  useEffect(() => {
    async function fetchCatalog() {
      setStatus("loading");
      setErrorMessage("");

      try {
        const url = new URL(PRODUCTS_API_URL);
        url.searchParams.set("sort", sort);
        if (debouncedSearch) {
          url.searchParams.set("search", debouncedSearch);
        }

        const res = await fetch(url.toString());
        const data = await readJson(res);

        if (!res.ok) {
          throw new Error(data?.error?.message || "Catalog service unavailable");
        }

        setBanner(data?.banner || "");
        setProducts(Array.isArray(data?.curated) ? data.curated : []);
        setStatus("ready");
      } catch (error) {
        console.error(error);
        setProducts([]);
        setErrorMessage(error.message || "Unable to load catalog.");
        setStatus("error");
      }
    }

    fetchCatalog();
  }, [debouncedSearch, sort]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % discountSlides.length);
    }, 4200);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const storedToken = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (!storedToken) return;

    setAuthToken(storedToken);

    async function hydrateAuth() {
      try {
        const res = await fetch(AUTH_ME_URL, {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        });
        const data = await readJson(res);

        if (!res.ok) {
          throw new Error(data?.error?.message || "Session expired");
        }

        setAuthUser(data?.user || null);
      } catch (error) {
        console.error(error);
        window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        setAuthToken("");
        setAuthUser(null);
      }
    }

    hydrateAuth();
  }, []);

  useEffect(() => {
    if (!isAuthModalOpen) return undefined;

    function onEsc(event) {
      if (event.key === "Escape") {
        setIsAuthModalOpen(false);
      }
    }

    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("keydown", onEsc);
    };
  }, [isAuthModalOpen]);

  async function loadCart() {
    setCartSyncing(true);
    try {
      const res = await fetch(CART_API_URL);
      const data = await readJson(res);
      if (!res.ok) {
        throw new Error(data?.error?.message || "Unable to load cart.");
      }

      setCartItems(Array.isArray(data?.cart?.items) ? data.cart.items : []);
      setCartErrorMessage("");
    } catch (error) {
      console.error(error);
      setCartErrorMessage(error.message || "Unable to load cart.");
      setCartItems([]);
    } finally {
      setCartSyncing(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  const categories = useMemo(() => {
    return Array.from(new Set(products.map((product) => product.category))).slice(0, 4);
  }, [products]);

  const cartQuantityById = useMemo(() => {
    const quantityMap = new Map();
    cartItems.forEach((item) => {
      quantityMap.set(item.productId, item.quantity);
    });
    return quantityMap;
  }, [cartItems]);

  const cartSummary = useMemo(() => {
    const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return {
      distinctItems: cartItems.length,
      totalQuantity,
      subtotal,
      subtotalFormatted: formatCurrency(subtotal),
    };
  }, [cartItems]);

  const searchSuggestions = useMemo(() => {
    const query = searchInput.trim().toLowerCase();
    if (!query) return [];
    return products
      .filter((product) => {
        const searchable = `${product.name} ${product.category} ${product.description}`.toLowerCase();
        return searchable.includes(query);
      })
      .slice(0, 6);
  }, [products, searchInput]);

  const activeSlide = discountSlides[currentSlide];

  function openAuthModal(mode) {
    setAuthMode(mode);
    setAuthFieldErrors({});
    setAuthErrorMessage("");
    setIsAuthModalOpen(true);
  }

  function closeAuthModal() {
    setIsAuthModalOpen(false);
  }

  function setAuthModeTab(mode) {
    setAuthMode(mode);
    setAuthFieldErrors({});
    setAuthErrorMessage("");
  }

  function clearAuthState() {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    setAuthToken("");
    setAuthUser(null);
  }

  function validateAuthForm() {
    const nextErrors = {};

    if (authMode === "register" && !authForm.name.trim()) {
      nextErrors.name = "Name is required.";
    }

    if (!authForm.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!/^\S+@\S+\.\S+$/.test(authForm.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!authForm.password) {
      nextErrors.password = "Password is required.";
    } else if (authMode === "register" && authForm.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (authMode === "register") {
      if (!authForm.confirmPassword) {
        nextErrors.confirmPassword = "Confirm your password.";
      } else if (authForm.confirmPassword !== authForm.password) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setAuthFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthErrorMessage("");

    if (!validateAuthForm()) {
      return;
    }

    setAuthSubmitting(true);

    try {
      const endpoint = authMode === "register" ? AUTH_REGISTER_URL : AUTH_LOGIN_URL;
      const payload =
        authMode === "register"
          ? {
              name: authForm.name.trim(),
              email: authForm.email.trim(),
              password: authForm.password,
            }
          : {
              email: authForm.email.trim(),
              password: authForm.password,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await readJson(res);

      if (!res.ok) {
        throw new Error(data?.error?.message || "Unable to authenticate.");
      }

      setAuthUser(data?.user || null);
      setAuthToken(data?.token || "");
      if (data?.token) {
        window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
      }

      setAuthForm(INITIAL_AUTH_FORM);
      setAuthFieldErrors({});
      setIsAuthModalOpen(false);
    } catch (error) {
      console.error(error);
      setAuthErrorMessage(error.message || "Unable to authenticate.");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    try {
      if (authToken) {
        await fetch(AUTH_LOGOUT_URL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      clearAuthState();
    }
  }

  async function mutateCart(url, options) {
    setCartSyncing(true);
    setCartErrorMessage("");

    try {
      const res = await fetch(url, options);
      const data = await readJson(res);
      if (!res.ok) {
        throw new Error(data?.error?.message || "Unable to update cart.");
      }

      setCartItems(Array.isArray(data?.cart?.items) ? data.cart.items : []);
      return true;
    } catch (error) {
      console.error(error);
      setCartErrorMessage(error.message || "Unable to update cart.");
      return false;
    } finally {
      setCartSyncing(false);
    }
  }

  async function addToCart(product) {
    const updated = await mutateCart(CART_ITEMS_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    });

    if (updated) {
      setIsMiniCartOpen(true);
    }
  }

  async function incrementItem(productId, quantity) {
    await mutateCart(`${CART_ITEMS_API_URL}/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: quantity + 1 }),
    });
  }

  async function decrementItem(productId, quantity) {
    if (quantity <= 1) {
      await removeItem(productId);
      return;
    }

    await mutateCart(`${CART_ITEMS_API_URL}/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: quantity - 1 }),
    });
  }

  async function removeItem(productId) {
    await mutateCart(`${CART_ITEMS_API_URL}/${productId}`, {
      method: "DELETE",
    });
  }

  return (
    <div className="app-shell">
      <header className="main-header">
        <div className="logo">Bazaar India</div>

        <div className="menu-search-wrap">
          <nav className="main-nav" aria-label="Primary menu">
            {menuItems.map((item) => (
              <a key={item} href="#stories" className="menu-item">
                {item}
              </a>
            ))}
          </nav>

          <div className="top-search-wrap">
            <label htmlFor="top-search" className="sr-only">
              Search products
            </label>
            <input
              id="top-search"
              type="search"
              placeholder="Search for products, brands and more"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => {
                window.setTimeout(() => setIsSearchFocused(false), 100);
              }}
            />
            {isSearchFocused && searchInput.trim() && (
              <div className="search-dropdown">
                {searchSuggestions.length > 0 ? (
                  <ul>
                    {searchSuggestions.map((product) => (
                      <li key={product.id}>
                        <button
                          type="button"
                          onMouseDown={() => {
                            setSearchInput(product.name);
                            setIsSearchFocused(false);
                          }}
                        >
                          <span>{product.name}</span>
                          <small>{product.priceFormatted}</small>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="search-empty">No matching products</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="header-actions">
          <button
            className="cart-toggle-btn"
            aria-expanded={isMiniCartOpen}
            aria-controls="mini-cart-panel"
            onClick={() => setIsMiniCartOpen((open) => !open)}
          >
            Cart
            <span className="cart-qty-badge">{cartSummary.totalQuantity}</span>
          </button>

          {authUser ? (
            <>
              <div className="account-pill" title={authUser.email}>
                Hi, {authUser.name?.split(" ")[0] || "User"}
              </div>
              <button className="ghost-auth-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <button className="primary-btn" onClick={() => openAuthModal("login")}>
              Login / Register
            </button>
          )}
        </div>
      </header>

      <main>
        <section className="discount-carousel">
          <div className="carousel-image-wrap">
            <img src={activeSlide.image} alt={activeSlide.title} />
          </div>
          <div className="carousel-content">
            <p className="carousel-category">{activeSlide.category}</p>
            <h2>{activeSlide.title}</h2>
            <p className="carousel-desc">{activeSlide.description}</p>
            <div className="carousel-meta">
              <span className="discount-badge">{activeSlide.discount}</span>
              <button className="primary-btn small-btn">{activeSlide.cta}</button>
            </div>
          </div>
        </section>

        <section className="hero" id="collections">
          <div className="hero-content">
            <p className="eyebrow">Inspired by Myntra - Built for India</p>
            <h1>
              Curated festival drops, local craftsmanship, and fast delivery
              signals for every city.
            </h1>
            <p className="hero-description">
              Browse offers, discover styles, and search products through
              real-time API-backed storefront interactions.
            </p>
            <div className="hero-actions">
              <button className="primary-btn">View Festive Drop</button>
              <button className="ghost-btn">Inspect Architecture</button>
            </div>
            <div className="hero-highlights">
              <span>{banner}</span>
              <span>Cash on Delivery | Metro same-day</span>
            </div>
          </div>
          <div className="hero-panel">
            <div className="hero-panel-card">
              <p className="small">Status</p>
              <strong>
                {status === "loading"
                  ? "Loading catalog..."
                  : status === "error"
                    ? "Catalog unreachable"
                    : `${products.length} curated picks`}
              </strong>
              <p className="small">Fetches from http://localhost:5174/api/products</p>
            </div>
          </div>
        </section>

        <section className="category-panel">
          <h2>Live categories</h2>
          <div className="category-grid">
            {(categories.length ? categories : ["Ethnic", "Western", "Gadgets", "Beauty"]).map((category) => (
              <article key={category}>
                <h3>{category}</h3>
                <p>Rich, curated feeds with server-groomed pricing.</p>
              </article>
            ))}
          </div>
        </section>

        <section className="products-section">
          <div className="products-header">
            <div>
              <h2>Product spotlight</h2>
              <p>Search from the header and sort products instantly.</p>
            </div>

            <div className="products-tools">
              <div className="status-pill">
                {status === "ready" ? `Serving ${products.length} unique SKUs` : "Waiting for catalog"}
              </div>

              <div className="sort-control">
                <label htmlFor="catalog-sort">Sort by</label>
                <select id="catalog-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {status === "error" && (
            <p className="status-text">{errorMessage || "Please start the backend (npm start)."}</p>
          )}

          <div className="product-grid" id="stories">
            {status === "loading" && <div className="status-text">Loading products...</div>}
            {status === "ready" && products.length === 0 && (
              <div className="status-text">No products found for your current search.</div>
            )}
            {status === "ready" &&
              products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                  cartQuantity={cartQuantityById.get(product.id) || 0}
                  cartSyncing={cartSyncing}
                />
              ))}
          </div>
        </section>

      </main>

      <aside
        id="mini-cart-panel"
        className={`mini-cart-panel ${isMiniCartOpen ? "open" : ""}`}
        aria-hidden={!isMiniCartOpen}
      >
        <div className="mini-cart-header">
          <h3>Mini Cart</h3>
          <button className="ghost-btn mini-close-btn" onClick={() => setIsMiniCartOpen(false)}>
            Close
          </button>
        </div>

        {cartErrorMessage && <p className="cart-error-text">{cartErrorMessage}</p>}
        {cartSyncing && <p className="cart-sync-text">Syncing cart...</p>}

        {cartItems.length === 0 ? (
          <p className="mini-cart-empty">Your cart is empty. Add products to get started.</p>
        ) : (
          <>
            <ul className="mini-cart-list">
              {cartItems.map((item) => (
                <li key={item.productId} className="mini-cart-item">
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.priceFormatted}</p>
                  </div>
                  <div className="mini-cart-actions">
                    <button
                      disabled={cartSyncing}
                      onClick={() => decrementItem(item.productId, item.quantity)}
                      aria-label={`Decrease quantity for ${item.name}`}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      disabled={cartSyncing}
                      onClick={() => incrementItem(item.productId, item.quantity)}
                      aria-label={`Increase quantity for ${item.name}`}
                    >
                      +
                    </button>
                    <button className="remove-btn" disabled={cartSyncing} onClick={() => removeItem(item.productId)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mini-cart-footer">
              <p>Items: {cartSummary.distinctItems}</p>
              <p>Quantity: {cartSummary.totalQuantity}</p>
              <p className="subtotal">Subtotal: {cartSummary.subtotalFormatted}</p>
            </div>
          </>
        )}
      </aside>

      {isAuthModalOpen && (
        <div className="auth-modal-overlay" onClick={closeAuthModal}>
          <div className="auth-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <button className="auth-close-btn" aria-label="Close auth modal" onClick={closeAuthModal}>
              x
            </button>

            <div className="auth-tabs">
              <button
                className={authMode === "login" ? "active" : ""}
                onClick={() => setAuthModeTab("login")}
              >
                Login
              </button>
              <button
                className={authMode === "register" ? "active" : ""}
                onClick={() => setAuthModeTab("register")}
              >
                Register
              </button>
            </div>

            <form className="auth-form" onSubmit={handleAuthSubmit}>
              {authMode === "register" && (
                <div className="field-row">
                  <label htmlFor="auth-name">Full Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    value={authForm.name}
                    onChange={(event) => setAuthForm((prev) => ({ ...prev, name: event.target.value }))}
                  />
                  {authFieldErrors.name && <p className="field-error">{authFieldErrors.name}</p>}
                </div>
              )}

              <div className="field-row">
                <label htmlFor="auth-email">Email</label>
                <input
                  id="auth-email"
                  type="email"
                  value={authForm.email}
                  onChange={(event) => setAuthForm((prev) => ({ ...prev, email: event.target.value }))}
                />
                {authFieldErrors.email && <p className="field-error">{authFieldErrors.email}</p>}
              </div>

              <div className="field-row">
                <label htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  type="password"
                  value={authForm.password}
                  onChange={(event) => setAuthForm((prev) => ({ ...prev, password: event.target.value }))}
                />
                {authFieldErrors.password && <p className="field-error">{authFieldErrors.password}</p>}
              </div>

              {authMode === "register" && (
                <div className="field-row">
                  <label htmlFor="auth-confirm">Confirm Password</label>
                  <input
                    id="auth-confirm"
                    type="password"
                    value={authForm.confirmPassword}
                    onChange={(event) =>
                      setAuthForm((prev) => ({ ...prev, confirmPassword: event.target.value }))
                    }
                  />
                  {authFieldErrors.confirmPassword && (
                    <p className="field-error">{authFieldErrors.confirmPassword}</p>
                  )}
                </div>
              )}

              {authErrorMessage && <p className="auth-error-text">{authErrorMessage}</p>}

              <button className="primary-btn auth-submit-btn" type="submit" disabled={authSubmitting}>
                {authSubmitting ? "Please wait..." : authMode === "register" ? "Create Account" : "Login"}
              </button>
            </form>
          </div>
        </div>
      )}

      <footer className="main-footer" id="docs">
        <div className="footer-column">
          <h4>Contact Us</h4>
          <p>Email: support@bazaarindia.shop</p>
          <p>Phone: +91 1800 221 990</p>
          <p>Hours: Mon-Sat, 9 AM - 8 PM</p>
        </div>
        <div className="footer-column">
          <h4>Product Details</h4>
          <p>Men, Women, Kids, Home, Beauty, Studio collections.</p>
          <p>Fresh drops, curated offers, and quick delivery updates.</p>
          <p>Search products instantly from the top search bar.</p>
        </div>
        <div className="footer-column">
          <h4>Customer Support</h4>
          <p>Order tracking and return help</p>
          <p>Payment and account assistance</p>
          <p>Size and product guidance</p>
        </div>
        <div className="footer-column">
          <h4>Company</h4>
          <p>About Bazaar India</p>
          <p>Careers and partner program</p>
          <p>Privacy policy and terms</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
