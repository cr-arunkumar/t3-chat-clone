/**
 * Utility functions for the application
 */

/**
 * Get current timestamp in a way that's safe for SSR
 * Returns 0 during SSR to avoid hydration mismatches
 */
export function getTimestamp(): number {
  if (typeof window === 'undefined') {
    return 0;
  }
  return Date.now();
}

/**
 * Generate a unique ID that's consistent between server and client
 */
export function generateId(): string {
  if (typeof window === 'undefined') {
    // Use a simple counter for SSR
    return `ssr-${Math.random().toString(36).substr(2, 9)}`;
  }
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Safely access localStorage with fallback
 */
export function safeLocalStorage() {
  if (typeof window === 'undefined') {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };
  }
  return localStorage;
}