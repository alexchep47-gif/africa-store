export * from "./_core/errors";

export type PaymentMethod = "cash" | "credit" | "whatsapp";

export type StoreProfile = {
  id: string;
  ownerKey: string;
  name: string;
  sellerName: string;
  currency: "XOF";
  premium: boolean;
  verified: boolean;
  trustScore: number;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  photoUri?: string;
  createdAt: string;
  updatedAt: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  totalPaid: number;
  totalDue: number;
  createdAt: string;
  updatedAt: string;
};

export type SaleItem = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type Sale = {
  id: string;
  customerId?: string;
  customerName?: string;
  paymentMethod: PaymentMethod;
  total: number;
  amountPaid: number;
  createdAt: string;
  items: SaleItem[];
};

export type Expense = {
  id: string;
  label: string;
  amount: number;
  createdAt: string;
};

export type StoreSnapshot = {
  ownerKey: string;
  store: StoreProfile;
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  expenses: Expense[];
  updatedAt: string;
};
