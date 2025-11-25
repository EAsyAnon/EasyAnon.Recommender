/**
 * Application Entry Point
 * 
 * This is the main entry point for the EasyAnon Recommender application.
 * It initializes the Vue application, configures the router and Vuex store,
 * and mounts the application to the DOM.
 * 
 * @module main
 */

import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import store from './stores'; // Import the Vuex store

// Import CSS
import './assets/css/main.css';

// Create and configure the Vue application instance
createApp(App)
  .use(router)  // Register Vue Router for navigation
  .use(store)   // Register Vuex store for state management
  .mount('#app'); // Mount the application to the DOM element with id 'app'

