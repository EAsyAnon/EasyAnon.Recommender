<template>
  <div class="container-holder">
    <span class="page-title">Extraction results</span>
    
    <!-- Progress indicator -->
    <div v-if="isLoading" class="progress-container">
      <div class="progress-header">
        <h3>Processing DICOM Data</h3>
        <p class="progress-description">Analyzing your DICOM files to extract metadata and structure information</p>
      </div>
      
      <div class="progress-tracker">
        <div class="progress-steps">
          <div v-for="(step, index) in processingSteps" :key="index" 
               class="progress-step" 
               :class="{ 'active': step.active, 'completed': step.completed }">
            <div class="step-indicator">
              <span v-if="step.completed" class="step-check">✓</span>
              <span v-else class="step-number">{{ index + 1 }}</span>
            </div>
            <div class="step-content">
              <div class="step-name">{{ step.name }}</div>
              <div class="step-status">{{ step.status }}</div>
            </div>
          </div>
        </div>
        
        <div class="progress-bar-container">
          <div class="progress-bar" :style="{ width: `${progressPercentage}%` }"></div>
        </div>
      </div>
    </div>
    
    <!-- Dashboard summary cards -->
    <div v-if="!isLoading" class="dashboard-summary">
      <div class="summary-card">
        <div class="summary-icon patient">
          <i class="bi bi-person"></i>
        </div>
        <div class="summary-content">
          <h3>{{ getTagsCountByCategory('Patient') }}</h3>
          <p>Patient Tags</p>
        </div>
      </div>
      
      <div class="summary-card">
        <div class="summary-icon study">
          <i class="bi bi-file-medical"></i>
        </div>
        <div class="summary-content">
          <h3>{{ getTagsCountByCategory('Study') }}</h3>
          <p>Study Tags</p>
        </div>
      </div>
      
      <div class="summary-card">
        <div class="summary-icon image">
          <i class="bi bi-image"></i>
        </div>
        <div class="summary-content">
          <h3>{{ getTagsCountByCategory('Image') }}</h3>
          <p>Image Tags</p>
        </div>
      </div>
      
      <div class="summary-card private-card">
        <div class="summary-icon private">
          <i class="bi bi-shield-lock"></i>
        </div>
        <div class="summary-content">
          <h3>{{ getPrivateTagsCount() }}</h3>
          <p>Private Tags</p>
        </div>
      </div>
      
      <div class="summary-card text-card" v-if="dicomOCRResults">
        <div class="summary-icon text">
          <i class="bi bi-text-paragraph"></i>
        </div>
        <div class="summary-content">
          <h3>{{ dicomOCRResults.detectedTexts.length }}</h3>
          <p>Text Elements</p>
        </div>
      </div>
      
      <div class="summary-card risk-card" v-if="dicomOCRResults && dicomOCRResults.hasSensitiveContent">
        <div class="summary-icon risk">
          <i class="bi bi-exclamation-triangle"></i>
        </div>
        <div class="summary-content">
          <h3>{{ dicomOCRResults.privacyRiskScore }}%</h3>
          <p>Text Risk</p>
        </div>
      </div>
    </div>
    
    <!-- Tabs for visualizations vs tables -->
    <div v-if="!isLoading" class="view-tabs">
      <div class="tab-navigation">
        <button 
          class="tab-btn" 
          :class="{ 'active': activeTab === 'overview' }"
          @click="activeTab = 'overview'"
        >
          <i class="bi bi-pie-chart-fill"></i> Overview
        </button>
        <button 
          class="tab-btn" 
          :class="{ 'active': activeTab === 'allTags' }"
          @click="activeTab = 'allTags'"
        >
          <i class="bi bi-table"></i> All DICOM Tags
        </button>
        <button 
          class="tab-btn" 
          :class="{ 'active': activeTab === 'privateTags' }"
          @click="activeTab = 'privateTags'"
        >
          <i class="bi bi-shield-lock"></i> Private Tags
        </button>
      </div>
      
      <!-- Overview Tab Content -->
      <div v-if="activeTab === 'overview'" class="tab-content">
        <div class="overview-container">
          <!-- Image Preview with Text Annotations - MOVED TO TOP -->
          <div v-if="dicomImageData" class="image-preview-section">
            <h3>DICOM Image with Detected Text Elements</h3>
            <div class="image-preview-container">
              <div class="image-wrapper">
                <!-- OCR Processing Indicator -->
                <div v-if="isOCRProcessing && annotatedImageDataUrl" class="ocr-processing-overlay">
                  <div class="ocr-processing-content">
                    <div class="spinner-border text-primary" role="status"></div>
                    <p class="ocr-processing-text">Analyzing image text using OCR...</p>
                    <small class="ocr-processing-hint">This may take up to 1 minute for large images</small>
                  </div>
                </div>
                
                <!-- Display image if we have the data URL -->
                <img 
                  v-if="annotatedImageDataUrl" 
                  :src="annotatedImageDataUrl" 
                  class="annotated-image"
                  :class="{ 'ocr-processing': isOCRProcessing }"
                  alt="DICOM Image">
                <!-- Hidden canvas for drawing -->
                <canvas 
                  v-show="false"
                  ref="annotatedImageCanvas" 
                  :width="imagePreviewWidth"
                  :height="imagePreviewHeight">
                </canvas>
                <div v-if="!annotatedImageDataUrl && !dicomImageData" class="no-image-message">
                  <i class="bi bi-image"></i>
                  <p>Image preview not available</p>
                  <small>Please ensure the DICOM image was properly processed</small>
                </div>
              </div>
              <!-- Detected Text Elements List -->
              <div class="detected-text-sidebar" v-if="dicomOCRResults && dicomOCRResults.detectedTexts.length > 0">
                <h4>Detected Text Elements</h4>
                <div class="text-list-compact">
                  <div v-for="(textItem, index) in dicomOCRResults.detectedTexts" :key="index" 
                       class="text-item-compact" :class="textItem.riskLevel"
                       @click="highlightTextArea(index)"
                       :title="`Click to highlight on image`">
                    <div class="text-number">{{ index + 1 }}</div>
                    <div class="text-details">
                      <div class="text-value">{{ textItem.text }}</div>
                      <div class="text-info">
                        <span class="text-category-badge" :class="textItem.riskLevel">{{ textItem.category }}</span>
                        <span class="text-confidence-badge">{{ Math.round(textItem.confidence) }}%</span>
                      </div>
                    </div>
                    <div class="text-risk-indicator" :class="textItem.riskLevel">
                      <i class="bi" :class="{
                        'bi-exclamation-triangle': textItem.riskLevel === 'high',
                        'bi-exclamation-circle': textItem.riskLevel === 'medium',
                        'bi-check-circle': textItem.riskLevel === 'low'
                      }"></i>
                    </div>
                  </div>
                </div>
              </div>
              <!-- OCR Processing Status or Legend -->
              <div class="image-legend" v-else>
                <div v-if="isOCRProcessing" class="ocr-status-box">
                  <div class="ocr-status-icon">
                    <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
                  </div>
                  <h4>Analyzing Text...</h4>
                  <p class="ocr-status-message">
                    Using OCR to detect text in the image. This may take up to 1 minute for large images.
                  </p>
                  <div class="ocr-progress-info">
                    <small>Text elements will appear here when detected</small>
                  </div>
                </div>
                <div v-else>
                  <h4>Legend</h4>
                  <div class="legend-item">
                    <div class="legend-color high-risk"></div>
                    <span>High Risk Text</span>
                  </div>
                  <div class="legend-item">
                    <div class="legend-color medium-risk"></div>
                    <span>Medium Risk Text</span>
                  </div>
                  <div class="legend-item">
                    <div class="legend-color low-risk"></div>
                    <span>Low Risk Text</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="visualization-header">
            <h2>DICOM Tags Overview</h2>
            <p>Summary of key DICOM metadata extracted from your files</p>
          </div>
          
          <!-- Tag Category Distribution -->
          <div class="tag-distribution">
            <div class="tag-category">
              <h3>Patient Information</h3>
              <div class="tag-list">
                <div v-for="(value, key) in getTagsByCategory('Patient')" :key="key" class="tag-item">
                  <div class="tag-name">{{ key }}</div>
                  <div class="tag-value">{{ value || 'Not Available' }}</div>
                </div>
              </div>
            </div>
            
            <div class="tag-category">
              <h3>Study Information</h3>
              <div class="tag-list">
                <div v-for="(value, key) in getTagsByCategory('Study')" :key="key" class="tag-item">
                  <div class="tag-name">{{ key }}</div>
                  <div class="tag-value">{{ value || 'Not Available' }}</div>
                </div>
              </div>
            </div>
            
            <div class="tag-category">
              <h3>Image Information</h3>
              <div class="tag-list">
                <div v-for="(value, key) in getTagsByCategory('Image')" :key="key" class="tag-item">
                  <div class="tag-name">{{ key }}</div>
                  <div class="tag-value">{{ value || 'Not Available' }}</div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Privacy Risk Indicator -->
          <div class="privacy-risk-container">
            <div class="visualization-header">
              <h2>Privacy Risk Assessment</h2>
              <p>Preliminary analysis of privacy risk in your DICOM data</p>
            </div>
            
            <div class="risk-indicator">
              <div class="risk-meter">
                <div class="risk-level" :style="{ width: `${calculatePrivacyRiskPercentage()}%` }"></div>
                <div class="risk-labels">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                </div>
              </div>
              <div class="risk-summary">
                <p>
                  <span class="risk-score">{{ getPrivateTagsCount() }}</span> private or potentially sensitive tags found
                </p>
                <p v-if="getPrivateTagsCount() > 0" class="risk-advice">
                  We recommend reviewing and anonymizing these tags before sharing this data.
                </p>
              </div>
            </div>
          </div>
          
        </div>
      </div>
      
      <!-- All Tags Tab Content -->
      <div v-if="activeTab === 'allTags'" class="tab-content">
        <div class="all-tags-container">
          <div class="visualization-header">
            <h2>All DICOM Tags</h2>
            <p>Complete listing of all DICOM tags found in your files</p>
          </div>
          
          <div class="search-filter">
            <input 
              type="text" 
              v-model="tagFilter" 
              placeholder="Search tags..." 
              class="search-input"
            />
          </div>
          
          <div class="tags-table-container">
            <table class="tags-table">
              <thead>
                <tr>
                  <th>Tag Name</th>
                  <th>Value</th>
                  <th>Category</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(value, key) in filteredTags" :key="key" :class="{ 'private-tag': isPrivateTag(String(key)) }">
                  <td>{{ key }}</td>
                  <td>{{ value || 'Not Available' }}</td>
                  <td>{{ getTagCategory(String(key)) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      <!-- Private Tags Tab Content -->
      <div v-if="activeTab === 'privateTags'" class="tab-content">
        <div class="private-tags-container">
          <div class="visualization-header">
            <h2>Private Tags</h2>
            <p>Review potentially sensitive tags that may need anonymization</p>
          </div>
          
          <div v-if="Object.keys(getPrivateTagsList()).length === 0" class="no-private-tags">
            <p>No private tags found in this DICOM dataset.</p>
          </div>
          
          <div v-else class="private-tags-list">
            <div v-for="(value, key) in getPrivateTagsList()" :key="key" class="private-tag-item">
              <div class="tag-header">
                <span class="tag-name">{{ key }}</span>
                <span class="privacy-warning">
                  <i class="bi bi-exclamation-triangle"></i> Privacy Risk
                </span>
              </div>
              <div class="tag-content">
                <div class="tag-value">{{ value || 'Not Available' }}</div>
                <div class="tag-recommendation">
                  Recommendation: Replace with anonymized value or remove
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </div>
    
    <!-- Checkbox for agreeing to upload metadata to server -->
    <div class="check-area" v-if="!isLoading">
      <div class="checkbox">
        <input type="checkbox" id="chkAgreeUploadMetaToServer" v-model="chkAgreeUploadMetaToServer" />
        <label for="chkAgreeUploadMetaToServer">
          <span class="icon-check-circle"></span>
        </label>
      </div>
      <div class="text">
        <span class="heading">Upload Extracted Data Description to the
          EAsyAnon-System</span>
      </div>
    </div>
    <!-- Navigation buttons -->
    <div class="text-end flex-container" v-if="!isLoading">
      <div class="flex-left">
        <router-link to="/dicom/data-input" class="btn btn-secondary">Back</router-link>
      </div>
      <div class="flex-right">
        <button v-if="chkAgreeUploadMetaToServer" @click="btnContinueToRecommendation" class="btn btn-primary">
          Continue
        </button>
        <span v-else class="btn btn-disabled">
          Continue
        </span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex';
import { ResultData, ColumnAttribute } from '@/types/interfaces';
import dicomTags from '@/assets/data/dicomTags.json'
import privateTags from '@/assets/data/dicomPrivateTags.json'
import { OCRResult } from '@/services/ocr-service'

// Interface for processing steps
interface ProcessingStep {
  name: string;
  status: string;
  active: boolean;
  completed: boolean;
  timeEstimate?: number;
}

/**
 * This is the default export of the `ExtractionResultsView.vue` component.
 * It is defined using the `defineComponent` function from Vue.
 */
export default defineComponent({
  name: 'DicomExtractionResultsView',
  setup() {
    const chkAgreeUploadMetaToServer = ref(false);
    const router = useRouter();
    const store = useStore();
    const dicomSummary = computed(() => store.getters.getDicomSummary);
    const dicomOCRResults = computed(() => store.getters.getDicomOCRResults);
    const dicomImageData = computed(() => store.getters.getDicomImageData);
    const showPrivateHighlights = ref(false);
    const privateTagsList: string[] = privateTags
    const dicomDictionary: Record<string, string> = dicomTags
    const isLoading = ref(true);
    const activeTab = ref('overview');
    const tagFilter = ref('');
    
    // Image preview variables
    const annotatedImageCanvas = ref<HTMLCanvasElement | null>(null);
    const imagePreviewWidth = ref(400);
    const imagePreviewHeight = ref(400);
    const originalImageCanvas = ref<HTMLCanvasElement | null>(null);
    const annotatedImageDataUrl = ref<string>('');
    const isOCRProcessing = ref(false);
    
    // Progress tracking
    const processingSteps = ref<ProcessingStep[]>([
      { name: 'Reading DICOM Headers', status: 'Parsing DICOM tags...', active: true, completed: false },
      { name: 'Processing Metadata', status: 'Pending', active: false, completed: false },
      { name: 'Identifying Private Tags', status: 'Pending', active: false, completed: false },
      { name: 'Text Analysis (OCR)', status: 'Pending', active: false, completed: false }
    ]);
    
    const progressPercentage = computed(() => {
      const totalSteps = processingSteps.value.length;
      const completedSteps = processingSteps.value.filter(step => step.completed).length;
      const activeStep = processingSteps.value.find(step => step.active);
      
      // If there's an active step, add 0.5 to the completed count for partial completion
      const completionRatio = activeStep ? (completedSteps + 0.5) / totalSteps : completedSteps / totalSteps;
      return Math.min(Math.floor(completionRatio * 100), 100);
    });
    
    /**
     * Updates the processing steps to simulate progress
     */
    const updateProcessingStep = (index: number, status: string, completed: boolean = false) => {
      if (index >= 0 && index < processingSteps.value.length) {
        // Mark previous steps as completed
        for (let i = 0; i < index; i++) {
          processingSteps.value[i].active = false;
          processingSteps.value[i].completed = true;
        }
        
        // Update current step
        processingSteps.value[index].status = status;
        processingSteps.value[index].active = !completed;
        processingSteps.value[index].completed = completed;
        
        // Reset next steps
        for (let i = index + 1; i < processingSteps.value.length; i++) {
          processingSteps.value[i].active = false;
          processingSteps.value[i].completed = false;
          processingSteps.value[i].status = 'Pending';
        }
      }
    };
    
    /**
     * Checks if a given DICOM tag is a private tag.
     *
     * A tag is considered private if it is included in the `privateTagsList`.
     *
     * @param {string} tag - The DICOM tag to check.
     * @returns {boolean} - Returns `true` if the tag is a private tag, otherwise `false`.
     */
    const isPrivateTag = (tag: string): boolean => {
      return privateTagsList.includes(tag) ||
        Object.entries(dicomDictionary).some(([code, name]) => {
          return (name === tag || code === tag) && privateTagsList.includes(code)
        });
    };
    
    /**
     * Gets the number of private tags in the DICOM summary
     * 
     * @returns {number} The count of private tags
     */
    const getPrivateTagsCount = (): number => {
      if (!dicomSummary.value) return 0;
      
      return Object.keys(dicomSummary.value).filter(tag => isPrivateTag(tag)).length;
    };
    
    /**
     * Gets all private tags from the DICOM summary
     * 
     * @returns {Object} Object containing only the private tags
     */
    const getPrivateTagsList = () => {
      if (!dicomSummary.value) return {};
      
      return Object.entries(dicomSummary.value)
        .filter(([key]) => isPrivateTag(key))
        .reduce((acc, [key, value]) => {
          acc[key] = value;
          return acc;
        }, {});
    };
    
    /**
     * Determine the category of a DICOM tag based on its name
     * 
     * @param {string} tag - The DICOM tag name
     * @returns {string} The category of the tag (Patient, Study, Image, or Other)
     */
    const getTagCategory = (tag: string): string => {
      const tagLower = tag.toLowerCase();
      
      if (tagLower.includes('patient') || tagLower.includes('person') || tagLower.includes('name') || 
          tagLower.includes('birth') || tagLower.includes('sex') || tagLower.includes('age')) {
        return 'Patient';
      } else if (tagLower.includes('study') || tagLower.includes('series') || 
                tagLower.includes('protocol') || tagLower.includes('acquisition')) {
        return 'Study';
      } else if (tagLower.includes('image') || tagLower.includes('pixel') || 
                tagLower.includes('window') || tagLower.includes('contrast') || 
                tagLower.includes('dimension')) {
        return 'Image';
      } else {
        return 'Other';
      }
    };
    
    /**
     * Get only tags belonging to a specific category
     * 
     * @param {string} category - The category to filter by
     * @returns {Object} Object containing only tags of the specified category
     */
    const getTagsByCategory = (category: string) => {
      if (!dicomSummary.value) return {};
      
      return Object.entries(dicomSummary.value)
        .filter(([key]) => getTagCategory(key) === category)
        .reduce((acc, [key, value]) => {
          acc[key] = value;
          return acc;
        }, {});
    };
    
    /**
     * Get the count of tags in a specific category
     * 
     * @param {string} category - The category to count
     * @returns {number} The number of tags in that category
     */
    const getTagsCountByCategory = (category: string): number => {
      if (!dicomSummary.value) return 0;
      
      return Object.keys(dicomSummary.value)
        .filter(key => getTagCategory(key) === category)
        .length;
    };
    
    /**
     * Calculate a percentage representing privacy risk based on the number of private tags
     * 
     * @returns {number} A percentage value (0-100) representing privacy risk
     */
    const calculatePrivacyRiskPercentage = (): number => {
      const privateCount = getPrivateTagsCount();
      const totalCount = dicomSummary.value ? Object.keys(dicomSummary.value).length : 0;
      
      if (totalCount === 0) return 0;
      
      // Calculate risk percentage - cap at 90% to avoid full-scale
      return Math.min(90, Math.round((privateCount / totalCount) * 100) * 3);
    };

    /**
     * Get count of high-risk text elements
     */
    const getHighRiskTextCount = (): number => {
      if (!dicomOCRResults.value) return 0;
      return dicomOCRResults.value.detectedTexts.filter(text => text.riskLevel === 'high').length;
    };

    /**
     * Get count of medium-risk text elements
     */
    const getMediumRiskTextCount = (): number => {
      if (!dicomOCRResults.value) return 0;
      return dicomOCRResults.value.detectedTexts.filter(text => text.riskLevel === 'medium').length;
    };

    /**
     * Create annotated image with text detection areas
     */
    const createAnnotatedImage = async (): Promise<void> => {
        // Wait for canvas to be available
        if (!annotatedImageCanvas.value) {
          await new Promise(resolve => setTimeout(resolve, 100));
          if (!annotatedImageCanvas.value) {
            return;
          }
        }
        
        if (!dicomOCRResults.value || !dicomImageData.value) {
          return;
        }
      
      try {
        const canvas = annotatedImageCanvas.value;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        // Create an image from the stored base64 data
        const img = new Image();
        img.onload = () => {
          // Set canvas size
          const maxWidth = 400;
          const maxHeight = 400;
          const originalWidth = img.width;
          const originalHeight = img.height;
          
          // Calculate scale to fit within max dimensions
          const scale = Math.min(maxWidth / originalWidth, maxHeight / originalHeight);
          const scaledWidth = Math.floor(originalWidth * scale);
          const scaledHeight = Math.floor(originalHeight * scale);
          
          canvas.width = scaledWidth;
          canvas.height = scaledHeight;
          imagePreviewWidth.value = scaledWidth;
          imagePreviewHeight.value = scaledHeight;
          
          // Draw the original image (no annotations)
          ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
          
          // Convert canvas to data URL and store it
          const finalDataUrl = canvas.toDataURL('image/png');
          annotatedImageDataUrl.value = finalDataUrl;
          console.log('Annotated image created with', dicomOCRResults.value.detectedTexts.length, 'text areas');
        };
        
        // Set the image source to load it
        img.src = dicomImageData.value;
        
      } catch (error) {
        console.error('Error creating annotated image:', error);
      }
    };

    /**
     * Create a simple image preview without annotations
     */
    const createSimpleImagePreview = async (): Promise<void> => {
      // Wait for canvas to be available
      if (!annotatedImageCanvas.value) {
        await new Promise(resolve => setTimeout(resolve, 100));
        if (!annotatedImageCanvas.value) {
          return;
        }
      }
      
      if (!dicomImageData.value) return;
      
      try {
        const canvas = annotatedImageCanvas.value;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        console.log('Creating simple image preview...');
        const img = new Image();
        img.onload = () => {
          const maxWidth = 400;
          const maxHeight = 400;
          const scale = Math.min(maxWidth / img.width, maxHeight / img.height);
          const scaledWidth = Math.floor(img.width * scale);
          const scaledHeight = Math.floor(img.height * scale);
          
          canvas.width = scaledWidth;
          canvas.height = scaledHeight;
          imagePreviewWidth.value = scaledWidth;
          imagePreviewHeight.value = scaledHeight;
          
          // Draw the image
          ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
          
          // Convert to data URL and store
          const dataUrl = canvas.toDataURL('image/png');
          annotatedImageDataUrl.value = dataUrl;
          console.log('Simple image preview created');
        };
        img.src = dicomImageData.value;
      } catch (error) {
        console.error('Error creating simple image preview:', error);
      }
    };

    /**
     * Highlight a specific text area when clicked
     */
    const highlightTextArea = (index: number): void => {
      if (!dicomOCRResults.value || !annotatedImageCanvas.value) return;
      
      // Recreate the image with the selected area highlighted
      createAnnotatedImage().then(() => {
        // Additional highlighting could be added here
        console.log(`Highlighting text area ${index + 1}: ${dicomOCRResults.value?.detectedTexts[index]?.text}`);
      });
    };
    
    /**
     * Filter the DICOM tags based on the search input
     */
    const filteredTags = computed(() => {
      if (!dicomSummary.value) return {};
      if (!tagFilter.value) return dicomSummary.value;
      
      const searchTerm = tagFilter.value.toLowerCase();
      return Object.entries(dicomSummary.value)
        .filter(([key, value]) => {
          return key.toLowerCase().includes(searchTerm) || 
                 (value && value.toString().toLowerCase().includes(searchTerm));
        })
        .reduce((acc, [key, value]) => {
          acc[key] = value;
          return acc;
        }, {});
    });

    /**
     * Handles the action when the "Continue to Recommendation" button is clicked.
     * Logs a message and the current DICOM summary to the console.
     * Navigates to the 'DicomRecommendation' view, passing the result data.
     */
    const btnContinueToRecommendation = () => {
      console.log('Continue to Recommentation Scoring');
      console.log(dicomSummary.value);
      // Pass resultData to the next view
      router.push({
        name: 'DicomRecommendation'
      });
    };
    
    // Simulate data loading process on component mount
    onMounted(async () => {
      // Start with first step active
      updateProcessingStep(0, 'Parsing DICOM headers...', false);
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 250));
      
      // Move to next step
      updateProcessingStep(1, 'Extracting metadata...', false);
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Move to next step
      updateProcessingStep(2, 'Detecting private tags...', false);
      await new Promise(resolve => setTimeout(resolve, 280));
      
      // Move to OCR step
      updateProcessingStep(3, 'Analyzing text in image...', false);
      await new Promise(resolve => setTimeout(resolve, 400));
      
      // Complete all steps
      updateProcessingStep(3, 'Text analysis complete', true);
      
      // Hide loading overlay after a delay
      setTimeout(() => {
        isLoading.value = false;
        
        // Create image preview after loading is complete
        if (dicomImageData.value) {
          console.log('Scheduling image creation...');
          
          // Check if OCR has results or is still processing
          if (dicomOCRResults.value && dicomOCRResults.value.detectedTexts.length > 0) {
            console.log('Creating annotated image with OCR results...');
            setTimeout(() => {
              createAnnotatedImage();
            }, 100);
          } else {
            // OCR might still be processing, show loading state
            isOCRProcessing.value = true;
            console.log('OCR still processing, showing loading state...');
            
            // Create simple image preview while waiting
            setTimeout(() => {
              createSimpleImagePreview();
            }, 100);
            
            // Check for OCR results periodically
            const checkOCRInterval = setInterval(() => {
              if (dicomOCRResults.value && dicomOCRResults.value.detectedTexts.length > 0) {
                console.log('OCR completed, updating image with annotations...');
                isOCRProcessing.value = false;
                clearInterval(checkOCRInterval);
                createAnnotatedImage();
              }
            }, 1000); // Check every second
            
            // Stop checking after 65 seconds (OCR timeout + buffer)
            setTimeout(() => {
              clearInterval(checkOCRInterval);
              isOCRProcessing.value = false;
              console.log('OCR processing timeout reached');
            }, 65000);
          }
        }
      }, 200);
    });

    // Watch for tab changes to create annotated image when overview tab is selected
    watch(activeTab, async (newTab) => {
      if (newTab === 'overview' && dicomImageData.value && !annotatedImageDataUrl.value) {
        console.log('Overview tab selected, creating image preview...');
        
        // Wait for DOM to update
        await nextTick();
        
        setTimeout(async () => {
          if (dicomOCRResults.value && dicomOCRResults.value.detectedTexts.length > 0) {
            console.log('Creating annotated image...');
            await createAnnotatedImage();
          } else {
            console.log('Creating simple image preview...');
            await createSimpleImagePreview();
          }
        }, 200); // Increased timeout to ensure canvas is ready
      }
    });

    return {
      chkAgreeUploadMetaToServer,
      btnContinueToRecommendation,
      privateTagsList,
      dicomDictionary,
      dicomSummary,
      dicomOCRResults,
      dicomImageData,
      showPrivateHighlights,
      isLoading,
      processingSteps,
      progressPercentage,
      activeTab,
      tagFilter,
      isPrivateTag,
      getPrivateTagsCount,
      getPrivateTagsList,
      getTagCategory,
      getTagsByCategory,
      getTagsCountByCategory,
      calculatePrivacyRiskPercentage,
      getHighRiskTextCount,
      getMediumRiskTextCount,
      annotatedImageCanvas,
      imagePreviewWidth,
      imagePreviewHeight,
      annotatedImageDataUrl,
      isOCRProcessing,
      createAnnotatedImage,
      createSimpleImagePreview,
      highlightTextArea,
      filteredTags
    };
  },
});
</script>

<style scoped>
/* Progress indicator styles */
.progress-container {
  background-color: white;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.progress-header {
  margin-bottom: 1.5rem;
  text-align: center;
}

.progress-header h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: #2c3e50;
  font-weight: 600;
}

.progress-description {
  color: #566573;
  margin: 0;
}

.progress-tracker {
  margin-bottom: 1rem;
}

.progress-steps {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.progress-step {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.step-indicator {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
  border: 2px solid #e9ecef;
  color: #6c757d;
  font-weight: 600;
  flex-shrink: 0;
}

.progress-step.active .step-indicator {
  background-color: #e5f5ff;
  border-color: #3498db;
  color: #3498db;
}

.progress-step.completed .step-indicator {
  background-color: #3498db;
  border-color: #3498db;
  color: white;
}

.step-content {
  flex-grow: 1;
}

.step-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.progress-step.active .step-name {
  color: #3498db;
}

.step-status {
  font-size: 0.85rem;
  color: #6c757d;
}

.progress-step.active .step-status {
  color: #3498db;
}

.progress-bar-container {
  height: 8px;
  background-color: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
  margin-top: 1rem;
}

.progress-bar {
  height: 100%;
  background-color: #3498db;
  border-radius: 4px;
  transition: width 0.4s ease;
}

/* Dashboard summary cards */
.dashboard-summary {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

@media (min-width: 768px) {
  .dashboard-summary {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1200px) {
  .dashboard-summary {
    grid-template-columns: repeat(6, 1fr);
  }
}

.summary-card {
  display: flex;
  align-items: center;
  background-color: white;
  border-radius: 8px;
  padding: 1.25rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.summary-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 8px;
  margin-right: 1rem;
  color: white;
  font-size: 1.5rem;
}

.summary-icon.patient {
  background-color: #3498db;
}

.summary-icon.study {
  background-color: #2ecc71;
}

.summary-icon.image {
  background-color: #9b59b6;
}

.summary-icon.private {
  background-color: #e74c3c;
}

.summary-icon.text {
  background-color: #9b59b6;
}

.summary-icon.risk {
  background-color: #f39c12;
}

.summary-content h3 {
  font-size: 1.5rem;
  margin: 0;
  font-weight: 600;
  line-height: 1.2;
  color: #2c3e50;
}

.summary-content p {
  margin: 0.25rem 0 0;
  color: #7f8c8d;
  font-size: 0.9rem;
}

.private-card .summary-content h3 {
  color: #e74c3c;
}

.text-card .summary-content h3 {
  color: #9b59b6;
}

.risk-card .summary-content h3 {
  color: #f39c12;
}

/* Tab navigation */
.view-tabs {
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.tab-navigation {
  display: flex;
  border-bottom: 1px solid #e9ecef;
}

.tab-btn {
  padding: 1rem;
  border: none;
  background: none;
  font-weight: 500;
  color: #7f8c8d;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
  text-align: center;
}

.tab-btn:hover {
  background-color: #f8f9fa;
  color: #2c3e50;
}

.tab-btn.active {
  color: #3498db;
  border-bottom: 2px solid #3498db;
  font-weight: 600;
}

.tab-btn i {
  margin-right: 0.5rem;
}

.tab-content {
  padding: 1.5rem;
}

/* Overview tab styles */
.visualization-header {
  margin-bottom: 1.5rem;
}

.visualization-header h2 {
  font-size: 1.25rem;
  margin: 0 0 0.5rem;
  color: #2c3e50;
  font-weight: 600;
}

.visualization-header p {
  color: #7f8c8d;
  margin: 0;
  font-size: 0.9rem;
}

.tag-distribution {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

@media (min-width: 992px) {
  .tag-distribution {
    grid-template-columns: repeat(3, 1fr);
  }
}

.tag-category {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 1.25rem;
}

.tag-category h3 {
  font-size: 1.1rem;
  margin: 0 0 1rem;
  color: #2c3e50;
  font-weight: 600;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e9ecef;
}

.tag-list {
  max-height: 300px;
  overflow-y: auto;
}

.tag-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid #f1f1f1;
}

.tag-item:last-child {
  border-bottom: none;
}

.tag-name {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.tag-value {
  color: #7f8c8d;
  font-size: 0.9rem;
  word-break: break-word;
}

/* Privacy Risk Indicator */
.privacy-risk-container {
  margin-top: 2rem;
}

.risk-indicator {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
}

.risk-meter {
  margin: 1rem 0;
  position: relative;
}

.risk-level {
  height: 20px;
  background: linear-gradient(to right, #2ecc71, #f1c40f, #e74c3c);
  border-radius: 10px;
  position: relative;
  overflow: hidden;
}

.risk-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: #7f8c8d;
}

.risk-summary {
  margin-top: 1rem;
  text-align: center;
}

.risk-score {
  font-weight: 600;
  font-size: 1.2rem;
  color: #e74c3c;
}

.risk-advice {
  color: #7f8c8d;
  font-size: 0.9rem;
  font-style: italic;
}

/* All Tags tab styles */
.search-filter {
  margin-bottom: 1.5rem;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  font-size: 0.95rem;
}

.tags-table-container {
  overflow-x: auto;
}

.tags-table {
  width: 100%;
  border-collapse: collapse;
}

.tags-table th,
.tags-table td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

.tags-table th {
  font-weight: 600;
  color: #2c3e50;
  background-color: #f8f9fa;
}

.tags-table tr:hover {
  background-color: #f8f9fa;
}

.tags-table tr.private-tag {
  background-color: rgba(231, 76, 60, 0.05);
}

.tags-table tr.private-tag:hover {
  background-color: rgba(231, 76, 60, 0.1);
}

/* Private Tags tab styles */
.no-private-tags {
  text-align: center;
  padding: 2rem;
  color: #7f8c8d;
}

.private-tags-list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 768px) {
  .private-tags-list {
    grid-template-columns: repeat(2, 1fr);
  }
}

.private-tag-item {
  background-color: #fff5f5;
  border: 1px solid #f8d7da;
  border-radius: 8px;
  overflow: hidden;
}

.tag-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: #f8d7da;
}

.tag-name {
  font-weight: 600;
  color: #721c24;
}

.privacy-warning {
  font-size: 0.85rem;
  color: #721c24;
}

.tag-content {
  padding: 1rem;
}

.tag-recommendation {
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: #721c24;
  font-style: italic;
}

@media (min-width: 768px) {
  .progress-steps {
    flex-direction: row;
    justify-content: space-between;
  }
  
  .progress-step {
    flex-direction: column;
    text-align: center;
    flex: 1;
  }
  
  .step-content {
    min-width: 120px;
  }
}

/* Text Analysis Styles */
.text-analysis-container {
  padding: 0;
}

/* Image Preview with Annotations */
.image-preview-section {
  margin-bottom: 2rem;
}

.image-preview-section h3 {
  font-size: 1.1rem;
  margin: 0 0 1rem;
  color: #2c3e50;
  font-weight: 600;
}

.image-preview-container {
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
}

.image-wrapper {
  flex: 1;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
  background-color: #000000;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  padding: 1rem;
  position: relative;
}

.annotated-image {
  display: block !important;
  border-radius: 4px;
  max-width: 100%;
  height: auto;
  object-fit: contain;
}

.no-image-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  color: #6c757d;
  text-align: center;
}

.no-image-message i {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.no-image-message p {
  margin: 0 0 0.5rem;
  font-weight: 500;
}

.no-image-message small {
  font-size: 0.8rem;
  opacity: 0.8;
}

.image-legend {
  flex: 0 0 200px;
  background-color: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1rem;
}

/* Detected Text Sidebar */
.detected-text-sidebar {
  flex: 0 0 300px;
  background-color: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1rem;
  max-height: 500px;
  overflow-y: auto;
}

.detected-text-sidebar h4 {
  font-size: 0.95rem;
  margin: 0 0 1rem;
  color: #2c3e50;
  font-weight: 600;
  border-bottom: 2px solid #3498db;
  padding-bottom: 0.5rem;
}

.text-list-compact {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.text-item-compact {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 6px;
  border-left: 3px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: #f8f9fa;
}

.text-item-compact:hover {
  background-color: #e9ecef;
  transform: translateX(2px);
}

.text-item-compact.high {
  border-left-color: #dc3545;
  background-color: rgba(220, 53, 69, 0.05);
}

.text-item-compact.medium {
  border-left-color: #ffc107;
  background-color: rgba(255, 193, 7, 0.05);
}

.text-item-compact.low {
  border-left-color: #28a745;
  background-color: rgba(40, 167, 69, 0.05);
}

.text-number {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #3498db;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
}

.text-details {
  flex: 1;
  min-width: 0;
}

.text-value {
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.9rem;
  display: block;
  margin-bottom: 0.25rem;
  word-break: break-word;
}

.text-info {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.text-category-badge {
  font-size: 0.7rem;
  padding: 2px 6px;
  border-radius: 3px;
  font-weight: 500;
  text-transform: capitalize;
  white-space: nowrap;
}

.text-category-badge.high {
  background-color: #f8d7da;
  color: #721c24;
}

.text-category-badge.medium {
  background-color: #fff3cd;
  color: #856404;
}

.text-category-badge.low {
  background-color: #d4edda;
  color: #155724;
}

.text-confidence-badge {
  font-size: 0.7rem;
  color: #6c757d;
  background-color: #e9ecef;
  padding: 2px 6px;
  border-radius: 3px;
  white-space: nowrap;
}

.text-risk-indicator {
  flex-shrink: 0;
  font-size: 1.2rem;
}

.text-risk-indicator.high {
  color: #dc3545;
}

.text-risk-indicator.medium {
  color: #ffc107;
}

.text-risk-indicator.low {
  color: #28a745;
}

/* OCR Processing Overlay */
.ocr-processing-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  z-index: 10;
}

.ocr-processing-content {
  text-align: center;
  color: white;
  padding: 2rem;
}

.ocr-processing-content .spinner-border {
  width: 3rem;
  height: 3rem;
  margin-bottom: 1rem;
}

.ocr-processing-text {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 1rem 0 0.5rem;
}

.ocr-processing-hint {
  font-size: 0.85rem;
  opacity: 0.8;
}

.annotated-image.ocr-processing {
  opacity: 0.5;
}

/* OCR Status Box */
.ocr-status-box {
  text-align: center;
  padding: 1rem;
}

.ocr-status-icon {
  margin-bottom: 1rem;
}

.ocr-status-box h4 {
  font-size: 1rem;
  margin: 0 0 0.75rem;
  color: #2c3e50;
  font-weight: 600;
}

.ocr-status-message {
  font-size: 0.85rem;
  color: #6c757d;
  line-height: 1.5;
  margin-bottom: 0.75rem;
}

.ocr-progress-info {
  padding-top: 0.75rem;
  border-top: 1px solid #e9ecef;
}

.ocr-progress-info small {
  font-size: 0.75rem;
  color: #6c757d;
  font-style: italic;
}

.image-legend h4 {
  font-size: 0.9rem;
  margin: 0 0 0.75rem;
  color: #2c3e50;
  font-weight: 600;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 2px;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.legend-color.high-risk {
  background-color: #dc3545;
}

.legend-color.medium-risk {
  background-color: #ffc107;
}

.legend-color.low-risk {
  background-color: #28a745;
}

@media (max-width: 768px) {
  .image-preview-container {
    flex-direction: column;
  }
  
  .image-legend {
    flex: none;
  }
}

.text-summary-cards {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

@media (min-width: 768px) {
  .text-summary-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

.summary-card.text-total {
  border-left: 4px solid #3498db;
}

.summary-card.text-risk.high-risk {
  border-left: 4px solid #e74c3c;
}

.summary-card.text-risk.low-risk {
  border-left: 4px solid #2ecc71;
}

.summary-card.text-sensitive {
  border-left: 4px solid #f39c12;
}

.no-text-data {
  text-align: center;
  padding: 2rem;
  color: #7f8c8d;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.detected-text-section {
  margin-bottom: 2rem;
}

.detected-text-section h3 {
  font-size: 1.1rem;
  margin: 0 0 1rem;
  color: #2c3e50;
  font-weight: 600;
}

.text-list {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  background-color: white;
}

.text-item {
  padding: 1rem;
  border-bottom: 1px solid #f1f1f1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-item:last-child {
  border-bottom: none;
}

.text-item.high {
  background-color: rgba(231, 76, 60, 0.05);
  border-left: 4px solid #e74c3c;
}

.text-item.medium {
  background-color: rgba(255, 193, 7, 0.05);
  border-left: 4px solid #ffc107;
}

.text-item.low {
  background-color: rgba(40, 167, 69, 0.05);
  border-left: 4px solid #28a745;
}

.text-content {
  flex: 1;
}

.text-value {
  display: block;
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.text-category {
  font-size: 0.8rem;
  color: #6c757d;
  background-color: #e9ecef;
  padding: 2px 6px;
  border-radius: 3px;
  text-transform: capitalize;
}

.text-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.text-confidence {
  font-size: 0.8rem;
  color: #6c757d;
}

.text-risk-badge {
  font-size: 0.75rem;
  padding: 2px 6px;
  border-radius: 3px;
  font-weight: 500;
  text-transform: capitalize;
}

.text-risk-badge.high {
  background-color: #f8d7da;
  color: #721c24;
}

.text-risk-badge.medium {
  background-color: #fff3cd;
  color: #856404;
}

.text-risk-badge.low {
  background-color: #d4edda;
  color: #155724;
}

.text-recommendations {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  border: 1px solid #e9ecef;
}

.text-recommendations h3 {
  font-size: 1.1rem;
  margin: 0 0 1rem;
  color: #2c3e50;
  font-weight: 600;
}

.recommendations-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.recommendation-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.9rem;
}

.recommendation-item i {
  margin-top: 0.125rem;
  flex-shrink: 0;
}

.recommendation-item.high-priority {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.recommendation-item.medium-priority {
  background-color: #fff3cd;
  color: #856404;
  border: 1px solid #ffeaa7;
}

.recommendation-item.low-priority {
  background-color: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}
</style>