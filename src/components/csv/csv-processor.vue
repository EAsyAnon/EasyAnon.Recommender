<template>
  <div class="card mb-4">
    <div class="card-header custom-card-header">
      {{ currentView }}
    </div>
    <div class="card-body">
      <!-- Data Input Section -->
      <div v-if="currentView === Views.DATA_INPUT">
        <div class="row">
          <div class="col-md-3 d-flex align-items-center">
            <label for="csvFileInput">Select CSV file</label>
          </div>
          <div class="col-md-6">
            <input
              type="file"
              class="form-control"
              id="csvFileInput"
              @change="selectFile"
              accept=".csv"
              aria-label="Select CSV File"
            />
          </div>
          <div class="col-md-3 d-flex justify-content-md-end">
            <button class="btn btn-primary" @click="startProcessing" :disabled="isLoading">
              {{ isLoading ? 'Processing...' : 'Start Processing' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Extracted Results Section -->
      <div v-if="currentView === Views.EXTRACTED_RESULTS">
        <!-- Numeric Data Statistics -->
        <div class="statistics-section" v-if="numericStatistics.length > 0">
          <h5>Numeric Data Statistics</h5>
          <table class="table table-striped">
            <thead>
              <tr>
                <th scope="col">Column Name</th>
                <th scope="col">Type</th>
                <th scope="col">Count</th>
                <th scope="col">Min Value</th>
                <th scope="col">Max Value</th>
                <th scope="col">Mean</th>
                <th scope="col">Standard Deviation</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="stat in numericStatistics" :key="stat.name">
                <td>{{ stat.name }}</td>
                <td>{{ stat.type }}</td>
                <td>{{ stat.count }}</td>
                <td>{{ stat.min }}</td>
                <td>{{ stat.max }}</td>
                <td>{{ stat.mean }}</td>
                <td>{{ stat.std }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Categorical Data Statistics -->
        <div class="statistics-section" v-if="categoricalStatistics.length > 0">
          <h5>Categorical Data Statistics</h5>
          <table class="table table-striped">
            <thead>
              <tr>
                <th scope="col">Column Name</th>
                <th scope="col">Type</th>
                <th scope="col">Count</th>
                <th scope="col">Top 5 Frequencies</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="stat in categoricalStatistics" :key="stat.name">
                <td>{{ stat.name }}</td>
                <td>{{ stat.type }}</td>
                <td>{{ stat.count }}</td>
                <td>{{ getTopFrequencies(stat.frequencies, 5) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="d-flex justify-content-between mb-3">
          <button class="btn btn-secondary" @click="goBack">Back</button>
          <div>
            <button class="btn btn-success me-2" @click="downloadResults">Download JSON</button>
            <button class="btn btn-primary" @click="showAttributeRating">Continue</button>
          </div>
        </div>
      </div>

      <!-- Attribute Rating View -->
      <div v-if="currentView === Views.ATTRIBUTE_RATING">
        <table class="table table-bordered">
          <thead class="thead-light">
            <tr>
              <th scope="col">Column Name</th>
              <th scope="col">Identifier</th>
              <th scope="col">Quasi-Identifier</th>
              <th scope="col">Sensitive Attribute</th>
              <th scope="col">Target</th>
              <th scope="col">Sensitivity</th>
              <th scope="col">Importance</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(attr, index) in columnAttributes" :key="index">
              <td>{{ attr.name }}</td>
              <td><input type="checkbox" v-model="attr.identifier" /></td>
              <td><input type="checkbox" v-model="attr.quasiIdentifier" /></td>
              <td><input type="checkbox" v-model="attr.sensitiveAttribute" /></td>
              <td><input type="checkbox" v-model="attr.target" /></td>
              <td><input type="range" min="1" max="5" v-model="attr.sensitivity" /></td>
              <td><input type="range" min="1" max="5" v-model="attr.importance" /></td>
            </tr>
          </tbody>
        </table>
        <div class="d-flex justify-content-between mb-3">
          <button class="btn btn-secondary" @click="goBack">Back</button>
          <button class="btn btn-primary" @click="getRecommendations">Get Recommendations</button>
        </div>
      </div>

      <!-- Recommendations View -->
      <div v-if="currentView === Views.RECOMMENDATIONS">
        <p>Here are some suggestions for columns to review due to potential privacy concerns:</p>
        <ul>
          <li v-for="(recommendation, index) in recommendations" :key="index">
            {{ recommendation }}
          </li>
        </ul>
        <div class="d-flex justify-content-between mb-3">
          <button class="btn btn-secondary" @click="goBack">Back</button>
          <div>
            <button class="btn btn-secondary me-2" @click="saveProject">Save Project</button>
            <button class="btn btn-success" @click="downloadRecommendations">
              Download Recommendations
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" src="./csv-processor.ts"></script>

<style scoped>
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

/* Additional styling as needed */
</style>
