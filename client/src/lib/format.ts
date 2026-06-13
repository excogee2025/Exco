export function formatCurrency(amount: number): string {
  return `₵${amount.toFixed(2)}`;
}

export function formatData(mb: number): string {
  if (mb === 0) return "Unlimited";
  if (mb >= 1024) {
    const gb = mb / 1024;
    return `${Number.isInteger(gb) ? gb : gb.toFixed(1)}GB`;
  }
  return `${mb}MB`;
}

export function formatValidity(days: number): string {
  if (days === 1) return "1 day";
  if (days === 7) return "1 week";
  if (days === 30) return "1 month";
  return `${days} days`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const statusStyles: Record<string, string> = {
  COMPLETED: "bg-green-100 text-green-700",
  SUCCESS: "bg-green-100 text-green-700",
  PROCESSING: "bg-blue-100 text-blue-700",
  PENDING: "bg-amber-100 text-amber-700",
  FAILED: "bg-red-100 text-red-700",
};

export function statusClass(status: string): string {
  return statusStyles[status] ?? "bg-slate-100 text-slate-700";
}

const categoryStyles: Record<string, string> = {
  DAILY: "bg-sky-100 text-sky-700",
  WEEKLY: "bg-violet-100 text-violet-700",
  MONTHLY: "bg-emerald-100 text-emerald-700",
  UNLIMITED: "bg-rose-100 text-rose-700",
  SOCIAL: "bg-orange-100 text-orange-700",
};

export function categoryClass(category: string): string {
  return categoryStyles[category] ?? "bg-slate-100 text-slate-700";
}
