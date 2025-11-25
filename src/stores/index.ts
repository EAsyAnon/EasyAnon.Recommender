/**
 * Vuex Store Configuration
 * 
 * This module defines the central state management store for the EasyAnon Recommender application.
 * It manages application state including:
 * - CSV and DICOM processing results
 * - Attribute data and ratings
 * - DICOM metadata and OCR results
 * - Loading states and queue management
 * - Recommendation data
 * 
 * State Structure:
 * - resultData: Processed CSV data with statistics and correlations
 * - attributeData: Column attributes with sensitivity ratings
 * - dicomSummary: Extracted DICOM metadata
 * - dicomOCRResults: OCR-detected text from DICOM images
 * - dicomImageData: Base64 encoded DICOM image data
 * - Loading state management with queue support for multiple concurrent operations
 * 
 * The store uses a queue-based loading system to handle multiple simultaneous
 * loading operations, ensuring proper state management during async operations.
 * 
 * @module stores
 */

import { createStore } from 'vuex';
import { ResultData, AttributeData } from '@/types/interfaces'; // Adjust the import path as needed
import { generateLoadingId } from '@/utils/loading';
import { OCRResult } from '@/services/ocr-service';

// Add global type definition for the loading timeout
declare global {
  interface Window {
    _loadingTimeoutId: number | null;
  }
}

// Ensure timeout ID is initialized
if (typeof window !== 'undefined') {
  window._loadingTimeoutId = window._loadingTimeoutId || null;
}

export interface LoadingOperation {
  id: string;
  message: string;
}

export interface State {
  resultData: ResultData | null;
  attributeData: AttributeData | null;
  dicomSummary: Record<string, string> | null;
  dicomOCRResults: OCRResult | null;
  dicomImageData: string | null; // Base64 encoded image data
  isLoading: boolean;
  loadingMessage: string;
  loadingQueue: LoadingOperation[];
  dicomRecommendations: string[];
  dicomRecommendationLoading: boolean;
  dicomRecommendationSteps: Array<{
    name: string;
    active: boolean;
    complete: boolean;
  }>;
  csvRecommendationAnimationShown: boolean;
}

export default createStore<State>({
  state: {
    resultData: null,
    attributeData: null,
    dicomSummary: null,
    dicomOCRResults: null,
    dicomImageData: null,
    isLoading: false,
    loadingMessage: 'Loading...',
    loadingQueue: [],
    dicomRecommendations: [],
    dicomRecommendationLoading: false,
    dicomRecommendationSteps: [],
    csvRecommendationAnimationShown: false
  },
  mutations: {
    setResultData(state, resultData: ResultData) {
      state.resultData = resultData;
    },
    setAttributeData(state, attributeData: AttributeData) {
      state.attributeData = attributeData;
    },
    setDicomSummary(state, dicomSummary: Record<string, string>) {
      state.dicomSummary = dicomSummary;
    },
    setDicomOCRResults(state, ocrResults: OCRResult) {
      state.dicomOCRResults = ocrResults;
    },
    setDicomImageData(state, imageData: string) {
      state.dicomImageData = imageData;
    },
    setLoading(state, isLoading: boolean) {
      state.isLoading = isLoading;
    },
    setLoadingMessage(state, message: string) {
      state.loadingMessage = message;
    },
    addToLoadingQueue(state, operation: LoadingOperation) {
      state.loadingQueue.push(operation);
      state.isLoading = true;
      state.loadingMessage = operation.message;
    },
    removeFromLoadingQueue(state, id: string) {
      state.loadingQueue = state.loadingQueue.filter(op => op.id !== id);
      
      // Update loading state based on queue
      if (state.loadingQueue.length === 0) {
        state.isLoading = false;
      } else {
        // Use the message from the most recent loading operation
        state.loadingMessage = state.loadingQueue[state.loadingQueue.length - 1].message;
      }
    },
    setDicomRecommendations(state, recommendations: string[]) {
      state.dicomRecommendations = recommendations;
    },
    setDicomRecommendationLoading(state, isLoading: boolean) {
      state.dicomRecommendationLoading = isLoading;
    },
    setDicomRecommendationSteps(state, steps: Array<{name: string, active: boolean, complete: boolean}>) {
      state.dicomRecommendationSteps = steps;
    },
    setCsvRecommendationAnimationShown(state, shown: boolean) {
      state.csvRecommendationAnimationShown = shown;
    }
  },
  actions: {
    updateResultData({ commit }, resultData: ResultData) {
      commit('setResultData', resultData);
    },
    updateAttributeData({ commit }, attributeData: AttributeData) {
      commit('setAttributeData', attributeData);
    },
    updateDicomSummary({ commit }, dicomSummary: Record<string, string>) {
      commit('setDicomSummary', dicomSummary);
    },
    updateDicomOCRResults({ commit }, ocrResults: OCRResult) {
      commit('setDicomOCRResults', ocrResults);
    },
    updateDicomImageData({ commit }, imageData: string) {
      commit('setDicomImageData', imageData);
    },
    async fetchColumnAttributes({ state, commit }) {
      if (!state.resultData || !state.resultData.statistics) {
        console.error('Cannot fetch column attributes: No result data available');
        return [];
      }
      
      try {
        // Import needed to avoid cyclic dependencies
        const attributeService = await import('@/services/attribute-service').then(m => m.default);
        
        // Get column names from statistics
        const columns = Object.keys(state.resultData.statistics);
        
        // Fetch attributes using the service
        const attributes = await attributeService.fetchColumnAttributes(columns);
        
        // Store in attribute data
        const attributeData: AttributeData = {
          attributes: attributes
        };
        commit('setAttributeData', attributeData);
        
        return attributes;
      } catch (error) {
        console.error('Error in fetchColumnAttributes action:', error);
        return [];
      }
    },
    showLoading({ commit }, messageInput: string | { message: string; id?: string } = 'Loading...') {
      const messageDisplay = typeof messageInput === 'string' 
        ? messageInput 
        : messageInput.message;
      
      console.log(`Starting loading operation: ${messageDisplay}`);
      
      // Clear existing setTimeout for hiding loading if exists
      if (typeof window !== 'undefined' && window._loadingTimeoutId) {
        console.log('Clearing existing loading timeout');
        clearTimeout(window._loadingTimeoutId);
        window._loadingTimeoutId = null;
      }
      
      // For backward compatibility, support both string and object parameters
      if (typeof messageInput === 'string') {
        const id = generateLoadingId();
        commit('addToLoadingQueue', { id, message: messageInput });
        return id;
      } else {
        const { message = 'Loading...', id = generateLoadingId() } = messageInput;
        commit('addToLoadingQueue', { id, message });
        return id;
      }
    },
    hideLoading({ commit, state }, id) {
      console.log(`Attempting to hide loading with ID: ${id || 'none provided'}`);
      console.log(`Current loading queue:`, state.loadingQueue.map(op => op.id));
      
      // If no ID provided, remove the most recent loading operation
      if (!id && state.loadingQueue.length > 0) {
        id = state.loadingQueue[state.loadingQueue.length - 1].id;
        console.log(`No ID provided, using last operation ID: ${id}`);
      }
      
      if (id) {
        const operationExists = state.loadingQueue.some(op => op.id === id);
        if (operationExists) {
          console.log(`Removing loading operation with ID: ${id}`);
          commit('removeFromLoadingQueue', id);
        } else {
          console.warn(`Loading operation with ID ${id} not found in queue`);
        }
      } else {
        // For backward compatibility or recovery, clear all loading if no id
        console.log('No valid ID to remove, clearing all loading operations');
        state.loadingQueue.forEach(op => {
          commit('removeFromLoadingQueue', op.id);
        });
      }
      
      // Failsafe: If there's an issue with the queue handling, ensure loading is turned off
      if (state.loadingQueue.length === 0 && state.isLoading) {
        console.warn('Loading queue empty but isLoading still true - forcing reset');
        commit('setLoading', false);
      }
    },
    updateDicomRecommendations({ commit }, recommendations: string[]) {
      commit('setDicomRecommendations', recommendations);
    },
    updateDicomRecommendationLoading({ commit }, isLoading: boolean) {
      commit('setDicomRecommendationLoading', isLoading);
    },
    updateDicomRecommendationSteps({ commit }, steps: Array<{name: string, active: boolean, complete: boolean}>) {
      commit('setDicomRecommendationSteps', steps);
    },
    updateCsvRecommendationAnimationShown({ commit }, shown: boolean) {
      commit('setCsvRecommendationAnimationShown', shown);
    }
  },
  getters: {
    getResultData: (state) => state.resultData,
    getAttributeData: (state) => state.attributeData,
    getDicomSummary: (state) => state.dicomSummary,
    getDicomOCRResults: (state) => state.dicomOCRResults,
    getDicomImageData: (state) => state.dicomImageData,
    isLoading: (state) => state.isLoading,
    loadingMessage: (state) => state.loadingMessage,
    activeLoadingOperations: (state) => state.loadingQueue.length,
    getDicomRecommendations: (state) => state.dicomRecommendations,
    getDicomRecommendationLoading: (state) => state.dicomRecommendationLoading,
    getDicomRecommendationSteps: (state) => state.dicomRecommendationSteps,
    getCsvRecommendationAnimationShown: (state) => state.csvRecommendationAnimationShown
  },
});