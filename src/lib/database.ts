import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { productsBySlug } from "@/data/catalog";
import type { Cart, InventoryRecord, NewsletterSignup, Order } from "@/types/store";
import { hashPassword } from "@/lib/passwords";

const storageDir = path.join(process.cwd(), "storage");
const databasePath = path.join(storageDir, "kinetic.sqlite");
const legacyCartFile = path.join(storageDir, "cart.json");
const legacyOrdersFile = path.join(storageDir, "orders.json");
const legacyNewsletterFile = path.join(storageDir, "newsletter.json");
const legacyInventoryFile = path.join(storageDir, "inventory.json");

let database: DatabaseSync | null = null;

const inventorySeedOverrides: Record<string, number> = {
  "aura-compression-set": 8,
  "vortex-windbreaker": 6,
  "apex-5-shorts": 14,
  "zenith-core-leggings": 11,
  "vortex-sculpt-tight": 7,
  "aero-sprint-trainer": 10,
  "kinetic-1-runner": 6,
  "vortex-pro-mesh-tank": 12,
  "tech-grip-socks": 26,
  "kinetic-headband": 18,
  "ion-steel-bottle": 15,
};

function nowIso() {
  return new Date().toISOString();
}

function readLegacyJson<T>(filePath: string, fallback: T) {
  if (!existsSync(filePath)) {
    return fallback;
  }

  try {
    const content = readFileSync(filePath, "utf8");
    return JSON.parse(content) as T;
  } catch {
    return fallback;
  }
}

function getCount(db: DatabaseSync, tableName: string) {
  const row = db.prepare(`SELECT COUNT(*) AS total FROM ${tableName}`).get() as { total: number } | undefined;
  return row?.total ?? 0;
}

function initializeSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      username TEXT UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      email_verified_at TEXT,
      body_height_cm REAL,
      body_chest_cm REAL,
      body_waist_cm REAL,
      fit_preference TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS carts (
      token TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      cart_token TEXT NOT NULL REFERENCES carts(token) ON DELETE CASCADE,
      product_slug TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inventory (
      product_slug TEXT PRIMARY KEY,
      stock INTEGER NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_signups (
      email TEXT PRIMARY KEY,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      access_token TEXT NOT NULL,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      payment_provider TEXT NOT NULL,
      payment_reference TEXT,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      country TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping REAL NOT NULL,
      taxes REAL NOT NULL,
      total REAL NOT NULL,
      item_count INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_slug TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      unit_price REAL NOT NULL,
      line_total REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS checkout_sessions (
      id TEXT PRIMARY KEY,
      stripe_session_id TEXT UNIQUE,
      cart_token TEXT,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      customer_json TEXT NOT NULL,
      cart_json TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping REAL NOT NULL,
      taxes REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS email_events (
      id TEXT PRIMARY KEY,
      recipient TEXT NOT NULL,
      kind TEXT NOT NULL,
      subject TEXT NOT NULL,
      provider TEXT NOT NULL,
      status TEXT NOT NULL,
      external_id TEXT,
      payload_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS try_on_jobs (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      product_slug TEXT NOT NULL,
      provider TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      completed_at TEXT,
      generated_image_url TEXT,
      response_json TEXT,
      error TEXT
    );
  `);
}

function seedAdminUser(db: DatabaseSync) {
  const existingAdmin = db
    .prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
    .get() as { id: string } | undefined;

  if (existingAdmin) {
    return;
  }

  const createdAt = nowIso();
  db.prepare(`
    INSERT INTO users (id, email, username, name, password_hash, role, created_at, updated_at, email_verified_at)
    VALUES (?, ?, ?, ?, ?, 'admin', ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    process.env.KINETIC_ADMIN_EMAIL ?? "admin@kinetic.local",
    process.env.KINETIC_ADMIN_USERNAME ?? "admin",
    "Kinetic Admin",
    hashPassword(process.env.KINETIC_ADMIN_PASSWORD ?? "kinetic-admin"),
    createdAt,
    createdAt,
    createdAt,
  );
}

function seedInventory(db: DatabaseSync) {
  if (getCount(db, "inventory") > 0) {
    return;
  }

  const legacyInventory = readLegacyJson<InventoryRecord[]>(legacyInventoryFile, []);
  const legacyMap = new Map(legacyInventory.map((record) => [record.productSlug, record]));
  const insert = db.prepare("INSERT INTO inventory (product_slug, stock, updated_at) VALUES (?, ?, ?)");

  for (const productSlug of Object.keys(productsBySlug)) {
    const legacy = legacyMap.get(productSlug);
    insert.run(
      productSlug,
      legacy?.stock ?? inventorySeedOverrides[productSlug] ?? 10,
      legacy?.updatedAt ?? "2026-04-03T00:00:00.000Z",
    );
  }
}

function seedNewsletter(db: DatabaseSync) {
  if (getCount(db, "newsletter_signups") > 0) {
    return;
  }

  const legacySignups = readLegacyJson<NewsletterSignup[]>(legacyNewsletterFile, []);
  const insert = db.prepare("INSERT OR IGNORE INTO newsletter_signups (email, created_at) VALUES (?, ?)");

  for (const signup of legacySignups) {
    insert.run(signup.email.toLowerCase(), signup.createdAt);
  }
}

function seedOrders(db: DatabaseSync) {
  if (getCount(db, "orders") > 0) {
    return;
  }

  const legacyOrders = readLegacyJson<Order[]>(legacyOrdersFile, []);
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      id, access_token, user_id, created_at, status, payment_status, payment_provider, payment_reference,
      customer_name, customer_email, address, city, country, postal_code, subtotal, shipping, taxes, total, item_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (id, order_id, product_slug, quantity, size, color, unit_price, line_total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const order of legacyOrders) {
    insertOrder.run(
      order.id,
      order.accessToken ?? crypto.randomUUID(),
      order.userId ?? null,
      order.createdAt,
      order.status,
      order.paymentStatus ?? "paid",
      order.paymentProvider ?? "local",
      order.paymentReference ?? null,
      order.customer.name,
      order.customer.email.toLowerCase(),
      order.customer.address,
      order.customer.city,
      order.customer.country,
      order.customer.postalCode,
      order.summary.subtotal,
      order.summary.shipping,
      order.summary.taxes,
      order.summary.total,
      order.summary.itemCount,
    );

    for (const item of order.summary.items) {
      insertOrderItem.run(
        item.id,
        order.id,
        item.productSlug,
        item.quantity,
        item.size,
        item.color,
        item.product.price,
        item.lineTotal,
      );
    }
  }
}

function seedLegacyCart(db: DatabaseSync) {
  if (getCount(db, "carts") > 0 || getCount(db, "cart_items") > 0) {
    return;
  }

  const legacyCart = readLegacyJson<Cart>(legacyCartFile, { items: [] });
  if (!legacyCart.items.length) {
    return;
  }

  const token = "legacy-demo-cart";
  const createdAt = nowIso();
  db.prepare("INSERT INTO carts (token, created_at, updated_at) VALUES (?, ?, ?)").run(token, createdAt, createdAt);

  const insertItem = db.prepare(`
    INSERT INTO cart_items (id, cart_token, product_slug, quantity, size, color, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const item of legacyCart.items) {
    insertItem.run(
      item.id,
      token,
      item.productSlug,
      item.quantity,
      item.size,
      item.color,
      createdAt,
      createdAt,
    );
  }
}

function initializeData(db: DatabaseSync) {
  seedAdminUser(db);
  seedInventory(db);
  seedNewsletter(db);
  seedOrders(db);
  seedLegacyCart(db);
}

export function getDatabase() {
  if (database) {
    return database;
  }

  mkdirSync(storageDir, { recursive: true });
  database = new DatabaseSync(databasePath);
  initializeSchema(database);
  initializeData(database);
  return database;
}

export function runInTransaction<T>(callback: (db: DatabaseSync) => T) {
  const db = getDatabase();

  db.exec("BEGIN IMMEDIATE");
  try {
    const result = callback(db);
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function mapOrderRows(rows: Array<{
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
}>): Order[] {
  if (!rows.length) {
    return [];
  }

  const db = getDatabase();
  const itemQuery = db.prepare(`
    SELECT id, order_id, product_slug, quantity, size, color, unit_price, line_total
    FROM order_items
    WHERE order_id = ?
    ORDER BY rowid ASC
  `);

  return rows.map((row) => {
    const items = (itemQuery.all(row.id) as Array<{
      id: string;
      order_id: string;
      product_slug: string;
      quantity: number;
      size: string;
      color: string;
      unit_price: number;
      line_total: number;
    }>).map((item) => {
      const product = productsBySlug[item.product_slug];

      if (!product) {
        throw new Error(`Missing product ${item.product_slug} referenced by order ${row.id}`);
      }

      return {
        id: item.id,
        productSlug: item.product_slug,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        lineTotal: item.line_total,
        product,
      };
    });

    return {
      id: row.id,
      accessToken: row.access_token,
      userId: row.user_id,
      createdAt: row.created_at,
      status: row.status as Order["status"],
      paymentStatus: row.payment_status as Order["paymentStatus"],
      paymentProvider: row.payment_provider as Order["paymentProvider"],
      paymentReference: row.payment_reference,
      customer: {
        name: row.customer_name,
        email: row.customer_email,
        address: row.address,
        city: row.city,
        country: row.country,
        postalCode: row.postal_code,
      },
      summary: {
        items,
        subtotal: row.subtotal,
        shipping: row.shipping,
        taxes: row.taxes,
        total: row.total,
        itemCount: row.item_count,
      },
    };
  });
}
