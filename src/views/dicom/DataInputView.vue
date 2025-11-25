<template>
  <div class="container-holder">
    <!-- Page title -->
    <span class="page-title">Data Input</span>
    <div>
      <!-- Dataset Context Section -->
      <div class="dataset-context-section">
        <h3 class="section-title">Dataset Context</h3>
        <p class="section-description">Help us understand your data better to provide more accurate anonymization recommendations.</p>
        <div class="context-fields-container">
          <!-- Dataset Domain Selection -->
          <div class="input-group">
            <label for="dataset-domain">
              <div class="label-text">Dataset Domain</div>
              <div class="helper-text">The industry or field your data belongs to</div>
            </label>
            <div class="select-wrapper">
              <select id="dataset-domain" v-model="datasetDomain" class="form-select">
                <option value="" disabled selected>Select domain</option>
                <option value="healthcare">Healthcare</option>
                <option value="finance">Finance</option>
                <option value="education">Education</option>
                <option value="ecommerce">E-Commerce</option>
                <option value="social">Social Media</option>
                <option value="other">Other</option>
              </select>
              <div class="select-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
            </div>
          </div>

          <!-- Dataset Type Selection -->
          <div class="input-group">
            <label for="dataset-type">
              <div class="label-text">Dataset Type</div>
              <div class="helper-text">The kind of records contained in your dataset</div>
            </label>
            <div class="select-wrapper">
              <select id="dataset-type" v-model="datasetType" class="form-select">
                <option value="" disabled selected>Select type</option>
                <option value="microdata">MicroData</option>
                <option value="medicalimage">Medical Image Data</option>
              </select>
              <div class="select-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
            </div>
          </div>
        </div>
        
        <div class="context-help-box" v-if="!datasetDomain || !datasetType">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>Please select both domain and type to help us provide the most relevant anonymization recommendations for your data.</span>
        </div>
      </div>

      <div class="file-upload-section">
        <h3 class="section-title">Upload DICOM File</h3>
        <p class="section-description">Upload the DICOM file you want to analyze for anonymization.</p>
        
        <div class="upload-container">
          <div 
            class="upload-area" 
            v-if="!dicomFile"
            @click="triggerFileInput"
            @dragover.prevent
            @dragenter.prevent
            @drop.prevent="handleFileDrop"
            :class="{ 'drag-over': isDragOver }"
          >
            <div class="upload-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
            </div>
            <div class="upload-label">
              <span class="upload-title">Select DICOM File</span>
              <span class="upload-subtitle">or drag and drop file here</span>
            </div>
            <input 
              type="file" 
              id="dicomFileInput" 
              accept=".dcm" 
              @change="handleFileAnonymizedUpload" 
              aria-label="Select DICOM File" 
              class="upload-input" 
              ref="fileInput"
            />
          </div>
          
          <div class="file-info" v-if="dicomFile">
            <div class="file-details">
              <span class="file-name">{{ dicomFile.name }}</span>
              <span class="file-size">{{ formatFileSize(dicomFile.size) }}</span>
            </div>
            <button class="remove-button" @click="removeFile">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
              Remove
            </button>
          </div>
        </div>
        
        <!-- DICOM Image Preview Section -->
        <div class="dicom-preview-section" v-if="dicomFile" id="previewSection">
          <h4 class="preview-title">DICOM Image Preview</h4>
          <div class="preview-container">
            <!-- Loading indicator - displays on top when loading -->
            <div v-if="loadingPreview" class="loading-preview">
              <div class="spinner"></div>
              <span>Loading DICOM image...</span>
            </div>
            
            
            <!-- Error message - displays when there's an error -->
            <div v-if="dicomImageError" class="preview-error">
              <span>{{ dicomImageError }}</span>
            </div>
            
            <!-- Always render the container - no v-if, just CSS control -->
            <div class="image-preview-container" :class="{'hidden': loadingPreview || dicomImageError}">
              <div id="dicomImagePreview" ref="dicomImagePreviewRef" class="dicom-image"></div>
            </div>
            
            <!-- Image details -->
            <div v-if="dicomImageDetails" class="preview-info">
              <span>{{ dicomImageDetails }}</span>
            </div>
            
          </div>
        </div>
      </div>
      
      <div class="check-area">
        <!-- Checkbox for agreeing to terms and conditions -->
        <div class="checkbox">
          <input type="checkbox" id="chkAgreeTermConditions" v-model="chkAgreeTermConditions" />
          <label for="chkAgreeTermConditions">
            <span class="icon-check-circle"></span>
          </label>
        </div>
        <div class="text">
          <span class="heading">
            I have read and understood the data protection impact assessment
          </span>
          <p>
            Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
            nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam
            erat, sed diam voluptua. At vero eos et accusam et justo duo
            dolores.
          </p>
        </div>
      </div>
      <div class="text-end flex-container">
        <div class="flex-left">
          <!-- Placeholder for additional content -->
        </div>
        <div class="flex-right">
          <!-- Continue button, enabled only if all required fields are filled -->
          <button v-if="canContinue" @click="btnContinueToExtractionResults" class="btn btn-primary">
            Continue
          </button>
          <!-- Disabled continue button -->
          <span v-else class="btn btn-disabled">
            Continue
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { ResultData } from '@/types/interfaces';
import * as dicomParser from 'dicom-parser'
import { DataSet as DicomDataSet } from 'dicom-parser'
import dicomTags from '@/assets/data/dicomTags.json'
import { ocrService, OCRResult } from '@/services/ocr-service'

export default defineComponent({
  name: 'DicomDataInputView',
  setup() {
    const router = useRouter();
    const store = useStore();
    const chkAgreeTermConditions = ref(false);
    const resultData = ref<ResultData | null>(null)
    const fileAnonymized = ref<File | null>(null);
    const loadPreviousProject = ref<File | null>(null);
    const dicomFile = ref<File | null>(null)
    const dicomSummary = ref<Record<string, string> | null>(null)
    const dicomDictionary: Record<string, string> = dicomTags
    const dicomImagePreviewRef = ref<HTMLDivElement | null>(null)
    const dicomImageError = ref<string | null>(null)
    const dicomImageDetails = ref<string | null>(null)
    const loadingPreview = ref(false)
    const datasetDomain = ref('');
    const datasetType = ref('');
    const fileInput = ref<HTMLInputElement | null>(null);
    const isDragOver = ref(false);

    // Computed property to check if all required fields are filled
    const canContinue = computed(() => {
      return chkAgreeTermConditions.value && 
             datasetDomain.value && 
             datasetType.value && 
             dicomFile.value;
    });

    /**
     * Format file size to human-readable format
     */
    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return '0 Bytes';
      
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    /**
     * Handles the upload of an anonymized file.
     */
    const handleFileAnonymizedUpload = async (event: Event) => {
      console.log("DICOM File Upload");
      const target = event.target as HTMLInputElement;
      if (target && target.files) {
        dicomFile.value = target.files[0];
        
        // Initialize the preview loading state
        loadingPreview.value = true;
        dicomImageError.value = null;
        dicomImageDetails.value = null;
        
        // Process the DICOM file for preview
        try {
          // First parse the DICOM metadata
          dicomSummary.value = await parseDICOMFile(dicomFile.value);
          console.log("DICOM metadata parsed successfully:", dicomSummary.value);
          
          // Ensure the DOM is updated before trying to render
          await nextTick();
          
          // Then try to render the DICOM image
          await renderDicomImage(dicomFile.value);
        } catch (error) {
          console.error("Error in file upload handler:", error);
          if (typeof error === 'string') {
            dicomImageError.value = error;
          } else if (error instanceof Error) {
            dicomImageError.value = `Error: ${error.message}`;
          } else {
            dicomImageError.value = "Failed to process DICOM image: Unknown error";
          }
        } finally {
          loadingPreview.value = false;
        }
      }
    };

    /**
     * Remove the selected file
     */
    const removeFile = () => {
      dicomFile.value = null;
      dicomSummary.value = null;
      dicomImageError.value = null;
      dicomImageDetails.value = null;
    };

    /**
     * Trigger the file input when clicking the upload area
     */
    const triggerFileInput = () => {
      if (fileInput.value) {
        fileInput.value.click();
      }
    };

    /**
     * Handle file drop event
     */
    const handleFileDrop = (event: DragEvent) => {
      event.preventDefault();
      isDragOver.value = false;
      
      const files = event.dataTransfer?.files;
      if (files && files.length > 0) {
        const file = files[0];
        // Check if it's a DICOM file
        if (file.name.toLowerCase().endsWith('.dcm')) {
          handleFileAnonymizedUpload({ target: { files: [file] } } as any);
        } else {
          alert('Please select a DICOM file (.dcm)');
        }
      }
    };

    /**
     * Handles the form submission by processing the DICOM file.
     */
    const btnContinueToExtractionResults = async () => {
      console.log("Continue to extraction results");
      
      try {
        if (!dicomSummary.value) {
          // Ensure we have the DICOM summary
          dicomSummary.value = await parseDICOMFile(dicomFile.value);
        }
        
        // Store the DICOM summary in Vuex
        store.dispatch('updateDicomSummary', dicomSummary.value);
        
        // Perform OCR text analysis on the rendered image
        await performOCRTextAnalysis();
        
        // Add dataset context information if available
        if (datasetDomain.value && datasetType.value) {
          const contextualInfo = {
            dataset_domain: datasetDomain.value,
            dataset_type: datasetType.value
          };
          
          // If we have result data, add the context
          if (resultData.value) {
            resultData.value.contextual_information = contextualInfo;
            store.dispatch('updateResultData', resultData.value);
          } else {
            // Create minimal result data with just the context
            const minimalResultData: ResultData = {
              statistics: {},
              contextual_information: contextualInfo
            };
            store.dispatch('updateResultData', minimalResultData);
          }
        }
        
        // Navigate to the extraction results page (loading steppers will show there)
        router.push({
          name: 'DicomExtractionResults'
        });
      } catch (error) {
        console.error('Error processing DICOM file:', error);
        alert('Failed to process DICOM file. Please try again.');
      }
    };

    /**
     * Parses a DICOM file and extracts a summary of its elements.
     */
    const parseDICOMFile = (file: File): Promise<Record<string, string>> => {
      console.log("Starting DICOM metadata parsing");
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            console.log("FileReader loaded file for metadata parsing");
            const byteArray = new Uint8Array(e.target?.result as ArrayBuffer)
            console.log("Byte array created for metadata parsing, length:", byteArray.length);
            
            const dataSet = dicomParser.parseDicom(byteArray) as DicomDataSet
            console.log("DICOM dataset parsed successfully");
            
            const summary = Object.entries(dataSet.elements).reduce(
              (acc, [tag, element]) => {
                const formattedTag = `(${tag.substring(1, 5)},${tag.substring(5, 9)})`
                const tagName = dicomDictionary[formattedTag] || formattedTag
                let tagValue = ''
                if (element.length < 128 && !element.items) {
                  tagValue = dataSet.string(tag) || 'Not Available'
                }
                if (tagValue) acc[tagName] = tagValue
                return acc
              },
              {} as Record<string, string>
            )
            console.log("DICOM metadata summary created with", Object.keys(summary).length, "entries");
            resolve(summary)
          } catch (error) {
            console.error("Error in parseDICOMFile:", error);
            reject(`Error parsing DICOM metadata: ${error instanceof Error ? error.message : String(error)}`)
          }
        }
        reader.onerror = (error) => {
          console.error("FileReader error in parseDICOMFile:", error);
          reject("Could not read the file for metadata parsing");
        }
        reader.readAsArrayBuffer(file)
      })
    }

    /**
     * Renders a DICOM image to the preview container using a simplified approach
     */
    const renderDicomImage = async (file: File): Promise<void> => {
      console.log("Starting DICOM image rendering");
      return new Promise(async (resolve, reject) => {
        try {
          // Ensure the DOM is fully updated before trying to access refs
          await nextTick();
          
          // Create a retry mechanism with incremental delays
          let attempts = 0;
          const maxAttempts = 10; // Increase max attempts
          
          // Make sure the containers are displayed properly
          const imagePreviewContainer = document.querySelector('.image-preview-container');
          if (imagePreviewContainer) {
            // Ensure the container is usable during image rendering by removing hidden class
            imagePreviewContainer.classList.remove('hidden');
          }
          
          const attemptRender = async (): Promise<void> => {
            attempts++;
            console.log(`Attempting to get preview container (attempt ${attempts}/${maxAttempts})`);
            
            // Check if the preview element exists via ref
            if (!dicomImagePreviewRef.value) {
              // Try to get it by ID as a fallback
              const previewById = document.getElementById('dicomImagePreview');
              
              if (previewById) {
                console.log("Found preview container by ID");
                previewById.innerHTML = '';
                
                // Continue with rendering to this element
                await processAndRenderDicom(file, previewById);
                resolve();
                return;
              }
              
              // If we still can't find it and have attempts left, retry
              if (attempts < maxAttempts) {
                console.log(`Preview container not found, retrying in ${attempts * 200}ms...`);
                // Increase delay with each attempt
                setTimeout(attemptRender, attempts * 200);
                return;
              }
              
              // After max attempts, show error
              dicomImageError.value = "Preview container not found. Please refresh and try again.";
              console.error("Preview container not found after multiple attempts");
              reject(new Error("Preview container not found after multiple attempts"));
              return;
            }
            
            // Clear any previous content
            dicomImagePreviewRef.value.innerHTML = '';
            
            // Process and render the DICOM
            await processAndRenderDicom(file, dicomImagePreviewRef.value);
            resolve();
          };
          
          // Start the render attempt process
          await attemptRender();
        } catch (error) {
          console.error("Error in renderDicomImage:", error);
          dicomImageError.value = "Failed to render DICOM image: " + (error instanceof Error ? error.message : String(error));
          reject(error);
        }
      });
    };

    /**
     * Process DICOM file and render to the specified container
     */
    const processAndRenderDicom = async (file: File, container: HTMLElement): Promise<void> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
          console.log("FileReader loaded file for image rendering");
          
          try {
            // Parse the DICOM data
            const byteArray = new Uint8Array(e.target?.result as ArrayBuffer);
            console.log("Byte array created for image rendering, length:", byteArray.length);
            
            const dataSet = dicomParser.parseDicom(byteArray) as DicomDataSet;
            console.log("DICOM data parsed successfully for image rendering");
            
            // Check if this is an image
            if (!hasPixelData(dataSet)) {
              console.error("No pixel data found in DICOM file");
              dicomImageError.value = "This DICOM file does not contain image data";
              resolve();
              return;
            }
            
            // Get image dimensions and other properties
            const width = dataSet.uint16('x00280011');
            const height = dataSet.uint16('x00280010');
            const bitsAllocated = dataSet.uint16('x00280100');
            const samplesPerPixel = dataSet.uint16('x00280002') || 1;
            
            console.log("DICOM image properties:", { 
              width, 
              height, 
              bitsAllocated, 
              samplesPerPixel 
            });
            
            // Validate image properties
            if (!width || !height) {
              throw new Error(`Invalid image dimensions: ${width}x${height}`);
            }
            
            if (width * height > 4096 * 4096) {
              throw new Error(`Image too large: ${width}x${height}`);
            }
            
            // Get the pixel data
            const pixelDataElement = dataSet.elements.x7fe00010;
            if (!pixelDataElement) {
              console.error("Pixel data element not found");
              dicomImageError.value = "Cannot find pixel data in DICOM file";
              resolve();
              return;
            }
            
            console.log("Creating and appending canvas");
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            canvas.style.display = 'block';
            canvas.style.width = '100%';
            canvas.style.maxWidth = '500px';
            canvas.style.margin = '0 auto';
            container.appendChild(canvas);
            
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              console.error("Could not get canvas context");
              reject("Could not get canvas context");
              return;
            }
            
            // Create an ImageData object
            const imageData = ctx.createImageData(width, height);
            console.log("Created image data with size:", width, "x", height);
            
            // Extract the pixel data
            const pixelData = new Uint8Array(
              byteArray.buffer,
              pixelDataElement.dataOffset,
              pixelDataElement.length
            );
            console.log("Extracted pixel data, length:", pixelData.length);
            
            // Verify we have enough pixel data
            if (pixelData.length < width * height * (bitsAllocated === 16 ? 2 : 1)) {
              throw new Error(`Not enough pixel data: expected ${width * height * (bitsAllocated === 16 ? 2 : 1)} bytes, got ${pixelData.length}`);
            }
            
            // Create a simple grayscale image
            try {
              console.log("Processing pixel data");
              const pixelsProcessed = processPixelData(imageData, pixelData, width, height, bitsAllocated);
              console.log("Processed", pixelsProcessed, "pixels");
              
              // Put the image data onto the canvas
              ctx.putImageData(imageData, 0, 0);
              console.log("Image rendered to canvas");
              
              // Update image details
              dicomImageDetails.value = `${width}x${height} px, ${bitsAllocated}-bit`;
              console.log("DICOM image rendering complete");
              
              // Store the rendered image data in Vuex for later use
              const imageDataUrl = canvas.toDataURL('image/png');
              store.dispatch('updateDicomImageData', imageDataUrl);
              
              resolve();
            } catch (pixelError) {
              console.error("Error processing pixel data:", pixelError);
              // Show basic info even if rendering fails
              dicomImageDetails.value = `${width}x${height} px, ${bitsAllocated}-bit (rendering failed)`;
              dicomImageError.value = "Error processing pixel data: " + (pixelError instanceof Error ? pixelError.message : String(pixelError));
              resolve();
            }
          } catch (error) {
            console.error("Error rendering DICOM image:", error);
            
            // Fall back to showing metadata only
            dicomImageError.value = "Failed to render DICOM image: " + (error instanceof Error ? error.message : String(error));
            
            // Try to display a placeholder image
            const placeholderImg = document.createElement('div');
            placeholderImg.style.width = '300px';
            placeholderImg.style.height = '300px';
            placeholderImg.style.backgroundColor = '#333';
            placeholderImg.style.color = 'white';
            placeholderImg.style.display = 'flex';
            placeholderImg.style.alignItems = 'center';
            placeholderImg.style.justifyContent = 'center';
            placeholderImg.style.fontWeight = 'bold';
            placeholderImg.textContent = 'DICOM Image Preview Unavailable';
            
            if (container) {
              container.appendChild(placeholderImg);
            }
            
            // Extract and show basic details if possible
            try {
              const formatInfo = dicomSummary.value && (
                dicomSummary.value['(0028,0010)'] && dicomSummary.value['(0028,0011)'] ? 
                `${dicomSummary.value['(0028,0011)']}x${dicomSummary.value['(0028,0010)']}` : 
                'Unknown dimensions'
              );
              dicomImageDetails.value = formatInfo ? `Format: ${formatInfo}` : 'Image details unavailable';
            } catch (detailError) {
              console.error("Error getting basic image details:", detailError);
              dicomImageDetails.value = 'Image details unavailable';
            }
            
            resolve();
          }
        };
        
        reader.onerror = (error) => {
          console.error("FileReader error in renderDicomImage:", error);
          dicomImageError.value = "Could not read the file for image rendering";
          reject("Could not read the file.");
        };
        
        reader.readAsArrayBuffer(file);
      });
    };

    /**
     * Process pixel data to create a grayscale image
     */
    const processPixelData = (imageData: ImageData, pixelData: Uint8Array, width: number, height: number, bitsAllocated: number): number => {
      console.log(`Processing ${bitsAllocated}-bit pixel data`);
      let pixelsProcessed = 0;
      
      // For 8-bit data
      if (bitsAllocated === 8) {
        for (let i = 0; i < width * height && i < pixelData.length; i++) {
          const value = pixelData[i];
          
          // Set RGBA values (grayscale)
          imageData.data[i * 4] = value;     // R
          imageData.data[i * 4 + 1] = value; // G
          imageData.data[i * 4 + 2] = value; // B
          imageData.data[i * 4 + 3] = 255;   // A
          
          pixelsProcessed++;
        }
      } 
      // For 16-bit data
      else if (bitsAllocated === 16) {
        // First, find min/max for windowing
        let min = 65535;
        let max = 0;
        
        // Sample the data to find min/max values (for performance reasons, don't check every pixel)
        const sampleRate = Math.max(1, Math.floor(width * height / 10000));
        for (let i = 0; i < width * height && i * 2 + 1 < pixelData.length; i += sampleRate) {
          // Simple 16-bit value extraction (higher byte *
          const value = (pixelData[i * 2 + 1] << 8) | pixelData[i * 2];
          min = Math.min(min, value);
          max = Math.max(max, value);
        }
        
        // Ensure we have a valid window
        if (max <= min) {
          max = min + 1;
        }
        
        console.log(`16-bit image windowing: min=${min}, max=${max}`);
        
        // Apply windowing to map values to 0-255 range
        const windowWidth = max - min;
        
        for (let i = 0; i < width * height && i * 2 + 1 < pixelData.length; i++) {
          // Simple 16-bit value extraction
          const value = (pixelData[i * 2 + 1] << 8) | pixelData[i * 2];
          
          // Apply windowing
          const normalizedValue = Math.round(((value - min) / windowWidth) * 255);
          
          // Clamp to 0-255
          const clampedValue = Math.min(255, Math.max(0, normalizedValue));
          
          // Set RGBA values (grayscale)
          imageData.data[i * 4] = clampedValue;     // R
          imageData.data[i * 4 + 1] = clampedValue; // G
          imageData.data[i * 4 + 2] = clampedValue; // B
          imageData.data[i * 4 + 3] = 255;          // A
          
          pixelsProcessed++;
        }
      } else {
        throw new Error(`Unsupported bit depth: ${bitsAllocated}`);
      }
      
      return pixelsProcessed;
    };

    /**
     * Checks if a DICOM dataset contains pixel data
     */
    const hasPixelData = (dataSet: DicomDataSet): boolean => {
      // Check for pixel data element
      return !!dataSet.elements.x7fe00010;
    };

    /**
     * Perform OCR text analysis on the DICOM image
     */
    const performOCRTextAnalysis = async (): Promise<void> => {
      try {
        console.log('Starting OCR text analysis...');
        
        // Get the rendered canvas from the preview
        const canvas = document.querySelector('#dicomImagePreview canvas') as HTMLCanvasElement;
        if (!canvas) {
          console.warn('No canvas found for OCR analysis');
          // Store empty OCR results
          store.dispatch('updateDicomOCRResults', {
            fullText: '',
            detectedTexts: [],
            hasSensitiveContent: false,
            privacyRiskScore: 0
          });
          return;
        }
        
        // Initialize OCR service if needed
        console.log('Initializing OCR service...');
        await ocrService.initialize();
        console.log('OCR service ready, starting text detection...');
        
        // Detect all text in the image with timeout
        const result = await Promise.race([
          ocrService.detectAllText(canvas),
          new Promise((resolve) => {
            setTimeout(() => {
              console.log('OCR taking too long, using fallback...');
              resolve({
                fullText: '',
                detectedTexts: [],
                hasSensitiveContent: false,
                privacyRiskScore: 0
              });
            }, 60000); // 60 second fallback (1 minute) for OCR analysis
          })
        ]) as any;
        
        console.log('OCR text analysis completed:', {
          totalText: result.detectedTexts.length,
          hasSensitiveContent: result.hasSensitiveContent,
          privacyRiskScore: result.privacyRiskScore
        });
        
        // Store OCR results in Vuex
        store.dispatch('updateDicomOCRResults', result);
        
      } catch (error) {
        console.error('OCR text analysis failed:', error);
        // Don't fail the entire process if OCR fails
        store.dispatch('updateDicomOCRResults', {
          fullText: '',
          detectedTexts: [],
          hasSensitiveContent: false,
          privacyRiskScore: 0
        });
      }
    };

    return {
      chkAgreeTermConditions,
      fileAnonymized,
      resultData,
      loadPreviousProject,
      dicomFile,
      dicomSummary,
      formatFileSize,
      fileInput,
      isDragOver,
      canContinue,
      handleFileAnonymizedUpload,
      removeFile,
      triggerFileInput,
      handleFileDrop,
      btnContinueToExtractionResults,
      dicomImagePreviewRef,
      dicomImageError,
      dicomImageDetails,
      loadingPreview,
      datasetDomain,
      datasetType,
    };
  },
});
</script>

<style scoped>
/* Dataset Context Styling */
.dataset-context-section {
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid #dee2e6;
}

.section-title {
  font-size: 1.2rem;
  margin-bottom: 8px;
  color: #343a40;
  font-weight: 600;
}

.section-description {
  font-size: 0.9rem;
  margin-bottom: 20px;
  color: #6c757d;
  line-height: 1.5;
}

.context-fields-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 15px;
  width: 100%;
}

.input-group {
  flex: 1;
  min-width: 240px;
  display: flex;
  flex-direction: column;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
}

.label-text {
  font-weight: 600;
  color: #343a40;
  margin-bottom: 3px;
}

.helper-text {
  font-size: 0.85rem;
  color: #6c757d;
  line-height: 1.4;
}

.select-wrapper {
  position: relative;
  display: block;
  width: 100%;
}

.select-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #6c757d;
  pointer-events: none;
}

.form-select {
  width: 100%;
  padding: 10px 32px 10px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 1rem;
  color: #495057;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-color: white;
}

.form-select:focus {
  border-color: #80bdff;
  outline: 0;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

.context-help-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 15px;
  border: 1px solid #bee5eb;
  border-radius: 4px;
  background-color: rgba(209, 236, 241, 0.3);
  color: #0c5460;
  font-size: 0.9rem;
}

.context-help-box svg {
  flex-shrink: 0;
  color: #0c5460;
  margin-top: 2px;
}

/* File Upload Styling */
.file-upload-section {
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid #dee2e6;
}

.section-title {
  font-size: 1.2rem;
  margin-bottom: 8px;
  color: #343a40;
  font-weight: 600;
}

.section-description {
  font-size: 0.9rem;
  margin-bottom: 20px;
  color: #6c757d;
  line-height: 1.5;
}

.upload-container {
  margin-bottom: 20px;
}

.upload-area {
  border: 2px dashed #ced4da;
  border-radius: 8px;
  padding: 30px;
  text-align: center;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.upload-area:hover {
  border-color: #007bff;
  background-color: rgba(0, 123, 255, 0.03);
}

.upload-area.drag-over {
  border-color: #007bff;
  background-color: rgba(0, 123, 255, 0.1);
  transform: scale(1.02);
}

.upload-icon {
  margin-bottom: 15px;
  color: #6c757d;
}

.upload-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.upload-title {
  font-size: 1.1rem;
  font-weight: 500;
  color: #343a40;
  margin-bottom: 8px;
}

.upload-subtitle {
  font-size: 0.9rem;
  color: #6c757d;
}

.upload-input {
  display: none;
}

.file-info {
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-details {
  display: flex;
  flex-direction: column;
}

.file-name {
  font-weight: 600;
  color: #343a40;
  margin-bottom: 5px;
  word-break: break-all;
}

.file-size {
  color: #6c757d;
  font-size: 0.9rem;
}

.remove-button {
  background: none;
  border: 1px solid #dc3545;
  padding: 6px 12px;
  border-radius: 4px;
  color: #dc3545;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s ease;
}

.remove-button:hover {
  background-color: #dc3545;
  color: white;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .file-info {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }
  
  .remove-button {
    width: 100%;
    justify-content: center;
  }
}

/* DICOM Image Preview Styling */
.dicom-preview-section {
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid #dee2e6;
  background-color: #f8f9fa;
}

.preview-title {
  font-size: 1.2rem;
  margin-bottom: 15px;
  color: #343a40;
  font-weight: 600;
}

.preview-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.loading-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  gap: 15px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-top-color: #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.preview-error {
  color: #dc3545;
  text-align: center;
  padding: 20px;
  background-color: #f8d7da;
  border-radius: 4px;
  width: 100%;
  max-width: 500px;
  margin: 20px 0;
}

.image-preview-container {
  width: 100%;
  display: flex;
  justify-content: center;
  margin: 15px 0;
  background-color: #212529;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.image-preview-container.hidden {
  display: none;
}

.dicom-image {
  max-width: 100%;
  max-height: 500px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.dicom-image canvas {
  max-width: 100%;
  height: auto;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.preview-info {
  margin-top: 10px;
  font-size: 0.9rem;
  color: #6c757d;
  text-align: center;
  background-color: #fff;
  padding: 8px 15px;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

</style>