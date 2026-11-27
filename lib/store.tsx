import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Customer, Expense, PaymentMethod, Product, Sale, SaleItem, StoreSnapshot } from "@/shared/types";
import { trpc } from "@/lib/trpc";

const STORAGE_KEY = "africa-store:snapshot:v1";
const nowIso = () => new Date().toISOString();
const id = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const seedState = (): StoreSnapshot => {
  const now = nowIso();
  const ownerKey = id("owner");
  const storeId = id("store");
  const products: Product[] = [
    { id: id("prod"), name: "Café Touba", category: "Épicerie", price: 2500, stock: 18, lowStockThreshold: 4, createdAt: now, updatedAt: now },
    { id: id("prod"), name: "Lait caillé", category: "Frais", price: 1500, stock: 7, lowStockThreshold: 3, createdAt: now, updatedAt: now },
    { id: id("prod"), name: "Baguette", category: "Boulangerie", price: 500, stock: 3, lowStockThreshold: 5, createdAt: now, updatedAt: now },
    { id: id("prod"), name: "Sucre 1 kg", category: "Épicerie", price: 900, stock: 24, lowStockThreshold: 5, createdAt: now, updatedAt: now },
  ];
  const customers: Customer[] = [
    { id: id("customer"), name: "Fatou Ndiaye", phone: "+221770000000", totalPaid: 8000, totalDue: 4000, createdAt: now, updatedAt: now },
    { id: id("customer"), name: "Mamadou Ba", phone: "+221760000000", totalPaid: 3500, totalDue: 0, createdAt: now, updatedAt: now },
  ];
  const sales: Sale[] = [
    { id: id("sale"), customerName: "Mamadou Ba", customerId: customers[1].id, paymentMethod: "cash", total: 8500, amountPaid: 8500, createdAt: now, items: [{ id: id("item"), productId: products[0].id, productName: products[0].name, quantity: 2, unitPrice: 2500, lineTotal: 5000 }, { id: id("item"), productId: products[1].id, productName: products[1].name, quantity: 1, unitPrice: 1500, lineTotal: 1500 }, { id: id("item"), productId: products[2].id, productName: products[2].name, quantity: 4, unitPrice: 500, lineTotal: 2000 }] },
    { id: id("sale"), customerName: "Fatou Ndiaye", customerId: customers[0].id, paymentMethod: "credit", total: 8000, amountPaid: 4000, createdAt: now, items: [{ id: id("item"), productId: products[3].id, productName: products[3].name, quantity: 4, unitPrice: 900, lineTotal: 3600 }, { id: id("item"), productId: products[0].id, productName: products[0].name, quantity: 2, unitPrice: 2200, lineTotal: 4400 }] },
  ];
  const expenses: Expense[] = [{ id: id("expense"), label: "Transport fournisseur", amount: 3500, createdAt: now }, { id: id("expense"), label: "Sachets et emballage", amount: 1000, createdAt: now }];
  return { ownerKey, store: { id: storeId, ownerKey, name: "Boutique Locale", sellerName: "Amadou", currency: "XOF", premium: false, verified: false, trustScore: 72, createdAt: now, updatedAt: now }, products, customers, sales, expenses, updatedAt: now };
};

type ProductInput = Pick<Product, "name" | "category" | "price" | "stock" | "lowStockThreshold"> & { photoUri?: string };
type CustomerInput = Pick<Customer, "name" | "phone">;
type CartLine = { productId: string; quantity: number };

export type StoreContextValue = {
  state: StoreSnapshot;
  ready: boolean;
  syncStatus: "loading" | "synced" | "pending" | "offline";
  updateStore: (fields: Partial<Pick<StoreSnapshot["store"], "name" | "sellerName">>) => void;
  addProduct: (input: ProductInput) => void;
  updateProduct: (productId: string, input: ProductInput) => void;
  addCustomer: (input: CustomerInput) => void;
  recordSale: (input: { lines: CartLine[]; paymentMethod: PaymentMethod; customerId?: string; amountPaid?: number }) => Promise<Sale | null>;
  addExpense: (label: string, amount: number) => void;
  recordPayment: (customerId: string, amount: number) => void;
  syncNow: () => Promise<void>;
  setIntegrationFlag: (flag: "premium" | "verified") => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreSnapshot>(seedState);
  const [ready, setReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<StoreContextValue["syncStatus"]>("loading");
  const syncMutation = trpc.sync.snapshot.useMutation();
  const pullQuery = trpc.sync.pull.useQuery(
    { ownerKey: state.ownerKey },
    { enabled: ready, retry: false, staleTime: Infinity },
  );

  const persistAndSync = useCallback(async (next: StoreSnapshot) => {
    setState(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSyncStatus("pending");
    try {
      const remote = await syncMutation.mutateAsync(next);
      if (remote) {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
        setState(remote);
      }
      setSyncStatus("synced");
    } catch {
      setSyncStatus("offline");
    }
  }, [syncMutation]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const local = raw ? (JSON.parse(raw) as StoreSnapshot) : seedState();
      if (cancelled) return;
      setState(local);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!ready || pullQuery.isPending || pullQuery.isError || pullQuery.data === undefined) return;
    let cancelled = false;
    (async () => {
      try {
        if (pullQuery.data && new Date(pullQuery.data.updatedAt).getTime() > new Date(state.updatedAt).getTime()) {
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(pullQuery.data));
          if (!cancelled) setState(pullQuery.data);
        } else if (!pullQuery.data) {
          await syncMutation.mutateAsync(state);
        }
        if (!cancelled) setSyncStatus("synced");
      } catch {
        if (!cancelled) setSyncStatus("offline");
      }
    })();
    return () => { cancelled = true; };
  }, [pullQuery.data, pullQuery.isError, pullQuery.isPending, ready, state, syncMutation]);

  const updateStore = useCallback((fields: Partial<Pick<StoreSnapshot["store"], "name" | "sellerName">>) => {
    const next = { ...state, store: { ...state.store, ...fields, updatedAt: nowIso() }, updatedAt: nowIso() };
    void persistAndSync(next);
  }, [persistAndSync, state]);

  const addProduct = useCallback((input: ProductInput) => {
    const timestamp = nowIso();
    const nextProduct: Product = { ...input, id: id("prod"), createdAt: timestamp, updatedAt: timestamp };
    void persistAndSync({ ...state, products: [nextProduct, ...state.products], updatedAt: timestamp });
  }, [persistAndSync, state]);

  const updateProduct = useCallback((productId: string, input: ProductInput) => {
    const timestamp = nowIso();
    void persistAndSync({ ...state, products: state.products.map((product) => product.id === productId ? { ...product, ...input, updatedAt: timestamp } : product), updatedAt: timestamp });
  }, [persistAndSync, state]);

  const addCustomer = useCallback((input: CustomerInput) => {
    const timestamp = nowIso();
    const customer: Customer = { ...input, id: id("customer"), totalPaid: 0, totalDue: 0, createdAt: timestamp, updatedAt: timestamp };
    void persistAndSync({ ...state, customers: [customer, ...state.customers], updatedAt: timestamp });
  }, [persistAndSync, state]);

  const recordSale = useCallback(async ({ lines, paymentMethod, customerId, amountPaid }: { lines: CartLine[]; paymentMethod: PaymentMethod; customerId?: string; amountPaid?: number }) => {
    const timestamp = nowIso();
    const saleItems: SaleItem[] = lines.map((line) => {
      const product = state.products.find((item) => item.id === line.productId);
      if (!product) throw new Error("Produit introuvable");
      return { id: id("item"), productId: product.id, productName: product.name, quantity: line.quantity, unitPrice: product.price, lineTotal: product.price * line.quantity };
    });
    const total = saleItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const paid = paymentMethod === "cash" ? total : Math.min(Math.max(amountPaid ?? 0, 0), total);
    const customer = state.customers.find((item) => item.id === customerId);
    const sale: Sale = { id: id("sale"), customerId, customerName: customer?.name, paymentMethod, total, amountPaid: paymentMethod === "whatsapp" ? 0 : paid, createdAt: timestamp, items: saleItems };
    if (paymentMethod === "whatsapp") return sale;
    const nextProducts = state.products.map((product) => {
      const line = lines.find((item) => item.productId === product.id);
      return line ? { ...product, stock: Math.max(0, product.stock - line.quantity), updatedAt: timestamp } : product;
    });
    const nextCustomers = customerId ? state.customers.map((item) => item.id === customerId ? { ...item, totalPaid: item.totalPaid + paid, totalDue: item.totalDue + total - paid, updatedAt: timestamp } : item) : state.customers;
    await persistAndSync({ ...state, products: nextProducts, customers: nextCustomers, sales: [sale, ...state.sales], updatedAt: timestamp });
    return sale;
  }, [persistAndSync, state]);

  const addExpense = useCallback((label: string, amount: number) => {
    const timestamp = nowIso();
    void persistAndSync({ ...state, expenses: [{ id: id("expense"), label, amount, createdAt: timestamp }, ...state.expenses], updatedAt: timestamp });
  }, [persistAndSync, state]);

  const recordPayment = useCallback((customerId: string, amount: number) => {
    const timestamp = nowIso();
    void persistAndSync({ ...state, customers: state.customers.map((customer) => customer.id === customerId ? { ...customer, totalPaid: customer.totalPaid + amount, totalDue: Math.max(0, customer.totalDue - amount), updatedAt: timestamp } : customer), updatedAt: timestamp });
  }, [persistAndSync, state]);

  const syncNow = useCallback(async () => {
    await persistAndSync(state);
  }, [persistAndSync, state]);

  const setIntegrationFlag = useCallback((flag: "premium" | "verified") => {
    const timestamp = nowIso();
    void persistAndSync({ ...state, store: { ...state.store, [flag]: true, trustScore: flag === "verified" ? Math.max(92, state.store.trustScore) : state.store.trustScore, updatedAt: timestamp }, updatedAt: timestamp });
  }, [persistAndSync, state]);

  const value = useMemo(() => ({ state, ready, syncStatus, updateStore, addProduct, updateProduct, addCustomer, recordSale, addExpense, recordPayment, syncNow, setIntegrationFlag }), [state, ready, syncStatus, updateStore, addProduct, updateProduct, addCustomer, recordSale, addExpense, recordPayment, syncNow, setIntegrationFlag]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}

export function getTodayMetrics(state: StoreSnapshot) {
  const today = new Date().toDateString();
  const sales = state.sales.filter((sale) => new Date(sale.createdAt).toDateString() === today && sale.paymentMethod !== "whatsapp");
  const expenses = state.expenses.filter((expense) => new Date(expense.createdAt).toDateString() === today);
  const revenue = sales.reduce((sum, sale) => sum + sale.amountPaid, 0);
  const gross = sales.reduce((sum, sale) => sum + sale.total, 0);
  const due = state.customers.reduce((sum, customer) => sum + customer.totalDue, 0);
  return { revenue, gross, expenses: expenses.reduce((sum, expense) => sum + expense.amount, 0), profit: revenue - expenses.reduce((sum, expense) => sum + expense.amount, 0), due, sales };
}
