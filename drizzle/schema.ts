import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const stores = mysqlTable("stores", {
  id: varchar("id", { length: 36 }).primaryKey(),
  ownerKey: varchar("ownerKey", { length: 128 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  sellerName: varchar("sellerName", { length: 120 }).notNull(),
  currency: varchar("currency", { length: 8 }).default("XOF").notNull(),
  premium: int("premium").default(0).notNull(),
  verified: int("verified").default(0).notNull(),
  trustScore: int("trustScore").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const products = mysqlTable("products", {
  id: varchar("id", { length: 36 }).primaryKey(),
  storeId: varchar("storeId", { length: 36 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  price: int("price").notNull(),
  stock: int("stock").notNull(),
  lowStockThreshold: int("lowStockThreshold").default(3).notNull(),
  photoUri: text("photoUri"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const customers = mysqlTable("customers", {
  id: varchar("id", { length: 36 }).primaryKey(),
  storeId: varchar("storeId", { length: 36 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 40 }).notNull(),
  totalPaid: int("totalPaid").default(0).notNull(),
  totalDue: int("totalDue").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const sales = mysqlTable("sales", {
  id: varchar("id", { length: 36 }).primaryKey(),
  storeId: varchar("storeId", { length: 36 }).notNull(),
  customerId: varchar("customerId", { length: 36 }),
  customerName: varchar("customerName", { length: 160 }),
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "credit", "whatsapp"]).notNull(),
  total: int("total").notNull(),
  amountPaid: int("amountPaid").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const saleItems = mysqlTable("sale_items", {
  id: varchar("id", { length: 36 }).primaryKey(),
  storeId: varchar("storeId", { length: 36 }).notNull(),
  saleId: varchar("saleId", { length: 36 }).notNull(),
  productId: varchar("productId", { length: 36 }).notNull(),
  productName: varchar("productName", { length: 160 }).notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: int("unitPrice").notNull(),
  lineTotal: int("lineTotal").notNull(),
});

export const expenses = mysqlTable("expenses", {
  id: varchar("id", { length: 36 }).primaryKey(),
  storeId: varchar("storeId", { length: 36 }).notNull(),
  label: varchar("label", { length: 160 }).notNull(),
  amount: int("amount").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
