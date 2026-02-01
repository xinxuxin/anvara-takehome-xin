// Frontend utility functions

// Format a price for display with USD currency
export function formatPrice(price: number, locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

// Generic function type for debounce
type DebouncedFunction<T extends unknown[]> = (...args: T) => void;

// Debounce function for search inputs
// Delays function execution until after specified delay has passed since last call
export function debounce<T extends unknown[]>(
  fn: (...args: T) => void,
  delay: number
): DebouncedFunction<T> {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: T) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

// Parse query string parameters into a key-value record
export function parseQueryString(queryString: string): Record<string, string> {
  const params: Record<string, string> = {};
  const searchParams = new URLSearchParams(queryString);

  searchParams.forEach((value, key) => {
    params[key] = value;
  });

  return params;
}

// Check if we're running on the client side
export const isClient = typeof window !== 'undefined';

// Truncate text with ellipsis if it exceeds maxLength
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

// Class name helper - joins class names filtering out falsy values
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

// Sleep utility for testing/debugging - returns promise that resolves after ms
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Deep clone an object using JSON serialization
// Note: This doesn't handle circular references, dates, or functions
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Logger utility for development debugging
// Console statements are intentional here as this is a logging utility
/* eslint-disable no-console */
export const logger = {
  log: (...args: unknown[]): void => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[App]', ...args);
    }
  },
  error: (...args: unknown[]): void => {
    console.error('[App Error]', ...args);
  },
  warn: (...args: unknown[]): void => {
    console.warn('[App Warning]', ...args);
  },
};
/* eslint-enable no-console */

// Format a date to relative time string (Today, Yesterday, X days ago)
export function formatRelativeTime(date: Date | string | number): string {
  const now = new Date();
  const then = new Date(date);
  // Handle invalid dates
  if (isNaN(then.getTime())) {
    return '';
  }
  const diff = now.getTime() - then.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return then.toLocaleDateString();
}
