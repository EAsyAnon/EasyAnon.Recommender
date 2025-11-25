/**
 * Attribute Service
 * 
 * This service handles attribute analysis and scoring for CSV columns.
 * It provides functionality to:
 * - Score attributes via API
 * - Automatically detect identifiers, quasi-identifiers, and sensitive attributes
 * - Calculate sensitivity and importance scores for columns
 * - Fallback to local pattern matching when API is unavailable
 * 
 * The service uses pattern matching to identify column types based on naming conventions,
 * which helps users quickly categorize their data attributes for anonymization.
 * 
 * @module services/attribute-service
 */

import axios from 'axios'
import { ATTRIBUTE_SCORING_API } from '@/config/api.config'
import type { ColumnAttribute, AttributeData } from '@/types/interfaces'

class AttributeService {
  /**
   * Score attribute data via API
   * 
   * @param attributeData - The attribute data to score
   * @returns Promise resolving to the scored attribute data
   */
  scoreAttribute(attributeData: any) {
    return axios.post(ATTRIBUTE_SCORING_API, attributeData).then((response) => response.data)
  }

  /**
   * Fetch attribute metadata for columns
   * 
   * Attempts to fetch attributes from API, falls back to local generation if API fails.
   * 
   * @param columns - Array of column names to analyze
   * @returns Promise resolving to array of ColumnAttribute objects
   */
  async fetchColumnAttributes(columns: string[]): Promise<ColumnAttribute[]> {
    try {
      console.log(`Fetching attribute data for ${columns.length} columns...`)
      
      // In a real implementation, this would call the actual API endpoint
      const response = await this.callAttributeApi(columns)
      
      console.log('Attribute data received from API')
      return response
    } catch (error) {
      console.error('Error fetching attribute data:', error)
      // Fallback to local generation if API fails
      return this.generateLocalAttributes(columns)
    }
  }

  /**
   * Call the attribute API (currently mocked)
   * 
   * @param columns - Array of column names to fetch attributes for
   * @returns Promise resolving to array of ColumnAttribute objects
   * @private
   */
  private async callAttributeApi(columns: string[]): Promise<ColumnAttribute[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300))
    
    // This would normally be the response from the server
    return columns.map(name => ({
      name,
      identifier: this.isIdentifier(name),
      quasiIdentifier: this.isQuasiIdentifier(name),
      sensitiveAttribute: this.isSensitive(name),
      target: false,
      sensitivity: this.getSensitivityScore(name),
      importance: this.getImportanceScore(name),
    }))
  }

  /**
   * Generate attributes locally when API is unavailable
   * 
   * @param columns - Array of column names to generate attributes for
   * @returns Array of ColumnAttribute objects with auto-detected properties
   * @private
   */
  private generateLocalAttributes(columns: string[]): ColumnAttribute[] {
    console.log('Using local generation fallback')
    return columns.map(name => ({
      name,
      identifier: this.isIdentifier(name),
      quasiIdentifier: this.isQuasiIdentifier(name),
      sensitiveAttribute: this.isSensitive(name),
      target: false,
      sensitivity: this.getSensitivityScore(name),
      importance: this.getImportanceScore(name),
    }))
  }

  /**
   * Check if a column is likely an identifier
   * 
   * Identifiers are direct identifiers like IDs, names, emails, phone numbers, etc.
   * 
   * @param name - Column name to check
   * @returns true if the column appears to be an identifier
   * @private
   */
  private isIdentifier(name: string): boolean {
    const lowerName = name.toLowerCase()
    const identifierPatterns = [
      'id', 'key', 'primary', 'uuid', 'guid', 
      'name', 'firstname', 'first_name', 'lastname', 'last_name', 'fullname', 'full_name',
      'email', 'mail', 'e-mail', 
      'phone', 'telephone', 'mobile', 'cell', 'contact',
      'address', 'street', 'location',
      'ssn', 'social_security', 'passport', 'license', 'account',
      'user', 'username', 'login'
    ]
    return lowerName === 'id' || identifierPatterns.some(pattern => lowerName.includes(pattern))
  }

  /**
   * Check if a column is likely a quasi-identifier
   * 
   * Quasi-identifiers can be combined to identify individuals (e.g., age, zip code, gender).
   * 
   * @param name - Column name to check
   * @returns true if the column appears to be a quasi-identifier
   * @private
   */
  private isQuasiIdentifier(name: string): boolean {
    const lowerName = name.toLowerCase()
    const quasiPatterns = [
      'birth', 'dob', 'date_of_birth', 'birthdate', 'birth_date',
      'age', 'year',
      'gender', 'sex',
      'zip', 'postal', 'post_code', 'postal_code', 'zip_code',
      'city', 'town', 'state', 'province', 'county', 'country', 'nation',
      'education', 'degree', 'school', 'university', 'college',
      'occupation', 'job', 'position', 'title', 'employment'
    ]
    return quasiPatterns.some(pattern => lowerName.includes(pattern))
  }

  /**
   * Check if a column contains sensitive information
   * 
   * Sensitive attributes include medical data, financial information, personal beliefs, etc.
   * 
   * @param name - Column name to check
   * @returns true if the column appears to contain sensitive information
   * @private
   */
  private isSensitive(name: string): boolean {
    const lowerName = name.toLowerCase()
    const sensitivePatterns = [
      'password', 'passwd', 'secret', 'pin', 'auth', 'token',
      'ssn', 'social_security', 'national_id',
      'salary', 'income', 'wage', 'earnings', 'payment', 'compensation',
      'medical', 'health', 'diagnosis', 'condition', 'disease', 'illness', 'treatment', 'medication',
      'religion', 'faith', 'belief', 'church', 'worship',
      'political', 'party', 'vote', 'voting', 'politics',
      'ethnicity', 'race', 'origin', 'nationality',
      'credit', 'debit', 'card', 'bank', 'account', 'finance',
      'dna', 'genetic', 'biometric', 'fingerprint'
    ]
    return sensitivePatterns.some(pattern => lowerName.includes(pattern))
  }

  /**
   * Get the sensitivity score (1-5) for a column
   * 
   * Higher scores indicate more sensitive data that requires stronger protection.
   * 
   * @param name - Column name to score
   * @returns Sensitivity score from 1 (low) to 5 (high)
   * @private
   */
  private getSensitivityScore(name: string): number {
    const lowerName = name.toLowerCase()
    
    const highSensitivityPatterns = [
      'password', 'secret', 'pin', 'ssn', 'social_security',
      'medical', 'health', 'diagnosis', 'treatment', 'medication',
      'religion', 'political', 'ethnicity', 'race',
      'credit', 'card', 'bank', 'salary', 'income',
      'dna', 'genetic', 'biometric'
    ]
    
    const mediumSensitivityPatterns = [
      'birth', 'date_of_birth', 'age', 'gender', 'sex',
      'address', 'location', 'phone', 'email',
      'education', 'occupation', 'job'
    ]

    if (highSensitivityPatterns.some(pattern => lowerName.includes(pattern))) {
      return 5
    } else if (mediumSensitivityPatterns.some(pattern => lowerName.includes(pattern))) {
      return 3
    } else if (this.isIdentifier(name)) {
      return 4
    } else if (this.isQuasiIdentifier(name)) {
      return 2
    }
    
    return 1
  }

  /**
   * Get the importance score (1-5) for a column
   * 
   * Importance indicates how critical the column is for data utility/analysis.
   * 
   * @param name - Column name to score
   * @returns Importance score from 1 (low) to 5 (high)
   * @private
   */
  private getImportanceScore(name: string): number {
    const lowerName = name.toLowerCase()
    
    if (lowerName === 'id' || lowerName === 'key' || lowerName === 'primary_key') {
      return 5
    }
    
    const importantPatterns = [
      'name', 'email', 'phone', 'address',
      'ssn', 'social_security', 'national_id',
      'diagnosis', 'treatment'
    ]
    
    const moderatePatterns = [
      'birth', 'age', 'gender', 'city', 'state', 'country',
      'education', 'occupation', 'job'
    ]
    
    if (importantPatterns.some(pattern => lowerName.includes(pattern))) {
      return 4
    } else if (moderatePatterns.some(pattern => lowerName.includes(pattern))) {
      return 3
    } else if (this.isIdentifier(name) || this.isSensitive(name)) {
      return 3
    }
    
    return 2
  }
}

export default new AttributeService()
