/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/server/**/*.test.js'],
  clearMocks: true,
  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputDirectory: '<rootDir>/tests/results',
        outputName: 'junit-server.xml',
      },
    ],
  ],
  collectCoverage: true,
  coverageDirectory: '<rootDir>/tests/results/coverage-server',
  collectCoverageFrom: ['server/**/*.js'],
};
