import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { customers, expenses, InsertUser, products, saleItems, sales, stores, users } from "../drizzle/schema";
import type { Customer, Expense, Product, Sale, StoreProfile, StoreSnapshot } from "../shared/types";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch {
      console.warn("[Database] Failed to connect");
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  values.lastSignedIn ??= new Date();
  updateSet.lastSignedIn ??= new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

const asDate = (value: string | Date | undefined) => (value ? new Date(value) : new Date());

export async function pullStore(ownerKey: string): Promise<StoreSnapshot | null> {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const storeRows = await db.select().from(stores).where(eq(stores.ownerKey, ownerKey)).limit(1);
  const store = storeRows[0];
  if (!store) return null;
  const [productRows, customerRows, saleRows, itemRows, expenseRows] = await Promise.all([
    db.select().from(products).where(eq(products.storeId, store.id)),
    db.select().from(customers).where(eq(customers.storeId, store.id)),
    db.select().from(sales).where(eq(sales.storeId, store.id)),
    db.select().from(saleItems).where(eq(saleItems.storeId, store.id)),
    db.select().from(expenses).where(eq(expenses.storeId, store.id)),
  ]);
  const saleItemMap = new Map<string, Sale["items"]>();
  for (const item of itemRows) {
    const items = saleItemMap.get(item.saleId) ?? [];
    items.push({ id: item.id, productId: item.productId, productName: item.productName, quantity: item.quantity, unitPrice: item.unitPrice, lineTotal: item.lineTotal });
    saleItemMap.set(item.saleId, items);
  }
  const storeProfile: StoreProfile = {
    id: store.id,
    ownerKey: store.ownerKey,
    name: store.name,
    sellerName: store.sellerName,
    currency: "XOF",
    premium: Boolean(store.premium),
    verified: Boolean(store.verified),
    trustScore: store.trustScore,
    createdAt: store.createdAt.toISOString(),
    updatedAt: store.updatedAt.toISOString(),
  };
  return {
    ownerKey,
    store: storeProfile,
    products: productRows.map((item): Product => ({ id: item.id, name: item.name, category: item.category, price: item.price, stock: item.stock, lowStockThreshold: item.lowStockThreshold, photoUri: item.photoUri ?? undefined, createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString() })),
    customers: customerRows.map((item): Customer => ({ id: item.id, name: item.name, phone: item.phone, totalPaid: item.totalPaid, totalDue: item.totalDue, createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString() })),
    sales: saleRows.map((item): Sale => ({ id: item.id, customerId: item.customerId ?? undefined, customerName: item.customerName ?? undefined, paymentMethod: item.paymentMethod, total: item.total, amountPaid: item.amountPaid, createdAt: item.createdAt.toISOString(), items: saleItemMap.get(item.id) ?? [] })),
    expenses: expenseRows.map((item): Expense => ({ id: item.id, label: item.label, amount: item.amount, createdAt: item.createdAt.toISOString() })),
    updatedAt: store.updatedAt.toISOString(),
  };
}

export async function saveStoreSnapshot(snapshot: StoreSnapshot): Promise<StoreSnapshot> {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const store = snapshot.store;
  const updatedAt = asDate(snapshot.updatedAt);
  await db.transaction(async (tx) => {
    await tx.insert(stores).values({ id: store.id, ownerKey: snapshot.ownerKey, name: store.name, sellerName: store.sellerName, currency: "XOF", premium: store.premium ? 1 : 0, verified: store.verified ? 1 : 0, trustScore: store.trustScore, createdAt: asDate(store.createdAt), updatedAt }).onDuplicateKeyUpdate({ set: { ownerKey: snapshot.ownerKey, name: store.name, sellerName: store.sellerName, premium: store.premium ? 1 : 0, verified: store.verified ? 1 : 0, trustScore: store.trustScore, updatedAt } });
    await tx.delete(saleItems).where(eq(saleItems.storeId, store.id));
    await tx.delete(sales).where(eq(sales.storeId, store.id));
    await tx.delete(expenses).where(eq(expenses.storeId, store.id));
    await tx.delete(customers).where(eq(customers.storeId, store.id));
    await tx.delete(products).where(eq(products.storeId, store.id));
    if (snapshot.products.length) await tx.insert(products).values(snapshot.products.map((item) => ({ id: item.id, storeId: store.id, name: item.name, category: item.category, price: item.price, stock: item.stock, lowStockThreshold: item.lowStockThreshold, photoUri: item.photoUri ?? null, createdAt: asDate(item.createdAt), updatedAt: asDate(item.updatedAt) })));
    if (snapshot.customers.length) await tx.insert(customers).values(snapshot.customers.map((item) => ({ id: item.id, storeId: store.id, name: item.name, phone: item.phone, totalPaid: item.totalPaid, totalDue: item.totalDue, createdAt: asDate(item.createdAt), updatedAt: asDate(item.updatedAt) })));
    if (snapshot.sales.length) {
      await tx.insert(sales).values(snapshot.sales.map((item) => ({ id: item.id, storeId: store.id, customerId: item.customerId ?? null, customerName: item.customerName ?? null, paymentMethod: item.paymentMethod, total: item.total, amountPaid: item.amountPaid, createdAt: asDate(item.createdAt) })));
      const items = snapshot.sales.flatMap((sale) => sale.items.map((item) => ({ id: item.id, storeId: store.id, saleId: sale.id, productId: item.productId, productName: item.productName, quantity: item.quantity, unitPrice: item.unitPrice, lineTotal: item.lineTotal })));
      if (items.length) await tx.insert(saleItems).values(items);
    }
    if (snapshot.expenses.length) await tx.insert(expenses).values(snapshot.expenses.map((item) => ({ id: item.id, storeId: store.id, label: item.label, amount: item.amount, createdAt: asDate(item.createdAt) })));
  });
  return (await pullStore(snapshot.ownerKey)) ?? snapshot;
}
