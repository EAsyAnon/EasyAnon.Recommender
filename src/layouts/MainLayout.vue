<template>
  <div id="wrapper">
    <!-- Loading Overlay -->
    <loading-overlay :show="isLoading" :message="loadingMessage" />
    
    <div class="container-fluid">
      <div class="row">
        <!-- Sidebar Section -->
        <aside id="sidebar" class="col-lg-4 col-xl-3">
          <div class="sidebar-holder">
            <!-- Logo -->
            <router-link to="/" class="logo">
              <img src="/src/assets/images/logo.png" alt="Logo" />
            </router-link>

            <!-- Navigation Area -->
            <div class="nav-area">


              <div class="nav-drop">

                <div class="nav-holder">
                  <div style="margin-top: 20px;">
                    <input type="checkbox" id="chkTypeSwitcher" class="toggleCheckbox" v-model="chkTypeSwitcher" />
                    <label for="chkTypeSwitcher" class='toggleContainer'>
                      <div>CSV</div>
                      <div>DICOM</div>
                    </label>
                  </div>
                  <nav>
                    <ul class="main-nav" v-if="chkTypeSwitcher">
                      <!-- Navigation Links with Active State -->
                      <li :class="{ active: isActive('/dicom/data-input') }">
                        <router-link to="/dicom/data-input">Load Dicom File</router-link>
                      </li>
                      <li :class="{ active: isActive('/dicom/extraction-results') }">
                        <a href="#" style="cursor: default;" @click.prevent>Extraction Results</a>
                      </li>
                      <li :class="{ active: isActive('/dicom/recommendation') }">
                        <a href="#" style="cursor: default;" @click.prevent>Recommendation</a>
                      </li>
                    </ul>
                    <ul class="main-nav" v-else>
                      <!-- Navigation Links with Active State -->
                      <li :class="{ active: isActive('/csv/data-input') }">
                        <router-link to="/csv/data-input">Load Csv File</router-link>
                      </li>
                      <li :class="{ active: isActive('/csv/extraction-results') }">
                        <a href="#" style="cursor: default;" @click.prevent>Extraction Results</a>
                      </li>
                      <li :class="{ active: isActive('/csv/attribute-rating') }">
                        <a href="#" style="cursor: default;" @click.prevent>Attribute Rating</a>
                      </li>
                      <li :class="{ active: isActive('/csv/recommendation') }">
                        <a href="#" style="cursor: default;" @click.prevent>Recommendation</a>
                      </li>
                    </ul>

                  </nav>
                  <!-- Sidebar Bottom Content -->
                  <div class="sidebar-bottom-content">
                    <ul class="links">
                      <li><router-link to="/help">Help</router-link></li>
                      <li><router-link to="/imprint">Imprint</router-link></li>
                      <li><router-link to="/privacy-policy">Privacy Policy</router-link></li>
                    </ul>
                    <p>Version: 1.0</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <!-- Main Content Section -->
        <main id="main" class="col-lg-8 col-xl-9">
          <!-- The router-view will display the content of the selected view -->
          <router-view />
        </main>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { ResultData } from '@/types/interfaces';
import LoadingOverlay from '@/components/LoadingOverlay.vue';

/**
 * MainLayout component
 *
 * This component is the main layout for the application.
 *
 * @name MainLayout
 * @setup
 * - Initializes the route using `useRoute`.
 * - Defines a reactive reference `resultData` to store the result data, initially set to null.
 * - Provides a method `isActive` to check if the current route path matches a given path.
 *
 * @returns {Object} - Returns an object containing:
 * - `isActive` {Function} - A function that takes a path as an argument and returns a boolean indicating if the current route path matches the given path.
 */
export default defineComponent({
  name: 'MainLayout',
  components: {
    LoadingOverlay
  },
  setup() {
    const router = useRouter();
    const store = useStore();
    const chkTypeSwitcher = ref(false);
    
    // Get loading state from Vuex store
    const isLoading = computed(() => store.getters.isLoading);
    const loadingMessage = computed(() => store.getters.loadingMessage);

    const isActive = (path: string): boolean => {
      return router.currentRoute.value.path === path;
    };

    // Watcher for chkTypeSwitcher
    watch(chkTypeSwitcher, (newValue, oldValue) => {
      console.log(`chkTypeSwitcher changed from ${oldValue} to ${newValue}`);
      // Add your action here
      handleTypeSwitch(newValue);
    });

    const handleTypeSwitch = (newValue: boolean) => {
      // Your action when chkTypeSwitcher changes
      if (newValue) {
        router.push({
          name: 'DicomDataInput'
        });
      } else {
        router.push({
          name: 'CsvDataInput'
        });
      }
    };

    return { 
      isActive, 
      chkTypeSwitcher,
      isLoading,
      loadingMessage
    };
  }
});
</script>