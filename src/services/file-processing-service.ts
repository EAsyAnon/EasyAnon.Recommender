/**
 * File Processing Service
 * 
 * This service handles CSV file parsing and statistical analysis.
 * It provides functionality to:
 * - Parse CSV files using PapaParse
 * - Calculate comprehensive statistics (mean, median, std dev, etc.)
 * - Compute correlations between numeric columns
 * - Generate metadata including dataset hash and processing date
 * - Support optional dataset context (domain, type)
 * 
 * The service processes files client-side, ensuring data privacy by not
 * transmitting raw data to external servers.
 * 
 * @module services/file-processing-service
 */

import Papa from 'papaparse'
import { DatasetContext } from '@/types/interfaces'

interface Metadata {
  original_dataset_hash: string
  miet_version: string
  miet_processing_date: string
}

interface Statistics {
  [key: string]: {
    count: number
    type: string | null
    sum?: number
    squaredSum?: number
    min: number
    max: number
    missing_values: number
    frequencies: Record<string, number>
    uniqueValues?: Set<any>
    values?: number[]
    mean?: number
    var?: number
    std?: number
    median?: number
    Q1?: number
    Q3?: number
    IQR?: number
    skew?: number
    kurtosis?: number
  }
}

interface ProcessedData {
  metadata: Metadata
  statistics: Statistics
  correlations: Record<string, any>
  contextual_information?: DatasetContext
}

/**
 * Processes a CSV file using PapaParse, computes basic and advanced statistics,
 * and correlates the data. It generates metadata for the process including a version hash.
 *
 * @param {File} file - The CSV file to process.
 * @param {DatasetContext} datasetContext - The context of the dataset including domain and type.
 * @returns {Promise<ProcessedData>} The processed data, including metadata, statistics, and correlations.
 */
export async function processCSV(file: File, datasetContext?: DatasetContext): Promise<ProcessedData> {
  const rawData: Record<string, any>[] = []
  let columnNames: string[] = []
  const metadata: Metadata = {
    original_dataset_hash: await createHash(file.name + new Date().toISOString()),
    miet_version: "1.2",
    miet_processing_date: new Date().toISOString().slice(0, 10)
  }

  const parsedData = await new Promise<ProcessedData>((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      step: (results) => {
        const data = results.data as Record<string, any>
        rawData.push(data)
        if (columnNames.length === 0) {
          columnNames = Object.keys(data)
        }
      },
      complete: () => {
        const statistics = calculateStatistics(rawData, columnNames)
        const correlations = calculateCorrelations(rawData, columnNames)

        if (datasetContext) {
          const contextualInfo = {
            dataset_domain: datasetContext.dataset_domain || 'Unknown',
            dataset_type: datasetContext.dataset_type || 'csv'
          };
          resolve({ metadata, statistics, correlations, contextual_information: contextualInfo });
        } else {
          resolve({ metadata, statistics, correlations, contextual_information: undefined });
        }
      },
      error: reject
    })
  })

  return parsedData
}

/**
 * Generates a unique hash from a given input string.
 *
 * @param {string} input - The input string to hash.
 * @returns {Promise<string>} The resulting hash as a hexadecimal string.
 */
async function createHash(input: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(input)
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  return hashHex
}

/**
 * Calculates basic and advanced statistics for the given data.
 *
 * @param {Array<Object>} data - The data rows extracted from the CSV.
 * @param {Array<string>} columnNames - The column names in the data.
 * @returns {Object} The statistics computed for each column.
 */
function calculateStatistics(data: Record<string, any>[], columnNames: string[]): Statistics {
  const stats = initializeStatistics(columnNames)

  data.forEach((row) => {
    columnNames.forEach((name) => {
      const value = row[name]
      updateStatistics(stats[name], value)
    })
  })

  finalizeStatistics(stats, columnNames)

  return stats
}

/**
 * Initializes statistics objects for each column.
 *
 * @param {Array<string>} columnNames - The column names.
 * @returns {Object} The initialized statistics objects.
 */
function initializeStatistics(columnNames: string[]): Statistics {
  const stats: Statistics = {}
  columnNames.forEach((name) => {
    stats[name] = {
      count: 0,
      type: null,
      sum: 0,
      squaredSum: 0,
      min: Infinity,
      max: -Infinity,
      missing_values: 0,
      frequencies: {},
      uniqueValues: new Set<any>(),
      values: [] as number[]
    }
  })
  return stats
}

/**
 * Updates statistics for a single value in a column.
 *
 * @param {Object} stat - The statistics object for a column.
 * @param {*} value - The value to process.
 */
function updateStatistics(stat: Statistics[string], value: any): void {
  if (stat.type === null) {
    stat.type = determineType(value)
  }

  if (value === null || value === undefined || value === '') {
    stat.missing_values++
  } else {
    stat.count++
    if (stat.type === 'numeric') {
      stat.sum = (stat.sum || 0) + value
      stat.squaredSum = (stat.squaredSum || 0) + value * value
      stat.min = Math.min(stat.min, value)
      stat.max = Math.max(stat.max, value)
      stat.values?.push(value)
    }
    stat.frequencies[value] = (stat.frequencies[value] || 0) + 1
  }

  if (stat.type === 'text') {
    stat.uniqueValues?.add(value)
  }
}

/**
 * Finalizes the statistics after all data has been processed.
 *
 * @param {Object} stats - The statistics objects for all columns.
 * @param {Array<string>} columnNames - The column names.
 */
function finalizeStatistics(stats: Statistics, columnNames: string[]): void {
  columnNames.forEach((name) => {
    const stat = stats[name]
    classifyDataType(stat)
    if (stat.type === 'numeric' && stat.count > 0) {
      computeAdvancedNumericStats(stat)
    }
    cleanupStatistics(stat)
  })
}

/**
 * Classifies the data type of a column based on the observed values.
 *
 * @param {Object} stat - The statistics object for a column.
 */
function classifyDataType(stat: Statistics[string]): void {
  if (stat.type === 'text') {
    const uniqueCount = stat.uniqueValues?.size || 0
    stat.type = uniqueCount < 10 ? 'categorical' : 'free text'
  }
}

/**
 * Computes advanced statistics for numeric columns, including mean, variance,
 * standard deviation, median, quartiles, interquartile range, skewness, and kurtosis.
 *
 * @param {Object} stat - The statistics object for a numeric column.
 */
function computeAdvancedNumericStats(stat: Statistics[string]): void {
  const n = stat.count
  const mean = stat.sum! / n
  const variance = stat.squaredSum! / n - mean ** 2

  stat.mean = mean
  stat.var = variance
  stat.std = Math.sqrt(variance)

  const sortedValues = stat.values!.sort((a, b) => a - b)
  stat.median = computeMedian(sortedValues)
  stat.Q1 = computePercentile(sortedValues, 25)
  stat.Q3 = computePercentile(sortedValues, 75)
  stat.IQR = stat.Q3 - stat.Q1

  computeSkewnessAndKurtosis(stat, sortedValues, mean)
}

/**
 * Cleans up the statistics object by removing temporary properties and
 * adjusting the properties for the final output.
 *
 * @param {Object} stat - The statistics object for a column.
 */
function cleanupStatistics(stat: Statistics[string]): void {
  if (stat.values) delete stat.values
  if (stat.uniqueValues) delete stat.uniqueValues

  if (stat.type !== 'numeric') {
    if (stat.sum) delete stat.sum
    if (stat.squaredSum) delete stat.squaredSum
    if (stat.mean) delete stat.mean
    if (stat.var) delete stat.var
    if (stat.std) delete stat.std
    if (stat.median) delete stat.median
    if (stat.Q1) delete stat.Q1
    if (stat.Q3) delete stat.Q3
    if (stat.IQR) delete stat.IQR
    if (stat.skew) delete stat.skew
    if (stat.kurtosis) delete stat.kurtosis
  }
}

/**
 * Computes the median of a sorted array of numbers.
 *
 * @param {Array<number>} values - The sorted array of numbers.
 * @returns {number} The median value.
 */
function computeMedian(values: number[]): number {
  const mid = Math.floor(values.length / 2)
  return values.length % 2 !== 0 ? values[mid] : (values[mid - 1] + values[mid]) / 2
}

/**
 * Computes a specific percentile for a sorted array of numbers.
 *
 * @param {Array<number>} values - The sorted array of numbers.
 * @param {number} percentile - The percentile to compute (between 0 and 100).
 * @returns {number} The value at the specified percentile.
 */
function computePercentile(values: number[], percentile: number): number {
  const index = (percentile / 100) * (values.length - 1)
  return index % 1 === 0
    ? values[index]
    : (values[Math.floor(index)] + values[Math.ceil(index)]) / 2
}

/**
 * Computes skewness and kurtosis for a set of values given a mean.
 *
 * @param {Object} stat - The statistics object for a column.
 * @param {Array<number>} values - The sorted array of values.
 * @param {number} mean - The mean of the values.
 */
function computeSkewnessAndKurtosis(
  stat: Statistics[string],
  values: number[],
  mean: number
): void {
  let skewSum = 0,
    kurtosisSum = 0
  values.forEach((value) => {
    const diff = value - mean
    skewSum += diff ** 3
    kurtosisSum += diff ** 4
  })

  const n = values.length
  stat.skew = (n * skewSum) / ((n - 1) * (n - 2) * stat.std! ** 3)
  stat.kurtosis =
    (n * (n + 1) * kurtosisSum) / ((n - 1) * (n - 2) * (n - 3) * stat.std! ** 4) -
    (3 * (n - 1) ** 2) / ((n - 2) * (n - 3))
}

/**
 * Determines the data type of a value.
 *
 * @param {*} value - The value to determine the type of.
 * @returns {string} The determined data type ('numeric', 'text', 'boolean', or 'unknown').
 */
function determineType(value: any): string {
  if (value === null || value === undefined || value === '') {
    return 'unknown'
  }
  if (!isNaN(parseFloat(value)) && isFinite(value)) {
    return 'numeric'
  }
  if (typeof value === 'boolean') {
    return 'boolean'
  }
  if (typeof value === 'string') {
    return 'text'
  }
  return 'unknown'
}

/**
 * Calculates correlations between all numeric columns using the Pearson correlation coefficient.
 *
 * @param {Array<Object>} data - The data rows extracted from the CSV.
 * @param {Array<string>} columnNames - The column names in the data.
 * @returns {Object} The correlation coefficients between all pairs of numeric columns.
 */
function calculateCorrelations(
  data: Record<string, any>[],
  columnNames: string[]
): Record<string, any> {
  const correlations: Record<string, any> = {}

  columnNames.forEach((col1) => {
    correlations[col1] = {}
    columnNames.forEach((col2) => {
      correlations[col1][col2] = null
    })
  })

  columnNames.forEach((col1, index1) => {
    for (let index2 = index1 + 1; index2 < columnNames.length; index2++) {
      const col2 = columnNames[index2]
      const correlation = computePearsonCorrelation(data, col1, col2)
      correlations[col1][col2] = correlation
      correlations[col2][col1] = correlation
    }
  })

  return correlations
}

/**
 * Computes the Pearson correlation coefficient between two numeric columns.
 *
 * @param {Array<Object>} data - The data rows.
 * @param {string} col1 - The first column name.
 * @param {string} col2 - The second column name.
 * @returns {number} The Pearson correlation coefficient.
 */
function computePearsonCorrelation(
  data: Record<string, any>[],
  col1: string,
  col2: string
): number {
  let sumX = 0,
    sumY = 0,
    sumXY = 0,
    sumX2 = 0,
    sumY2 = 0,
    n = 0

  data.forEach((row) => {
    const x = parseFloat(row[col1])
    const y = parseFloat(row[col2])

    if (!isNaN(x) && !isNaN(y)) {
      sumX += x
      sumY += y
      sumXY += x * y
      sumX2 += x * x
      sumY2 += y * y
      n++
    }
  })

  const numerator = n * sumXY - sumX * sumY
  const denominator = Math.sqrt((n * sumX2 - sumX ** 2) * (n * sumY2 - sumY ** 2))

  if (denominator === 0) return 0

  return numerator / denominator
}

/**
 * This is an optional function to identify potentially private information,
 * useful for GDPR compliance or data privacy concerns.
 *
 * @param {*} value - The value to check for private information.
 * @param {string} columnName - The name of the column (optional, can be used for context-specific checks).
 * @returns {boolean} True if the value potentially contains private information, false otherwise.
 */
function isPotentiallyPrivate(value: any, columnName?: string): boolean {
  const patterns = {
    email: /\S+@\S+\.\S+/,
    phone: /(\+\d{1,3}[\s-]?)?\d{10,15}/,
    ssn: /\b\d{3}-\d{2}-\d{4}\b/,
    creditCard: /\b(?:\d[ -]*?){13,16}\b/,
    ipAddress: /\b(?:\d{1,3}\.){3}\d{1,3}\b/,
    date: /\b\d{1,4}[/.:-]\d{1,2}[/.:-]\d{1,4}\b/,
    address: /\d+\s[A-z]+\s[A-z]+/,
    licensePlate: /[A-Z]{1,3}-[A-Z]{1,2} \d{1,4}/,
    passport: /\b[A-Z]{1,2}\d{6,9}\b/
  };

  return Object.values(patterns).some((pattern) => pattern.test(value))
}
