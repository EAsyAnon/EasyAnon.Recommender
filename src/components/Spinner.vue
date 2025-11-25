<!--
  Spinner Component
  
  Displays a loading spinner with optional message.
  Can be used inline within components to indicate loading state.
  
  Props:
  - message: String - Optional message to display below the spinner
  - small: Boolean - If true, displays a smaller spinner variant
  
  Emits: None
-->
<template>
  <div :class="styles.spinnerContainer">
    <div :class="[styles.spinner, { [styles.spinnerSm]: small }]"></div>
    <p v-if="message" :class="styles.spinnerMessage">{{ message }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import styles from '@/assets/css/components/Spinner.module.css';

export default defineComponent({
  name: 'Spinner',
  props: {
    message: {
      type: String,
      default: ''
    },
    small: {
      type: Boolean,
      default: false
    }
  },
  setup() {
    return {
      styles
    };
  }
});
</script>

<!-- Styles are now in Spinner.module.css --> 