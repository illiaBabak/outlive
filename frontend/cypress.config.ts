import { defineConfig } from 'cypress';

export default defineConfig({
  screenshotOnRunFailure: false,
  e2e: {
    baseUrl: 'http://localhost:8080',
    viewportHeight: 1024,
    viewportWidth: 1024,
    setupNodeEvents() {
      // implement node event listeners here
    },
  },
});
