# EasyAnon Recommender User Manual

## Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [User Guide](#user-guide)
4. [Workflow](#workflow)
5. [Configuration](#configuration)
6. [Troubleshooting](#troubleshooting)

## Introduction

The EasyAnon Recommender System is a browser-based tool for data anonymization recommendations. It helps users analyze CSV and DICOM datasets to receive qualified anonymization strategies that protect sensitive information while maintaining data utility.

### Key Features

- **CSV File Analysis**: Comprehensive statistical analysis including correlations, distributions, and data types
- **DICOM Support**: Medical imaging data analysis with metadata extraction and OCR text detection
- **Privacy-Focused**: All data processing happens client-side
- **Structured Recommendations**: Get specific anonymization strategies based on data characteristics
- **Project Management**: Save and reload projects for continued work

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm (comes with Node.js)
- A running EasyAnon.Api backend server (for recommendations)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd EasyAnon.Recommender
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure the application** (see Configuration section)

4. **Start the development server**:
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5173`

## User Guide

### Starting a Recommendation

1. **Launch the Application**
   - Open the application in your browser
   - Click "Start Recommending" on the homepage

2. **Upload Your Dataset**
   - Choose between CSV or DICOM file format
   - Click "Upload" and select your file
   - Wait for file processing to complete

3. **Data Protection Assessment**
   - Read and agree to the data protection assessment
   - Click "Continue" to proceed

### Data Input Workflow

#### For CSV Files

1. **Upload CSV File**
   - Supported formats: `.csv`
   - Maximum file size: Check application limits
   - The file is processed client-side for privacy

2. **Review Data Preview**
   - View first few rows of your dataset
   - Verify data is loaded correctly

#### For DICOM Files

1. **Upload DICOM File**
   - Supported formats: `.dcm`, `.dicom`
   - The application extracts:
     - DICOM metadata tags
     - Private tag identification
     - OCR text detection (for burned-in text)

2. **Review DICOM Metadata**
   - View extracted DICOM tags
   - Review private tags and risk assessment
   - Check OCR-detected text

### Extraction Results

After uploading your dataset, you'll see:

1. **Statistical Analysis**
   - Data types for each column/attribute
   - Basic statistics (mean, median, min, max)
   - Distribution information
   - Correlation analysis (for CSV)

2. **Metadata Extraction**
   - Attribute names and types
   - Data quality indicators
   - Missing value analysis

3. **Review and Confirm**
   - Review all extraction results
   - Confirm upload to proceed to attribute rating

### Attribute Rating

Rate each attribute based on:

1. **Attribute Classification**
   - **Direct Identifier**: Information that directly identifies individuals (e.g., SSN, name)
   - **Quasi-Identifier**: Information that could identify individuals when combined (e.g., age, zip code)
   - **Sensitive Attribute**: Information that should be protected (e.g., medical condition, salary)
   - **Target**: Attributes used for analysis or prediction

2. **Sensitivity Level**
   - Rate how sensitive the information is (1-5 scale)
   - Consider privacy implications

3. **Importance Level**
   - Rate how important the attribute is for data utility (1-5 scale)
   - Consider analysis requirements

4. **Continue to Recommendations**
   - Click "Continue" after rating all attributes
   - Your ratings are sent to the recommendation API

### Recommendations

1. **View Recommendations**
   - See suggested anonymization strategies
   - Review privacy model recommendations (k-anonymity, l-diversity, t-closeness)
   - Check transformation suggestions

2. **Download Recommendations**
   - Download the recommendation report
   - Save for implementation in your anonymization workflow

3. **Save Project**
   - Save your project for later continuation
   - Reload saved projects from the homepage

## Workflow

### Complete Recommendation Process

```
1. Start Recommending
   ↓
2. Upload Dataset (CSV or DICOM)
   ↓
3. Agree to Data Protection Assessment
   ↓
4. Review Extraction Results
   ↓
5. Confirm Upload
   ↓
6. Rate Attributes
   ↓
7. Submit Ratings
   ↓
8. Receive Recommendations
   ↓
9. Download or Save Project
```

### CSV Workflow

1. Upload CSV file
2. Review statistical analysis
3. Rate attributes (identifiers, quasi-identifiers, sensitive, targets)
4. Set sensitivity and importance levels
5. Receive anonymization recommendations

### DICOM Workflow

1. Upload DICOM file
2. Review metadata extraction
3. Check private tags and OCR results
4. Rate DICOM tags and attributes
5. Receive anonymization recommendations

## Configuration

### Environment Variables

Create a `.env.local` file in the project root:

```env
# API Configuration
VITE_API_BASE_URL=https://your-api-backend.com/
VITE_API_VERSION=v1

# Optional: Local API services
VITE_LOCAL_API_BASE_URL=http://localhost:8000/
```

### Required Configuration

- **VITE_API_BASE_URL**: The base URL for the recommendation API (required)
- **VITE_API_VERSION**: API version (defaults to v1, optional)
- **VITE_LOCAL_API_BASE_URL**: Local API URL (optional)

## Building for Production

### Build the Application

```bash
npm run build
```

The built files will be in the `dist/` directory, ready to be deployed to a web server.

### Deployment

1. Build: `npm run build`
2. Upload `dist/` folder contents to your web server
3. Configure environment variables in your hosting platform
4. Ensure API backend is accessible from the frontend

## Troubleshooting

### Common Issues

1. **File Upload Fails**
   - Check file format is supported (CSV or DICOM)
   - Verify file size is within limits
   - Ensure file is not corrupted

2. **API Connection Errors**
   - Verify `VITE_API_BASE_URL` is set correctly
   - Check that the backend API server is running
   - Verify CORS is configured on the backend

3. **Recommendations Not Loading**
   - Check browser console for errors
   - Verify API endpoint is accessible
   - Ensure attribute ratings were submitted successfully

4. **OCR Not Working (DICOM)**
   - OCR processing happens client-side and may take time
   - Large images may take longer to process
   - Check browser console for OCR errors

5. **Project Save/Load Issues**
   - Check browser localStorage is enabled
   - Clear browser cache if projects don't load
   - Verify browser supports localStorage

### Getting Help

- Check the [README.md](../README.md) for setup instructions
- Review [API_REQUIREMENTS.md](../API_REQUIREMENTS.md) for API setup
- See [CONTRIBUTING.md](../CONTRIBUTING.md) for development guidelines
- Open an issue on the repository for bugs or questions

## Additional Resources

- [Vue 3 Documentation](https://vuejs.org/)
- [Tesseract.js Documentation](https://tesseract.projectnaptha.com/)
- [DICOM Standard](https://www.dicomstandard.org/)

---


