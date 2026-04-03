import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { productsBySlug } from "@/data/catalog";
import { getCurrentUser, getRequestSession } from "@/lib/auth";
import { getDatabase, mapOrderRows, runInTransaction } from "@/lib/database";
import type {
  AdminOverview,
  BodyProfile,
  CartItem,
  CartSummary,
  CheckoutInput,
  CustomerProfile,
  EmailDelivery,
  InventoryRecord,
  NewsletterSignup,
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
} from "@/types/store";

export const CART_COOKIE_NAME = "kinetic_cart";

type ViewerContext = {
  cartToken: string;
  userId: string | null;
  isAdmin: boolean;
  shouldSetCartCookie: boolean;
};

type CartRow = {
  id: string;
  product_slug: string;
  quantity: number;
  size: string;
  color: string;
};

type OrderRow = {
  id: string;
  access_token: string;
  user_id: string | null;
  created_at: string;
  status: string;
  payment_status: string;
  payment_provider: string;
  payment_reference: string | null;
  customer_name: string;
  customer_email: string;
  address: string;
  city: string;
  country: string;
  postal_code: string;
  subtotal: number;
  shipping: number;
  taxes: number;
  total: number;
  item_count: number;
};

function nowIso() {
  return new Date().toISOString();
}

function secureCookies() {
  return process.env.NODE_ENV === "production";
}

function parseCookieValue(cookieHeader: string, name: string) {
  const pair = cookieHeader
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${name}=`));

  if (!pair) {
    return null;
  }

  const [, value = ""] = pair.split("=");
  return decodeURIComponent(value);
}

function getCartRecord(token: string) {
  const db = getDatabase();
  return db.prepare("SELECT token, user_id FROM carts WHERE token = ? LIMIT 1").get(token) as
    | { token: string; user_id: string | null }
    | undefined;
}

function getUserCartToken(userId: string) {
  const db = getDatabase();
  const row = db.prepare("SELECT token FROM carts WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1").get(userId) as
    | { token: string }
    | undefined;
  return row?.token ?? null;
}

function ensureCartRecord(token: string, userId?: string | null) {
  const db = getDatabase();
  const existing = getCartRecord(token);

  if (!existing) {
    const createdAt = nowIso();
    db.prepare("INSERT INTO carts (token, user_id, created_at, updated_at) VALUES (?, ?, ?, ?)")
      .run(token, userId ?? null, createdAt, createdAt);
    return;
  }

  if (userId && existing.user_id !== userId) {
    db.prepare("UPDATE carts SET user_id = ?, updated_at = ? WHERE token = ?").run(userId, nowIso(), token);
  }
}

function getCartRows(cartToken: string) {
  const db = getDatabase();
  return db
    .prepare(`
      SELECT id, product_slug, quantity, size, color
      FROM cart_items
      WHERE cart_token = ?
      ORDER BY rowid DESC
    `)
    .all(cartToken) as CartRow[];
}

function getInventoryMap() {
  const db = getDatabase();
  const rows = db.prepare("SELECT product_slug, stock, updated_at FROM inventory").all() as Array<{
    product_slug: string;
    stock: number;
    updated_at: string;
  }>;

  return Object.fromEntries(
    rows.map((row) => [
      row.product_slug,
      {
        productSlug: row.product_slug,
        stock: row.stock,
        updatedAt: row.updated_at,
      } satisfies InventoryRecord,
    ]),
  );
}

function resolveCartProduct(productSlug: string) {
  const product = productsBySlug[productSlug];

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
}

function normalizeSize(productSlug: string, requestedSize?: string) {
  const product = resolveCartProduct(productSlug);
  const size = requestedSize ?? product.sizes[0] ?? "One Size";

  if (!product.sizes.includes(size)) {
    throw new Error(`Invalid size for ${product.name}`);
  }

  return size;
}

function normalizeColor(productSlug: string, requestedColor?: string) {
  const product = resolveCartProduct(productSlug);
  return requestedColor?.trim() || product.color;
}

function ensureStockAvailable(
  inventoryMap: Record<string, InventoryRecord>,
  productSlug: string,
  requestedQuantity: number,
) {
  const inventory = inventoryMap[productSlug];

  if (!inventory) {
    throw new Error("Inventory not found");
  }

  if (requestedQuantity > inventory.stock) {
    throw new Error(`Only ${inventory.stock} units available`);
  }
}

function getCartProductQuantity(items: CartItem[], productSlug: string, excludeItemId?: string) {
  return items.reduce((sum, item) => {
    if (item.productSlug !== productSlug || item.id === excludeItemId) {
      return sum;
    }

    return sum + item.quantity;
  }, 0);
}

function mapCartRows(rows: CartRow[]): CartItem[] {
  return rows.map((row) => ({
    id: row.id,
    productSlug: row.product_slug,
    quantity: row.quantity,
    size: row.size,
    color: row.color,
  }));
}

function touchCart(cartToken: string) {
  getDatabase().prepare("UPDATE carts SET updated_at = ? WHERE token = ?").run(nowIso(), cartToken);
}

function mergeGuestCartIntoUserCart(guestToken: string, userToken: string) {
  if (guestToken === userToken) {
    return;
  }

  runInTransaction((db) => {
    const sourceItems = db
      .prepare(`
        SELECT id, product_slug, quantity, size, color
        FROM cart_items
        WHERE cart_token = ?
      `)
      .all(guestToken) as CartRow[];

    for (const item of sourceItems) {
      const existing = db
        .prepare(`
          SELECT id, quantity
          FROM cart_items
          WHERE cart_token = ? AND product_slug = ? AND size = ? AND lower(color) = lower(?)
          LIMIT 1
        `)
        .get(userToken, item.product_slug, item.size, item.color) as { id: string; quantity: number } | undefined;

      if (existing) {
        db.prepare("UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?")
          .run(existing.quantity + item.quantity, nowIso(), existing.id);
      } else {
        db.prepare(`
          INSERT INTO cart_items (id, cart_token, product_slug, quantity, size, color, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(randomUUID(), userToken, item.product_slug, item.quantity, item.size, item.color, nowIso(), nowIso());
      }
    }

    db.prepare("DELETE FROM cart_items WHERE cart_token = ?").run(guestToken);
    db.prepare("DELETE FROM carts WHERE token = ?").run(guestToken);
  });
}

function resolveContext(options: { cartCookie: string | null; userId: string | null; isAdmin: boolean }) {
  const db = getDatabase();
  const { cartCookie, userId, isAdmin } = options;
  let cartToken = cartCookie;
  let shouldSetCartCookie = false;

  if (userId) {
    const userCartToken = getUserCartToken(userId);

    if (userCartToken) {
      if (cartCookie && cartCookie !== userCartToken && getCartRecord(cartCookie)) {
        mergeGuestCartIntoUserCart(cartCookie, userCartToken);
      }

      cartToken = userCartToken;
      shouldSetCartCookie = cartCookie !== userCartToken;
    } else if (cartCookie && getCartRecord(cartCookie)) {
      db.prepare("UPDATE carts SET user_id = ?, updated_at = ? WHERE token = ?").run(userId, nowIso(), cartCookie);
      cartToken = cartCookie;
    } else {
      cartToken = randomUUID();
      shouldSetCartCookie = true;
      ensureCartRecord(cartToken, userId);
    }
  } else if (cartCookie && getCartRecord(cartCookie)) {
    cartToken = cartCookie;
  } else {
    cartToken = cartCookie ?? randomUUID();
    shouldSetCartCookie = true;
  }

  return {
    cartToken,
    userId,
    isAdmin,
    shouldSetCartCookie,
  } satisfies ViewerContext;
}

export async function getServerStoreContext() {
  const [cookieStore, user] = await Promise.all([cookies(), getCurrentUser()]);

  return resolveContext({
    cartCookie: cookieStore.get(CART_COOKIE_NAME)?.value ?? null,
    userId: user?.id ?? null,
    isAdmin: user?.role === "admin",
  });
}

export function getRequestStoreContext(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const session = getRequestSession(request);

  return resolveContext({
    cartCookie: parseCookieValue(cookieHeader, CART_COOKIE_NAME),
    userId: session?.user.id ?? null,
    isAdmin: session?.user.role === "admin",
  });
}

export function attachCartCookie(response: NextResponse, context: ViewerContext) {
  if (!context.shouldSetCartCookie) {
    return response;
  }

  response.cookies.set({
    name: CART_COOKIE_NAME,
    value: context.cartToken,
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookies(),
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}

export function calculateSummary(items: CartItem[]): CartSummary {
  const lines = items
    .map((item) => {
      const product = productsBySlug[item.productSlug];
      if (!product) {
        return null;
      }

      return {
        ...item,
        product,
        lineTotal: product.price * item.quantity,
      };
    })
    .filter((item): item is CartSummary["items"][number] => item !== null);

  const subtotal = Number(lines.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
  const shipping = subtotal === 0 ? 0 : subtotal >= 250 ? 0 : 18;
  const taxes = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + shipping + taxes).toFixed(2));

  return {
    items: lines,
    subtotal,
    shipping,
    taxes,
    total,
    itemCount: lines.reduce((sum, item) => sum + item.quantity, 0),
  };
}

export async function getCartSummary(context?: ViewerContext) {
  const resolved = context ?? (await getServerStoreContext());
  const cartRows = getCartRows(resolved.cartToken);
  return calculateSummary(mapCartRows(cartRows));
}

export async function getInventoryRecords() {
  const db = getDatabase();
  const rows = db
    .prepare("SELECT product_slug, stock, updated_at FROM inventory ORDER BY product_slug ASC")
    .all() as Array<{ product_slug: string; stock: number; updated_at: string }>;

  return rows.map((row) => ({
    productSlug: row.product_slug,
    stock: row.stock,
    updatedAt: row.updated_at,
  }));
}

export async function getInventoryRecord(productSlug: string) {
  const db = getDatabase();
  const row = db
    .prepare("SELECT product_slug, stock, updated_at FROM inventory WHERE product_slug = ? LIMIT 1")
    .get(productSlug) as { product_slug: string; stock: number; updated_at: string } | undefined;

  if (!row) {
    return undefined;
  }

  return {
    productSlug: row.product_slug,
    stock: row.stock,
    updatedAt: row.updated_at,
  };
}

export async function updateInventoryRecord(productSlug: string, stock: number) {
  if (!productsBySlug[productSlug]) {
    throw new Error("Product not found");
  }

  const db = getDatabase();
  const target = await getInventoryRecord(productSlug);

  if (!target) {
    throw new Error("Inventory record not found");
  }

  db.prepare("UPDATE inventory SET stock = ?, updated_at = ? WHERE product_slug = ?").run(stock, nowIso(), productSlug);

  return {
    ...target,
    stock,
    updatedAt: nowIso(),
  };
}

export async function addCartItem(
  input: {
    productSlug: string;
    quantity?: number;
    size?: string;
    color?: string;
  },
  context?: ViewerContext,
) {
  const resolved = context ?? (await getServerStoreContext());
  ensureCartRecord(resolved.cartToken, resolved.userId);

  const product = resolveCartProduct(input.productSlug);
  const quantity = Math.max(1, input.quantity ?? 1);
  const size = normalizeSize(product.slug, input.size);
  const color = normalizeColor(product.slug, input.color);
  const items = mapCartRows(getCartRows(resolved.cartToken));
  const inventoryMap = getInventoryMap();
  const existing = items.find(
    (item) =>
      item.productSlug === input.productSlug &&
      item.size === size &&
      item.color.toLowerCase() === color.toLowerCase(),
  );
  const totalForProduct = getCartProductQuantity(items, product.slug);

  ensureStockAvailable(inventoryMap, product.slug, totalForProduct + quantity);

  const db = getDatabase();
  if (existing) {
    db.prepare("UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?")
      .run(existing.quantity + quantity, nowIso(), existing.id);
  } else {
    db.prepare(`
      INSERT INTO cart_items (id, cart_token, product_slug, quantity, size, color, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(randomUUID(), resolved.cartToken, product.slug, quantity, size, color, nowIso(), nowIso());
  }

  touchCart(resolved.cartToken);
  return getCartSummary(resolved);
}

export async function updateCartItem(itemId: string, quantity: number, context?: ViewerContext) {
  const resolved = context ?? (await getServerStoreContext());
  const items = mapCartRows(getCartRows(resolved.cartToken));
  const target = items.find((item) => item.id === itemId);

  if (!target) {
    throw new Error("Cart item not found");
  }

  if (quantity <= 0) {
    return removeCartItem(itemId, resolved);
  }

  const inventoryMap = getInventoryMap();
  const quantityOutsideTarget = getCartProductQuantity(items, target.productSlug, itemId);
  ensureStockAvailable(inventoryMap, target.productSlug, quantityOutsideTarget + quantity);

  getDatabase().prepare("UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?")
    .run(quantity, nowIso(), itemId);
  touchCart(resolved.cartToken);
  return getCartSummary(resolved);
}

export async function removeCartItem(itemId: string, context?: ViewerContext) {
  const resolved = context ?? (await getServerStoreContext());
  const result = getDatabase().prepare("DELETE FROM cart_items WHERE id = ? AND cart_token = ?").run(itemId, resolved.cartToken);

  if (!result.changes) {
    throw new Error("Cart item not found");
  }

  touchCart(resolved.cartToken);
  return getCartSummary(resolved);
}

export async function clearCart(context?: ViewerContext) {
  const resolved = context ?? (await getServerStoreContext());
  getDatabase().prepare("DELETE FROM cart_items WHERE cart_token = ?").run(resolved.cartToken);
  touchCart(resolved.cartToken);
  return calculateSummary([]);
}

function createOrderFromSummary(
  summary: CartSummary,
  customer: CheckoutInput,
  options: {
    userId?: string | null;
    paymentStatus: PaymentStatus;
    paymentProvider: PaymentProvider;
    paymentReference?: string | null;
    clearCartToken?: string | null;
  },
) {
  if (!summary.items.length) {
    throw new Error("Cart is empty");
  }

  const inventoryMap = getInventoryMap();
  const requestedByProduct = new Map<string, number>();

  for (const item of summary.items) {
    requestedByProduct.set(item.productSlug, (requestedByProduct.get(item.productSlug) ?? 0) + item.quantity);
  }

  for (const [productSlug, quantity] of requestedByProduct.entries()) {
    ensureStockAvailable(inventoryMap, productSlug, quantity);
  }

  return runInTransaction((db) => {
    for (const [productSlug, quantity] of requestedByProduct.entries()) {
      const inventory = inventoryMap[productSlug];
      db.prepare("UPDATE inventory SET stock = ?, updated_at = ? WHERE product_slug = ?")
        .run(Math.max(0, inventory.stock - quantity), nowIso(), productSlug);
    }

    const orderId = randomUUID().slice(0, 8).toUpperCase();
    const accessToken = randomUUID().replace(/-/g, "");
    const createdAt = nowIso();

    db.prepare(`
      INSERT INTO orders (
        id, access_token, user_id, created_at, status, payment_status, payment_provider, payment_reference,
        customer_name, customer_email, address, city, country, postal_code, subtotal, shipping, taxes, total, item_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId,
      accessToken,
      options.userId ?? null,
      createdAt,
      "confirmed",
      options.paymentStatus,
      options.paymentProvider,
      options.paymentReference ?? null,
      customer.name,
      customer.email.toLowerCase(),
      customer.address,
      customer.city,
      customer.country,
      customer.postalCode,
      summary.subtotal,
      summary.shipping,
      summary.taxes,
      summary.total,
      summary.itemCount,
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (id, order_id, product_slug, quantity, size, color, unit_price, line_total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of summary.items) {
      insertItem.run(
        item.id,
        orderId,
        item.productSlug,
        item.quantity,
        item.size,
        item.color,
        item.product.price,
        item.lineTotal,
      );
    }

    if (options.clearCartToken) {
      db.prepare("DELETE FROM cart_items WHERE cart_token = ?").run(options.clearCartToken);
      db.prepare("UPDATE carts SET updated_at = ? WHERE token = ?").run(nowIso(), options.clearCartToken);
    }

    return mapOrderRows([
      {
        id: orderId,
        access_token: accessToken,
        user_id: options.userId ?? null,
        created_at: createdAt,
        status: "confirmed",
        payment_status: options.paymentStatus,
        payment_provider: options.paymentProvider,
        payment_reference: options.paymentReference ?? null,
        customer_name: customer.name,
        customer_email: customer.email.toLowerCase(),
        address: customer.address,
        city: customer.city,
        country: customer.country,
        postal_code: customer.postalCode,
        subtotal: summary.subtotal,
        shipping: summary.shipping,
        taxes: summary.taxes,
        total: summary.total,
        item_count: summary.itemCount,
      },
    ])[0];
  });
}

export async function createOrder(
  customer: CheckoutInput,
  options?: {
    context?: ViewerContext;
    paymentStatus?: PaymentStatus;
    paymentProvider?: PaymentProvider;
    paymentReference?: string | null;
  },
) {
  const resolved = options?.context ?? (await getServerStoreContext());
  const summary = await getCartSummary(resolved);

  return createOrderFromSummary(summary, customer, {
    userId: resolved.userId,
    paymentStatus: options?.paymentStatus ?? "paid",
    paymentProvider: options?.paymentProvider ?? "local",
    paymentReference: options?.paymentReference ?? null,
    clearCartToken: resolved.cartToken,
  });
}

export async function createCheckoutDraft(customer: CheckoutInput, context?: ViewerContext) {
  const resolved = context ?? (await getServerStoreContext());
  const summary = await getCartSummary(resolved);

  if (!summary.items.length) {
    throw new Error("Cart is empty");
  }

  const draftId = randomUUID();
  getDatabase().prepare(`
    INSERT INTO checkout_sessions (
      id, stripe_session_id, cart_token, user_id, customer_json, cart_json,
      subtotal, shipping, taxes, total, status, created_at, completed_at
    ) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, NULL)
  `).run(
    draftId,
    resolved.cartToken,
    resolved.userId,
    JSON.stringify(customer),
    JSON.stringify(summary),
    summary.subtotal,
    summary.shipping,
    summary.taxes,
    summary.total,
    nowIso(),
  );

  return {
    id: draftId,
    customer,
    summary,
    cartToken: resolved.cartToken,
    userId: resolved.userId,
  };
}

export async function attachStripeSessionToCheckoutDraft(draftId: string, stripeSessionId: string) {
  getDatabase().prepare("UPDATE checkout_sessions SET stripe_session_id = ? WHERE id = ?").run(stripeSessionId, draftId);
}

export async function completeCheckoutDraftByStripeSession(stripeSessionId: string) {
  const db = getDatabase();
  const row = db
    .prepare(`
      SELECT id, stripe_session_id, cart_token, user_id, customer_json, cart_json, status
      FROM checkout_sessions
      WHERE stripe_session_id = ?
      LIMIT 1
    `)
    .get(stripeSessionId) as
    | {
        id: string;
        stripe_session_id: string;
        cart_token: string | null;
        user_id: string | null;
        customer_json: string;
        cart_json: string;
        status: string;
      }
    | undefined;

  if (!row) {
    throw new Error("Checkout session not found");
  }

  if (row.status === "completed") {
    const existingOrder = db
      .prepare("SELECT * FROM orders WHERE payment_reference = ? LIMIT 1")
      .get(stripeSessionId) as OrderRow | undefined;

    if (!existingOrder) {
      throw new Error("Completed checkout session is missing its order");
    }

    return mapOrderRows([existingOrder])[0];
  }

  const customer = JSON.parse(row.customer_json) as CheckoutInput;
  const summary = JSON.parse(row.cart_json) as CartSummary;
  const order = createOrderFromSummary(summary, customer, {
    userId: row.user_id,
    paymentStatus: "paid",
    paymentProvider: "stripe",
    paymentReference: stripeSessionId,
    clearCartToken: row.cart_token,
  });

  db.prepare("UPDATE checkout_sessions SET status = 'completed', completed_at = ? WHERE id = ?")
    .run(nowIso(), row.id);

  return order;
}

export async function listOrders(options?: { email?: string; limit?: number; userId?: string; admin?: boolean }) {
  const db = getDatabase();
  const filters: string[] = [];
  const values: Array<string | number> = [];

  if (options?.email) {
    filters.push("lower(customer_email) = lower(?)");
    values.push(options.email);
  }

  if (options?.userId && !options?.admin) {
    filters.push("user_id = ?");
    values.push(options.userId);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const limitClause = options?.limit ? "LIMIT ?" : "";

  if (options?.limit) {
    values.push(options.limit);
  }

  const rows = db
    .prepare(`
      SELECT *
      FROM orders
      ${whereClause}
      ORDER BY created_at DESC
      ${limitClause}
    `)
    .all(...values) as OrderRow[];

  return mapOrderRows(rows);
}

export async function getOrder(orderId: string) {
  const row = getDatabase()
    .prepare("SELECT * FROM orders WHERE upper(id) = upper(?) LIMIT 1")
    .get(orderId) as OrderRow | undefined;

  return row ? mapOrderRows([row])[0] : undefined;
}

export async function getOrderForViewer(
  orderId: string,
  options: { userId?: string | null; isAdmin?: boolean; accessToken?: string | null },
) {
  const order = await getOrder(orderId);

  if (!order) {
    return undefined;
  }

  if (options.isAdmin) {
    return order;
  }

  if (options.userId && order.userId === options.userId) {
    return order;
  }

  if (options.accessToken && order.accessToken === options.accessToken) {
    return order;
  }

  return undefined;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const db = getDatabase();
  const row = await getOrder(orderId);

  if (!row) {
    throw new Error("Order not found");
  }

  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, row.id);
  return {
    ...row,
    status,
  };
}

export async function addNewsletterSignup(email: string) {
  const db = getDatabase();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = db
    .prepare("SELECT email, created_at FROM newsletter_signups WHERE lower(email) = lower(?) LIMIT 1")
    .get(normalizedEmail) as { email: string; created_at: string } | undefined;

  if (existing) {
    return {
      created: false,
      signup: {
        email: existing.email,
        createdAt: existing.created_at,
      },
      total: (db.prepare("SELECT COUNT(*) AS total FROM newsletter_signups").get() as { total: number }).total,
    };
  }

  const createdAt = nowIso();
  db.prepare("INSERT INTO newsletter_signups (email, created_at) VALUES (?, ?)").run(normalizedEmail, createdAt);

  return {
    created: true,
    signup: {
      email: normalizedEmail,
      createdAt,
    },
    total: (db.prepare("SELECT COUNT(*) AS total FROM newsletter_signups").get() as { total: number }).total,
  };
}

export async function getNewsletterSignups(limit?: number) {
  const db = getDatabase();
  const rows = (typeof limit === "number"
    ? db.prepare("SELECT email, created_at FROM newsletter_signups ORDER BY created_at DESC LIMIT ?").all(limit)
    : db.prepare("SELECT email, created_at FROM newsletter_signups ORDER BY created_at DESC").all()) as Array<{
    email: string;
    created_at: string;
  }>;

  return rows.map((row) => ({
    email: row.email,
    createdAt: row.created_at,
  })) satisfies NewsletterSignup[];
}

export async function recordEmailDelivery(input: Omit<EmailDelivery, "id" | "createdAt"> & { payload?: unknown }) {
  const id = randomUUID();
  const createdAt = nowIso();
  getDatabase().prepare(`
    INSERT INTO email_events (id, recipient, kind, subject, provider, status, external_id, payload_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.recipient,
    input.kind,
    input.subject,
    input.provider,
    input.status,
    null,
    input.payload ? JSON.stringify(input.payload) : null,
    createdAt,
  );

  return {
    id,
    recipient: input.recipient,
    kind: input.kind,
    subject: input.subject,
    provider: input.provider,
    status: input.status,
    createdAt,
  } satisfies EmailDelivery;
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const db = getDatabase();
  const orders = await listOrders({ admin: true });
  const signups = await getNewsletterSignups();
  const inventory = await getInventoryRecords();
  const customerCount = (db.prepare("SELECT COUNT(*) AS total FROM users WHERE role = 'customer'").get() as {
    total: number;
  }).total;
  const emailDeliveries = (db.prepare("SELECT COUNT(*) AS total FROM email_events").get() as { total: number }).total;

  const revenue = Number(orders.reduce((sum, order) => sum + order.summary.total, 0).toFixed(2));
  const unitsSold = orders.reduce((sum, order) => sum + order.summary.itemCount, 0);

  const salesBySlug = new Map<string, { quantitySold: number; revenue: number }>();
  for (const order of orders) {
    for (const item of order.summary.items) {
      const current = salesBySlug.get(item.productSlug) ?? { quantitySold: 0, revenue: 0 };
      current.quantitySold += item.quantity;
      current.revenue = Number((current.revenue + item.lineTotal).toFixed(2));
      salesBySlug.set(item.productSlug, current);
    }
  }

  const topProducts = [...salesBySlug.entries()]
    .map(([productSlug, stats]) => ({
      productSlug,
      productName: productsBySlug[productSlug]?.name ?? productSlug,
      quantitySold: stats.quantitySold,
      revenue: stats.revenue,
    }))
    .sort((left, right) => right.quantitySold - left.quantitySold)
    .slice(0, 5);

  const lowStock = inventory
    .filter((record) => record.stock <= 5)
    .map((record) => ({
      ...record,
      productName: productsBySlug[record.productSlug]?.name ?? record.productSlug,
    }))
    .sort((left, right) => left.stock - right.stock);

  return {
    orderCount: orders.length,
    customerCount,
    newsletterSubscribers: signups.length,
    emailDeliveries,
    revenue,
    unitsSold,
    averageOrderValue: orders.length ? Number((revenue / orders.length).toFixed(2)) : 0,
    lowStock,
    topProducts,
    recentOrders: orders.slice(0, 5),
  };
}

export async function getCustomerProfile(userId: string): Promise<CustomerProfile | null> {
  const row = getDatabase()
    .prepare(`
      SELECT id, email, username, name, role, created_at, email_verified_at, body_height_cm, body_chest_cm, body_waist_cm, fit_preference
      FROM users
      WHERE id = ?
      LIMIT 1
    `)
    .get(userId) as
    | {
        id: string;
        email: string;
        username: string | null;
        name: string;
        role: "customer" | "admin";
        created_at: string;
        email_verified_at: string | null;
        body_height_cm: number | null;
        body_chest_cm: number | null;
        body_waist_cm: number | null;
        fit_preference: string | null;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    user: {
      id: row.id,
      email: row.email,
      username: row.username,
      name: row.name,
      role: row.role,
      createdAt: row.created_at,
      emailVerifiedAt: row.email_verified_at,
    },
    bodyProfile:
      row.body_height_cm && row.body_chest_cm
        ? {
            heightCm: row.body_height_cm,
            chestCm: row.body_chest_cm,
            waistCm: row.body_waist_cm ?? undefined,
            fitPreference: (row.fit_preference as BodyProfile["fitPreference"]) ?? "true-to-size",
          }
        : undefined,
  };
}

export async function updateCustomerProfile(
  userId: string,
  input: { name: string; bodyProfile?: BodyProfile },
) {
  getDatabase().prepare(`
    UPDATE users
    SET name = ?, body_height_cm = ?, body_chest_cm = ?, body_waist_cm = ?, fit_preference = ?, updated_at = ?
    WHERE id = ?
  `).run(
    input.name,
    input.bodyProfile?.heightCm ?? null,
    input.bodyProfile?.chestCm ?? null,
    input.bodyProfile?.waistCm ?? null,
    input.bodyProfile?.fitPreference ?? null,
    nowIso(),
    userId,
  );

  return getCustomerProfile(userId);
}
