import { CurrencyCode } from '../types';
import { SUPPORTED_CURRENCIES } from '../data/mockData';

export function formatUGX(amount: number): string {
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX',
    maximumFractionDigits: 0,
  }).format(amount).replace('USh', 'UGX');
}

export function formatCurrency(
  amountUGX: number,
  targetCurrency: CurrencyCode = 'USD'
): string {
  const currency = SUPPORTED_CURRENCIES.find((c) => c.code === targetCurrency);
  if (!currency) return formatUGX(amountUGX);

  const converted = amountUGX / currency.rateToUGX;

  if (targetCurrency === 'UGX') {
    return formatUGX(amountUGX);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: targetCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(converted);
}

export function convertFromCurrencyToUGX(
  amount: number,
  fromCurrency: CurrencyCode
): number {
  const currency = SUPPORTED_CURRENCIES.find((c) => c.code === fromCurrency);
  if (!currency) return amount;
  return Math.round(amount * currency.rateToUGX);
}

export function convertUGXToCurrency(
  amountUGX: number,
  toCurrency: CurrencyCode
): number {
  const currency = SUPPORTED_CURRENCIES.find((c) => c.code === toCurrency);
  if (!currency) return amountUGX;
  return Number((amountUGX / currency.rateToUGX).toFixed(2));
}

export function formatDate(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
