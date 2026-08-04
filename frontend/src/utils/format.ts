export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value || 0);

export const formatNumber = (value: number): string => new Intl.NumberFormat('en-KE').format(value || 0);

export const formatDate = (value: string | Date): string =>
  new Date(value).toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' });

export const formatDateTime = (value: string | Date): string =>
  new Date(value).toLocaleString('en-KE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const formatShortDate = (value: string): string => {
  const d = new Date(value);
  return d.toLocaleDateString('en-KE', { month: 'short', day: 'numeric' });
};
