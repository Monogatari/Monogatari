import { defineConfig } from 'cypress';

// The package is an ES module ("type": "module"), and so is this file: newer
// Cypress versions (15.21 does) load it as one, where require () doesn't
// exist.
export default defineConfig({
  projectId: 'b9jn8v',
  e2e: {
    specPattern: 'cypress/e2e/**/*.{js,jsx,ts,tsx}',
  },
});
