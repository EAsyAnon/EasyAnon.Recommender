<template>
  <div class="container-holder">
    <span class="page-title">attribute rating</span>
   
    <div class="attribute-rating-table">
      <table>
        <thead>
          <tr>
            <th>Column </th>
            <th>identifier</th>
            <th>quasi identifier</th>
            <th>sensitive attribute</th>
            <th>target</th>
            <th>sensitivity</th>
            <th>importance</th>
          </tr>
        </thead>
        <tbody>
          <!-- Loop through columnAttributes and create a row for each attribute -->
          <tr v-for="(attr, index) in columnAttributes" :key="index">
            <td>{{ attr.name }}</td>

            <!-- Identifier checkbox -->
            <td>
              <input type="checkbox" :id="`${attr.name}-identifier-${index}`" v-model="attr.identifier" />
              <label :for="`${attr.name}-identifier-${index}`"></label>
            </td>

            <!-- Quasi Identifier checkbox -->
            <td>
              <input type="checkbox" :id="`${attr.name}-quasiIdentifier-${index}`" v-model="attr.quasiIdentifier" />
              <label :for="`${attr.name}-quasiIdentifier-${index}`"></label>
            </td>

            <!-- Sensitive Attribute checkbox -->
            <td>
              <input type="checkbox" :id="`${attr.name}-sensitiveAttribute-${index}`"
                v-model="attr.sensitiveAttribute" />
              <label :for="`${attr.name}-sensitiveAttribute-${index}`"></label>
            </td>

            <!-- Target checkbox -->
            <td>
              <input type="checkbox" :id="`${attr.name}-target-${index}`" v-model="attr.target" />
              <label :for="`${attr.name}-target-${index}`"></label>
            </td>

            <!-- Sensitivity range input -->
            <td>
              <div class="range-holder">
                <input type="range" class="form-range" :id="`${attr.name}-sensitivity-${index}`" min="1" max="5"
                  v-model="attr.sensitivity" />
              </div>
            </td>

            <!-- Importance range input -->
            <td>
              <div class="range-holder">
                <input type="range" class="form-range" :id="`${attr.name}-importance-${index}`" min="1" max="5"
                  v-model="attr.importance" />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="text-end flex-container">
      <div class="flex-left">
        <!-- Back button to navigate to extraction-results -->
        <router-link to="/dicom/extraction-results" class="btn btn-secondary">Back</router-link>
      </div>
      <div class="flex-right">
        <!-- Continue button to trigger btnContinueToRecommendation method -->
        <button @click="btnContinueToRecommendation" class="btn btn-primary">
          Continue
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex';
import { ResultData, ColumnAttribute } from '@/types/interfaces';

export default defineComponent({
  name: 'DicomAttributeRatingView',
  setup() {
    const chkAgreeUploadMetaToServer = ref(false);
    const router = useRouter();
    const store = useStore();
    const resultData = computed(() => store.getters.getResultData);
    const columnAttributes = ref<ColumnAttribute[]>([]);

    // Run the function when the component is mounted
    onMounted(() => {
      initializeAttributeStatistics();
    });

    // Function to initialize attribute statistics
    const initializeAttributeStatistics = () => {
      columnAttributes.value = Object.keys(resultData.value.statistics).map((name) => ({
        name,
        identifier: false,
        quasiIdentifier: false,
        sensitiveAttribute: false,
        target: false,
        sensitivity: 1,
        importance: 1,
      }));
    };

    const btnContinueToRecommendation = () => {

      // Pass resultData to the next view
      router.push({
        name: 'DicomRecommendation'
      });
    };


    return {
      chkAgreeUploadMetaToServer,
      columnAttributes,
      btnContinueToRecommendation
    };
  },
});
</script>