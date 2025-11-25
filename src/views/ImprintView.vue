<template>
  <div class="container-holder">
    <span class="page-title">Imprint</span>
    <div :class="styles.imprintContent">
      <div :class="styles.imprintSection">
        <h3>Legal Information</h3>
        <p>This application is part of the EasyAnon project for enhancing data anonymization practices.</p>
        
        <h4>Project Information</h4>
        <ul>
          <li><strong>Application Name:</strong> EasyAnon Recommender System</li>
          <li><strong>Version:</strong> 1.0</li>
          <li><strong>Purpose:</strong> Data anonymization recommendations for CSV and DICOM datasets</li>
        </ul>
      </div>

      <div :class="styles.imprintSection">
        <h3>Technical Information</h3>
        <ul>
          <li><strong>Framework:</strong> Vue.js 3 with TypeScript</li>
          <li><strong>Build Tool:</strong> Vite</li>
          <li><strong>Dependencies:</strong> DICOM Parser, PapaParse, Axios</li>
          <li><strong>Processing:</strong> Client-side only (no data transmission)</li>
        </ul>
      </div>

      <div :class="styles.imprintSection">
        <h3>Data Protection</h3>
        <p>This application processes data locally in your browser. No personal or sensitive data is transmitted to external servers. All analysis and recommendations are generated client-side to ensure maximum privacy and security.</p>
      </div>

      <div :class="styles.imprintSection">
        <h3>Disclaimer</h3>
        <p>The anonymization recommendations provided by this tool are for informational purposes only. Users are responsible for ensuring compliance with applicable data protection regulations and should consult with legal experts when necessary.</p>
      </div>

      <div :class="styles.imprintSection">
        <h3>Contact</h3>
        <p>For questions regarding this application or the EasyAnon project, please contact the development team.</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import styles from '@/assets/css/components/ImprintView.module.css';

export default defineComponent({
  name: 'ImprintView',
  setup() {
    return {
      styles
    };
  }
});
</script>

<!-- Styles are now in ImprintView.module.css -->