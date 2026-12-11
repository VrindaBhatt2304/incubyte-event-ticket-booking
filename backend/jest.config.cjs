module.exports = {
  testEnvironment: "node",
  transform: {},
  testMatch: ["**/tests/**/*.test.js"],
  testTimeout: 60000,
  collectCoverageFrom: ["src/**/*.js", "!src/server.js", "!src/scripts/**"],
};
