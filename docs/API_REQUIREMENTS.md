# API Requirements

This document describes the backend API requirements for the EasyAnon Recommender frontend application.

## Overview

The EasyAnon Recommender frontend requires a backend API to provide anonymization recommendations and attribute scoring. This document outlines the required endpoints and their expected behavior.

## Required Endpoints

### 1. Recommendation Endpoint

**Endpoint:** `POST /api/{version}/recommendation/`

**Version:** Default is `v1` (configurable via `VITE_API_VERSION`)

**Request Body:**
```json
{
  "metadata": {
    // Dataset metadata (file type, size, etc.)
  },
  "statistics": {
    // Statistical analysis of the dataset
  },
  "correlations": {
    // Correlation data between attributes
  },
  "attributes": [
    {
      "name": "column_name",
      "identifier": boolean,
      "quasiIdentifier": boolean,
      "sensitiveAttribute": boolean,
      "target": boolean,
      "sensitivity": number, // 1-5
      "importance": number   // 1-5
    }
  ]
}
```

**Response:**
```json
{
  "recommendations": [
    "Recommendation string 1",
    "Recommendation string 2",
    // ... more recommendations
  ],
  // Additional fields may be present
}
```

**Status Codes:**
- `200 OK`: Success
- `400 Bad Request`: Invalid request data
- `500 Internal Server Error`: Server error

### 2. Attribute Scoring Endpoint

**Endpoint:** `POST /api/score-attribute/`

**Request Body:**
```json
{
  // Attribute data for scoring
  // Exact structure depends on backend implementation
}
```

**Response:**
```json
{
  // Scoring results
  // Structure depends on backend implementation
}
```

**Status Codes:**
- `200 OK`: Success
- `400 Bad Request`: Invalid request data
- `500 Internal Server Error`: Server error

## Configuration

The frontend expects the following environment variables:

- `VITE_API_BASE_URL`: Base URL of the API (e.g., `https://api.example.com`)
- `VITE_API_VERSION`: API version (defaults to `v1`)

## Backend Options

### Option 1: Use Existing Backend

If you have access to the EasyAnon backend API, configure it using environment variables:

```bash
VITE_API_BASE_URL=https://your-backend-url.com
VITE_API_VERSION=v1
```

### Option 2: Local Development Backend

For local development, you can:

1. Set up a local backend server
2. Configure the frontend to use it:
   ```bash
   VITE_API_BASE_URL=http://localhost:8000
   ```

### Option 3: Mock Backend

For testing or development without a full backend:

1. Use a tool like [JSON Server](https://github.com/typicode/json-server)
2. Create mock endpoints that return sample data
3. Configure the frontend to use the mock server

## Error Handling

The frontend handles API errors gracefully:

- Network errors are logged to the console
- User-friendly error messages are displayed
- The application continues to function with limited features if the API is unavailable

## Future Considerations

- **Authentication**: Currently, the API endpoints do not require authentication. If your backend requires it, you'll need to:
  - Add authentication headers to API requests
  - Update `src/services/recommendation-service.ts` and `src/services/attribute-service.ts`
  
- **Rate Limiting**: Consider implementing rate limiting if the API will be publicly accessible

- **CORS**: Ensure your backend allows CORS requests from your frontend domain

## Questions?

If you need to implement a backend for this frontend:

1. Review the request/response formats above
2. Check the service files in `src/services/` for exact usage
3. Consider contributing your backend implementation to the project!

