<!--
  Root Application Component
  
  This is the root Vue component that serves as the entry point for the application.
  It handles:
  - Displaying loading overlays on the home page
  - Rendering route-based views through router-view
  - Managing global loading state from the Vuex store
  
  The loading overlay is only shown on the home page; other pages handle their
  own loading states through MainLayout.vue.
-->
<template>
  <!-- Loading Overlay -->
  <loading-overlay v-if="isHome && isLoading" :show="true" :message="loadingMessage" />
  
  <!-- The router-view will render the active component based on the current route -->
  <router-view />
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useStore } from 'vuex';
import LoadingOverlay from '@/components/LoadingOverlay.vue';

export default defineComponent({
  name: 'App',
  components: {
    LoadingOverlay
  },
  setup() {
    const route = useRoute();
    const store = useStore();
    
    // Only show loading overlay in App.vue when on the home page
    // Otherwise, it will be shown in MainLayout.vue
    const isHome = computed(() => route.path === '/');
    const isLoading = computed(() => store.getters.isLoading);
    const loadingMessage = computed(() => store.getters.loadingMessage);
    
    return {
      isHome,
      isLoading,
      loadingMessage
    };
  }
});
</script>

<style scoped>
/* You can leave this empty or add global styles here */
</style>
