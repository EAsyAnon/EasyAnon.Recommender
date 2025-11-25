<template>
  <div class="container-holder">
    <span class="page-title">attribute rating</span>
    
    <!-- Progress indicator -->
    <div v-if="isLoading" :class="styles.progressContainer">
      <div :class="styles.progressHeader">
        <h3>Loading Attribute Data</h3>
        <p :class="styles.progressDescription">Preparing attributes for privacy classification</p>
      </div>
      
      <div :class="styles.progressTracker">
        <div :class="styles.progressSteps">
          <div v-for="(step, index) in processingSteps" :key="index" 
               :class="[styles.progressStep, step.active ? styles.active : '', step.completed ? styles.completed : '']">
            <div :class="styles.stepIndicator">
              <span v-if="step.completed" class="step-check">✓</span>
              <span v-else class="step-number">{{ index + 1 }}</span>
            </div>
            <div :class="styles.stepContent">
              <div :class="styles.stepName">{{ step.name }}</div>
              <div :class="styles.stepStatus">{{ step.status }}</div>
            </div>
          </div>
        </div>
        
        <div :class="styles.progressBarContainer">
          <div :class="styles.progressBar" :style="{ width: `${progressPercentage}%` }"></div>
        </div>
      </div>
    </div>
    
    <!-- Error message -->
    <div v-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </div>
    
    <!-- Main heading and description (hidden when loading) -->
    <div v-if="!isLoading" :class="styles.classificationHeader">
      <h2>Attribute Privacy Classification</h2>
      <p :class="styles.subtitle">
        Rate and classify your data attributes to generate accurate anonymization recommendations.
        Identify which columns contain sensitive personal information, identifiers, or quasi-identifiers
        that could potentially be used to re-identify individuals in your dataset.
      </p>
    </div>
    
    <!-- Attribute rating table - hidden when loading or on error -->
    <div v-if="!isLoading && !error" :class="styles.attributeRatingTable">
      <table :class="styles.styledTable">
        <thead>
          <tr>
            <th>Column</th>
            <th>IDENTIFIER</th>
            <th>QUASI IDENTIFIER</th>
            <th>SENSITIVE ATTRIBUTE</th>
            <th>TARGET</th>
            <th>SENSITIVITY</th>
            <th>IMPORTANCE</th>
          </tr>
        </thead>
        <tbody>
          <!-- Loop through columnAttributes and create a row for each attribute -->
          <tr v-for="(attr, index) in columnAttributes" :key="index" :class="{ 'even-row': index % 2 === 0 }">
            <td :class="styles.columnName">{{ attr.name }}</td>

            <!-- Identifier checkbox -->
            <td :class="styles.checkboxCell">
              <div :class="styles.checkboxWrapper">
                <input type="checkbox" :class="styles.styledCheckbox" :id="`${attr.name}-identifier-${index}`" v-model="attr.identifier" data-jcf="no" />
                <label :for="`${attr.name}-identifier-${index}`" :class="[styles.checkboxLabel, styles.identifierCheck]"></label>
              </div>
            </td>

            <!-- Quasi Identifier checkbox -->
            <td :class="styles.checkboxCell">
              <div :class="styles.checkboxWrapper">
                <input type="checkbox" :class="styles.styledCheckbox" :id="`${attr.name}-quasiIdentifier-${index}`" v-model="attr.quasiIdentifier" data-jcf="no" />
                <label :for="`${attr.name}-quasiIdentifier-${index}`" :class="[styles.checkboxLabel, styles.quasiCheck]"></label>
              </div>
            </td>

            <!-- Sensitive Attribute checkbox -->
            <td :class="styles.checkboxCell">
              <div :class="styles.checkboxWrapper">
                <input type="checkbox" :class="styles.styledCheckbox" :id="`${attr.name}-sensitiveAttribute-${index}`"
                  v-model="attr.sensitiveAttribute" data-jcf="no" />
                <label :for="`${attr.name}-sensitiveAttribute-${index}`" :class="[styles.checkboxLabel, styles.sensitiveCheck]"></label>
              </div>
            </td>

            <!-- Target checkbox -->
            <td :class="styles.checkboxCell">
              <div :class="styles.checkboxWrapper">
                <input type="checkbox" :class="styles.styledCheckbox" :id="`${attr.name}-target-${index}`" v-model="attr.target" data-jcf="no" />
                <label :for="`${attr.name}-target-${index}`" :class="[styles.checkboxLabel, styles.targetCheck]"></label>
              </div>
            </td>

            <!-- Sensitivity range input -->
            <td :class="styles.rangeCell">
              <div :class="styles.rangeHolder">
                <input type="range" :class="styles.styledRange" :id="`${attr.name}-sensitivity-${index}`" min="1" max="5"
                  v-model="attr.sensitivity" />
                <div :class="styles.rangeValue">{{ attr.sensitivity }}/5</div>
              </div>
            </td>

            <!-- Importance range input -->
            <td :class="styles.rangeCell">
              <div :class="styles.rangeHolder">
                <input type="range" :class="styles.styledRange" :id="`${attr.name}-importance-${index}`" min="1" max="5"
                  v-model="attr.importance" />
                <div :class="styles.rangeValue">{{ attr.importance }}/5</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- Classification cards section - moved below the table -->
    <div v-if="!isLoading && !error" :class="styles.twoCols">
      <div :class="styles.classificationCards">
        <div :class="styles.classificationCard">
          <div :class="[styles.cardIcon, styles.identifier]">
            <i class="bi bi-person-badge"></i>
          </div>
          <div :class="styles.cardContent">
            <h3>Identifier</h3>
            <p>Directly identifies an individual (e.g., name, email, SSN)</p>
          </div>
        </div>
        
        <div :class="styles.classificationCard">
          <div :class="[styles.cardIcon, styles.quasi]">
            <i class="bi bi-people"></i>
          </div>
          <div :class="styles.cardContent">
            <h3>Quasi-Identifier</h3>
            <p>Could identify when combined with other data (e.g., age, zip code, gender)</p>
          </div>
        </div>
        
        <div :class="styles.classificationCard">
          <div :class="[styles.cardIcon, styles.sensitive]">
            <i class="bi bi-shield-lock"></i>
          </div>
          <div :class="styles.cardContent">
            <h3>Sensitive Attribute</h3>
            <p>Contains private information (e.g., medical data, salary, religion)</p>
          </div>
        </div>
        
        <div :class="styles.classificationCard">
          <div :class="[styles.cardIcon, styles.target]">
            <i class="bi bi-bullseye"></i>
          </div>
          <div :class="styles.cardContent">
            <h3>Target</h3>
            <p>The attribute you want to preserve for analysis</p>
          </div>
        </div>
      </div>
      
      <div :class="styles.scaleExplanation">
        <div class="scale-item">
          <h4>Sensitivity <span :class="styles.scaleBadge">1-5</span></h4>
          <p>Rate the privacy risk associated with the attribute</p>
        </div>
        <div class="scale-item">
          <h4>Importance <span :class="styles.scaleBadge">1-5</span></h4>
          <p>Rate the utility or value for your analysis</p>
        </div>
      </div>
    </div>
    
    <div v-if="!isLoading && !error" class="text-end flex-container">
      <div class="flex-left">
        <!-- Back button to navigate to extraction-results -->
        <router-link to="/csv/extraction-results" class="btn btn-secondary">Back</router-link>
      </div>
      <div class="flex-right">
        <!-- Continue button to trigger btnContinueToRecommendation method -->
        <button @click="btnContinueToRecommendation" class="btn btn-primary">
          Continue
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex';
import { ResultData, ColumnAttribute } from '@/types/interfaces';
import styles from '@/assets/css/components/csv/AttributeRatingView.module.css';

// Interface for processing steps
interface ProcessingStep {
  name: string;
  status: string;
  active: boolean;
  completed: boolean;
  timeEstimate?: number;
}

export default defineComponent({
  name: 'CsvAttributeRatingView',
  setup() {
    const chkAgreeUploadMetaToServer = ref(false);
    const router = useRouter();
    const store = useStore();
    const resultData = computed(() => store.getters.getResultData);
    const columnAttributes = ref<ColumnAttribute[]>([]);
    const isLoading = ref(false);
    const error = ref(null);
    
    // Progress tracking
    const processingSteps = ref<ProcessingStep[]>([
      { name: 'Retrieving Data', status: 'Starting...', active: false, completed: false },
      { name: 'Analyzing Columns', status: 'Pending', active: false, completed: false },
      { name: 'Preparing Interface', status: 'Pending', active: false, completed: false }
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

    // Run the function when the component is mounted
    onMounted(() => {
      fetchColumnAttributes();
    });

    // Function to fetch attribute statistics from the API
    const fetchColumnAttributes = async () => {
      try {
        // Set loading state
        isLoading.value = true;
        
        // Start processing steps
        updateProcessingStep(0, 'Retrieving data from storage...', false);
        
        // Short delay to simulate processing
        await new Promise(resolve => setTimeout(resolve, 200));
        
        // Update to step 1
        updateProcessingStep(1, 'Analyzing column attributes...', false);
        
        // Either use an API call or get from store
        const response = await store.dispatch('fetchColumnAttributes');
        
        // Another short delay
        await new Promise(resolve => setTimeout(resolve, 250));
        
        // Update to step 2
        updateProcessingStep(2, 'Preparing classification interface...', false);
        
        if (response && response.length > 0) {
          columnAttributes.value = response.map(attr => ({
            name: attr.name,
            identifier: attr.identifier || false,
            quasiIdentifier: attr.quasiIdentifier || false,
            sensitiveAttribute: attr.sensitiveAttribute || false,
            target: attr.target || false,
            sensitivity: attr.sensitivity || 1,
            importance: attr.importance || 1,
          }));
        } else {
          // Fallback if no data from API
          columnAttributes.value = Object.keys(resultData.value.statistics).map((name) => ({
            name,
            identifier: false,
            quasiIdentifier: false,
            sensitiveAttribute: false,
            target: false,
            sensitivity: 1,
            importance: 1,
          }));
        }
        
        // Complete the final step after a delay
        await new Promise(resolve => setTimeout(resolve, 200));
        updateProcessingStep(2, 'Interface ready', true);
        
      } catch (err) {
        console.error('Error fetching column attributes:', err);
        // Set error state or fallback data
        error.value = 'Failed to fetch column attributes';
        
        // Mark all steps as not completed and the current step as failed
        processingSteps.value.forEach((step, index) => {
          if (step.active) {
            step.status = 'Failed';
            step.active = false;
          }
        });
      } finally {
        // Clear loading state after a delay
        setTimeout(() => {
          isLoading.value = false;
        }, 150);
      }
    };

    const btnContinueToRecommendation = () => {
      // Store the attribute ratings in the store
      const attributeData = {
        attributes: columnAttributes.value,
      };
      
      // Save attributes to store before navigating
      store.dispatch('updateAttributeData', attributeData);
      
      // Navigate to recommendation view
      router.push({
        name: 'CsvRecommendation'
      });
    };


    return {
      chkAgreeUploadMetaToServer,
      columnAttributes,
      btnContinueToRecommendation,
      isLoading,
      error,
      processingSteps,
      progressPercentage,
      styles
    };
  },
});
</script>

<!-- Styles are now in AttributeRatingView.module.css -->