/**
 * Application Router Configuration
 * 
 * This module configures Vue Router for the EasyAnon Recommender application.
 * It defines all application routes, sets up navigation guards for loading states,
 * and handles route-based loading messages.
 * 
 * Route Structure:
 * - Home route (/) - Standalone HomeView
 * - CSV workflow routes (/csv/*) - Data input, extraction, rating, recommendations
 * - DICOM workflow routes (/dicom/*) - Data input, extraction, rating, recommendations
 * - Static pages - Help, Imprint, Privacy Policy
 * 
 * Navigation Guards:
 * - beforeEach: Shows loading overlay with route-specific messages
 * - afterEach: Clears loading state after navigation completes
 * - onError: Handles navigation errors and clears loading state
 * 
 * @module router
 */

import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import MainLayout from './layouts/MainLayout.vue';
import HomeView from './views/HomeView.vue';  // Make sure to import HomeView
import CsvDataInputView from './views/csv/DataInputView.vue';
import CsvExtractionResultsView from './views/csv/ExtractionResultsView.vue';
import CsvAttributeRatingView from './views/csv/AttributeRatingView.vue';
import CsvRecommendationView from './views/csv/RecommendationView.vue';
import DicomDataInputView from './views/dicom/DataInputView.vue';
import DicomExtractionResultsView from './views/dicom/ExtractionResultsView.vue';
import DicomAttributeRatingView from './views/dicom/AttributeRatingView.vue';
import DicomRecommendationView from './views/dicom/RecommendationView.vue';
import HelpView from './views/HelpView.vue';
import ImprintView from './views/ImprintView.vue';
import PrivacyPolicyView from './views/PrivacyPolicyView.vue';
import store from './stores';
import { withLoading } from './utils/loading';

// Define a map of route paths to loading messages
const routeLoadingMessages: Record<string, string> = {
  '/csv/data-input': 'Preparing CSV data input...',
  '/csv/extraction-results': 'Analyzing data...',
  '/csv/attribute-rating': 'Loading attribute rating...',
  '/csv/recommendation': 'Generating recommendations...',
  '/dicom/data-input': 'Preparing DICOM data input...',
  '/dicom/extraction-results': 'Analyzing DICOM data...',
  '/dicom/attribute-rating': 'Loading DICOM attribute rating...',
  '/dicom/recommendation': 'Generating DICOM recommendations...',
  '/help': 'Loading help...',
  '/imprint': 'Loading imprint...',
  '/privacy-policy': 'Loading privacy policy...',
};

// Add this after imports:
// Store a reference for timeout IDs to properly clean up
let navigationTimeoutId: number | null = null;

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Home',
    component: HomeView, // This is your independent Home view
  },
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: 'csv/data-input',
        name: 'CsvDataInput',
        component: CsvDataInputView,
      },
      {
        path: 'csv/extraction-results',
        name: 'CsvExtractionResults',
        component: CsvExtractionResultsView,
      },
      {
        path: 'csv/attribute-rating',
        name: 'CsvAttributeRating',
        component: CsvAttributeRatingView,
      },
      {
        path: 'csv/recommendation',
        name: 'CsvRecommendation',
        component: CsvRecommendationView,
      }, {
        path: 'dicom/data-input',
        name: 'DicomDataInput',
        component: DicomDataInputView,
      },
      {
        path: 'dicom/extraction-results',
        name: 'DicomExtractionResults',
        component: DicomExtractionResultsView,
      },
      {
        path: 'dicom/attribute-rating',
        name: 'DicomAttributeRating',
        component: DicomAttributeRatingView,
      },
      {
        path: 'dicom/recommendation',
        name: 'DicomRecommendation',
        component: DicomRecommendationView,
      },
      {
        path: 'help',
        name: 'Help',
        component: HelpView,
      },
      {
        path: 'imprint',
        name: 'Imprint',
        component: ImprintView,
      },
      {
        path: 'privacy-policy',
        name: 'PrivacyPolicy',
        component: PrivacyPolicyView,
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Track active navigation for loading
let activeNavigationId = null;

// Helper to clean up any existing loading state
const clearNavigationLoading = () => {
  if (navigationTimeoutId) {
    console.log('Clearing navigation timeout');
    clearTimeout(navigationTimeoutId);
    navigationTimeoutId = null;
  }
  
  if (activeNavigationId) {
    console.log(`Clearing active navigation loading: ${activeNavigationId}`);
    store.dispatch('hideLoading', activeNavigationId);
    activeNavigationId = null;
  }
};

// Navigation guards for loading state
router.beforeEach((to, from, next) => {
  console.log(`Navigation starting: ${from.path} → ${to.path}`);
  
  // Clear any existing loading states and timeouts
  clearNavigationLoading();
  
  // Skip loading for initial navigation to home
  if (from.name === undefined && to.path === '/') {
    next();
    return;
  }

  // Get custom message based on the route or use default
  const message = routeLoadingMessages[to.path] || 'Loading...';
  
  // Start loading with a unique ID
  const navigationId = `navigation_${Date.now()}`;
  store.dispatch('showLoading', { message, id: navigationId });
  activeNavigationId = navigationId;
  
  // Continue navigation
  next();
});

router.afterEach((to) => {
  console.log(`Navigation completed to: ${to.path}`);
  
  // Ensure loading is cleared after navigation is complete
  if (activeNavigationId) {
    // Use setTimeout to ensure a minimum display time for loading
    navigationTimeoutId = window.setTimeout(() => {
      if (activeNavigationId) {
        store.dispatch('hideLoading', activeNavigationId);
        activeNavigationId = null;
      }
      navigationTimeoutId = null;
    }, 100); // Show loading for at least 100ms for a smooth transition
  }
});

// Handle navigation errors
router.onError((error) => {
  console.error('Navigation error:', error);
  // Always clear loading on error
  clearNavigationLoading();
});

export default router;
