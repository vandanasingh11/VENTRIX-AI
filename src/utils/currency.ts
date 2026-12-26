export type SupportedCurrency = 'INR' | 'USD' | 'EUR' | 'GBP';

export const CURRENCY_SYMBOLS: Record<SupportedCurrency, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export function getCurrencyLocale(currency: string = 'INR'): string {
  switch ((currency || 'INR').toUpperCase()) {
    case 'INR':
      return 'en-IN';
    case 'GBP':
      return 'en-GB';
    case 'EUR':
      return 'de-DE';
    default:
      return 'en-US';
  }
}

/**
 * Formats a numeric value using proper Indian numbering (₹1,00,000) for INR
 * or locale-appropriate formatting for other supported currencies.
 */
export function formatCurrency(
  amount: number | string | null | undefined,
  currency: string = 'INR',
  options?: { maximumFractionDigits?: number; minimumFractionDigits?: number }
): string {
  const numeric = typeof amount === 'number' ? amount : parseCurrencyInput(String(amount ?? ''));
  if (numeric === null || !Number.isFinite(numeric)) {
    return `${CURRENCY_SYMBOLS[(currency || 'INR').toUpperCase() as SupportedCurrency] || '₹'}0`;
  }
  const code = (currency || 'INR').toUpperCase() as SupportedCurrency;
  const locale = getCurrencyLocale(code);
  const hasDecimals = Math.abs(numeric - Math.trunc(numeric)) > 0.001;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: options?.minimumFractionDigits ?? (hasDecimals ? 2 : 0),
      maximumFractionDigits: options?.maximumFractionDigits ?? (hasDecimals ? 2 : 0),
    }).format(numeric);
  } catch {
    const sym = CURRENCY_SYMBOLS[code] || `${code} `;
    return `${sym}${numeric.toLocaleString(locale)}`;
  }
}

/**
 * Parses flexible numeric strings like "₹1,00,000", "5000.50", "10,00,000", "50 Lakhs".
 * Returns null if invalid or empty.
 */
export function parseCurrencyInput(raw: string): number | null {
  if (!raw || !raw.trim()) return null;
  const cleaned = raw.trim().replace(/[₹$€£,\s]/g, '');
  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();
  const match = lower.match(/^(-?\d+(?:\.\d+)?)(cr|crore|crores|l|lakh|lakhs|m|million|k)?$/);
  if (!match) return null;

  const base = Number(match[1]);
  if (!Number.isFinite(base)) return null;

  const suffix = match[2];
  if (suffix === 'cr' || suffix === 'crore' || suffix === 'crores') return base * 10_000_000;
  if (suffix === 'l' || suffix === 'lakh' || suffix === 'lakhs') return base * 100_000;
  if (suffix === 'm' || suffix === 'million') return base * 1_000_000;
  if (suffix === 'k') return base * 1_000;
  return base;
}

/**
 * Validates that a user-entered monetary string is a valid non-negative number.
 */
export function validateBudgetInput(raw: string, currency: string = 'INR'): {
  valid: boolean;
  numeric?: number;
  formatted?: string;
  error?: string;
} {
  if (!raw || !raw.trim()) {
    return { valid: false, error: 'Please enter an estimated budget amount.' };
  }
  const num = parseCurrencyInput(raw);
  if (num === null) {
    return { valid: false, error: 'Enter a valid number (e.g. 5000, 1,00,000, or 100000.50).' };
  }
  if (num < 0) {
    return { valid: false, error: 'Budget amount cannot be negative.' };
  }
  return {
    valid: true,
    numeric: num,
    formatted: formatCurrency(num, currency),
  };
}
