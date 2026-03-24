module.exports = {
    preset: 'jest-preset-angular', // Ensure you're using jest-preset-angular
    setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
    testPathIgnorePatterns: [
      "<rootDir>/node_modules/",
      "<rootDir>/dist/"
    ],
    coverageReporters: [ "html", "lcov"],
    //globalSetup: 'jest-preset-angular/global-setup',
    modulePaths: ["<rootDir>"],
    testMatch: ['**/+(*.)+(spec).+(ts)?(x)'],
    moduleFileExtensions: ['ts', 'html', 'js', 'json'],
    collectCoverage: true, // Enable coverage collection
    coverageReporters: ['html'],
    coverageDirectory: 'coverage', // Output directory for the coverage report
    coverageThreshold: { //Threshold for the standards
      global: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80,
      },
    },
  };
  