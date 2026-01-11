export function formatCurrency(amount: number, currency: string = 'TND'): string {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(amount);
}

export function formatPrice(price?: number | null): string {
  if (price === undefined || price === null) return 'N/A';
  return `${price.toFixed(3)} DT`;
}

export function formatPercentage(value?: number | null): string {
  if (value === undefined || value === null) return '0%';
  return `${value}%`;
}
