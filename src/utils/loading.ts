/**
 * Loading Utilities
 * 
 * This file provides utility functions for managing loading operations consistently
 * throughout the application.
 */
import { Store } from 'vuex';

/**
 * Generate a unique loading ID
 * @returns {string} A unique ID for tracking loading operations
 */
export function generateLoadingId(): string {
  return `loading_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Wrap an asynchronous operation with loading state
 * 
 * @param {Store} store - Vuex store
 * @param {string} message - Loading message to display
 * @param {Function} operation - Async operation to perform
 * @param {number} minDuration - Minimum duration to show loading in ms
 * @returns {Promise<any>} The result of the operation
 */
export async function withLoading<T>(
  store: Store<any>,
  message: string,
  operation: () => Promise<T>,
  minDuration: number = 100
): Promise<T> {
  const startTime = Date.now();
  
  // Show loading state
  store.dispatch('showLoading', message);
  
  try {
    // Perform the operation
    const result = await operation();
    
    // Calculate remaining time to meet minimum duration
    const elapsed = Date.now() - startTime;
    const remainingTime = Math.max(0, minDuration - elapsed);
    
    // If we haven't met the minimum duration, wait
    if (remainingTime > 0) {
      await new Promise(resolve => setTimeout(resolve, remainingTime));
    }
    
    return result;
  } finally {
    // Always hide loading when done
    store.dispatch('hideLoading');
  }
}

/**
 * Constants for Z-index management
 * Ensures consistent layering of UI elements
 */
export const Z_INDICES = {
  base: 1,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
  loading: 9999
}; 