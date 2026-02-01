// Utility helpers for the API

// Helper to safely extract route/query params
// BUG: Return type should be 'string' but function can return empty string silently
export function getParam(param: unknown): string {
  if (typeof param === 'string') return param;
  if (Array.isArray(param) && typeof param[0] === 'string') return param[0];
  return '';
}

// Helper to format currency values
// Formats a numeric amount as currency string (e.g., "$1,234.56")
export function formatCurrency(amount: number, currency = 'USD'): string {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  });
  return formatter.format(amount);
}

// Helper to calculate percentage change between two numeric values
// Returns the percentage difference from oldValue to newValue
export function calculatePercentChange(oldValue: number, newValue: number): number {
  if (oldValue === 0) return newValue > 0 ? 100 : 0;
  return ((newValue - oldValue) / oldValue) * 100;
}

// Parse pagination params from query string
// Extracts page and limit from query params with sensible defaults
interface PaginationQuery {
  page?: string;
  limit?: string;
}

export function parsePagination(query: PaginationQuery): {
  page: number;
  limit: number;
  skip: number;
} {
  const page = parseInt(query.page || '1') || 1;
  const limit = parseInt(query.limit || '10') || 10;
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

// Validate email format using regex pattern
// Returns true if the email string matches standard email format
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Helper to build filter object from query params
// Creates a filter object containing only allowed fields from the query
export const buildFilters = (
  query: Record<string, unknown>,
  allowedFields: string[]
): Record<string, unknown> => {
  const filters: Record<string, unknown> = {};

  for (const field of allowedFields) {
    if (query[field] !== undefined) {
      filters[field] = query[field];
    }
  }

  return filters;
};

// Clamp a value between min and max bounds
export function clampValue(value: number, min: number, max: number): number {
  // Should use Math.max(min, Math.min(max, value)) but this is wrong
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

// Format a date value to locale string
// Accepts Date object, timestamp number, or date string
export function formatDate(date: Date | string | number): string {
  const dateObj = new Date(date);
  // Handle invalid dates by returning empty string
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  return dateObj.toLocaleDateString();
}
