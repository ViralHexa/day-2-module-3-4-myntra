const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 5174;
const ALLOWED_SORTS = new Set(["relevance", "price_asc", "price_desc", "name_asc", "name_desc"]);
const API_VERSION = "v1";
const CART_FEATURE_ENABLED = process.env.ENABLE_MINI_CART_API !== "false";
const MAX_CART_QUANTITY = 20;
const MAX_PRODUCTS_PAGE_LIMIT = 100;
const DEFAULT_PRODUCTS_PAGE_LIMIT = 20;

app.use(cors());
app.use(express.json());

const products = [
  {
    id: 1,
    name: "Anaya Chiffon Saree",
    price: 4599,
    currency: "INR",
    badge: "New",
    category: "Ethnic",
    description: "Lightweight chiffon saree paired with subtle embroidery.",
    delivery: "2-3 days",
  },
  {
    id: 2,
    name: "Urban Journey Sneakers",
    price: 3199,
    currency: "INR",
    badge: "Fast Delivery",
    category: "Western",
    description: "Breathable knit and traction suited for city commutes.",
    delivery: "Next-day",
  },
  {
    id: 3,
    name: "Studio 87 Raw Silk Kurta",
    price: 2450,
    currency: "INR",
    badge: "Best Seller",
    category: "Ethnic",
    description: "Raw silk kurta with tonal embroidery details.",
    delivery: "2-4 days",
  },
  {
    id: 4,
    name: "Citify Smart Watch",
    price: 6799,
    currency: "INR",
    badge: "Trending",
    category: "Gadgets",
    description: "AMOLED screen, NFC payments, and Hindi/English voice assistant.",
    delivery: "24-hour",
  },
  {
    id: 5,
    name: "Heritage Block Print Co-ord",
    price: 2999,
    currency: "INR",
    badge: "Limited",
    category: "Ethnic",
    description: "Block-printed top and pants set in organic cotton.",
    delivery: "3 days",
  },
  {
    id: 6,
    name: "Noir Edition Sunglasses",
    price: 1499,
    currency: "INR",
    badge: "Rave Reviews",
    category: "Accessories",
    description: "Curved frames with UV 400 protection and blue light filter.",
    delivery: "2 days",
  },
  {
    id: 7,
    name: "Men ActiveFit Running T-Shirt",
    price: 999,
    currency: "INR",
    badge: "Men",
    category: "Men",
    description: "Moisture-wicking men performance tee for running and gym workouts.",
    delivery: "2 days",
  },
  {
    id: 8,
    name: "Men Classic Denim Jacket",
    price: 2699,
    currency: "INR",
    badge: "Trending",
    category: "Men",
    description: "Regular fit men denim jacket with soft lining for everyday street style.",
    delivery: "3 days",
  },
  {
    id: 9,
    name: "Women Floral Maxi Dress",
    price: 2199,
    currency: "INR",
    badge: "Women",
    category: "Women",
    description: "Flowy women floral maxi dress with breathable fabric and festive comfort.",
    delivery: "2-3 days",
  },
  {
    id: 10,
    name: "Women Elegant Heels",
    price: 1899,
    currency: "INR",
    badge: "Best Seller",
    category: "Women",
    description: "Women block heels with cushioned sole for office and occasion wear.",
    delivery: "Next-day",
  },
  {
    id: 11,
    name: "Kids Cartoon Hoodie Set",
    price: 1399,
    currency: "INR",
    badge: "Kids",
    category: "Kids",
    description: "Kids hoodie and jogger set with playful prints and warm inner fleece.",
    delivery: "2-4 days",
  },
  {
    id: 12,
    name: "Kids Sports Sneakers",
    price: 1599,
    currency: "INR",
    badge: "New",
    category: "Kids",
    description: "Lightweight kids sneakers with anti-slip sole for active school days.",
    delivery: "2 days",
  },
  {
    id: 13,
    name: "Home Kitchen Non-Stick Cookware Set",
    price: 3499,
    currency: "INR",
    badge: "Home",
    category: "Home",
    description: "Home kitchen cookware combo with non-stick coating and induction base.",
    delivery: "3 days",
  },
  {
    id: 14,
    name: "Home Soft Cotton Bedsheet",
    price: 1299,
    currency: "INR",
    badge: "Limited",
    category: "Home",
    description: "Home king-size cotton bedsheet with subtle print and soft finish.",
    delivery: "2 days",
  },
  {
    id: 15,
    name: "Beauty Vitamin C Face Serum",
    price: 799,
    currency: "INR",
    badge: "Beauty",
    category: "Beauty",
    description: "Beauty skincare serum with vitamin C for glow, hydration, and even tone.",
    delivery: "24-hour",
  },
  {
    id: 16,
    name: "Beauty Matte Lipstick Duo",
    price: 699,
    currency: "INR",
    badge: "Fast Delivery",
    category: "Beauty",
    description: "Beauty lipstick duo with long-wear matte shades for daily glam looks.",
    delivery: "Next-day",
  },
  {
    id: 17,
    name: "Studio Creator Ring Light Kit",
    price: 2599,
    currency: "INR",
    badge: "Studio",
    category: "Studio",
    description: "Studio lighting ring with stand and phone holder for creator setups.",
    delivery: "2-3 days",
  },
  {
    id: 18,
    name: "Studio Podcast USB Microphone",
    price: 3199,
    currency: "INR",
    badge: "Rave Reviews",
    category: "Studio",
    description: "Studio USB microphone with noise reduction for streaming and podcasts.",
    delivery: "3 days",
  },
  {
    id: 19,
    name: "Men Cotton Casual Shirt",
    price: 1499,
    currency: "INR",
    badge: "Clothing",
    category: "Men",
    description: "Men clothing essential with breathable cotton fabric for work and weekend wear.",
    delivery: "2 days",
  },
  {
    id: 20,
    name: "Men Car Travel Organizer",
    price: 899,
    currency: "INR",
    badge: "Car",
    category: "Men",
    description: "Car accessories organizer with pockets for documents, bottles, and gadgets.",
    delivery: "2-3 days",
  },
  {
    id: 21,
    name: "Women Active Yoga Set",
    price: 1899,
    currency: "INR",
    badge: "Health",
    category: "Women",
    description: "Women health and wellness yoga set with stretch fabric and all-day comfort.",
    delivery: "Next-day",
  },
  {
    id: 22,
    name: "Women Gift Hamper Box",
    price: 1299,
    currency: "INR",
    badge: "Gifts",
    category: "Women",
    description: "Curated gifts combo with self-care essentials for birthdays and celebrations.",
    delivery: "2 days",
  },
  {
    id: 23,
    name: "Kids Baby Care Essentials Pack",
    price: 1099,
    currency: "INR",
    badge: "Baby",
    category: "Kids",
    description: "Kids and baby daily care pack with gentle lotion, wash, and soft wipes.",
    delivery: "2 days",
  },
  {
    id: 24,
    name: "Kids Learning Activity Table",
    price: 2499,
    currency: "INR",
    badge: "Kids",
    category: "Kids",
    description: "Interactive learning table for kids with drawing board and activity blocks.",
    delivery: "3-4 days",
  },
  {
    id: 25,
    name: "Home Garden Tool Starter Kit",
    price: 1799,
    currency: "INR",
    badge: "Garden",
    category: "Home",
    description: "Home and garden tool set including pruner, trowel, gloves, and spray bottle.",
    delivery: "3 days",
  },
  {
    id: 26,
    name: "Home Wellness Aroma Diffuser",
    price: 1599,
    currency: "INR",
    badge: "Wellness",
    category: "Home",
    description: "Health and wellness aroma diffuser with timer control and calming mist modes.",
    delivery: "2-3 days",
  },
  {
    id: 27,
    name: "Home Pet Feeding Station",
    price: 1399,
    currency: "INR",
    badge: "Pet",
    category: "Home",
    description: "Pet supplies feeding station with dual bowls and anti-skid base for dogs and cats.",
    delivery: "2 days",
  },
  {
    id: 28,
    name: "Women Beauty Hair Dryer Brush",
    price: 2299,
    currency: "INR",
    badge: "Beauty",
    category: "Women",
    description: "Beauty styling brush dryer for smooth finish, volume lift, and fast drying.",
    delivery: "Next-day",
  },
  {
    id: 29,
    name: "Men Grooming Beard Kit",
    price: 999,
    currency: "INR",
    badge: "Beauty",
    category: "Men",
    description: "Men beauty and grooming kit with beard oil, comb, and trimming scissors.",
    delivery: "2 days",
  },
  {
    id: 30,
    name: "Kids Return Gift Party Combo",
    price: 799,
    currency: "INR",
    badge: "Gifts",
    category: "Kids",
    description: "Kids return gifts bundle for birthday parties with toys and stationery items.",
    delivery: "2-3 days",
  },
];

const offerCampaigns = [
  {
    id: "offer-summer-fashion",
    title: "Summer Fashion Rush",
    subtitle: "Lightweight fits and daily wear essentials",
    tag: "Up to 50% OFF",
    categories: ["Men", "Women", "Kids"],
    active: true,
  },
  {
    id: "offer-home-refresh",
    title: "Home Refresh Week",
    subtitle: "Kitchen, garden, and decor picks for every room",
    tag: "Flat 35% OFF",
    categories: ["Home"],
    active: true,
  },
  {
    id: "offer-beauty-edit",
    title: "Beauty Essentials Edit",
    subtitle: "Skincare and makeup combos with limited-time savings",
    tag: "Buy 2 Get 1",
    categories: ["Beauty"],
    active: true,
  },
];

const seasonalCatalogues = [
  {
    id: "catalogue-summer-edit",
    season: "Summer 2026",
    title: "Summer Style Edit",
    description: "Breezy apparel and accessories curated for warm-weather looks.",
    offerId: "offer-summer-fashion",
    productIds: [7, 8, 9, 10, 19, 21, 28],
  },
  {
    id: "catalogue-festive-home",
    season: "Festive Living",
    title: "Festive Home Upgrade",
    description: "Cookware, comfort, and utility products for hosting season.",
    offerId: "offer-home-refresh",
    productIds: [13, 14, 25, 26, 27],
  },
  {
    id: "catalogue-beauty-glow",
    season: "Glow Fest",
    title: "Beauty Glow Festival",
    description: "Beauty and grooming picks with combo offers across categories.",
    offerId: "offer-beauty-edit",
    productIds: [15, 16, 28, 29],
  },
];

let cartItems = [];
let userCounter = 1;
const users = [];
const sessions = [];

function buildCorrelationId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function sendApiLog({ event, correlationId, path, statusCode, latencyMs, details = {} }) {
  console.log(
    JSON.stringify({
      event,
      correlationId,
      path,
      statusCode,
      latencyMs,
      ...details,
    }),
  );
}

function sendError(res, statusCode, code, message, category, details) {
  return res.status(statusCode).json({
    error: {
      code,
      category,
      message,
      details: details || null,
    },
    meta: {
      version: API_VERSION,
    },
  });
}

function formatPrice(price, currency) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(price);
}

function getProductById(productId) {
  return products.find((product) => product.id === productId);
}

function toInt(value) {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parsePositiveIntQuery(value) {
  if (value === undefined) return { provided: false, value: null };
  const parsed = toInt(value);
  if (parsed === null || parsed < 1) {
    return { provided: true, error: "must be a positive integer" };
  }
  return { provided: true, value: parsed };
}

function parseNonNegativeNumberQuery(value) {
  if (value === undefined) return { provided: false, value: null };
  const parsed = toNumber(value);
  if (parsed === null || parsed < 0) {
    return { provided: true, error: "must be a non-negative number" };
  }
  return { provided: true, value: parsed };
}

function withRequestMetrics(req) {
  return {
    correlationId: buildCorrelationId(),
    startTime: Date.now(),
    path: req.path,
  };
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email);
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function generateToken() {
  return crypto.randomBytes(24).toString("hex");
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function getBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== "string") return null;
  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token.trim();
}

function getUserFromToken(token) {
  if (!token) return null;
  const session = sessions.find((entry) => entry.token === token);
  if (!session) return null;
  const user = users.find((entry) => entry.id === session.userId);
  if (!user) return null;
  return { session, user };
}

function toDisplayProduct(product) {
  return {
    ...product,
    priceFormatted: formatPrice(product.price, product.currency),
  };
}

function getProductsByIds(productIds) {
  return productIds.map((productId) => getProductById(productId)).filter(Boolean).map(toDisplayProduct);
}

function buildCartPayload() {
  const items = cartItems
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;

      const lineTotal = product.price * item.quantity;
      return {
        id: product.id,
        productId: product.id,
        name: product.name,
        price: product.price,
        currency: product.currency,
        priceFormatted: formatPrice(product.price, product.currency),
        quantity: item.quantity,
        lineTotal,
        lineTotalFormatted: formatPrice(lineTotal, product.currency),
      };
    })
    .filter(Boolean);

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  return {
    cart: {
      cartId: "guest-default",
      items,
      summary: {
        distinctItems: items.length,
        totalQuantity,
        subtotal,
        subtotalFormatted: formatPrice(subtotal, "INR"),
      },
    },
    meta: {
      version: API_VERSION,
    },
  };
}

app.get("/api/products", (req, res) => {
  const request = withRequestMetrics(req);
  const rawSearch = typeof req.query.search === "string" ? req.query.search : "";
  const search = rawSearch.trim().toLowerCase();
  const rawCategory = typeof req.query.category === "string" ? req.query.category : "";
  const category = rawCategory.trim();
  const normalizedCategory = category.toLowerCase();
  const rawSort = typeof req.query.sort === "string" ? req.query.sort : "";
  const sort = rawSort.trim() || "relevance";
  const parsedMinPrice = parseNonNegativeNumberQuery(req.query.minPrice);
  const parsedMaxPrice = parseNonNegativeNumberQuery(req.query.maxPrice);
  const parsedPage = parsePositiveIntQuery(req.query.page);
  const parsedLimit = parsePositiveIntQuery(req.query.limit);

  if (!ALLOWED_SORTS.has(sort)) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "catalog_request",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 400,
      latencyMs,
      details: { search, sort, returned: 0 },
    });

    return sendError(
      res,
      400,
      "INVALID_SORT",
      `Invalid sort value. Allowed values: ${Array.from(ALLOWED_SORTS).join(", ")}`,
      "validation",
    );
  }

  if (parsedMinPrice.error || parsedMaxPrice.error || parsedPage.error || parsedLimit.error) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "catalog_request",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 400,
      latencyMs,
      details: {
        reason: "invalid_query",
        minPrice: req.query.minPrice,
        maxPrice: req.query.maxPrice,
        page: req.query.page,
        limit: req.query.limit,
      },
    });

    return sendError(
      res,
      400,
      "INVALID_PRODUCTS_QUERY",
      "minPrice/maxPrice must be non-negative numbers, and page/limit must be positive integers.",
      "validation",
      {
        minPrice: parsedMinPrice.error || null,
        maxPrice: parsedMaxPrice.error || null,
        page: parsedPage.error || null,
        limit: parsedLimit.error || null,
      },
    );
  }

  if (
    parsedMinPrice.value !== null &&
    parsedMaxPrice.value !== null &&
    parsedMinPrice.value > parsedMaxPrice.value
  ) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "catalog_request",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 400,
      latencyMs,
      details: {
        reason: "invalid_price_range",
        minPrice: parsedMinPrice.value,
        maxPrice: parsedMaxPrice.value,
      },
    });

    return sendError(
      res,
      400,
      "INVALID_PRICE_RANGE",
      "minPrice must be less than or equal to maxPrice.",
      "validation",
    );
  }

  if (parsedLimit.value !== null && parsedLimit.value > MAX_PRODUCTS_PAGE_LIMIT) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "catalog_request",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 400,
      latencyMs,
      details: {
        reason: "limit_too_large",
        limit: parsedLimit.value,
        maxAllowed: MAX_PRODUCTS_PAGE_LIMIT,
      },
    });

    return sendError(
      res,
      400,
      "INVALID_PRODUCTS_QUERY",
      `limit must be less than or equal to ${MAX_PRODUCTS_PAGE_LIMIT}.`,
      "validation",
      { limit: `must be <= ${MAX_PRODUCTS_PAGE_LIMIT}` },
    );
  }

  const pageProvided = parsedPage.value !== null;
  const limitProvided = parsedLimit.value !== null;

  const page = pageProvided ? parsedPage.value : 1;
  const limit = limitProvided
    ? parsedLimit.value
    : pageProvided
      ? DEFAULT_PRODUCTS_PAGE_LIMIT
      : products.length;

  const filteredProducts = products.filter((product) => {
    const searchable = `${product.name} ${product.description} ${product.category}`.toLowerCase();
    if (search && !searchable.includes(search)) {
      return false;
    }

    if (normalizedCategory && product.category.toLowerCase() !== normalizedCategory) {
      return false;
    }

    if (parsedMinPrice.value !== null && product.price < parsedMinPrice.value) {
      return false;
    }

    if (parsedMaxPrice.value !== null && product.price > parsedMaxPrice.value) {
      return false;
    }

    return true;
  });

  const sortedProducts = [...filteredProducts].sort((left, right) => {
    if (sort === "price_asc") return left.price - right.price;
    if (sort === "price_desc") return right.price - left.price;
    if (sort === "name_asc") return left.name.localeCompare(right.name, "en-IN");
    if (sort === "name_desc") return right.name.localeCompare(left.name, "en-IN");
    return left.id - right.id;
  });

  const filteredTotal = sortedProducts.length;
  const totalPages = filteredTotal === 0 ? 0 : Math.ceil(filteredTotal / limit);
  const startIndex = (page - 1) * limit;
  const pagedProducts = sortedProducts.slice(startIndex, startIndex + limit);
  const curated = pagedProducts.map(toDisplayProduct);

  const response = {
    banner: "Festival Drop - Free COD - Express delivery",
    curated,
    items: curated,
    filters: {
      search,
      category: category || null,
      minPrice: parsedMinPrice.value,
      maxPrice: parsedMaxPrice.value,
    },
    pagination: {
      page,
      limit,
      total: filteredTotal,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
    meta: {
      version: API_VERSION,
      search,
      sort,
      category: category || "",
      minPrice: parsedMinPrice.value,
      maxPrice: parsedMaxPrice.value,
      page,
      limit,
      total: products.length,
      filteredTotal,
      returned: curated.length,
    },
  };

  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "catalog_request",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: {
      search,
      category: category || null,
      sort,
      minPrice: parsedMinPrice.value,
      maxPrice: parsedMaxPrice.value,
      page,
      limit,
      filteredTotal,
      returned: curated.length,
    },
  });

  return res.json(response);
});

app.get("/api/offers", (req, res) => {
  const request = withRequestMetrics(req);
  const offers = offerCampaigns.map((offer) => ({ ...offer }));

  const response = {
    offers,
    meta: {
      version: API_VERSION,
      total: offers.length,
    },
  };

  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "offers_request",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: { returned: offers.length },
  });

  return res.json(response);
});

app.get("/api/catalogues/seasonal", (req, res) => {
  const request = withRequestMetrics(req);
  const catalogues = seasonalCatalogues.map((catalogue) => {
    const offer = offerCampaigns.find((entry) => entry.id === catalogue.offerId) || null;
    return {
      id: catalogue.id,
      season: catalogue.season,
      title: catalogue.title,
      description: catalogue.description,
      offer: offer
        ? {
            id: offer.id,
            title: offer.title,
            tag: offer.tag,
          }
        : null,
      products: getProductsByIds(catalogue.productIds),
    };
  });

  const response = {
    catalogues,
    meta: {
      version: API_VERSION,
      total: catalogues.length,
    },
  };

  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "seasonal_catalogues_request",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: { returned: catalogues.length },
  });

  return res.json(response);
});

app.get("/api/homepage", (req, res) => {
  const request = withRequestMetrics(req);
  const offers = offerCampaigns.map((offer) => ({
    id: offer.id,
    title: offer.title,
    subtitle: offer.subtitle,
    tag: offer.tag,
    categories: offer.categories,
  }));
  const seasonal = seasonalCatalogues.map((catalogue) => ({
    id: catalogue.id,
    season: catalogue.season,
    title: catalogue.title,
    description: catalogue.description,
    offerId: catalogue.offerId,
    items: getProductsByIds(catalogue.productIds),
  }));
  const featuredProducts = products.slice(0, 8).map(toDisplayProduct);

  const response = {
    banner: "Festival Drop - Free COD - Express delivery",
    offers,
    seasonalCatalogues: seasonal,
    featuredProducts,
    meta: {
      version: API_VERSION,
      offers: offers.length,
      seasonalCatalogues: seasonal.length,
      featuredProducts: featuredProducts.length,
    },
  };

  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "homepage_request",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: {
      offers: offers.length,
      seasonalCatalogues: seasonal.length,
      featuredProducts: featuredProducts.length,
    },
  });

  return res.json(response);
});

app.post("/api/auth/register", (req, res) => {
  const request = withRequestMetrics(req);

  try {
    const name = String(req.body?.name || "").trim();
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || "");

    if (!name || !isValidEmail(email) || password.length < 6) {
      const latencyMs = Date.now() - request.startTime;
      sendApiLog({
        event: "auth_register",
        correlationId: request.correlationId,
        path: request.path,
        statusCode: 400,
        latencyMs,
        details: { reason: "invalid_input" },
      });

      return sendError(
        res,
        400,
        "INVALID_AUTH_INPUT",
        "name, email, and password (min 6 chars) are required.",
        "validation",
      );
    }

    const existing = users.find((user) => user.email === email);
    if (existing) {
      const latencyMs = Date.now() - request.startTime;
      sendApiLog({
        event: "auth_register",
        correlationId: request.correlationId,
        path: request.path,
        statusCode: 409,
        latencyMs,
        details: { reason: "email_exists", email },
      });

      return sendError(
        res,
        409,
        "EMAIL_ALREADY_REGISTERED",
        "An account with this email already exists.",
        "validation",
      );
    }

    const user = {
      id: userCounter++,
      name,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    users.push(user);

    const token = generateToken();
    sessions.push({
      token,
      userId: user.id,
      createdAt: new Date().toISOString(),
    });

    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "auth_register",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 200,
      latencyMs,
      details: { userId: user.id },
    });

    return res.json({
      user: sanitizeUser(user),
      token,
      meta: {
        version: API_VERSION,
      },
    });
  } catch (error) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "auth_register",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 500,
      latencyMs,
      details: { reason: "internal_error" },
    });

    return sendError(res, 500, "AUTH_REGISTER_FAILED", "Unable to register user.", "internal");
  }
});

app.post("/api/auth/login", (req, res) => {
  const request = withRequestMetrics(req);

  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || "");

    if (!isValidEmail(email) || !password) {
      const latencyMs = Date.now() - request.startTime;
      sendApiLog({
        event: "auth_login",
        correlationId: request.correlationId,
        path: request.path,
        statusCode: 400,
        latencyMs,
        details: { reason: "invalid_input" },
      });

      return sendError(
        res,
        400,
        "INVALID_AUTH_INPUT",
        "email and password are required.",
        "validation",
      );
    }

    const user = users.find((entry) => entry.email === email);
    if (!user || user.passwordHash !== hashPassword(password)) {
      const latencyMs = Date.now() - request.startTime;
      sendApiLog({
        event: "auth_login",
        correlationId: request.correlationId,
        path: request.path,
        statusCode: 401,
        latencyMs,
        details: { reason: "invalid_credentials", email },
      });

      return sendError(
        res,
        401,
        "INVALID_CREDENTIALS",
        "Email or password is incorrect.",
        "validation",
      );
    }

    const token = generateToken();
    sessions.push({
      token,
      userId: user.id,
      createdAt: new Date().toISOString(),
    });

    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "auth_login",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 200,
      latencyMs,
      details: { userId: user.id },
    });

    return res.json({
      user: sanitizeUser(user),
      token,
      meta: {
        version: API_VERSION,
      },
    });
  } catch (error) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "auth_login",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 500,
      latencyMs,
      details: { reason: "internal_error" },
    });

    return sendError(res, 500, "AUTH_LOGIN_FAILED", "Unable to login user.", "internal");
  }
});

app.get("/api/auth/me", (req, res) => {
  const request = withRequestMetrics(req);

  const token = getBearerToken(req);
  const context = getUserFromToken(token);
  if (!context) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "auth_me",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 401,
      latencyMs,
      details: { reason: "unauthorized" },
    });

    return sendError(
      res,
      401,
      "UNAUTHORIZED",
      "A valid bearer token is required.",
      "validation",
    );
  }

  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "auth_me",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: { userId: context.user.id },
  });

  return res.json({
    user: sanitizeUser(context.user),
    meta: {
      version: API_VERSION,
    },
  });
});

app.post("/api/auth/logout", (req, res) => {
  const request = withRequestMetrics(req);

  const token = getBearerToken(req);
  if (!token) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "auth_logout",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 401,
      latencyMs,
      details: { reason: "missing_token" },
    });

    return sendError(
      res,
      401,
      "UNAUTHORIZED",
      "A valid bearer token is required.",
      "validation",
    );
  }

  const originalLength = sessions.length;
  const remainingSessions = sessions.filter((entry) => entry.token !== token);
  sessions.length = 0;
  sessions.push(...remainingSessions);

  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "auth_logout",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: { removed: originalLength - sessions.length },
  });

  return res.json({
    success: true,
    meta: {
      version: API_VERSION,
    },
  });
});

app.get("/api/cart", (req, res) => {
  const request = withRequestMetrics(req);

  if (!CART_FEATURE_ENABLED) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "cart_read",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 503,
      latencyMs,
    });
    return sendError(
      res,
      503,
      "CART_DISABLED",
      "Mini cart is temporarily unavailable.",
      "dependency",
    );
  }

  const payload = buildCartPayload();
  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "cart_read",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: { returned: payload.cart.items.length },
  });

  return res.json(payload);
});

app.post("/api/cart/items", (req, res) => {
  const request = withRequestMetrics(req);

  if (!CART_FEATURE_ENABLED) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "cart_add",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 503,
      latencyMs,
    });
    return sendError(
      res,
      503,
      "CART_DISABLED",
      "Mini cart is temporarily unavailable.",
      "dependency",
    );
  }

  const productId = toInt(req.body?.productId);
  const quantity = req.body?.quantity === undefined ? 1 : toInt(req.body?.quantity);

  if (productId === null || quantity === null || quantity < 1) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "cart_add",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 400,
      latencyMs,
      details: { reason: "invalid_input" },
    });
    return sendError(
      res,
      400,
      "INVALID_CART_INPUT",
      "productId and quantity must be positive integers.",
      "validation",
      { fields: ["productId", "quantity"] },
    );
  }

  const product = getProductById(productId);
  if (!product) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "cart_add",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 404,
      latencyMs,
      details: { reason: "product_not_found", productId },
    });
    return sendError(res, 404, "PRODUCT_NOT_FOUND", "Product does not exist.", "validation");
  }

  const existing = cartItems.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity = Math.min(MAX_CART_QUANTITY, existing.quantity + quantity);
  } else {
    cartItems.push({
      productId,
      quantity: Math.min(MAX_CART_QUANTITY, quantity),
    });
  }

  const payload = buildCartPayload();
  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "cart_add",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: { productId, quantity, totalQuantity: payload.cart.summary.totalQuantity },
  });

  return res.json(payload);
});

app.patch("/api/cart/items/:itemId", (req, res) => {
  const request = withRequestMetrics(req);

  if (!CART_FEATURE_ENABLED) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "cart_update",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 503,
      latencyMs,
    });
    return sendError(
      res,
      503,
      "CART_DISABLED",
      "Mini cart is temporarily unavailable.",
      "dependency",
    );
  }

  const itemId = toInt(req.params.itemId);
  const quantity = toInt(req.body?.quantity);

  if (itemId === null || quantity === null || quantity < 1) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "cart_update",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 400,
      latencyMs,
      details: { reason: "invalid_input" },
    });
    return sendError(
      res,
      400,
      "INVALID_CART_INPUT",
      "itemId and quantity must be positive integers.",
      "validation",
      { fields: ["itemId", "quantity"] },
    );
  }

  const existing = cartItems.find((item) => item.productId === itemId);
  if (!existing) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "cart_update",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 404,
      latencyMs,
      details: { reason: "item_not_found", itemId },
    });
    return sendError(res, 404, "CART_ITEM_NOT_FOUND", "Cart item not found.", "validation");
  }

  existing.quantity = Math.min(MAX_CART_QUANTITY, quantity);

  const payload = buildCartPayload();
  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "cart_update",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: { itemId, quantity: existing.quantity },
  });

  return res.json(payload);
});

app.delete("/api/cart/items/:itemId", (req, res) => {
  const request = withRequestMetrics(req);

  if (!CART_FEATURE_ENABLED) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "cart_remove",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 503,
      latencyMs,
    });
    return sendError(
      res,
      503,
      "CART_DISABLED",
      "Mini cart is temporarily unavailable.",
      "dependency",
    );
  }

  const itemId = toInt(req.params.itemId);

  if (itemId === null) {
    const latencyMs = Date.now() - request.startTime;
    sendApiLog({
      event: "cart_remove",
      correlationId: request.correlationId,
      path: request.path,
      statusCode: 400,
      latencyMs,
      details: { reason: "invalid_item_id" },
    });
    return sendError(
      res,
      400,
      "INVALID_CART_INPUT",
      "itemId must be a positive integer.",
      "validation",
      { fields: ["itemId"] },
    );
  }

  cartItems = cartItems.filter((item) => item.productId !== itemId);

  const payload = buildCartPayload();
  const latencyMs = Date.now() - request.startTime;
  sendApiLog({
    event: "cart_remove",
    correlationId: request.correlationId,
    path: request.path,
    statusCode: 200,
    latencyMs,
    details: { itemId, remaining: payload.cart.summary.totalQuantity },
  });

  return res.json(payload);
});

app.listen(PORT, () => {
  console.log(`Catalog API listening on http://localhost:${PORT}`);
});
