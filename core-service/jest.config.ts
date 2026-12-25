export default {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/src/tests/feature/*.test.ts'],
  extensionsToTreatAsEsm: ['.ts'],
  transform: {},
  testTimeout: 15000,
};
