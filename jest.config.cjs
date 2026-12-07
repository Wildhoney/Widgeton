module.exports = {
  preset: "@react-native/jest-preset",
  roots: ["<rootDir>/tests"],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.cjs"],
  testMatch: ["<rootDir>/tests/**/*.test.[jt]s?(x)"],
  moduleNameMapper: { "^widgeton$": "<rootDir>/src/index.ts" },
  transformIgnorePatterns: [
    "node_modules/(?!\\.pnpm/|(?:@legendapp|@react-native|@react-navigation|@lodev09/react-native-true-sheet|react-native(?:-[^/]+)?|nanoid)/)",
  ],
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/types.ts"],
};
