<!--
  Loading Overlay Component
  
  Displays a full-screen loading overlay with spinner and optional message.
  Used to indicate that the application is processing or loading data.
  
  Props:
  - show: Boolean - Controls visibility of the overlay
  - message: String - Optional message to display below the spinner
  
  Emits: None
-->
<template>
  <transition name="fade">
    <div v-if="show" :class="styles.loadingOverlay" :style="{ zIndex: Z_INDICES.loading }" :key="`loader-${message}`">
      <div :class="styles.loadingContainer">
        <div :class="styles.spinner"></div>
        <p v-if="message" :class="styles.loadingMessage">{{ message }}</p>
      </div>
    </div>
  </transition>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { Z_INDICES } from '@/utils/loading';
import styles from '@/assets/css/components/LoadingOverlay.module.css';

export default defineComponent({
  name: 'LoadingOverlay',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    message: {
      type: String,
      default: 'Loading...'
    }
  },
  setup() {
    return {
      Z_INDICES,
      styles
    };
  }
});
</script>

<!-- Styles are now in LoadingOverlay.module.css --> 