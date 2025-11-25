/**
 * API Configuration
 * 
 * This file centralizes all API endpoint configurations.
 * It uses a single environment variable for the API base URL.
 * 
 * Required environment variables:
 * - VITE_API_BASE_URL: The base URL for the recommendation API backend
 * - VITE_API_VERSION: API version (defaults to 'v1')
 * 
 * Create a .env.local file with these variables (see .env.example)
 */

// Base URL from environment variable (required)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  console.error(
    'VITE_API_BASE_URL is not set. Please create a .env.local file with VITE_API_BASE_URL. ' +
    'See .env.example for reference.'
  );
}

// API version path
const API_VERSION = import.meta.env.VITE_API_VERSION || 'v1';

// Simple endpoint configuration
const API_ENDPOINTS = {
  recommendation: `${API_BASE_URL}/api/${API_VERSION}/recommendation/`,
  attributeScoring: `${API_BASE_URL}/api/score-attribute/`,
};

// Export convenience accessors for endpoints
export const RECOMMENDATION_API = API_ENDPOINTS.recommendation;
export const ATTRIBUTE_SCORING_API = API_ENDPOINTS.attributeScoring;

export default API_ENDPOINTS; 