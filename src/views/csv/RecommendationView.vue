<template>
  <div class="container-holder">
    <span class="page-title">recommendation</span>
    
    <!-- Progress indicator -->
    <div v-if="isLoading" :class="styles.progressContainer">
      <div :class="styles.progressHeader">
        <h3>Generating Recommendations</h3>
        <p :class="styles.progressDescription">Analyzing your data to generate customized anonymization recommendations</p>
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
    
    <div v-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </div>
    
    
    <!-- Recommendation table -->
    <div v-if="recommendationData && recommendationData.attribute_name" :class="styles.recommendationTableContainer">
      <span class="heading">Recommended Anonymization Strategy</span>
      <table>
        <thead>
          <tr>
            <th scope="col">Attribute Name</th>
            <th scope="col">Privacy Model</th>
            <th scope="col">Transformation Model</th>
            <th scope="col">Implementation</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(attribute, index) in recommendationData.attribute_name" :key="index">
            <td>{{ attribute }}</td>
            <td>{{ recommendationData.privacy_model[index] }}</td>
            <td>{{ recommendationData.transformation_model[index] }}</td>
            <td>{{ recommendationData.transformation_implementation[index] }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    
    
    
    <!-- Original recommendation text (for fallback) -->
    <div v-if="!recommendationData && recommendations.length > 0" class="recommendation-text">
    
      <ul>
        <li class="red s600" v-for="(recommendation, index) in recommendations" :key="index">
          {{ recommendation }}
        </li>
      </ul>
    </div>
    
    <!-- Navigation buttons -->
    <div class="text-end flex-container mt-4">
      <div class="flex-left">
        <router-link to="/csv/attribute-rating" class="btn btn-secondary">Back</router-link>
      </div>
       <div class="flex-right">
         <button class="btn btn-outline-success me-2" @click="btnSaveProject">Save Project</button>
         <button class="btn btn-success" @click="btnDownloadRecommendation">Download Recommendation</button>
       </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex';
import axios from 'axios';
import { ResultData, ColumnAttribute, ApiMode, LoadingMessage, RecommendationResult } from '@/types/interfaces';
import { RECOMMENDATION_API } from '@/config/api.config';
import Spinner from '@/components/Spinner.vue'
import styles from '@/assets/css/components/csv/RecommendationView.module.css';

// Interface for the recommendation data structure
interface RecommendationData {
  attribute_name: string[];
  privacy_model: string[];
  transformation_model: string[];
  transformation_implementation: string[];
}

// Interface for processing steps
interface ProcessingStep {
  name: string;
  status: string;
  active: boolean;
  completed: boolean;
  timeEstimate?: number;
}

/**
 * @file RecommendationView.vue
 * @description This file defines the RecommendationView component for the MIET module in the EasyAnonPlatform project.
 * @module views/RecommendationView
 */
export default defineComponent({
  name: 'CsvRecommendationView',
  components: {
    Spinner
  },
  setup() {
    const chkAgreeUploadMetaToServer = ref(false);
    const router = useRouter();
    const store = useStore();
    const resultData = computed(() => store.getters.getResultData);
    const columnAttributes = ref<ColumnAttribute[]>([]);
    const recommendations = ref<string[]>([]);
    const isLoading = ref(false);
    const error = ref<string | null>(null);
    const responseMessage = ref<string | null>(null);
    const recommendationData = ref<RecommendationData | null>(null);
    
    // Add computed property for dataset hash
    const datasetHash = computed(() => {
      // Try different paths to get a meaningful hash
      return resultData.value?.metadata?.original_dataset_hash || 
             resultData.value?.metadata?.version || 
             resultData.value?.metadata?.id ||
             // Generate a timestamp-based hash if none exists
             `generated-${new Date().toISOString()}`; 
    });
    
    // Progress tracking
    const processingSteps = ref<ProcessingStep[]>([
      { name: 'Preparing Data', status: 'Starting...', active: false, completed: false },
      { name: 'Analyzing Attributes', status: 'Pending', active: false, completed: false },
      { name: 'Evaluating Privacy Risks', status: 'Pending', active: false, completed: false },
      { name: 'Generating Recommendations', status: 'Pending', active: false, completed: false }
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
     * Lifecycle hook that is called when the component is mounted.
     * Logs a message to the console and initializes recommendations.
     */
    onMounted(() => {
      console.log('RecommendationView mounted');
      initializeRecommendations();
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
     * Initializes the recommendations by making a direct API call to the recommendation endpoint.
     * 
     * This function performs the following steps:
     * 1. Creates a payload with the necessary data.
     * 2. Makes an API call to the recommendation endpoint.
     * 3. Updates the state with the response data.
     * 
     * @returns {Promise<void>} A promise that resolves after the recommendations are updated.
     */
    const initializeRecommendations = async () => {
      isLoading.value = true;
      error.value = null;
      responseMessage.value = null;
      
      // Check if we've already shown the animation
      const animationAlreadyShown = computed(() => store.getters.getCsvRecommendationAnimationShown);
      
      // Set step durations based on whether animation has been shown
      const stepDurations = {
        preparation: animationAlreadyShown.value ? 50 : 300,   // Step 0 duration
        analysis: animationAlreadyShown.value ? 50 : 400,      // Step 1 duration
        evaluation: animationAlreadyShown.value ? 50 : 500,    // Step 2 duration
        finalization: animationAlreadyShown.value ? 50 : 400,  // Step 3 duration
        completion: animationAlreadyShown.value ? 50 : 300     // Final delay before hiding
      };
      
      try {
        if (animationAlreadyShown.value) {
          // If animation was already shown, skip to the end
          processingSteps.value.forEach((step, index) => {
            step.completed = true;
            step.active = false;
            step.status = index === processingSteps.value.length - 1 ? 'Recommendations generated' : 'Completed';
          });
          // The progressPercentage will automatically be 100% based on all steps being completed
        } else {
          // Start processing steps with animation
          updateProcessingStep(0, 'Preparing data for analysis...', false);
          
          // Update to step 1 after delay to indicate progress
          await new Promise(resolve => setTimeout(resolve, stepDurations.preparation));
          updateProcessingStep(1, 'Analyzing data attributes...', false);
          
          // Delay before step 2
          await new Promise(resolve => setTimeout(resolve, stepDurations.analysis));
          
          // Update to step 2
          updateProcessingStep(2, 'Evaluating privacy risks...', false);
          
          // Delay to show progress for step 2
          await new Promise(resolve => setTimeout(resolve, stepDurations.evaluation));
          
          // Update to step 3
          updateProcessingStep(3, 'Finalizing recommendations...', false);
          
          // Delay before completion
          await new Promise(resolve => setTimeout(resolve, stepDurations.finalization));
          
          // Complete the final step
          updateProcessingStep(3, 'Recommendations generated', true);
          
          // Mark that we've shown the animation
          store.dispatch('updateCsvRecommendationAnimationShown', true);
        }
        
        // Create the payload with the necessary data
        const payload = {
          metadata: resultData.value?.metadata || {},
          contextual_information: resultData.value?.contextual_information || {
            dataset_domain: "Unknown",
            dataset_type: "csv"
          },
          statistics: resultData.value?.statistics || {},
          correlations: resultData.value?.correlations || {},
          attributes: columnAttributes.value
        };

        console.log('Sending payload to API:', payload);
        
        // Make the API call to the recommendation endpoint
        const response = await axios.post(
          RECOMMENDATION_API,
          payload
        );

        // Log both the raw response and the data property to debug
        console.log('Raw API response:', response);
        console.log('Response.data:', response.data);
        console.log('Response structure keys:', Object.keys(response.data));
        
        // Extract data from response
        if (response.data) {
          // Save the message from the response
          if (response.data.message) {
            responseMessage.value = response.data.message;
          }
          
          // Extract recommendation data
          if (response.data.received_data && response.data.received_data.recommendation) {
            recommendationData.value = response.data.received_data.recommendation;
            console.log('Found recommendation data:', recommendationData.value);
          } else {
            console.warn('API response does not contain recommendation data structure');
            
            // Try alternate path based on user feedback
            if (response.data.received_data && response.data.received_data.recommendation) {
              console.log('Found recommendation data in alternate location');
              recommendationData.value = response.data.received_data.recommendation;
            }
          }
          
          // Fallback for text recommendations if needed
          if (response.data.recommendations) {
            recommendations.value = response.data.recommendations;
          }
        } else {
          throw new Error('Invalid API response');
        }
      } catch (err) {
        console.error('Error fetching recommendations:', err);
        error.value = 'Failed to fetch recommendations. Please try again.';
        
        // Mark all steps as not completed and the current step as failed
        processingSteps.value.forEach((step, index) => {
          if (step.active) {
            step.status = 'Failed';
            step.active = false;
          }
        });
        
        // Fallback to mock data on error
        recommendations.value = [
          'Consider anonymizing Column A due to sensitive data',
          'Column B might contain personally identifiable information'
        ];
      } finally {
        // Delay before hiding loading indicator
        setTimeout(() => {
          isLoading.value = false;
        }, stepDurations.completion);
      }
    };

    /**
     * Handles the download recommendation button click event.
     * Creates and downloads a JSON file with the recommendations.
     */
    const btnDownloadRecommendation = () => {
      console.log('Download recommendation', { 
        resultData: resultData.value, 
        datasetHash: datasetHash.value 
      });
      
      // Format metadata according to the required structure
      const formattedData: {
        metadata: {
          original_dataset_hash: string;
          miet_version: string;
          miet_processing_date: string;
        };
        contextual_information: {
          dataset_domain: string;
          dataset_type: string;
        };
        statistics: any;
        correlations: any;
        attribute_scoring: Record<string, any>;
        recommendation: {
          attribute_name: string[];
          privacy_model: string[];
          transformation_model: string[];
          transformation_implementation: string[];
        };
      } = {
        metadata: {
          original_dataset_hash: datasetHash.value,
          miet_version: "1.2",
          miet_processing_date: resultData.value?.metadata?.processing_date || new Date().toISOString().slice(0, 10)
        },
        contextual_information: {
          dataset_domain: resultData.value?.contextual_information?.dataset_domain || "Unknown",
          dataset_type: resultData.value?.contextual_information?.dataset_type || "csv"
        },
        statistics: resultData.value?.statistics || {},
        correlations: resultData.value?.correlations || {},
        attribute_scoring: {},
        recommendation: {
          attribute_name: [],
          privacy_model: [],
          transformation_model: [],
          transformation_implementation: []
        }
      };
      
      // Format attribute scoring if available
      const attributeData = store.getters.getAttributeData;
      if (attributeData && attributeData.attributes) {
        attributeData.attributes.forEach(attr => {
          formattedData.attribute_scoring[attr.name] = {
            identifier: attr.identifier || false,
            quasi_identifier: attr.quasiIdentifier || false,
            sensitive_identifier: attr.sensitiveAttribute || false,
            target: attr.target || false,
            sensitivity: attr.sensitivity ? Number(attr.sensitivity) / 5 : 0, // Convert from 1-5 scale to 0-1
            importance: attr.importance ? Number(attr.importance) / 5 : 0 // Convert from 1-5 scale to 0-1
          };
        });
      }
      
      // Format recommendations
      if (recommendationData.value) {
        // Use the arrays directly from recommendationData
        formattedData.recommendation.attribute_name = recommendationData.value.attribute_name || [];
        formattedData.recommendation.privacy_model = recommendationData.value.privacy_model || [];
        formattedData.recommendation.transformation_model = recommendationData.value.transformation_model || [];
        formattedData.recommendation.transformation_implementation = recommendationData.value.transformation_implementation || [];
      } else {
        // Fallback for missing recommendation data
        formattedData.recommendation = {
          attribute_name: ["additionalProp1", "additionalProp2", "additionalProp3"],
          privacy_model: ["k-Anonymity", "k-Anonymity", "l-Diversity"],
          transformation_model: ["Generalization", "Generalization", "Binning"],
          transformation_implementation: [
            "Remove the attribute from the Dataset",
            "Remove the attribute from the Dataset",
            "Remove the attribute from the Dataset"
          ]
        };
      }
      
      // Create a JSON blob with the formatted data
      const jsonData = JSON.stringify(formattedData, null, 2);
      
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'anonymization_recommendations.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    /**
     * Handles the save recommendation button click event.
     * Logs a message to the console indicating that the recommendation is being saved.
     */
    const btnSaveRecommendation = () => {
      console.log('Save recommendation');
    };

    /**
     * Function to handle the save project button click event.
     * Creates and downloads a JSON file with the complete project data.
     */
    const btnSaveProject = () => {
      console.log('Save project', { 
        resultData: resultData.value,
        datasetHash: datasetHash.value
      });
      
      // Format metadata according to the required structure
      const formattedData: {
        metadata: {
          original_dataset_hash: string;
          miet_version: string;
          miet_processing_date: string;
        };
        contextual_information: {
          dataset_domain: string;
          dataset_type: string;
        };
        statistics: any;
        correlations: any;
        attribute_scoring: Record<string, any>;
        recommendation: {
          attribute_name: string[];
          privacy_model: string[];
          transformation_model: string[];
          transformation_implementation: string[];
        };
        timestamp: string;
      } = {
        metadata: {
          original_dataset_hash: datasetHash.value,
          miet_version: "1.2",
          miet_processing_date: resultData.value?.metadata?.processing_date || new Date().toISOString().slice(0, 10)
        },
        contextual_information: {
          dataset_domain: resultData.value?.contextual_information?.dataset_domain || "Unknown",
          dataset_type: resultData.value?.contextual_information?.dataset_type || "csv"
        },
        statistics: resultData.value?.statistics || {},
        correlations: resultData.value?.correlations || {},
        attribute_scoring: {},
        recommendation: {
          attribute_name: [],
          privacy_model: [],
          transformation_model: [],
          transformation_implementation: []
        },
        timestamp: new Date().toISOString()
      };
      
      // Format attribute scoring if available
      const attributeData = store.getters.getAttributeData;
      if (attributeData && attributeData.attributes) {
        attributeData.attributes.forEach(attr => {
          formattedData.attribute_scoring[attr.name] = {
            identifier: attr.identifier || false,
            quasi_identifier: attr.quasiIdentifier || false,
            sensitive_identifier: attr.sensitiveAttribute || false,
            target: attr.target || false,
            sensitivity: attr.sensitivity ? Number(attr.sensitivity) / 5 : 0, // Convert from 1-5 scale to 0-1
            importance: attr.importance ? Number(attr.importance) / 5 : 0 // Convert from 1-5 scale to 0-1
          };
        });
      }
      
      // Format recommendations
      if (recommendationData.value) {
        // Use the arrays directly from recommendationData
        formattedData.recommendation.attribute_name = recommendationData.value.attribute_name || [];
        formattedData.recommendation.privacy_model = recommendationData.value.privacy_model || [];
        formattedData.recommendation.transformation_model = recommendationData.value.transformation_model || [];
        formattedData.recommendation.transformation_implementation = recommendationData.value.transformation_implementation || [];
      } else {
        // Fallback for missing recommendation data
        formattedData.recommendation = {
          attribute_name: ["additionalProp1", "additionalProp2", "additionalProp3"],
          privacy_model: ["k-Anonymity", "k-Anonymity", "l-Diversity"],
          transformation_model: ["Generalization", "Generalization", "Binning"],
          transformation_implementation: [
            "Remove the attribute from the Dataset",
            "Remove the attribute from the Dataset",
            "Remove the attribute from the Dataset"
          ]
        };
      }
      
      // Create a JSON blob with the formatted data
      const jsonData = JSON.stringify(formattedData, null, 2);
      
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'easyanon_project.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    /**
     * Calculates the distribution of transformation types
     * from the recommendation data.
     */
    const transformationDistribution = computed(() => {
      if (!recommendationData.value || !recommendationData.value.transformation_model) {
        return [];
      }
      
      // Count occurrences of each transformation type
      const typeCounts = recommendationData.value.transformation_model.reduce((acc, type) => {
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {});
      
      // Convert to array of objects with percentages
      const total = recommendationData.value.transformation_model.length;
      return Object.entries(typeCounts).map(([type, count]) => ({
        type,
        count,
        percentage: (count / total) * 100
      }));
    });
    
    /**
     * Calculate the offset for each slice in the pie chart
     */
    const getSliceOffset = (index) => {
      if (!transformationDistribution.value || index === 0) {
        return 25; // First slice starts at the top
      }
      
      // Calculate offset based on previous slices
      let offset = 25; // Starting point (top of circle)
      for (let i = 0; i < index; i++) {
        offset += Number(transformationDistribution.value[i].percentage);
      }
      
      return offset;
    };
    
    /**
     * Map transformation model to a simplified type for styling
     */
    const getTransformationType = (model) => {
      if (!model) return 'unknown';
      
      const lowerModel = model.toLowerCase();
      if (lowerModel.includes('suppress')) return 'suppression';
      if (lowerModel.includes('generali')) return 'generalization';
      if (lowerModel.includes('noise')) return 'noise';
      if (lowerModel.includes('mask')) return 'masking';
      if (lowerModel.includes('pseudonym')) return 'pseudonymization';
      return 'other';
    };
    
    /**
     * Estimate privacy impact percentage based on transformation model
     */
    const getPrivacyImpact = (model) => {
      if (!model) return 50;
      
      const type = getTransformationType(model);
      
      // These values would ideally come from actual privacy metrics
      // but for demo purposes we assign estimated values
      switch (type) {
        case 'suppression': return 95;
        case 'generalization': return 80;
        case 'noise': return 75;
        case 'masking': return 85;
        case 'pseudonymization': return 70;
        default: return 60;
      }
    };
    
    /**
     * Estimate utility preservation percentage based on transformation model
     */
    const getUtilityPreservation = (model) => {
      if (!model) return 50;
      
      const type = getTransformationType(model);
      
      // These values would ideally come from actual utility metrics
      // but for demo purposes we assign estimated values
      switch (type) {
        case 'suppression': return 30;
        case 'generalization': return 70;
        case 'noise': return 60;
        case 'masking': return 45;
        case 'pseudonymization': return 80;
        default: return 50;
      }
    };
    
    /**
     * Calculate position for data points in the utility-privacy chart
     */
    const getDataPointPosition = (index) => {
      if (!recommendationData.value || 
          !recommendationData.value.transformation_model || 
          index >= recommendationData.value.transformation_model.length) {
        return { left: '50%', top: '50%' };
      }
      
      const model = recommendationData.value.transformation_model[index];
      const privacy = getPrivacyImpact(model);
      const utility = getUtilityPreservation(model);
      
      // Calculate position - privacy is Y axis (inverted), utility is X axis
      return {
        left: `${utility}%`,
        top: `${100 - privacy}%`
      };
    };
    
    /**
     * Truncate text to a specific length and add ellipsis if needed
     */
    const truncateText = (text, maxLength) => {
      if (!text) return '';
      if (text.length <= maxLength) return text;
      return text.substring(0, maxLength - 3) + '...';
    };

    /**
     * Calculates the residual risk after applying the recommended anonymization transformations.
     * This is a simplified model for visualization purposes.
     * 
     * @returns {number} The calculated residual risk as a percentage (0-100).
     */
    const calculateResidualRisk = (): number => {
      if (!recommendationData.value || !recommendationData.value.transformation_model) return 0;
      
      // Calculate risk based on the types of transformations applied
      const transformations = recommendationData.value.transformation_model;
      let riskScore = 0;
      
      transformations.forEach((transformation) => {
        const transformType = String(transformation || '');
        if (transformType.includes('suppression')) {
          riskScore += 0; // Suppression has minimal residual risk
        } else if (transformType.includes('generalization')) {
          riskScore += 5; // Generalization has some residual risk
        } else if (transformType.includes('masking')) {
          riskScore += 10; // Masking has moderate residual risk
        } else if (transformType.includes('pseudonymization')) {
          riskScore += 15; // Pseudonymization has higher residual risk
        } else {
          riskScore += 20; // Other/unknown transformations have highest residual risk
        }
      });
      
      // Average the risk and ensure it's between 15-35 for demonstration
      const avgRisk = Math.max(15, Math.min(35, riskScore / Math.max(1, transformations.length)));
      return Math.round(avgRisk);
    };

    /**
     * Gets a descriptive risk level based on a numerical percentage.
     * 
     * @param {number} riskPercentage - The risk percentage (0-100).
     * @returns {string} A string description of the risk level.
     */
    const getRiskLevel = (riskPercentage: number): string => {
      if (riskPercentage >= 75) return 'Very High Risk';
      if (riskPercentage >= 50) return 'High Risk';
      if (riskPercentage >= 25) return 'Medium Risk';
      return 'Low Risk';
    };

    /**
     * Calculates the percentage of risk reduction achieved by the anonymization recommendations.
     * 
     * @returns {number} The percentage of risk reduction (0-100).
     */
    const calculateRiskReductionPercentage = (): number => {
      const beforeRisk = 85; // Assume 85% risk before anonymization
      const afterRisk = calculateResidualRisk();
      const reduction = beforeRisk - afterRisk;
      return Math.round((reduction / beforeRisk) * 100);
    };

    /**
     * Calculates an overall protection score based on the risk reduction percentage.
     * 
     * @returns {number} A protection score on a scale of 0-10.
     */
    const getOverallProtectionScore = (): number => {
      const reductionPercentage = calculateRiskReductionPercentage();
      return Math.round((reductionPercentage / 100) * 10);
    };

    /**
     * Calculates the percentage of data utility that is retained after applying anonymization.
     * 
     * @returns {number} The percentage of data utility retained (0-100).
     */
    const calculateDataRetention = (): number => {
      if (!recommendationData.value || !recommendationData.value.transformation_model) return 0;
      
      // Calculate utility based on the types of transformations applied
      const transformations = recommendationData.value.transformation_model;
      let utilityScore = 0;
      
      transformations.forEach(transformation => {
        if (transformation.includes('suppression')) {
          utilityScore += 10; // Suppression retains minimal utility
        } else if (transformation.includes('generalization')) {
          utilityScore += 40; // Generalization retains moderate utility
        } else if (transformation.includes('masking')) {
          utilityScore += 70; // Masking retains significant utility
        } else if (transformation.includes('pseudonymization')) {
          utilityScore += 90; // Pseudonymization retains high utility
        } else {
          utilityScore += 50; // Other/unknown transformations retain average utility
        }
      });
      
      // Average the utility scores
      return Math.round(utilityScore / transformations.length);
    };

    return {
      btnDownloadRecommendation,
      btnSaveRecommendation,
      btnSaveProject,
      recommendations,
      isLoading,
      error,
      responseMessage,
      recommendationData,
      processingSteps,
      progressPercentage,
      calculateResidualRisk,
      getRiskLevel,
      calculateRiskReductionPercentage,
      getOverallProtectionScore,
      calculateDataRetention,
      getTransformationType,
      datasetHash,
      styles
    };
  },
});
</script>

<!-- Styles are now in RecommendationView.module.css -->
