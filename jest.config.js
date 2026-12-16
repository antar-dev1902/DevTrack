export default {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  testMatch: [
    '<rootDir>/tests/auth.test.js',
    '<rootDir>/tests/learningProgress.test.js',
    '<rootDir>/tests/hackathonPagination.test.js',
    '<rootDir>/tests/hackathons.test.js',
  ],
  moduleNameMapper: {
    '\\.(css|svg|webp)$': '<rootDir>/tests/fileMock.cjs',
  },
};
