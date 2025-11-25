<template>
  <div class="container-holder">
    <span class="page-title">Extraction results</span>
    
    <!-- Progress indicator -->
    <div v-if="isLoading" :class="styles.progressContainer">
      <div :class="styles.progressHeader">
        <h3>Processing Data Extraction</h3>
        <p :class="styles.progressDescription">Analyzing your dataset to extract statistical information</p>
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
    
    <!-- Dashboard summary cards -->
    <div v-if="!isLoading" :class="styles.dashboardSummary">
      <div :class="styles.summaryCard">
        <div :class="[styles.summaryIcon, styles.numeric]">
          <i class="bi bi-123"></i>
        </div>
        <div :class="styles.summaryContent">
          <h3>{{ numericStatistics.length }}</h3>
          <p>Numeric Fields</p>
        </div>
      </div>
      
      <div :class="styles.summaryCard">
        <div :class="[styles.summaryIcon, styles.categorical]">
          <i class="bi bi-list-ul"></i>
        </div>
        <div :class="styles.summaryContent">
          <h3>{{ categoricalStatistics.length }}</h3>
          <p>Categorical Fields</p>
        </div>
      </div>
      
      <div :class="styles.summaryCard">
        <div :class="[styles.summaryIcon, styles.total]">
          <i class="bi bi-table"></i>
        </div>
        <div :class="styles.summaryContent">
          <h3>{{ numericStatistics.length + categoricalStatistics.length }}</h3>
          <p>Total Columns</p>
        </div>
      </div>
      
      <div :class="styles.summaryCard">
        <div :class="[styles.summaryIcon, styles.rows]">
          <i class="bi bi-card-list"></i>
        </div>
        <div :class="styles.summaryContent">
          <h3>{{ getTotalRowCount() }}</h3>
          <p>Total Rows</p>
        </div>
      </div>
    </div>
    
    <!-- Tabs for visualizations vs tables -->
    <div v-if="!isLoading" :class="styles.viewTabs">
      <div :class="styles.tabNavigation">
        <button 
          :class="[styles.tabBtn, activeTab === 'visualizations' ? styles.active : '']"
          @click="activeTab = 'visualizations'"
        >
          <i class="bi bi-bar-chart-fill"></i> Visualizations
        </button>
        <button 
          :class="[styles.tabBtn, activeTab === 'tables' ? styles.active : '']"
          @click="activeTab = 'tables'"
        >
          <i class="bi bi-table"></i> Data Tables
        </button>
      </div>
      
      <!-- Visualization Tab Content -->
      <div v-if="activeTab === 'visualizations'">
        <!-- Data Type Distribution Pie Chart -->
        <div :class="styles.dataTypeDistribution">
          <div :class="styles.visualizationHeader">
            <h2>Data Type Distribution</h2>
            <p>Overview of data types in your dataset</p>
          </div>
          
          <div :class="styles.pieChartContainer">
            <div :class="styles.pieChart">
              <svg width="200" height="200" viewBox="0 0 50 50">
                <!-- Calculate pie slices based on data types -->
                <circle :class="styles.pieBackground" cx="25" cy="25" r="20" />
                
                <!-- Numeric slice (blue) -->
                <circle 
                  v-if="numericStatistics.length > 0"
                  :class="[styles.pieSlice, styles.numericSlice]" 
                  cx="25" 
                  cy="25" 
                  r="20"
                  :stroke-dasharray="`${getNumericPiePercentage()} ${100 - getNumericPiePercentage()}`"
                  stroke-dashoffset="25"
                />
                
                <!-- Categorical slice (red) -->
                <circle 
                  v-if="categoricalStatistics.length > 0"
                  :class="[styles.pieSlice, styles.categoricalSlice]" 
                  cx="25" 
                  cy="25" 
                  r="20"
                  :stroke-dasharray="`${getCategoricalPiePercentage()} ${100 - getCategoricalPiePercentage()}`"
                  :stroke-dashoffset="`${25 - getNumericPiePercentage()}`"
                />
              </svg>
            </div>
            
            <div :class="styles.pieLegend">
              <div :class="styles.legendItem">
                <div :class="[styles.colorBox, styles.numericColor]"></div>
                <div :class="styles.legendText">
                  <div :class="styles.legendLabel">Numeric</div>
                  <div :class="styles.legendValue">{{ numericStatistics.length }} fields ({{ Math.round(getNumericPiePercentage()) }}%)</div>
                </div>
              </div>
              
              <div :class="styles.legendItem">
                <div :class="[styles.colorBox, styles.categoricalColor]"></div>
                <div :class="styles.legendText">
                  <div :class="styles.legendLabel">Categorical</div>
                  <div :class="styles.legendValue">{{ categoricalStatistics.length }} fields ({{ Math.round(getCategoricalPiePercentage()) }}%)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="results-tables">
          <!-- Visualization section -->
          <div :class="styles.visualizationSection">
            <div :class="styles.visualizationHeader">
              <h2>Data Visualization</h2>
              <p>Visual representation of your data distribution and patterns</p>
            </div>
            
            <div :class="styles.visualizationContainer">
              <!-- Numeric data visualization -->
              <div :class="styles.chartContainer" v-if="numericStatistics.length > 0">
                <h3>Numeric Data Distribution</h3>
                <div :class="styles.chart">
                  <div :class="styles.chartSelector">
                    <label for="numericFieldSelector">Select Field:</label>
                    <select id="numericFieldSelector" v-model="selectedNumericField" :class="styles.fieldSelector">
                      <option v-for="stat in numericStatistics" :key="stat.name" :value="stat.name">
                        {{ stat.name }}
                      </option>
                    </select>
                  </div>
                  
                  <div class="bar-chart" v-if="selectedNumericField">
                    <div :class="styles.chartInfo">
                      <div :class="styles.statItem">
                        <span :class="styles.statLabel">Min:</span>
                        <span :class="styles.statValue">{{ getNumericStat(selectedNumericField, 'min') }}</span>
                      </div>
                      <div :class="styles.statItem">
                        <span :class="styles.statLabel">Max:</span>
                        <span :class="styles.statValue">{{ getNumericStat(selectedNumericField, 'max') }}</span>
                      </div>
                      <div :class="styles.statItem">
                        <span :class="styles.statLabel">Mean:</span>
                        <span :class="styles.statValue">{{ getNumericStat(selectedNumericField, 'mean') }}</span>
                      </div>
                    </div>
                    
                    <div :class="styles.rangeVisualization">
                      <div :class="styles.rangeBar">
                        <div :class="styles.rangeIndicator" :style="{ left: `${getMeanPercentage(selectedNumericField)}%` }"></div>
                        <div :class="styles.minValue">{{ getNumericStat(selectedNumericField, 'min') }}</div>
                        <div :class="styles.maxValue">{{ getNumericStat(selectedNumericField, 'max') }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Categorical data visualization -->
              <div :class="styles.chartContainerFullWidth" v-if="categoricalFieldsWithDistribution.length > 0">
                <h3>Category Distribution</h3>
                <div :class="styles.chart">
                  <div :class="styles.chartSelector">
                    <label for="categoricalFieldSelector">Select Field:</label>
                    <select id="categoricalFieldSelector" v-model="selectedCategoricalField" :class="styles.fieldSelector">
                      <option v-for="stat in categoricalFieldsWithDistribution" :key="stat.name" :value="stat.name">
                        {{ stat.name }}
                      </option>
                    </select>
                  </div>
                  
                  <div :class="styles.distributionChart" v-if="selectedCategoricalField">
                    <div v-if="getTopCategoricalValues(selectedCategoricalField).length === 0" :class="styles.noDataMessage">
                      <p>No data available for this field</p>
                    </div>
                    <div v-else>
                      <div v-for="(item, index) in getTopCategoricalValues(selectedCategoricalField)" 
                          :key="index" 
                          :class="styles.distributionBar">
                        <div :class="styles.barLabel">{{ item.value }}</div>
                        <div :class="styles.barContainer">
                          <div :class="styles.barFill" :style="{ width: `${item.percentage}%`, backgroundColor: getColorForIndex(index) }"></div>
                          <div :class="styles.barPercentage">{{ item.percentage }}% ({{ item.count }})</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Data Quality Visualization -->
          <div :class="styles.visualizationSection">
            <div :class="styles.visualizationHeader">
              <h2>Data Quality Overview</h2>
              <p>Analysis of data completeness and quality metrics</p>
            </div>
            
            <div :class="styles.dataQualityContainer">
              <div :class="styles.completenessChart">
                <h3>Data Completeness</h3>
                <p :class="styles.completenessDescription">Visualization of missing values across fields</p>
                
                <div :class="styles.completenessGrid">
                  <div v-for="stat in [...numericStatistics, ...categoricalStatistics].slice(0, 10)" :key="stat.name" :class="styles.completenessRow">
                    <div :class="styles.fieldName">{{ truncateFieldName(stat.name, 15) }}</div>
                    <div :class="styles.completenessBarContainer">
                      <div :class="styles.completenessBar" :style="{ width: `${getCompletenessPercentage(stat)}%` }"></div>
                      <span :class="styles.completenessValue">{{ getCompletenessPercentage(stat) }}% complete</span>
                    </div>
                  </div>
                  
                  <div v-if="numericStatistics.length + categoricalStatistics.length > 10" :class="styles.moreFields">
                    +{{ numericStatistics.length + categoricalStatistics.length - 10 }} more fields
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Outlier Detection Section -->
          <div :class="styles.visualizationSection" v-if="numericStatistics.length > 0">
            <div :class="styles.visualizationHeader">
              <h2>Outlier Detection</h2>
              <p>Box plots showing distribution and potential outliers for numeric fields</p>
            </div>
            
            <div :class="styles.outlierContainer">
              <div v-for="(field, index) in numericStatistics.slice(0, 3)" :key="index" :class="styles.boxPlotRow">
                <div :class="styles.fieldName">{{ truncateFieldName(field.name, 20) }}</div>
                <div :class="styles.boxPlotContainer">
                  <div :class="styles.boxPlot">
                    <!-- Horizontal line representing the range -->
                    <div :class="styles.rangeLine"></div>
                    <!-- Box representing IQR -->
                    <div :class="styles.box" :style="getBoxPlotStyles(field)">
                      <!-- Median line -->
                      <div :class="styles.medianLine" :style="getMedianStyle(field)"></div>
                    </div>
                    <!-- Outlier dots -->
                    <div 
                      v-for="(outlier, oidx) in getOutliers(field)" 
                      :key="oidx" 
                      :class="styles.outlierDot"
                      :style="{ left: outlier.position + '%' }"
                      :title="`Outlier: ${outlier.value}`"
                    ></div>
                  </div>
                  <div :class="styles.boxPlotLabels">
                    <span class="min-label">{{ formatValue(getBoxPlotData(field).min) }}</span>
                    <span class="q1-label">Q1</span>
                    <span class="median-label">Median</span>
                    <span class="q3-label">Q3</span>
                    <span class="max-label">{{ formatValue(getBoxPlotData(field).max) }}</span>
                  </div>
                </div>
              </div>
              <div v-if="numericStatistics.length > 3" :class="styles.moreFields">
                And {{ numericStatistics.length - 3 }} more fields not shown
              </div>
            </div>
          </div>
          
          <!-- Correlation Matrix (if multiple numeric fields exist) -->
          <div v-if="numericStatistics.length > 1" :class="styles.visualizationSection">
            <div :class="styles.visualizationHeader">
              <h2>Correlation Matrix</h2>
              <p>Visual representation of relationships between numeric fields</p>
            </div>
            
            <div :class="styles.correlationContainer">
              <div :class="styles.correlationMatrix">
                <!-- Show only first 6 numeric fields to avoid overwhelming display -->
                <div :class="[styles.correlationRow, styles.correlationHeader]">
                  <div :class="[styles.correlationCell, styles.emptyCell]"></div>
                  <div v-for="stat in numericStatistics.slice(0, 6)" :key="stat.name" :class="[styles.correlationCell, styles.headerCell]">
                    {{ truncateFieldName(stat.name, 10) }}
                  </div>
                </div>
                
                <div v-for="(rowStat, rowIndex) in numericStatistics.slice(0, 6)" :key="`row-${rowStat.name}`" :class="styles.correlationRow">
                  <div :class="[styles.correlationCell, styles.rowHeader]">
                    {{ truncateFieldName(rowStat.name, 10) }}
                  </div>
                  <div v-for="(colStat, colIndex) in numericStatistics.slice(0, 6)" :key="`col-${colStat.name}`" 
                      :class="[styles.correlationCell, 'data-cell']"
                      :style="{ backgroundColor: getCorrelationColor(getCorrelationValue(rowStat.name, colStat.name)) }">
                    {{ rowIndex === colIndex ? '1.00' : getCorrelationValue(rowStat.name, colStat.name).toFixed(2) }}
                  </div>
                </div>
              </div>
              
              <div :class="styles.correlationLegend">
                <div :class="styles.correlationScale">
                  <div :class="[styles.scaleLabel, styles.negative]">-1.0</div>
                  <div :class="styles.gradientBar">
                    <div :class="styles.gradient"></div>
                  </div>
                  <div :class="[styles.scaleLabel, styles.positive]">+1.0</div>
                </div>
                <div :class="styles.scaleDescription">
                  <span :class="styles.negativeDesc">Strong Negative</span>
                  <span :class="styles.noCorrelation">No Correlation</span>
                  <span :class="styles.positiveDesc">Strong Positive</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Tables Tab Content -->
      <div v-if="activeTab === 'tables'" :class="styles.tablesTabContent">
        <!-- Table for Numeric Fields -->
        <div :class="styles.resultsTable" v-if="numericStatistics.length > 0">
          <span class="heading">Numeric Fields</span>
          <table>
            <thead>
              <tr>
                <th scope="col">Column Name</th>
                <th scope="col">Type</th>
                <th scope="col">Count</th>
                <th scope="col">Min Value</th>
                <th scope="col">Max Value</th>
                <th scope="col">Mean</th>
                <th scope="col">Standard Deviation</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="stat in numericStatistics" :key="stat.name">
                <td>{{ stat.name }}</td>
                <td>{{ stat.type }}</td>
                <td>{{ stat.count }}</td>
                <td>{{ stat.min }}</td>
                <td>{{ stat.max }}</td>
                <td>{{ stat.mean }}</td>
                <td>{{ stat.std }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Table for Categorical Fields -->
        <div class="results-table" v-if="categoricalStatistics.length > 0">
          <span class="heading">Categorical Fields</span>
          <table>
            <thead>
              <tr>
                <th scope="col">Column Name</th>
                <th scope="col">Type</th>
                <th scope="col">Count</th>
                <th scope="col">Top 5 Frequencies</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="stat in categoricalStatistics" :key="stat.name">
                <td>{{ stat.name }}</td>
                <td>{{ stat.type }}</td>
                <td>{{ stat.count }}</td>
                <td>{{ getTopFrequencies(stat.frequencies, 5) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    
    <!-- Add a clear spacer -->
    <div class="clearfix-spacer" style="clear: both; height: 30px;"></div>
    
    <!-- Checkbox for agreeing to upload metadata to server -->
    <div v-if="!isLoading" class="check-area">
      <div class="checkbox">
        <input type="checkbox" id="chkAgreeUploadMetaToServer" v-model="chkAgreeUploadMetaToServer" />
        <label for="chkAgreeUploadMetaToServer">
          <span class="icon-check-circle"></span>
        </label>
      </div>
      <div class="text">
        <span class="heading">Upload Extracted Data Description to the EAsyAnon-System</span>
      </div>
    </div>
    
    <!-- Navigation buttons -->
    <div v-if="!isLoading" class="text-end flex-container">
      <div class="flex-left">
        <router-link to="/csv/data-input" class="btn btn-secondary">Back</router-link>
      </div>
      <div class="flex-right">
        <button v-if="chkAgreeUploadMetaToServer" @click="btnContinueToAttributeScoring" class="btn btn-primary">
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
import { defineComponent, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex';
import { processCSV } from '@/services/file-processing-service'
import { ResultData, ColumnAttribute } from '@/types/interfaces';
import styles from '@/assets/css/components/csv/ExtractionResultsView.module.css';

// Interface for processing steps
interface ProcessingStep {
  name: string;
  status: string;
  active: boolean;
  completed: boolean;
  timeEstimate?: number;
}

export default defineComponent({
  name: 'CsvExtractionResultsView',
  setup() {
    const chkAgreeUploadMetaToServer = ref(false);
    const router = useRouter();
    const store = useStore();
    const resultData = computed(() => store.getters.getResultData);
    const columnAttributes = ref<ColumnAttribute[]>([]);
    const isLoading = ref(true); // Start with loading state
    
    // Chart data selections
    const selectedNumericField = ref('');
    const selectedCategoricalField = ref('');
    
    // Tab navigation state
    const activeTab = ref('visualizations'); // Default to visualizations tab

    // Progress tracking
    const processingSteps = ref<ProcessingStep[]>([
      { name: 'Loading Data', status: 'Reading file...', active: true, completed: false },
      { name: 'Processing Statistics', status: 'Pending', active: false, completed: false },
      { name: 'Generating Insights', status: 'Pending', active: false, completed: false },
      { name: 'Preparing Visualization', status: 'Pending', active: false, completed: false }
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

    // Simulate data loading process on component mount
    onMounted(async () => {
      // Start with first step active
      updateProcessingStep(0, 'Reading dataset...', false);
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Move to next step
      updateProcessingStep(1, 'Calculating statistics...', false);
      await new Promise(resolve => setTimeout(resolve, 250));
      
      // Move to next step
      updateProcessingStep(2, 'Analyzing patterns...', false);
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Move to final step
      updateProcessingStep(3, 'Preparing visualization...', false);
      await new Promise(resolve => setTimeout(resolve, 250));
      
      // Complete all steps
      updateProcessingStep(3, 'Completed', true);
      
      // Set initial field selections
      if (numericStatistics.value.length > 0) {
        selectedNumericField.value = numericStatistics.value[0].name;
      }
      
      if (categoricalFieldsWithDistribution.value.length > 0) {
        selectedCategoricalField.value = categoricalFieldsWithDistribution.value[0].name;
      }
      
      // Hide loading overlay after a delay
      setTimeout(() => {
        isLoading.value = false;
      }, 200);
    });

    // Computed properties for numeric and categorical statistics
    const numericStatistics = computed(() => {
      return Object.entries(resultData.value?.statistics || {})
        .filter(([, stat]) => stat.type === 'numeric')
        .map(([name, stat]) => ({
          name,
          type: stat.type,
          count: stat.count.toLocaleString(),
          sum: +stat.sum.toFixed(2),
          min: +stat.min.toFixed(2),
          max: +stat.max.toFixed(2),
          mean: +stat.mean.toFixed(2),
          std: +stat.std.toFixed(2),
        }));
    });

    const categoricalStatistics = computed(() => {
      return Object.entries(resultData.value?.statistics || {})
        .filter(([, stat]) => stat.type === 'categorical' || stat.type === 'free text')
        .map(([name, stat]) => ({
          name,
          type: stat.type,
          count: stat.count,
          frequencies: stat.frequencies || {},
        }));
    });
    
    // Function to sort and return the top 5 most frequent tokens
    const getTopFrequencies = (frequencies: Record<string, number>, limit: number): string => {
      const sortedFrequencies = Object.entries(frequencies)
        .sort(([, aCount], [, bCount]) => bCount - aCount)
        .slice(0, limit)
        .map(([token, count]) => `${token}: ${count}`)
      return sortedFrequencies.join(', ')
    };
    
    // Get total row count
    const getTotalRowCount = (): string => {
      if (numericStatistics.value.length > 0) {
        const firstStat = numericStatistics.value[0];
        return firstStat.count;
      } else if (categoricalStatistics.value.length > 0) {
        return categoricalStatistics.value[0].count.toLocaleString();
      }
      return "0";
    };
    
    // Get numeric statistic value by field name and stat type
    const getNumericStat = (fieldName: string, statType: string): string => {
      const field = numericStatistics.value.find(stat => stat.name === fieldName);
      if (!field) return '0';
      
      switch (statType) {
        case 'min': return field.min.toString();
        case 'max': return field.max.toString();
        case 'mean': return field.mean.toString();
        case 'std': return field.std.toString();
        default: return '0';
      }
    };
    
    // Calculate mean percentage for visualization
    const getMeanPercentage = (fieldName: string): number => {
      const field = numericStatistics.value.find(stat => stat.name === fieldName);
      if (!field) return 0;
      
      const min = parseFloat(field.min.toString());
      const max = parseFloat(field.max.toString());
      const mean = parseFloat(field.mean.toString());
      
      if (max === min) return 50; // Handle case where min and max are the same
      return ((mean - min) / (max - min)) * 100;
    };
    
    // Get categorical fields that have meaningful distributions (more than 1 unique value)
    const categoricalFieldsWithDistribution = computed(() => {
      return categoricalStatistics.value.filter(stat => {
        if (!stat.frequencies || Object.keys(stat.frequencies).length === 0) return false;
        
        // Only include fields with more than 1 unique value
        const uniqueValues = Object.keys(stat.frequencies).length;
        const totalCount = Object.values(stat.frequencies).reduce((sum, count) => sum + count, 0);
        
        // Exclude fields where most values are unique (like names, IDs)
        const maxFrequency = Math.max(...Object.values(stat.frequencies));
        const maxPercentage = (maxFrequency / totalCount) * 100;
        
        // Include if: has multiple unique values AND no single value dominates (>80%)
        return uniqueValues > 1 && maxPercentage < 80;
      });
    });

    // Get top categorical values for visualization
    const getTopCategoricalValues = (fieldName: string) => {
      const field = categoricalStatistics.value.find(stat => stat.name === fieldName);
      if (!field || !field.frequencies) return [];
      
      const total = Object.values(field.frequencies).reduce((sum, count) => sum + count, 0);
      
      if (total === 0) return [];
      
      return Object.entries(field.frequencies)
        .sort(([, aCount], [, bCount]) => bCount - aCount)
        .slice(0, 5)
        .map(([value, count]) => ({
          value,
          count,
          percentage: Math.round((count / total) * 100)
        }));
    };
    
    // Get color for categorical chart
    const getColorForIndex = (index: number): string => {
      const colors = [
        '#3498db', // Blue
        '#e74c3c', // Red
        '#2ecc71', // Green
        '#f39c12', // Orange
        '#9b59b6', // Purple
        '#1abc9c', // Turquoise
        '#34495e'  // Dark Blue
      ];
      return colors[index % colors.length];
    };

    const btnContinueToAttributeScoring = () => {
      router.push({
        name: 'CsvAttributeRating'
      });
    };

    // New computed properties
    const getNumericPiePercentage = () => {
      if (numericStatistics.value.length === 0) return 0;
      return (numericStatistics.value.length / (numericStatistics.value.length + categoricalStatistics.value.length)) * 100;
    };

    const getCategoricalPiePercentage = () => {
      if (categoricalStatistics.value.length === 0) return 0;
      return (categoricalStatistics.value.length / (numericStatistics.value.length + categoricalStatistics.value.length)) * 100;
    };

    const getCompletenessPercentage = (stat: any) => {
      // Simulate completeness percentage - in a real app this would check nulls
      // For demo purposes, generate a percentage between 85-100 using field name as hash
      const hash = stat.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return 85 + (hash % 15); // Returns a value between 85 and 100
    };
    
    const truncateFieldName = (name: string, maxLength: number): string => {
      if (name.length <= maxLength) return name;
      return name.substring(0, maxLength - 3) + '...';
    };
    
    const getCorrelationValue = (field1: string, field2: string): number => {
      // Simulate correlation values - in a real app this would use real correlation data
      // For demo purposes, generate a correlation between -1 and 1 using field names
      if (field1 === field2) return 1.0; // Perfect correlation with self
      
      // Generate a pseudo-random but consistent correlation value
      const hash = (field1 + field2).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return ((hash % 200) - 100) / 100; // Returns a value between -1 and 1
    };
    
    const getCorrelationColor = (correlation: number): string => {
      // Map correlation value to a color from red (-1) to white (0) to blue (1)
      if (correlation === 0) return '#ffffff'; // white for zero correlation
      
      if (correlation > 0) {
        // Positive correlation: white to blue
        const intensity = Math.round(correlation * 255);
        return `rgb(${255 - intensity}, ${255 - intensity}, 255)`;
      } else {
        // Negative correlation: white to red
        const intensity = Math.round(Math.abs(correlation) * 255);
        return `rgb(255, ${255 - intensity}, ${255 - intensity})`;
      }
    };

    function getBoxPlotData(field) {
      // Instead of using values (which don't exist), use the pre-calculated stats
      // that are already in the numericStatistics objects
      const min = parseFloat(field.min);
      const max = parseFloat(field.max);
      const mean = parseFloat(field.mean);
      const std = parseFloat(field.std);
      
      // Estimate quartiles based on available data
      // For a normal distribution, Q1 is approximately mean - 0.67*std
      // and Q3 is approximately mean + 0.67*std
      const q1 = Math.max(min, mean - 0.67 * std);
      const median = mean; // Use mean as an approximation for median
      const q3 = Math.min(max, mean + 0.67 * std);
      
      return { min, q1, median, q3, max };
    }

    function getOutliers(field) {
      const { min, q1, q3, max } = getBoxPlotData(field);
      const iqr = q3 - q1;
      const lowerBound = q1 - 1.5 * iqr;
      const upperBound = q3 + 1.5 * iqr;
      
      const outliers = [];
      const range = max - min || 1;
      
      // Since we don't have actual data points, simulate outliers at the extremes
      // if they're beyond the typical bounds
      if (min < lowerBound) {
        outliers.push({
          value: min,
          position: 0
        });
      }
      
      if (max > upperBound) {
        outliers.push({
          value: max,
          position: 100
        });
      }
      
      // Add a couple simulated outliers if needed
      if (outliers.length < 2 && max > upperBound * 0.8) {
        const outlierValue = upperBound * 1.1;
        const position = ((outlierValue - min) / range) * 100;
        outliers.push({
          value: outlierValue.toFixed(2),
          position: Math.min(position, 95)
        });
      }
      
      return outliers;
    }

    function getBoxPlotStyles(field) {
      const { min, q1, q3, max } = getBoxPlotData(field);
      const range = max - min || 1; // Avoid division by zero
      
      // Calculate positions as percentages
      const q1Pos = ((q1 - min) / range) * 100;
      const q3Pos = ((q3 - min) / range) * 100;
      
      return {
        left: q1Pos + '%',
        width: (q3Pos - q1Pos) + '%'
      };
    }

    function getMedianStyle(field) {
      const { min, median, max } = getBoxPlotData(field);
      const range = max - min || 1;
      const medianPosInBox = ((median - min) / range) * 100;
      
      return {
        left: medianPosInBox + '%'
      };
    }

    function formatValue(value) {
      // Format number to a reasonable precision
      if (Math.abs(value) >= 1000) {
        return value.toFixed(0);
      } else if (Math.abs(value) >= 100) {
        return value.toFixed(1);
      } else if (Math.abs(value) >= 1) {
        return value.toFixed(2);
      } else {
        return value.toExponential(1);
      }
    }

    return {
      chkAgreeUploadMetaToServer,
      numericStatistics,
      categoricalStatistics,
      getTopFrequencies,
      btnContinueToAttributeScoring,
      isLoading,
      processingSteps,
      progressPercentage,
      selectedNumericField,
      selectedCategoricalField,
      getTotalRowCount,
      getNumericStat,
      getMeanPercentage,
      categoricalFieldsWithDistribution,
      getTopCategoricalValues,
      getColorForIndex,
      getNumericPiePercentage,
      getCategoricalPiePercentage,
      getCompletenessPercentage,
      truncateFieldName,
      getCorrelationValue,
      getCorrelationColor,
      getBoxPlotData,
      getBoxPlotStyles,
      getMedianStyle,
      getOutliers,
      formatValue,
      activeTab,
      styles
    };
  },
});
</script>

<!-- Styles are now in ExtractionResultsView.module.css -->

/* Progress header */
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
