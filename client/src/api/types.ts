export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "USER" | "ADMIN";
  walletBalance: number;
  createdAt: string;
}

export interface Network {
  id: string;
  name: string;
  slug: string;
  code?: string | null;
  color: string;
  logoText?: string | null;
  bundleCount?: number;
}

export interface Bundle {
  id: string;
  name: string;
  category: "DAILY" | "WEEKLY" | "MONTHLY" | "UNLIMITED" | "SOCIAL";
  dataAmountMb: number;
  validityDays: number;
  price: number;
  description?: string | null;
  isPopular: boolean;
  network: Network;
}

export interface OrderItem {
  id: string;
  bundleId: string;
  bundleName: string;
  networkName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  reference: string;
  recipientPhone: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  totalAmount: number;
  paymentMethod: "WALLET" | "CARD" | "MOMO";
  createdAt: string;
  items: OrderItem[];
  user?: { name: string; email: string };
}

export interface Transaction {
  id: string;
  reference: string;
  type: "TOPUP" | "PURCHASE" | "REFUND";
  amount: number;
  status: "SUCCESS" | "PENDING" | "FAILED";
  method: string;
  description?: string | null;
  balanceAfter: number;
  createdAt: string;
  user?: { name: string; email: string };
}

export interface AdminStats {
  userCount: number;
  orderCount: number;
  bundleCount: number;
  networkCount: number;
  revenue: number;
  ordersByStatus: { status: string; count: number }[];
  topBundles: { bundleName: string; networkName: string; sold: number }[];
  recentOrders: Order[];
}

export interface AdminUser extends User {
  isActive: boolean;
  _count: { orders: number };
}

export interface AdminNetwork extends Network {
  isActive: boolean;
  _count: { bundles: number };
}

export interface AdminBundle extends Omit<Bundle, "network"> {
  networkId: string;
  isActive: boolean;
  network: Network;
}
