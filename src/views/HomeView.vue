<template>
  <div class="start">
    <div id="wrapper">
      <!-- Header section with logo -->
      <header id="header">
        <div class="container-fluid">
          <a href="#" class="logo">
            <img src="/src/assets/images/logo.png" alt="" />
          </a>
        </div>
      </header>
      <!-- Main content section -->
      <main id="main">
        <div class="container-fluid">
          <section class="welcome">
            <div class="row justify-content-between">
              <!-- Welcome text section -->
              <div class="col-md-6">
                <div class="welcome-text">
                  <span class="title">Welcome to the</span>
                  <h1>
                    <span class="serif">EAsyAnon</span> Recommendation system
                    (csv)
                  </h1>
                </div>
              </div>
              <!-- List of features and start button -->
              <div class="col-md-6 col-lg-5">
                <div class="list-holder">
                  <ul class="list">
                    <li>
                      <div class="text">
                        Use the EAsyAnon Recommendation System (CSV) to receive
                        a qualified anonymization strategy for anonymizing your
                        CSV dataset.
                      </div>
                    </li>
                    <li>
                      <div class="text">
                        Extract relevant meta-information as well as statistical
                        scores using our browser-based tool to receive a
                        recommendation for an anonymization strategy.
                      </div>
                    </li>
                    <li>
                      <div class="text">
                        This step is completely local. No data is transmitted to
                        EAsyAnon or other third parties.
                      </div>
                    </li>
                  </ul>
                  <div class="text-end">
                    <!-- "Start Recommending" button that navigates to the Data Input view -->
                    <router-link to="/csv/data-input">
                      <button class="btn btn-primary">Start Recommending</button>
                    </router-link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'HomeView',
});
</script>