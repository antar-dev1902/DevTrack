export default {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  testMatch: [
    '<rootDir>/tests/auth.test.js',
    '<rootDir>/tests/skills.test.jsx',
    '<rootDir>/tests/hackathonPagination.test.js',
    '<rootDir>/tests/hackathons.test.js',
  ],
  moduleNameMapper: {
    '\\.(css|svg|webp)$': '<rootDir>/tests/fileMock.cjs',
  },
};
