<template>
  <div class="container-holder">
    <span class="page-title">Help</span>
    <div :class="styles.helpContent">
      <div :class="styles.helpSection">
        <h3>Getting Started</h3>
        <p>Welcome to the EasyAnon Recommender System. This tool helps you analyze CSV and DICOM datasets to receive qualified anonymization strategies.</p>
        
        <h4>CSV Workflow:</h4>
        <ol>
          <li><strong>Data Input:</strong> Upload your CSV file and select dataset context</li>
          <li><strong>Extraction Results:</strong> Review statistical analysis of your data</li>
          <li><strong>Attribute Rating:</strong> Mark columns as identifiers, quasi-identifiers, or sensitive attributes</li>
          <li><strong>Recommendations:</strong> Get tailored anonymization strategies</li>
        </ol>

        <h4>DICOM Workflow:</h4>
        <ol>
          <li><strong>Data Input:</strong> Upload your DICOM file</li>
          <li><strong>Extraction Results:</strong> Review DICOM metadata and image preview</li>
          <li><strong>Recommendations:</strong> Get DICOM-specific anonymization recommendations</li>
        </ol>
      </div>

      <div :class="styles.helpSection">
        <h3>File Requirements</h3>
        <ul>
          <li><strong>CSV Files:</strong> Must be in .csv format with headers</li>
          <li><strong>DICOM Files:</strong> Must be in .dcm format</li>
          <li><strong>File Size:</strong> Recommended under 100MB for optimal performance</li>
        </ul>
      </div>

      <div :class="styles.helpSection">
        <h3>Privacy & Security</h3>
        <p>All data processing happens locally in your browser. No data is transmitted to external servers, ensuring complete privacy and security of your sensitive information.</p>
      </div>

      <div :class="styles.helpSection">
        <h3>Support</h3>
        <p>If you encounter any issues or need assistance, please contact the EasyAnon support team.</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import styles from '@/assets/css/components/HelpView.module.css';

export default defineComponent({
  name: 'HelpView',
  setup() {
    return {
      styles
    };
  }
});
</script>

<!-- Styles are now in HelpView.module.css -->
