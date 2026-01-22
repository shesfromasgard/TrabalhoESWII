module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/server/**/*.test.js'],
  clearMocks: true,
  restoreMocks: true,
  collectCoverage: true,
  collectCoverageFrom: ['server/**/*.js', '!server/.env', '!server/.env.example'],
  coverageDirectory: '<rootDir>/tests/results/coverage-server',
  coverageReporters: ['text', 'lcov', 'json-summary'],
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
};
