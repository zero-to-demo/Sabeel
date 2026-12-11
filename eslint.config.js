// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const node = { require: 'readonly', module: 'writable', __dirname: 'readonly', __filename: 'readonly', process: 'readonly' };

module.exports = defineConfig([
  expoConfig,
  {
    // server/ is its own Node package (own node_modules, tsconfig and tests).
    ignores: ['dist/*', 'server/**'],
  },
  {
    // Build and test config that runs in Node.
    files: ['*.js'],
    languageOptions: { globals: { ...node, jest: 'readonly' } },
  },
  {
    // The restart test reloads modules after jest.resetModules(), which needs require().
    files: ['**/__tests__/**'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
]);
