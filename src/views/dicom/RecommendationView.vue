<template>
  <div class="container-holder">
    <span class="page-title">recommendation</span>
    
    <!-- Progress indicator -->
    <div v-if="isLoading" class="progress-container">
      <div class="progress-header">
        <h3>Generating Recommendations</h3>
        <p class="progress-description">Analyzing your DICOM data to generate privacy enhancing recommendations</p>
      </div>
      
      <div class="progress-tracker">
        <div class="progress-steps">
          <div v-for="(step, index) in processingSteps" :key="index" 
               class="progress-step" 
               :class="{ 'active': step.active, 'completed': step.complete }">
            <div class="step-indicator">
              <span v-if="step.complete" class="step-check">✓</span>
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
    
    <!-- Recommendations Dashboard -->
    <div v-if="!isLoading" class="recommendations-dashboard">
      <!-- Summary Cards -->
      <div class="summary-row">
        <div class="summary-card primary">
          <div class="summary-icon">
            <i class="bi bi-shield-check"></i>
          </div>
          <div class="summary-content">
            <h3>{{ recommendations.length }}</h3>
            <p>Suggested Actions</p>
          </div>
        </div>
        
        <div class="summary-card danger">
          <div class="summary-icon">
            <i class="bi bi-shield-lock"></i>
          </div>
          <div class="summary-content">
            <h3>{{ getPrivacyRiskCount() }}</h3>
            <p>Privacy Risks</p>
          </div>
        </div>
        
        <div class="summary-card success">
          <div class="summary-icon">
            <i class="bi bi-check-circle"></i>
          </div>
          <div class="summary-content">
            <h3>{{ calculatePrivacyImprovement() }}%</h3>
            <p>Privacy Improvement</p>
          </div>
        </div>
      </div>
      
      <!-- Main Content -->
      <div class="main-content">
        <!-- Privacy Impact Visualization -->
        <div class="privacy-impact-section">
          <h2 class="section-title">Privacy Impact Assessment</h2>
          
          <div class="impact-comparison">
            <div class="before-after-container">
              <div class="impact-column">
                <div class="impact-header">Before Anonymization</div>
                <div class="impact-meter high">
                  <div class="impact-level" style="height: 85%"></div>
                  <div class="impact-value">High Risk</div>
                </div>
              </div>
              
              <div class="impact-arrow">
                <i class="bi bi-arrow-right"></i>
              </div>
              
              <div class="impact-column">
                <div class="impact-header">After Anonymization</div>
                <div class="impact-meter low">
                  <div class="impact-level" style="height: 20%"></div>
                  <div class="impact-value">Low Risk</div>
                </div>
              </div>
            </div>
            
            <div class="impact-details">
              <div class="impact-stat">
                <div class="stat-label">Privacy Protection</div>
                <div class="stat-value">{{ calculatePrivacyImprovement() }}%</div>
                <div class="stat-bar">
                  <div class="stat-fill" :style="{ width: `${calculatePrivacyImprovement()}%` }"></div>
                </div>
              </div>
              
              <div class="impact-stat">
                <div class="stat-label">Data Utility</div>
                <div class="stat-value">{{ calculateDataUtility() }}%</div>
                <div class="stat-bar">
                  <div class="stat-fill" :style="{ width: `${calculateDataUtility()}%` }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Recommendations Section -->
        <div class="recommendations-section">
          <h2 class="section-title">Recommended Anonymization Actions</h2>
          
           <div class="recommendations-tabs">
             <button 
               class="tab-btn" 
               :class="{ 'active': activeTab === 'all' }"
               @click="activeTab = 'all'">
               All Recommendations
             </button>
             <button 
               class="tab-btn" 
               :class="{ 'active': activeTab === 'patient' }"
               @click="activeTab = 'patient'">
               Patient Data
             </button>
             <button 
               class="tab-btn" 
               :class="{ 'active': activeTab === 'text' }"
               @click="activeTab = 'text'"
               v-if="dicomOCRResults">
               OCR Analysis
             </button>
           </div>
          
          <div class="recommendations-list">
            <div v-if="getFilteredRecommendations().length === 0" class="no-recommendations">
              <p>No recommendations found for this category.</p>
            </div>
            
            <div v-for="(recommendation, index) in getFilteredRecommendations()" :key="index" class="recommendation-item">
              <div class="recommendation-header">
                <span class="tag-name">{{ getTagFromRecommendation(recommendation) }}</span>
                <span class="tag-category">{{ getTagCategoryIcon(recommendation) }} {{ getTagCategory(recommendation) }}</span>
              </div>
              
              <div class="recommendation-content">
                <div class="tag-value">{{ getTagValueFromRecommendation(recommendation) }}</div>
                <div class="recommendation-action">
                  <i class="bi bi-arrow-right"></i>
                  <span>{{ recommendation }}</span>
                </div>
              </div>
              
              <div class="recommendation-impact">
                <div class="impact-badge high">
                  <i class="bi bi-shield-fill-exclamation"></i> High Privacy Impact
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Navigation buttons -->
    <div class="text-end flex-container" v-if="!isLoading">
      <div class="flex-left">
        <router-link to="/dicom/extraction-results" class="btn btn-secondary">Back</router-link>
      </div>
      <div class="flex-right">
        <button class="btn btn-outline-success me-2" @click="btnSaveProject">Save Project</button>
        <button class="btn btn-success" @click="btnDownloadRecommendation">Download Recommendation</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useRouter } from 'vue-router'
import { useStore } from 'vuex';
// Add type definitions for JSON imports
// @ts-ignore
import dicomTags from '@/assets/data/dicomTags.json';
// @ts-ignore
import dicomPrivateTags from '@/assets/data/dicomPrivateTags.json';

/**
 * @file RecommendationView.vue
 * @description This file defines the RecommendationView component for the MIET module in the EasyAnonPlatform project.
 * @module views/RecommendationView
 */
const store = useStore();

// Get recommendations from store or initialize empty array
const recommendations = computed(() => store.getters.getDicomRecommendations || []);
const dicomSummary = computed(() => store.getters.getDicomSummary || {});
const dicomOCRResults = computed(() => store.getters.getDicomOCRResults || null);
const privateTagsList: string[] = dicomPrivateTags;
const dicomDictionary: Record<string, string> = dicomTags;
const activeTab = ref('all');

// Get loading state from store or use local ref
const isLoading = computed({
  get: () => store.getters.getDicomRecommendationLoading,
  set: (value) => store.dispatch('updateDicomRecommendationLoading', value)
});

// Initialize steps in store if not present
const initializeStepsIfNeeded = () => {
  if (!store.getters.getDicomRecommendationSteps || store.getters.getDicomRecommendationSteps.length === 0) {
    store.dispatch('updateDicomRecommendationSteps', [
      { name: 'Analyzing DICOM Data', status: 'In progress...', active: true, complete: false },
      { name: 'Identifying Tags', status: 'Pending', active: false, complete: false },
      { name: 'Evaluating Privacy Risks', status: 'Pending', active: false, complete: false },
      { name: 'Generating Recommendations', status: 'Pending', active: false, complete: false }
    ]);
  }
};

// Get processing steps from store
const processingSteps = computed(() => store.getters.getDicomRecommendationSteps || []);

// Calculate progress percentage based on completed steps
const progressPercentage = computed(() => {
  if (!processingSteps.value || processingSteps.value.length === 0) return 0;
  
  const totalSteps = processingSteps.value.length;
  const completedSteps = processingSteps.value.filter(step => step.complete).length;
  const activeStep = processingSteps.value.find(step => step.active);
  
  // If there's an active step, add 0.5 to the completed count for partial completion
  const completionRatio = activeStep ? (completedSteps + 0.5) / totalSteps : completedSteps / totalSteps;
  return Math.min(Math.floor(completionRatio * 100), 100);
});

/**
 * Updates the processing steps to simulate progress
 */
const updateProcessingStep = (index: number, complete = false) => {
  // Get current steps
  const steps = [...processingSteps.value];
  
  // Ensure we have steps to work with
  if (!steps || steps.length === 0) {
    initializeStepsIfNeeded();
    return;
  }
  
  // Make sure index is valid
  if (index < 0 || index >= steps.length) {
    console.error('Invalid step index:', index);
    return;
  }
  
  // Update steps based on parameters
  if (complete) {
    steps[index] = { ...steps[index], complete: true, active: false };
  } else {
    // Mark current step as active and previous steps as complete
    for (let i = 0; i < steps.length; i++) {
      if (i < index) {
        steps[i] = { ...steps[i], complete: true, active: false };
      } else if (i === index) {
        steps[i] = { ...steps[i], active: true };
      } else {
        steps[i] = { ...steps[i], active: false };
      }
    }
  }
  
  // Update store
  store.dispatch('updateDicomRecommendationSteps', steps);
};

/**
 * Lifecycle hook that is called when the component is mounted.
 * Logs a message to the console and initializes recommendations.
 */
onMounted(() => {
  console.log('RecommendationView mounted');
  
  // Ensure we have steps
  initializeStepsIfNeeded();
  
  // Check if we need to initialize recommendations
  const hasCompletedSteps = processingSteps.value && processingSteps.value.some(step => step.complete);
  
  if (!hasCompletedSteps) {
    // First time viewing or reset state - initialize with animation
    initializeRecommendations();
  } else {
    // Returning to page - ensure loading is false to skip animation
    if (isLoading.value) {
      isLoading.value = false;
    }
    
    // Ensure recommendations are populated
    if (!recommendations.value || recommendations.value.length === 0) {
      generateRecommendations();
    }
  }
});

/**
 * Initializes the recommendations by simulating an API call.
 */
const initializeRecommendations = () => {
  // If recommendations already initialized, don't re-process
  if (recommendations.value && recommendations.value.length > 0) {
    isLoading.value = false;
    return;
  }

  // Initialize state
  isLoading.value = true;
  
  // Simulate step progress
  setTimeout(() => updateProcessingStep(1), 300);
  setTimeout(() => updateProcessingStep(2), 600);
  setTimeout(() => updateProcessingStep(3), 900);

  // Simulate API call
  setTimeout(() => {
    // Generate recommendations
    generateRecommendations();

    // Mark last step as complete
    updateProcessingStep(3, true);
    
    // Turn off loading
    isLoading.value = false;
  }, 1200);
};

/**
 * Generates recommendations based on DICOM attributes and OCR text analysis
 */
const generateRecommendations = () => {
  // Create a new array for recommendations
  const newRecommendations: string[] = [];
  
  // Generate recommendations based on DICOM metadata attributes
  if (dicomSummary.value) {
    Object.entries(dicomSummary.value).forEach(([key, value]) => {
      if (isPrivateTag(key)) {
        newRecommendations.push(`Remove metadata: ${key} - ${value}`);
      }
    });
  }
  
  // Generate recommendations based on OCR text analysis
  if (dicomOCRResults.value && dicomOCRResults.value.detectedTexts.length > 0) {
    dicomOCRResults.value.detectedTexts.forEach((textItem) => {
      if (textItem.riskLevel === 'high') {
        newRecommendations.push(`Remove text: ${textItem.text} (${textItem.category})`);
      } else if (textItem.riskLevel === 'medium') {
        newRecommendations.push(`Review text: ${textItem.text} (${textItem.category})`);
      }
    });
    
    // Add general text recommendations
    if (dicomOCRResults.value.hasSensitiveContent) {
      newRecommendations.push(`High priority: Remove or redact all detected text to prevent privacy violations`);
    }
    
    if (dicomOCRResults.value.detectedTexts.length > 0) {
      newRecommendations.push(`Consider using automated text redaction tools for comprehensive protection`);
    }
  }
  
  // Update recommendations in store
  store.dispatch('updateDicomRecommendations', newRecommendations);
};

/**
 * Checks if a given DICOM tag is a private tag.
 *
 * A tag is considered private if it is included in the `privateTagsList` or if it matches
 * any entry in the `dicomDictionary` where the name or code of the entry is in the `privateTagsList`.
 *
 * @param {string} tag - The DICOM tag to check.
 * @returns {boolean} - Returns `true` if the tag is a private tag, otherwise `false`.
 */
const isPrivateTag = (tag: string): boolean => {
  return (
    privateTagsList.includes(tag) ||
    Object.entries(dicomDictionary).some(([code, name]) => {
      return (name === tag || code === tag) && privateTagsList.includes(code)
    })
  )
}

/**
 * Gets the tag name from a recommendation string
 * 
 * @param {string} recommendation - The recommendation string
 * @returns {string} The tag name
 */
const getTagFromRecommendation = (recommendation: string): string => {
  // Format is typically "Remove: TagName - Value"
  const parts = recommendation.split(' - ');
  if (parts.length < 2) return '';
  
  const actionParts = parts[0].split(': ');
  if (actionParts.length < 2) return '';
  
  return actionParts[1];
}

/**
 * Gets the tag value from a recommendation string
 * 
 * @param {string} recommendation - The recommendation string
 * @returns {string} The tag value
 */
const getTagValueFromRecommendation = (recommendation: string): string => {
  // Format is typically "Remove: TagName - Value"
  const parts = recommendation.split(' - ');
  if (parts.length < 2) return '';
  
  return parts[1];
}

/**
 * Gets the category of a tag based on its name
 * 
 * @param {string} recommendation - The recommendation containing the tag
 * @returns {string} The category (Patient, Study, Image, Other)
 */
const getTagCategory = (recommendation: string): string => {
  const tagName = getTagFromRecommendation(recommendation);
  const tagLower = tagName.toLowerCase();
  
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
}

/**
 * Gets an icon for the tag category
 * 
 * @param {string} recommendation - The recommendation containing the tag
 * @returns {string} The Bootstrap icon class
 */
const getTagCategoryIcon = (recommendation: string): string => {
  const category = getTagCategory(recommendation);
  
  switch (category) {
    case 'Patient': return 'bi-person';
    case 'Study': return 'bi-file-medical';
    case 'Image': return 'bi-image';
    default: return 'bi-tag';
  }
}

/**
 * Gets filtered recommendations based on the active tab
 * 
 * @returns {Array} The filtered recommendations
 */
const getFilteredRecommendations = (): string[] => {
  if (activeTab.value === 'all') {
    return recommendations.value;
  }
  
  return recommendations.value.filter(rec => {
    const lowerRec = rec.toLowerCase();
    
    // Handle text analysis tab separately
    if (activeTab.value === 'text') {
      return lowerRec.includes('text') || lowerRec.includes('remove text') || lowerRec.includes('review text') || lowerRec.includes('redact');
    }
    
    const category = getTagCategory(rec).toLowerCase();
    return category === activeTab.value;
  });
}

/**
 * Gets the count of high privacy risk tags
 * 
 * @returns {number} The count of high privacy risk tags
 */
const getPrivacyRiskCount = (): number => {
  return recommendations.value.length;
}

/**
 * Calculates the estimated privacy improvement percentage
 * 
 * @returns {number} Privacy improvement percentage
 */
const calculatePrivacyImprovement = (): number => {
  // Simple calculation: if we have recommendations, assuming following them will give 80% improvement
  if (recommendations.value.length > 0) {
    return 80;
  }
  return 0;
}

/**
 * Calculates the estimated data utility percentage after anonymization
 * 
 * @returns {number} Data utility percentage
 */
const calculateDataUtility = (): number => {
  // Simple calculation: estimate that we retain 90% utility after anonymization
  return 90;
}

/**
 * Handles the download recommendation button click event.
 * Logs a message to the console indicating that the download recommendation action has been triggered.
 */
const btnDownloadRecommendation = () => {
  console.log('Download recommendation');
  
  // Create a JSON blob with the recommendations
  const jsonData = JSON.stringify({
    recommendations: recommendations.value,
    dicomSummary: dicomSummary.value,
    timestamp: new Date().toISOString()
  }, null, 2);
  
  const blob = new Blob([jsonData], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'dicom_anonymization_recommendations.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Function to handle the save project button click event.
 * Logs 'Save project' to the console.
 */
const btnSaveProject = () => {
  console.log('Save project');
  
  // Create a JSON blob with the complete project data
  const jsonData = JSON.stringify({
    dicomSummary: dicomSummary.value,
    recommendations: recommendations.value,
    timestamp: new Date().toISOString()
  }, null, 2);
  
  const blob = new Blob([jsonData], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'easyanon_dicom_project.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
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

/* Recommendations Dashboard */
.recommendations-dashboard {
  margin-bottom: 2rem;
}

/* Summary Cards */
.summary-row {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

@media (min-width: 768px) {
  .summary-row {
    grid-template-columns: repeat(3, 1fr);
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

.summary-card.primary {
  border-left: 4px solid #3498db;
}

.summary-card.danger {
  border-left: 4px solid #e74c3c;
}

.summary-card.success {
  border-left: 4px solid #2ecc71;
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

.summary-card.primary .summary-icon {
  background-color: #3498db;
}

.summary-card.danger .summary-icon {
  background-color: #e74c3c;
}

.summary-card.success .summary-icon {
  background-color: #2ecc71;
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

/* Main Content Layout */
.main-content {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}

@media (min-width: 992px) {
  .main-content {
    grid-template-columns: 1fr 1fr;
  }
}

/* Privacy Impact Section */
.privacy-impact-section {
  background-color: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.section-title {
  font-size: 1.25rem;
  margin: 0 0 1.5rem;
  color: #2c3e50;
  font-weight: 600;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 0.75rem;
}

.impact-comparison {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.before-after-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
}

.impact-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 120px;
}

.impact-header {
  font-size: 0.9rem;
  color: #7f8c8d;
  text-align: center;
  margin-bottom: 1rem;
}

.impact-meter {
  width: 40px;
  height: 200px;
  background-color: #f8f9fa;
  border-radius: 20px;
  overflow: hidden;
  position: relative;
  border: 1px solid #e9ecef;
}

.impact-level {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  transition: height 1s ease;
}

.impact-meter.high .impact-level {
  background-color: #e74c3c;
}

.impact-meter.low .impact-level {
  background-color: #2ecc71;
}

.impact-value {
  position: absolute;
  bottom: -30px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.85rem;
  font-weight: 500;
  white-space: nowrap;
  color: #2c3e50;
}

.impact-arrow {
  font-size: 2rem;
  color: #7f8c8d;
}

.impact-details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.impact-stat {
  width: 100%;
}

.stat-label {
  font-size: 0.9rem;
  color: #7f8c8d;
  margin-bottom: 0.5rem;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.stat-bar {
  height: 8px;
  background-color: #f8f9fa;
  border-radius: 4px;
  overflow: hidden;
}

.stat-fill {
  height: 100%;
  background-color: #3498db;
  border-radius: 4px;
  transition: width 1s ease;
}

/* Recommendations Section */
.recommendations-section {
  background-color: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.recommendations-tabs {
  display: flex;
  flex-wrap: wrap;
  border-bottom: 1px solid #e9ecef;
  margin-bottom: 1.5rem;
}

.tab-btn {
  padding: 0.75rem 1rem;
  border: none;
  background: none;
  font-weight: 500;
  color: #7f8c8d;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: -1px;
}

.tab-btn:hover {
  color: #2c3e50;
}

.tab-btn.active {
  color: #3498db;
  border-bottom: 2px solid #3498db;
  font-weight: 600;
}

.recommendations-list {
  max-height: 500px;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.no-recommendations {
  text-align: center;
  padding: 2rem;
  color: #7f8c8d;
}

.recommendation-item {
  background-color: #f8f9fa;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 1rem;
}

.recommendation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: rgba(52, 152, 219, 0.1);
  border-bottom: 1px solid rgba(52, 152, 219, 0.2);
}

.tag-name {
  font-weight: 600;
  color: #2c3e50;
}

.tag-category {
  font-size: 0.85rem;
  color: #7f8c8d;
}

.recommendation-content {
  padding: 1rem;
}

.tag-value {
  color: #7f8c8d;
  margin-bottom: 0.75rem;
  font-size: 0.9rem;
  font-family: 'Courier New', monospace;
}

.recommendation-action {
  color: #e74c3c;
  font-weight: 500;
}

.recommendation-action i {
  margin-right: 0.5rem;
}

.recommendation-impact {
  padding: 0 1rem 1rem;
}

.impact-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
}

.impact-badge.high {
  background-color: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.impact-badge i {
  margin-right: 0.25rem;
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
</style>
