import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import simpleArchitecture from './eslint/simple-architecture.js';

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'course-materials']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
  },
  {
    // Node code: the backend, the types both sides use (API contract), tooling.
    files: ['server/**/*.ts', 'types/**/*.ts', 'vite.config.ts'],
    languageOptions: { globals: globals.node },
  },
  ...simpleArchitecture,
]);
