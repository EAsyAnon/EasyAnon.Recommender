<template>
  <div class="container-holder">
    <!-- Page title -->
    <span class="page-title">Data Input</span>
    <div>
      <!-- Normal content -->
      <div>
        <!-- Dataset Context Section -->
        <div :class="styles.datasetContextSection">
          <h3 :class="styles.sectionTitle">Dataset Context</h3>
          <p :class="styles.sectionDescription">Help us understand your data better to provide more accurate anonymization recommendations.</p>
          <div :class="styles.contextFieldsContainer">
            <!-- Dataset Domain Selection -->
            <div :class="styles.inputGroup">
              <label for="dataset-domain">
                <div :class="styles.labelText">Dataset Domain</div>
                <div :class="styles.helperText">The industry or field your data belongs to</div>
              </label>
              <div :class="styles.selectWrapper">
                <select id="dataset-domain" v-model="datasetDomain" :class="styles.formSelect">
                  <option value="" disabled selected>Select domain</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="finance">Finance</option>
                  <option value="education">Education</option>
                  <option value="ecommerce">E-Commerce</option>
                  <option value="social">Social Media</option>
                  <option value="other">Other</option>
                </select>
                <div :class="styles.selectIcon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </div>
              </div>
            </div>

            <!-- Dataset Type Selection -->
            <div :class="styles.inputGroup">
              <label for="dataset-type">
                <div :class="styles.labelText">Dataset Type</div>
                <div :class="styles.helperText">The kind of records contained in your dataset</div>
              </label>
              <div :class="styles.selectWrapper">
              <select id="dataset-type" v-model="datasetType" :class="styles.formSelect">
                <option value="" disabled selected>Select type</option>
                <option value="microdata">MicroData</option>
                <option value="medicalimage">Medical Image Data</option>
              </select>
                <div :class="styles.selectIcon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </div>
              </div>
            </div>
          </div>
          
          <div :class="styles.contextHelpBox" v-if="!datasetDomain || !datasetType">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>Please select both domain and type to help us provide the most relevant anonymization recommendations for your data.</span>
          </div>
        </div>

        <!-- File Upload Section -->
        <div :class="styles.fileUploadSection">
          <h3 :class="styles.sectionTitle">Upload CSV File</h3>
          <p :class="styles.sectionDescription">Upload the CSV file you want to analyze for anonymization.</p>
          
          <div :class="styles.uploadContainer">
            <div 
              :class="[styles.uploadArea, { [styles.dragOver]: isDragOver }]"
              v-if="!fileAnonymized"
              @click="triggerFileInput"
              @dragover.prevent
              @dragenter.prevent
              @drop.prevent="handleFileDrop"
            >
              <div :class="styles.uploadIcon">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
              </div>
              <div :class="styles.uploadLabel">
                <span :class="styles.uploadTitle">Select CSV File</span>
                <span :class="styles.uploadSubtitle">or drag and drop file here</span>
              </div>
              <input 
                type="file" 
                id="csvFileInput" 
                accept=".csv" 
                @change="handleFileAnonymizedUpload" 
                aria-label="Select CSV File" 
                :class="styles.uploadInput" 
                ref="fileInput"
              />
            </div>
            
            <div :class="styles.fileInfo" v-if="fileAnonymized">
              <div :class="styles.fileDetails">
                <span :class="styles.fileName">{{ fileAnonymized.name }}</span>
                <span :class="styles.fileSize">{{ formatFileSize(fileAnonymized.size) }}</span>
              </div>
              <button :class="styles.removeButton" @click="removeFile">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
                Remove
              </button>
            </div>
          </div>
          
          <!-- CSV Preview Section -->
          <div :class="styles.csvPreviewSection" v-if="csvPreviewData.length > 0">
            <h4 :class="styles.previewTitle">CSV Preview</h4>
            <div :class="styles.previewContainer">
              <table :class="styles.previewTable">
                <thead>
                  <tr>
                    <th v-for="(header, index) in csvPreviewData[0]" :key="index">{{ header }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, rowIndex) in csvPreviewData.slice(1, 6)" :key="rowIndex">
                    <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
                  </tr>
                </tbody>
              </table>
              <div :class="styles.previewInfo" v-if="csvPreviewData.length > 6">
                <span>Showing 5 of {{ csvPreviewData.length - 1 }} rows</span>
              </div>
            </div>
          </div>
          
        </div>
        
        <div class="check-area">
          <!-- Checkbox for agreeing to terms and conditions -->
          <div class="checkbox">
            <input type="checkbox" id="chkAgreeTermConditions" v-model="chkAgreeTermConditions" />
            <label for="chkAgreeTermConditions">
              <span class="icon-check-circle"></span>
            </label>
          </div>
          <div class="text">
            <span class="heading">
              I have read and understood the data protection impact assessment
            </span>
            <p>
              Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
              nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam
              erat, sed diam voluptua. At vero eos et accusam et justo duo
              dolores.
            </p>
          </div>
        </div>
        <div class="text-end flex-container">
          <div class="flex-left">
            <!-- Placeholder for additional content -->
          </div>
          <div class="flex-right">
            <!-- Continue button, enabled only if all required fields are filled -->
            <button v-if="canContinue" @click="btnContinueToExtractionResults" class="btn btn-primary">
              Continue
            </button>
            <!-- Disabled continue button -->
            <span v-else class="btn btn-disabled">
              Continue
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { ResultData } from '@/types/interfaces';
import { processCSV } from '@/services/file-processing-service'
import { withLoading } from '@/utils/loading';
import styles from '@/assets/css/components/csv/DataInputView.module.css';

export default defineComponent({
  name: 'CsvDataInputView',
  setup() {
    const router = useRouter();
    const store = useStore();
    const chkAgreeTermConditions = ref(false);
    const resultData = ref<ResultData | null>(null)
    const fileAnonymized = ref<File | null>(null);
    const csvPreviewData = ref<string[][]>([]);
    
    // Dataset context variables
    const datasetDomain = ref('');
    const datasetType = ref('');
    const fileInput = ref<HTMLInputElement | null>(null);
    const isDragOver = ref(false);

    // Computed property to check if all required fields are filled
    const canContinue = computed(() => {
      return chkAgreeTermConditions.value && 
             datasetDomain.value && 
             datasetType.value && 
             fileAnonymized.value;
    });
    
    /**
     * Parse CSV data for preview
     */
    const parseCSV = async (file: File) => {
      try {
        const text = await file.text();
        const lines = text.split('\n');
        const result: string[][] = [];
        
        // Process each line
        for (let i = 0; i < Math.min(lines.length, 6); i++) {
          const line = lines[i].trim();
          if (line) {
            // Simple CSV parsing (doesn't handle quoted values with commas)
            result.push(line.split(','));
          }
        }
        
        return result;
      } catch (error) {
        console.error('Error parsing CSV:', error);
        return [];
      }
    };
    
    /**
     * Format file size to human-readable format
     */
    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return '0 Bytes';
      
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    /**
     * Handles the upload of an anonymized file.
     */
    const handleFileAnonymizedUpload = async (event: Event) => {
      console.log("File Upload");
      const target = event.target as HTMLInputElement;
      if (target && target.files) {
        fileAnonymized.value = target.files[0];
        
        // Generate CSV preview when file is uploaded
        if (fileAnonymized.value) {
          csvPreviewData.value = await parseCSV(fileAnonymized.value);
        }
      }
    };

    /**
     * Remove the selected file
     */
    const removeFile = () => {
      fileAnonymized.value = null;
      csvPreviewData.value = [];
    };

    /**
     * Trigger the file input when clicking the upload area
     */
    const triggerFileInput = () => {
      if (fileInput.value) {
        fileInput.value.click();
      }
    };

    /**
     * Handle drag over event
     */
    const handleDragOver = (event: DragEvent) => {
      event.preventDefault();
      isDragOver.value = true;
    };

    /**
     * Handle drag enter event
     */
    const handleDragEnter = (event: DragEvent) => {
      event.preventDefault();
      isDragOver.value = true;
    };

    /**
     * Handle drag leave event
     */
    const handleDragLeave = (event: DragEvent) => {
      event.preventDefault();
      isDragOver.value = false;
    };

    /**
     * Handle file drop event
     */
    const handleFileDrop = (event: DragEvent) => {
      event.preventDefault();
      isDragOver.value = false;
      
      const files = event.dataTransfer?.files;
      if (files && files.length > 0) {
        const file = files[0];
        // Check if it's a CSV file
        if (file.type === 'text/csv' || file.name.toLowerCase().endsWith('.csv')) {
          handleFileAnonymizedUpload({ target: { files: [file] } } as any);
        } else {
          alert('Please select a CSV file (.csv)');
        }
      }
    };


    /**
     * Handles the form submission by processing the CSV file.
     */
    const btnContinueToExtractionResults = async () => {
      
      console.log('Starting CSV processing...');
      
      try {
        // Use a unique loading ID
        const loadingId = `csv_processing_${Date.now()}`;
        
        // Process the CSV file
        const result = await processCSV(fileAnonymized.value);
        resultData.value = result as ResultData;
        console.log("Result Data", resultData);
        
        // Add dataset context to the result data
        if (resultData.value) {
          resultData.value.contextual_information = {
            dataset_domain: datasetDomain.value,
            dataset_type: datasetType.value
          };
        }
        
        store.dispatch('updateResultData', resultData);
        
        // Navigate to the extraction results page
        router.push({
          name: 'CsvExtractionResults'
        });
        
        // Make sure loading is cleared
        store.dispatch('hideLoading', loadingId);
      } catch (error) {
        console.error('Error processing CSV file:', error);
        // Make sure to hide ANY loading on error
        store.dispatch('hideLoading');
        alert('Failed to process CSV file. Please try again.');
      }
      
      console.log('Form submitted');
    };

    return {
      chkAgreeTermConditions,
      fileAnonymized,
      resultData,
      datasetDomain,
      datasetType,
      csvPreviewData,
      fileInput,
      isDragOver,
      canContinue,
      handleFileAnonymizedUpload,
      formatFileSize,
      removeFile,
      triggerFileInput,
      handleDragOver,
      handleDragEnter,
      handleDragLeave,
      handleFileDrop,
      btnContinueToExtractionResults,
      styles,
    };
  },
});
</script>

<!-- Styles are now in DataInputView.module.css -->