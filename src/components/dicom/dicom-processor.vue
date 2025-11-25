<template>
  <!-- Main card container for the DICOM data input and summaries -->
  <div class="card">
    <div class="card-header custom-card-header">Data Input</div>
    <div class="card-body">
      <!-- Initial state: Allow file upload when no summary or anonymized data is available -->
      <div v-if="!dicomSummary && !anonymizedSummary">
        <div class="row">
          <div class="col-md-3 d-flex align-items-center">
            <label for="dicomFileInput">Select DICOM Image</label>
          </div>
          <div class="col-md-6">
            <!-- File input for DICOM files, restricted to .dcm files only -->
            <input
              type="file"
              id="dicomFileInput"
              @change="handleFileUpload"
              accept=".dcm"
              class="form-control"
            />
          </div>
          <div class="col-md-3 d-flex justify-content-md-end">
            <!-- Button to initiate DICOM file processing -->
            <button class="btn btn-primary" @click="startProcessing" :disabled="isLoading">
              {{ isLoading ? 'Processing...' : 'Start Processing' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Display the DICOM summary if available -->
      <div v-if="dicomSummary">
        <h5 class="card-title">DICOM Summary</h5>
        <table class="table table-striped">
          <tbody>
            <!-- Iterate over DICOM summary keys and values to display them -->
            <tr
              v-for="(value, key) in dicomSummary"
              :key="key"
              :class="{ 'private-tag': showPrivateHighlights && isPrivateTag(key) }"
              :style="showPrivateHighlights && isPrivateTag(key) ? privateTagStyle : {}"
            >
              <th>{{ key }}</th>
              <td>{{ value || 'Not Available' }}</td>
            </tr>
          </tbody>
        </table>
        <!-- Buttons moved to the right with correct spacing -->
        <div class="d-flex justify-content-end gap-2">
          <button @click="viewRecommendations" class="btn btn-info">View Recommendations</button>
          <button @click="downloadAnonymized" class="btn btn-secondary">
            Download Anonymized DICOM
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" src="./dicom-processor.ts"></script>

<style scoped>
.table .private-tag,
.table tbody tr.private-tag th,
.table tbody tr.private-tag td,
.private-tag {
  background-color: #ffdddd !important; /* Light red background for emphasis */
  color: black !important;
  border: 1px solid #ffaaaa !important; /* Lighter red border for 3D effect */
  box-shadow:
    0 4px 8px rgba(0, 0, 0, 0.15),
    0 6px 20px rgba(0, 0, 0, 0.19); /* Shadow for depth */
}

.statistics-section {
  margin-bottom: 20px;
}

.section-header {
  margin-bottom: 10px;
  font-weight: bold;
}

.btn-container {
  display: flex;
  justify-content: end;
  gap: 10px;
}

.table thead th {
  background-color: #f7f7f7;
}

.table {
  border-collapse: separate;
  border-spacing: 0 0.5em;
}

.table tr {
  transition: background-color 0.3s ease;
}
/* Add scroll with a maximum height for the DICOM summary */
.dicom-summary-container {
  max-height: 500px;
  overflow-y: auto;
}
</style>
