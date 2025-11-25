/**
 * Recommendation Service
 * 
 * This service handles communication with the recommendation API to get
 * anonymization strategies based on data analysis and attribute ratings.
 * It also provides functionality to download recommendations and save projects.
 * 
 * The service sends processed data (metadata, statistics, correlations) along with
 * user-rated attributes to the backend API, which returns tailored anonymization recommendations.
 * 
 * @module services/recommendation-service
 */

import axios from 'axios'
import { ResultData, ColumnAttribute } from '@/types/interfaces'
import { RECOMMENDATION_API } from '@/config/api.config'

/**
 * Interface for the recommendation request payload
 */
interface RecommendationRequest {
  metadata: any
  statistics: any
  correlations: any
  attributes: ColumnAttribute[]
}

/**
 * Interface for the recommendation response
 */
interface RecommendationResponse {
  recommendations: string[]
  [key: string]: any // Allow for additional fields in the response
}

/**
 * Service class for handling recommendation-related API calls
 */
class RecommendationService {
  /**
   * Get anonymization recommendations based on data analysis
   * 
   * @param resultData The processed data result
   * @param attributes The column attributes with sensitivity settings
   * @returns Promise with the recommendation response
   */
  getRecommendations(resultData: ResultData, attributes: ColumnAttribute[]): Promise<RecommendationResponse> {
    const payload: RecommendationRequest = {
      metadata: resultData?.metadata || {},
      statistics: resultData?.statistics || {},
      correlations: resultData?.correlations || {},
      attributes: attributes || []
    }
    
    return axios.post(RECOMMENDATION_API, payload)
      .then(response => response.data)
      .catch(error => {
        console.error('Error fetching recommendations:', error)
        throw error
      })
  }
  
  /**
   * Create and download a JSON file containing the recommendations
   * 
   * @param recommendations The recommendations array
   * @param metadata Optional metadata to include in the JSON file
   */
  downloadRecommendations(recommendations: string[], metadata?: any): void {
    const jsonData = JSON.stringify({
      recommendations,
      metadata,
      timestamp: new Date().toISOString()
    }, null, 2)
    
    this.downloadJsonFile(jsonData, 'anonymization_recommendations.json')
  }
  
  /**
   * Create and download a JSON file containing the complete project data
   * 
   * @param resultData The processed data result
   * @param recommendations The recommendations array
   */
  saveProject(resultData: ResultData, recommendations: string[]): void {
    const jsonData = JSON.stringify({
      resultData,
      recommendations,
      timestamp: new Date().toISOString()
    }, null, 2)
    
    this.downloadJsonFile(jsonData, 'easyanon_project.json')
  }
  
  /**
   * Helper method to download a JSON file
   * 
   * @param jsonData The JSON string to download
   * @param filename The filename to use
   */
  private downloadJsonFile(jsonData: string, filename: string): void {
    const blob = new Blob([jsonData], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

export default new RecommendationService() 