/**
 * OCR Service
 * 
 * This service provides Optical Character Recognition (OCR) functionality for DICOM images.
 * It uses Tesseract.js to detect and extract text that may be burned into medical images,
 * which is important for privacy assessment as such text often contains patient information.
 * 
 * Features:
 * - Text detection with bounding boxes
 * - Text categorization (patient info, medical info, technical info, etc.)
 * - Privacy risk assessment
 * - Automatic initialization and worker management
 * 
 * The service processes images client-side using Web Workers for performance.
 * 
 * @module services/ocr-service
 */

import Tesseract from 'tesseract.js';

/**
 * Interface for detected text with metadata
 */
export interface DetectedText {
  text: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  category: 'patient_info' | 'medical_info' | 'technical_info' | 'annotation' | 'positioning_marker' | 'measurement' | 'location' | 'contact_info' | 'other';
  riskLevel: 'high' | 'medium' | 'low';
}

/**
 * Interface for complete OCR result
 */
export interface OCRResult {
  fullText: string;
  detectedTexts: DetectedText[];
  hasSensitiveContent: boolean;
  privacyRiskScore: number;
}

/**
 * OCR Service class for text detection in DICOM images
 */
export class OCRService {
  private worker: Tesseract.Worker | null = null;
  private isInitialized = false;
  private isInitializing = false;

  /**
   * Initialize the Tesseract worker
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    if (this.isInitializing) {
      // Wait for ongoing initialization
      while (this.isInitializing) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      return;
    }
    
    this.isInitializing = true;
    
    try {
      console.log('Initializing OCR service (this may take a moment)...');
      this.worker = await Tesseract.createWorker('eng', 1);
      
      this.isInitialized = true;
      console.log('OCR Service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize OCR service:', error);
      this.worker = null;
      this.isInitialized = false;
    } finally {
      this.isInitializing = false;
    }
  }

  /**
   * Detect all text in a DICOM image canvas
   */
  async detectAllText(canvas: HTMLCanvasElement): Promise<OCRResult> {
    if (!this.worker) {
      await this.initialize();
    }
    
    // If initialization failed, return empty result
    if (!this.worker) {
      console.warn('OCR worker not available, returning empty result');
      return {
        fullText: '',
        detectedTexts: [],
        hasSensitiveContent: false,
        privacyRiskScore: 0
      };
    }

    // Add progress tracking
    let progressInterval: NodeJS.Timeout | undefined;
    const startTime = Date.now();

    try {
      console.log('Starting OCR text detection...');
      
      // Optimize canvas for faster OCR
      const optimizedCanvas = this.optimizeCanvasForOCR(canvas);
      
      // Perform OCR with timeout to prevent hanging
      const ocrPromise = this.worker!.recognize(optimizedCanvas);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('OCR timeout after 30 seconds')), 30000)
      );
      
      // Start progress tracking
      progressInterval = setInterval(() => {
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        console.log(`OCR still running... ${elapsed}s elapsed`);
      }, 5000);
      
      const { data } = await Promise.race([ocrPromise, timeoutPromise]) as any;
      
      // Clear progress tracking
      if (progressInterval) {
        clearInterval(progressInterval);
      }

      console.log('OCR completed, processing results...');
      
      // Extract all detected text with bounding boxes
      const detectedTexts = this.processOCRResults(data);
      
      // Calculate privacy risk
      const privacyRiskScore = this.calculatePrivacyRisk(detectedTexts);
      const hasSensitiveContent = privacyRiskScore > 30; // Threshold for sensitive content

      return {
        fullText: data.text,
        detectedTexts,
        hasSensitiveContent,
        privacyRiskScore
      };
    } catch (error) {
      console.error('OCR text detection failed:', error);
      
      // Clear progress tracking if it exists
      if (progressInterval) {
        clearInterval(progressInterval);
      }
      
      // If it's a timeout, try a simpler approach
      if (error instanceof Error && error.message.includes('timeout')) {
        console.log('OCR timed out, trying simpler recognition...');
        try {
          // Try with simpler settings
          const simpleResult = await this.worker!.recognize(canvas);
          
          const detectedTexts = this.processOCRResults(simpleResult.data);
          const privacyRiskScore = this.calculatePrivacyRisk(detectedTexts);
          const hasSensitiveContent = privacyRiskScore > 30;
          
          return {
            fullText: simpleResult.data.text || '',
            detectedTexts,
            hasSensitiveContent,
            privacyRiskScore
          };
        } catch (simpleError) {
          console.error('Simple OCR also failed:', simpleError);
        }
      }
      
      // Return empty result instead of throwing to prevent app crashes
      return {
        fullText: '',
        detectedTexts: [],
        hasSensitiveContent: false,
        privacyRiskScore: 0
      };
    }
  }

  /**
   * Optimize canvas for faster OCR processing
   */
  private optimizeCanvasForOCR(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const originalWidth = canvas.width;
    const originalHeight = canvas.height;
    
    // Resize for faster processing while maintaining text readability
    // Medical annotations are typically large and high-contrast
    const maxSize = 1000; // Balanced size for speed vs quality
    let newWidth = originalWidth;
    let newHeight = originalHeight;
    
    if (originalWidth > maxSize || originalHeight > maxSize) {
      const scale = Math.min(maxSize / originalWidth, maxSize / originalHeight);
      newWidth = Math.floor(originalWidth * scale);
      newHeight = Math.floor(originalHeight * scale);
    }
    
    // Create optimized canvas
    const optimizedCanvas = document.createElement('canvas');
    optimizedCanvas.width = newWidth;
    optimizedCanvas.height = newHeight;
    const ctx = optimizedCanvas.getContext('2d')!;
    
    // Draw original image
    ctx.drawImage(canvas, 0, 0, newWidth, newHeight);
    
    // Apply preprocessing for better text detection
    const imageData = ctx.getImageData(0, 0, newWidth, newHeight);
    const data = imageData.data;
    
    // Convert to grayscale with proper weighting
    for (let i = 0; i < data.length; i += 4) {
      const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      data[i] = gray;
      data[i + 1] = gray;
      data[i + 2] = gray;
      // Keep alpha unchanged
    }
    
    ctx.putImageData(imageData, 0, 0);
    
    // Increase contrast globally
    ctx.filter = 'contrast(2) brightness(1.1)';
    ctx.drawImage(optimizedCanvas, 0, 0);
    
    console.log(`Canvas optimized for OCR: ${originalWidth}x${originalHeight} -> ${newWidth}x${newHeight}`);
    return optimizedCanvas;
  }

  /**
   * Process OCR results and categorize detected text
   */
  private processOCRResults(data: any): DetectedText[] {
    const detectedTexts: DetectedText[] = [];
    const seenTexts = new Set<string>(); // Avoid duplicates

    // Process words with bounding boxes
    if (data.words && Array.isArray(data.words)) {
      data.words.forEach((word: any) => {
        const text = word.text?.trim() || '';
        
        // Filter: Skip single characters and very short text (likely noise)
        if (text.length < 2) {
          console.log('Skipping single character:', text);
          return;
        }
        
        // Filter: Skip if confidence is too low
        if ((word.confidence || 0) < 50) {
          console.log('Skipping low confidence text:', text, 'confidence:', word.confidence);
          return;
        }
        
        // Avoid duplicates
        const textKey = `${text}_${word.bbox?.x0}_${word.bbox?.y0}`;
        if (seenTexts.has(textKey)) {
          return;
        }
        seenTexts.add(textKey);
        
        const category = this.categorizeText(text);
        const detectedText: DetectedText = {
          text: text,
          confidence: word.confidence || 0,
          boundingBox: {
            x: word.bbox?.x0 || 0,
            y: word.bbox?.y0 || 0,
            width: (word.bbox?.x1 || 0) - (word.bbox?.x0 || 0),
            height: (word.bbox?.y1 || 0) - (word.bbox?.y0 || 0)
          },
          category: category,
          riskLevel: this.assessRiskLevel(text, category)
        };
        detectedTexts.push(detectedText);
      });
    }

    console.log(`Processed ${detectedTexts.length} valid text elements from OCR results`);
    return detectedTexts;
  }

  /**
   * Categorize detected text based on content
   */
  private categorizeText(text: string): DetectedText['category'] {
    const lowerText = text.toLowerCase();

    // Medical positioning/orientation markers (e.g., R-CC, L-MLO, AP, LAT)
    if (/^[rl][-\s]?(cc|mlo|ml|lm)$/i.test(lowerText) || 
        /^(ap|pa|lat|lateral|left|right|superior|inferior|anterior|posterior)$/i.test(lowerText)) {
      return 'positioning_marker';
    }

    // Patient information patterns
    if (this.matchesPattern(lowerText, [
      /patient[:\s]+/,
      /name[:\s]+/,
      /id[:\s]+/,
      /mrn[:\s]+/,
      /dob[:\s]+/,
      /birth[:\s]+/,
      /age[:\s]+/,
      /sex[:\s]+/,
      /gender[:\s]+/,
      /\b\d{1,2}\/\d{1,2}\/\d{4}\b/, // dates
      /\b\d{1,2}-\d{1,2}-\d{4}\b/, // dates
      /\b\d{4}-\d{1,2}-\d{1,2}\b/ // dates
    ])) {
      return 'patient_info';
    }

    // Medical information patterns
    if (this.matchesPattern(lowerText, [
      /diagnosis[:\s]+/,
      /finding[:\s]+/,
      /abnormal[:\s]+/,
      /normal[:\s]+/,
      /lesion[:\s]+/,
      /tumor[:\s]+/,
      /mass[:\s]+/,
      /nodule[:\s]+/,
      /cancer[:\s]+/,
      /malignant[:\s]+/,
      /benign[:\s]+/,
      /study[:\s]+/,
      /examination[:\s]+/,
      /procedure[:\s]+/
    ])) {
      return 'medical_info';
    }

    // Technical information patterns
    if (this.matchesPattern(lowerText, [
      /kv[:\s]+/,
      /ma[:\s]+/,
      /time[:\s]+/,
      /slice[:\s]+/,
      /thickness[:\s]+/,
      /window[:\s]+/,
      /level[:\s]+/,
      /contrast[:\s]+/,
      /injection[:\s]+/,
      /scanner[:\s]+/,
      /equipment[:\s]+/,
      /protocol[:\s]+/,
      /acquisition[:\s]+/
    ])) {
      return 'technical_info';
    }

    // Annotation patterns
    if (this.matchesPattern(lowerText, [
      /arrow[:\s]+/,
      /measurement[:\s]+/,
      /cm[:\s]+/,
      /mm[:\s]+/,
      /annotation[:\s]+/,
      /note[:\s]+/,
      /comment[:\s]+/,
      /mark[:\s]+/,
      /label[:\s]+/
    ])) {
      return 'annotation';
    }

    return 'other';
  }

  /**
   * Assess risk level of detected text
   */
  private assessRiskLevel(text: string, category: string): DetectedText['riskLevel'] {
    const lowerText = text.toLowerCase();

    // High risk: Direct patient identifiers
    if (category === 'patient_info' || category === 'contact_info') {
      return 'high';
    }

    // High risk patterns (direct identifiers)
    if (this.matchesPattern(lowerText, [
      /patient[:\s]+[a-z\s]+/,
      /name[:\s]+[a-z\s]+/,
      /id[:\s]+[a-z0-9-]+/,
      /mrn[:\s]+[a-z0-9-]+/,
      /dob[:\s]+\d{1,2}\/\d{1,2}\/\d{4}/,
      /birth[:\s]+\d{1,2}\/\d{1,2}\/\d{4}/,
      /\b[a-z]{2,}\s+[a-z]{2,}\b/ // potential names
    ])) {
      return 'high';
    }

    // Medium risk: Positioning markers and medical info
    if (category === 'positioning_marker' || category === 'medical_info' || category === 'location') {
      return 'medium';
    }

    // Medium risk patterns (medical info)
    if (this.matchesPattern(lowerText, [
      /diagnosis[:\s]+/,
      /finding[:\s]+/,
      /abnormal[:\s]+/,
      /lesion[:\s]+/,
      /tumor[:\s]+/,
      /cancer[:\s]+/,
      /malignant[:\s]+/
    ])) {
      return 'medium';
    }

    return 'low';
  }

  /**
   * Check if text matches any of the given patterns
   */
  private matchesPattern(text: string, patterns: RegExp[]): boolean {
    return patterns.some(pattern => pattern.test(text));
  }

  /**
   * Calculate overall privacy risk score
   */
  private calculatePrivacyRisk(detectedTexts: DetectedText[]): number {
    let riskScore = 0;

    detectedTexts.forEach(detectedText => {
      switch (detectedText.riskLevel) {
        case 'high':
          riskScore += 10;
          break;
        case 'medium':
          riskScore += 5;
          break;
        case 'low':
          riskScore += 1;
          break;
      }

      // Bonus points for high confidence
      if (detectedText.confidence > 80) {
        riskScore += 2;
      }
    });

    return Math.min(riskScore, 100); // Cap at 100
  }

  /**
   * Get recommendations for detected text
   */
  getTextRecommendations(detectedTexts: DetectedText[]): string[] {
    const recommendations: string[] = [];

    const highRiskTexts = detectedTexts.filter(t => t.riskLevel === 'high');
    const mediumRiskTexts = detectedTexts.filter(t => t.riskLevel === 'medium');

    if (highRiskTexts.length > 0) {
      recommendations.push(`Remove ${highRiskTexts.length} high-risk text elements containing patient identifiers`);
    }

    if (mediumRiskTexts.length > 0) {
      recommendations.push(`Review ${mediumRiskTexts.length} medium-risk text elements for medical information`);
    }

    if (detectedTexts.length > 0) {
      recommendations.push(`Consider redacting all detected text to ensure complete privacy protection`);
    }

    return recommendations;
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.isInitialized = false;
      console.log('OCR Service cleaned up');
    }
  }
}

// Export singleton instance
export const ocrService = new OCRService();

// Pre-initialize OCR service for faster first use
if (typeof window !== 'undefined') {
  // Initialize in background when the page loads
  setTimeout(() => {
    ocrService.initialize().catch(error => {
      console.warn('Background OCR initialization failed:', error);
    });
  }, 2000); // Wait 2 seconds after page load
}
