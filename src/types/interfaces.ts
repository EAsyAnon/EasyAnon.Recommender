/**
 * Type Definitions and Interfaces
 * 
 * This module contains all TypeScript interfaces and type definitions used throughout
 * the EasyAnon Recommender application.
 * 
 * Key interfaces:
 * - ColumnAttribute: Represents a CSV column with its anonymization attributes
 * - ResultData: Processed data with statistics and correlations
 * - DicomDataSet: DICOM file data structure
 * - RecommendationResult: Anonymization recommendation with scoring
 * 
 * These types ensure type safety across the application and provide clear contracts
 * for data structures used in services, components, and stores.
 * 
 * @module types/interfaces
 */

/**
 * Represents a column attribute with anonymization metadata
 */
export interface ColumnAttribute {
  name: string;
  identifier: boolean;
  quasiIdentifier: boolean;
  sensitiveAttribute: boolean;
  target: boolean;
  sensitivity: number;
  importance: number;
  type?: string;
  description?: string;
  uniqueValues?: number;
  nulls?: number;
  selected?: boolean;
  rating?: string;
}

/**
 * Container for multiple column attributes
 */
export interface AttributeData {
  attributes: ColumnAttribute[];
}

/**
 * Metadata about the processed dataset
 */
export interface Metadata {
  original_dataset_hash: string;
  miet_version: string;
  miet_processing_date: string;
}

/**
 * Context information about the dataset (domain, type)
 */
export interface DatasetContext {
  dataset_domain: string;
  dataset_type: string;
}

/**
 * Complete result data from CSV processing including statistics and correlations
 */
export interface ResultData {
  metadata?: Metadata;
  statistics: Record<string, any>;
  correlations?: Record<string, any>;
  contextual_information?: DatasetContext;
}

/**
 * DICOM element structure
 */
export interface DicomElement {
  length: number
  items?: any[]
}

/**
 * DICOM dataset structure for parsing DICOM files
 */
export interface DicomDataSet {
  elements: Record<string, DicomElement>
  string(tag: string): string | undefined
}

/**
 * API mode type - local or online
 */
export type ApiMode = 'local' | 'online';

/**
 * Loading message with optional ID for queue management
 */
export interface LoadingMessage {
  message: string;
  id?: string;
}

/**
 * Anonymization recommendation with scoring and metadata
 */
export interface RecommendationResult {
  id: string;
  score: number;
  text: string;
  type: string;
  description?: string;
}

/**
 * Statistical values for a data column
 */
export interface StatisticValue {
  type: string;
  count: number;
  sum?: number;
  min?: number;
  max?: number;
  mean?: number;
  std?: number;
  categories?: Record<string, number>;
  [key: string]: any;
}

// Define any other interfaces that might be needed for the application