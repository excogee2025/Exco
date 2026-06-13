export const ROLES = ["USER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const BUNDLE_CATEGORIES = [
  "DAILY",
  "WEEKLY",
  "MONTHLY",
  "UNLIMITED",
  "SOCIAL",
] as const;
export type BundleCategory = (typeof BUNDLE_CATEGORIES)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["WALLET", "CARD", "MOMO"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const TRANSACTION_TYPES = ["TOPUP", "PURCHASE", "REFUND"] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const TRANSACTION_STATUSES = ["SUCCESS", "PENDING", "FAILED"] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];
