<template>
  <div class="container-holder">
    <span class="page-title">Privacy Policy</span>
    <div :class="styles.privacyContent">
      <div :class="styles.privacySection">
        <h3>Data Processing</h3>
        <p>The EasyAnon Recommender System is designed with privacy as a core principle. All data processing occurs locally in your web browser.</p>
        
        <h4>Local Processing</h4>
        <ul>
          <li>CSV and DICOM files are processed entirely on your device</li>
          <li>No data is transmitted to external servers</li>
          <li>No personal information is collected or stored</li>
          <li>All analysis and recommendations are generated client-side</li>
        </ul>
      </div>

      <div :class="styles.privacySection">
        <h3>Data Security</h3>
        <ul>
          <li><strong>No Network Transmission:</strong> Your data never leaves your device</li>
          <li><strong>No Storage:</strong> No data is permanently stored on our servers</li>
          <li><strong>No Tracking:</strong> No user tracking or analytics</li>
          <li><strong>No Cookies:</strong> No tracking cookies are used</li>
        </ul>
      </div>

      <div :class="styles.privacySection">
        <h3>Browser Storage</h3>
        <p>The application may use browser local storage for temporary data such as:</p>
        <ul>
          <li>User interface preferences</li>
          <li>Temporary processing states</li>
          <li>Session information</li>
        </ul>
        <p>This data is stored locally and can be cleared by clearing your browser's local storage.</p>
      </div>

      <div :class="styles.privacySection">
        <h3>Third-Party Services</h3>
        <p>This application may use the following third-party services:</p>
        <ul>
          <li><strong>Google Fonts:</strong> For typography (loaded from Google's CDN)</li>
          <li><strong>Bootstrap CDN:</strong> For UI components (loaded from Bootstrap's CDN)</li>
        </ul>
        <p>These services may collect standard web server logs. No personal data is shared with these services.</p>
      </div>

      <div :class="styles.privacySection">
        <h3>Your Rights</h3>
        <p>Since no personal data is collected or processed, there are no data subject rights to exercise. However, you can:</p>
        <ul>
          <li>Clear your browser's local storage at any time</li>
          <li>Disable JavaScript to prevent any local processing</li>
          <li>Use the application in a private/incognito browser window</li>
        </ul>
      </div>

      <div :class="styles.privacySection">
        <h3>Updates to This Policy</h3>
        <p>This privacy policy may be updated from time to time. Any changes will be reflected in this document.</p>
      </div>

      <div :class="styles.privacySection">
        <h3>Contact</h3>
        <p>If you have any questions about this privacy policy, please contact the EasyAnon development team.</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import styles from '@/assets/css/components/PrivacyPolicyView.module.css';

export default defineComponent({
  name: 'PrivacyPolicyView',
  setup() {
    return {
      styles
    };
  }
});
</script>

<!-- Styles are now in PrivacyPolicyView.module.css -->
