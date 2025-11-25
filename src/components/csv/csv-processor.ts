/**
 * CSV Processor Component
 * 
 * This component handles the CSV file processing workflow including:
 * - File selection and upload
 * - CSV parsing and statistical analysis
 * - View navigation through the workflow (Data Input → Extraction → Rating → Recommendations)
 * - Attribute management and rating
 * - Recommendation generation
 * 
 * The component manages the complete CSV anonymization workflow state and
 * provides methods for navigating between workflow steps.
 * 
 * @module components/csv/csv-processor
 */

import { defineComponent, ref, computed } from 'vue'
import { processCSV } from '@/services/file-processing-service'

// Define possible views
const Views = {
  DATA_INPUT: 'Data Input',
  EXTRACTED_RESULTS: 'Extracted Results',
  ATTRIBUTE_RATING: 'Attribute Rating',
  RECOMMENDATIONS: 'Recommendations'
} as const

type ViewsType = (typeof Views)[keyof typeof Views]

interface ResultData {
  statistics: Record<string, any>
}

interface ColumnAttribute {
  name: string
  identifier: boolean
  quasiIdentifier: boolean
  sensitiveAttribute: boolean
  target: boolean
  sensitivity: number
  importance: number
}

export default defineComponent({
  name: 'CsvProcessor',
  setup() {
    const currentView = ref<ViewsType>(Views.DATA_INPUT)
    const selectedFile = ref<File | null>(null)
    const isProcessingComplete = ref(false)
    const isLoading = ref(false)
    const showRecommendations = ref(false)
    const resultData = ref<ResultData>({ statistics: {} })
    const columnAttributes = ref<ColumnAttribute[]>([])
    const recommendations = ref<string[]>([])

    // File selection handler
    const selectFile = (event: Event): void => {
      const input = event.target as HTMLInputElement
      if (input.files?.length) {
        selectedFile.value = input.files[0]
      }
    }

    // Start processing the CSV file
    const startProcessing = async (): Promise<void> => {
      if (!selectedFile.value) return
      isLoading.value = true
      try {
        const result = await processCSV(selectedFile.value)
        resultData.value = result as ResultData
        isProcessingComplete.value = true
        currentView.value = Views.EXTRACTED_RESULTS
        // Initialize columnAttributes for attribute rating
        columnAttributes.value = Object.keys(resultData.value.statistics).map((name) => ({
          name,
          identifier: false,
          quasiIdentifier: false,
          sensitiveAttribute: false,
          target: false,
          sensitivity: 1,
          importance: 1
        }))
      } catch (error) {
        console.error('Error processing file:', error)
      } finally {
        isLoading.value = false
      }
    }

    // Function to download the JSON results
    const downloadResults = (): void => {
      if (!resultData.value) return

      const jsonString = JSON.stringify(resultData.value, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      const downloadLink = document.createElement('a')

      downloadLink.href = URL.createObjectURL(blob)
      downloadLink.download = 'processedData.json'
      document.body.appendChild(downloadLink)
      downloadLink.click()
      document.body.removeChild(downloadLink)
    }

    const getRecommendations = async (): Promise<void> => {
      // Mock payload data from Attribute Rating table
      const payload = {
        attributes: columnAttributes.value
      }

      console.log('Sending payload to mock API:', payload)

      // Simulate an API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000)) // 1 second delay

      // Mock API response
      const mockApiResponse = {
        recommendations: [
          'Consider anonymizing Column A due to sensitive data',
          'Column B might contain personally identifiable information'
        ]
      }

      // Update the recommendations state with the mock response
      recommendations.value = mockApiResponse.recommendations

      console.log('Mock API call completed. Recommendations:', recommendations.value)
      currentView.value = Views.RECOMMENDATIONS // Switch to Recommendations view
    }

    const showAttributeRating = async (): Promise<void> => {
      currentView.value = Views.ATTRIBUTE_RATING
    }

    // Save project handler
    const saveProject = (): void => {
      console.log('Project saved')
    }

    // Download recommendations handler
    const downloadRecommendations = (): void => {
      console.log('Recommendations downloaded')
    }

    // Computed properties for numeric and categorical statistics
    const numericStatistics = computed(() => {
      return Object.entries(resultData.value.statistics || {})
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
      return Object.entries(resultData.value.statistics || {})
        .filter(([, stat]) => stat.type === 'categorical' || stat.type === 'free text')
        .map(([name, stat]) => ({
          name,
          type: stat.type,
          count: stat.count,
          frequencies: stat.frequencies,
        }));
    });

    // Function to sort and return the top 5 most frequent tokens
    const getTopFrequencies = (frequencies: Record<string, number>, limit: number): string => {
      const sortedFrequencies = Object.entries(frequencies)
        .sort(([, aCount], [, bCount]) => bCount - aCount)
        .slice(0, limit)
        .map(([token, count]) => `${token}: ${count}`)
      return sortedFrequencies.join(', ')
    }

    // Method to navigate back to the previous view
    const goBack = (): void => {
      switch (currentView.value) {
        case Views.EXTRACTED_RESULTS:
          currentView.value = Views.DATA_INPUT
          break
        case Views.ATTRIBUTE_RATING:
          currentView.value = Views.EXTRACTED_RESULTS
          break
        case Views.RECOMMENDATIONS:
          currentView.value = Views.ATTRIBUTE_RATING
          break
      }
    }

    return {
      currentView,
      Views,
      selectedFile,
      isProcessingComplete,
      isLoading,
      showRecommendations,
      resultData,
      columnAttributes,
      recommendations,
      selectFile,
      startProcessing,
      downloadResults,
      getRecommendations,
      showAttributeRating,
      saveProject,
      downloadRecommendations,
      numericStatistics,
      categoricalStatistics,
      getTopFrequencies,
      goBack
    }
  }
})
