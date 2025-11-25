# EasyAnon Recommender System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)

The EasyAnon Recommender System is a browser-based tool for data anonymization recommendations. It helps users analyze CSV and DICOM datasets to receive qualified anonymization strategies that protect sensitive information while maintaining data utility.

**Note:** This application requires a backend API for generating recommendations. See [API_REQUIREMENTS.md](API_REQUIREMENTS.md) for details.

## Overview

This application provides a step-by-step approach to data anonymization:

1. **Data Input**: Upload CSV or DICOM files for analysis
2. **Data Extraction**: Extract metadata, statistics, and correlations from datasets
3. **Attribute Rating**: Rate attributes based on sensitivity and importance
4. **Recommendations**: Receive tailored anonymization strategies

## Features

- **CSV File Analysis**: Comprehensive statistical analysis of CSV datasets including correlations, distributions, and data types
- **DICOM Support**: Analysis of medical imaging data with DICOM format
  - DICOM metadata extraction and tag analysis
  - OCR text detection for burned-in text in medical images (using Tesseract.js)
  - Private tag identification and risk assessment
- **Privacy-Focused**: All data processing happens client-side; no data is transmitted to third parties
- **Structured Recommendations**: Get specific anonymization strategies based on data characteristics
- **Project Management**: Save and reload projects for continued work
- **Responsive UI**: Modern, user-friendly interface built with Vue 3

## Installation

### Prerequisites

- Node.js >= 18.0.0
- npm (comes with Node.js)

### Installation Steps

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/easyanon-recommender-miet.git
   cd easyanon-recommender-miet
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure the application (see Configuration section below)

4. Start the development server:
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5173` (or the port shown in the terminal).

## Configuration

The application uses environment variables for configuration. Copy the `.env.example` file to a new file named `.env` or `.env.local`:

```bash
cp .env.example .env.local
```

Available configuration options:

| Variable | Description | Required |
|----------|-------------|----------|
| VITE_API_BASE_URL | The base URL for the main API | Yes |
| VITE_LOCAL_API_BASE_URL | The base URL for local API services | No |
| VITE_API_VERSION | API version for endpoint construction | No (defaults to v1) |

## Usage

1. **Start the Application**
   - Run `npm run dev` and open the displayed URL in your browser

2. **Data Input**
   - Click "Start Recommending" on the homepage
   - Upload a CSV or DICOM file
   - Agree to the data protection assessment
   - Click "Continue"

3. **Review Extraction Results**
   - View statistical analysis of your data
   - Confirm upload of extraction data
   - Click "Continue"

4. **Rate Attributes**
   - Mark columns as identifiers, quasi-identifiers, sensitive attributes, or targets
   - Set sensitivity and importance levels for each attribute
   - Click "Continue"

5. **Review Recommendations**
   - View the recommended anonymization strategy
   - Download the recommendation or save the project
   - Implement the suggested measures in your anonymization workflow

## Development

### Project Structure

- `src/`: Application source code
  - `assets/`: Static assets (images, CSS, etc.)
  - `components/`: Vue components
  - `config/`: Configuration files including API endpoints
  - `services/`: Business logic and API services
  - `stores/`: Vuex state management
  - `types/`: TypeScript interfaces and types
  - `views/`: Vue views/pages
  - `router.ts`: Application routing

### Technology Stack

- **Vue 3**: Progressive JavaScript framework with Composition API
- **TypeScript**: Type-safe JavaScript for better code quality
- **Vuex**: Centralized state management
- **Vite**: Fast build tool and development server
- **PapaParse**: CSV parsing and processing library
- **dicom-parser**: Medical imaging data parsing for DICOM files
- **Tesseract.js**: OCR (Optical Character Recognition) for text detection in images
- **Axios**: HTTP client for API requests
- **Bootstrap 5**: UI framework for responsive design

## Building for Production

To build the application for production:

```bash
npm run build
```

The built files will be in the `dist/` directory, ready to be deployed to a web server.

## License

See [LICENSE](LICENSE) file for details.

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on how to contribute to this project.

## Code of Conduct

This project adheres to a Code of Conduct. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before participating.

## API Requirements

This frontend application requires a backend API for generating anonymization recommendations. See [API_REQUIREMENTS.md](API_REQUIREMENTS.md) for detailed information about the required API endpoints and how to configure them.

## User Manual

For detailed instructions on using the EasyAnon Recommender System, refer to the [USER_MANUAL.md](docs/USER_MANUAL.md). The user manual provides:
- Step-by-step workflow guide
- CSV and DICOM processing instructions
- Attribute rating guidelines
- Configuration and troubleshooting

## Support

For issues, questions, or contributions, please open an issue on the GitHub repository.

## Credits

Developed as part of the EasyAnon project for enhancing data anonymization practices.
