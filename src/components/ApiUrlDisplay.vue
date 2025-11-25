<!--
  API URL Display Component
  
  Displays the configured API base URL from environment variables.
  Useful for debugging and verifying API configuration.
  
  Props: None
  Emits: None
-->
<template>
  <div :class="styles.apiUrlDisplay">
    <div :class="styles.label">API URL:</div>
    <div :class="styles.url">{{ apiBaseUrl }}</div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import styles from '@/assets/css/components/ApiUrlDisplay.module.css';

export default defineComponent({
  name: 'ApiUrlDisplay',
  setup() {
    // Read directly from environment variable
    const apiBaseUrl = ref(import.meta.env.VITE_API_BASE_URL || 'Default API URL (not set)');

    return {
      apiBaseUrl,
      styles
    };
  }
});
</script>

<!-- Styles are now in ApiUrlDisplay.module.css --> 