/**
 * currency.js — Precision-safe financial arithmetic utilities.
 * Uses decimal.js to avoid IEEE 754 floating-point errors.
 * All monetary input should be strings or numbers from the API.
 * All monetary output for display uses Intl.NumberFormat.
 */
import Decimal from 'decimal.js';

// Global config: 20-digit precision, standard ROUND_HALF_UP
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

/**
 * Safely converts any value to a Decimal.
 * Falls back to 0 for null / undefined / empty string / NaN.
 */
export function toDecimal(value) {
  try {
    if (value === null || value === undefined || value === '') return new Decimal(0);
    const d = new Decimal(value);
    return d.isNaN() ? new Decimal(0) : d;
  } catch {
    return new Decimal(0);
  }
}

/**
 * Multiply two values with precision.
 * @returns {Decimal}
 */
export function multiply(a, b) {
  return toDecimal(a).times(toDecimal(b));
}

/**
 * Add two values with precision.
 * @returns {Decimal}
 */
export function add(a, b) {
  return toDecimal(a).plus(toDecimal(b));
}

/**
 * Sum an array of values with precision.
 * @param {Array} arr
 * @param {Function} getter - optional fn to extract value from each item
 * @returns {Decimal}
 */
export function sumArray(arr, getter = (x) => x) {
  return (arr || []).reduce((acc, item) => add(acc, getter(item)), new Decimal(0));
}

/**
 * Format a Decimal (or number/string) as a localized currency string.
 * Default: SAR, Arabic locale.
 */
export function formatCurrency(value, currency = 'SAR', locale = 'ar-SA') {
  const num = toDecimal(value).toDecimalPlaces(2).toNumber();
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Format a number as a plain localized decimal (no currency symbol).
 * Useful for table cells where the symbol is shown separately.
 */
export function formatAmount(value, locale = 'ar-SA', decimals = 2) {
  const num = toDecimal(value).toDecimalPlaces(decimals).toNumber();
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

/**
 * Calculate the total for an array of invoice line items.
 * Each item must have `quantity` and `unit_price`.
 * @returns {Decimal}
 */
export function calcLineTotal(quantity, unitPrice) {
  return multiply(quantity, unitPrice).toDecimalPlaces(2);
}

/**
 * Calculate grand total for all line items.
 * @param {Array} items - [{quantity, unit_price}, ...]
 * @returns {Decimal}
 */
export function calcInvoiceTotal(items) {
  return sumArray(items, (item) =>
    multiply(item.quantity, item.unit_price)
  ).toDecimalPlaces(2);
}
