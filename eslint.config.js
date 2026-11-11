import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/*
  Architecture rules. The layers and what each may import are explained in docs/architecture.md.
  Policies are evaluated in order and the last match wins, so the specific allows come after the default.
*/
const sameFeature = (type) => ({
  to: { element: { type, captured: { feature: '{{ from.element.captured.feature }}' } } },
});
const anyOtherFeaturePublicApi = { to: { element: { type: 'feature' } } };
const foundation = ['shared'];
const ui = ['design-system', 'shared'];

const architecture = {
  plugins: { boundaries },
  settings: {
    'import/resolver': {
      typescript: { alwaysTryTypes: true, project: './tsconfig.app.json' },
    },
    'boundaries/elements': [
      { type: 'app', pattern: 'src/app', partialMatch: false },
      { type: 'design-system', pattern: 'src/design-system', partialMatch: false },
      { type: 'shared', pattern: 'src/shared', partialMatch: false },
      { type: 'test-support', pattern: 'src/test', partialMatch: false },
      { type: 'domain', pattern: 'src/features/*/domain', partialMatch: false, capture: ['feature'] },
      { type: 'data', pattern: 'src/features/*/data', partialMatch: false, capture: ['feature'] },
      {
        type: 'application',
        pattern: 'src/features/*/application',
        partialMatch: false,
        capture: ['feature'],
      },
      {
        type: 'presentation',
        pattern: 'src/features/*/presentation',
        partialMatch: false,
        capture: ['feature'],
      },
      // Files directly in a feature folder: its public API (index.ts) and nothing else.
      { type: 'feature', pattern: 'src/features/*', partialMatch: false, capture: ['feature'] },
    ],
    'boundaries/files': [{ pattern: '**/*.test.{ts,tsx}', category: 'test' }],
  },
  rules: {
    ...boundaries.configs.recommended.rules,
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        policies: [
          { from: { element: { type: 'shared' } }, allow: { to: { element: { type: foundation } } } },
          { from: { element: { type: 'design-system' } }, allow: { to: { element: { type: ui } } } },
          {
            from: { element: { type: 'app' } },
            allow: [{ to: { element: { type: ['app', ...ui] } } }, anyOtherFeaturePublicApi],
          },
          {
            from: { element: { type: 'feature' } },
            allow: [
              sameFeature('domain'),
              sameFeature('data'),
              sameFeature('application'),
              sameFeature('presentation'),
            ],
          },
          { from: { element: { type: 'domain' } }, allow: [{ to: { element: { type: foundation } } }] },
          {
            from: { element: { type: 'data' } },
            allow: [sameFeature('domain'), { to: { element: { type: foundation } } }],
          },
          {
            from: { element: { type: 'application' } },
            allow: [sameFeature('domain'), sameFeature('data'), { to: { element: { type: ui } } }],
          },
          {
            from: { element: { type: 'presentation' } },
            allow: [
              sameFeature('domain'),
              sameFeature('data'),
              sameFeature('application'),
              { to: { element: { type: ui } } },
              anyOtherFeaturePublicApi,
            ],
          },
          { from: { element: { type: 'test-support' } }, allow: { to: { element: { type: '*' } } } },
          {
            from: { file: { categories: 'test' } },
            allow: { to: { element: { type: ['test-support', ...ui] } } },
          },
          {
            disallow: { to: { file: { categories: 'test' } } },
            message: 'Production code must not import test files.',
          },
        ],
      },
    ],
  },
};

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'docs']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
      jsxA11y.configs.recommended,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../*'],
              message: 'Import across folders with the @/ alias, so boundaries stay visible in every import.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ...architecture,
  },
  {
    // Domain code is plain TypeScript: no React, no DOM, no I/O. That keeps it testable and portable.
    files: ['src/features/*/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'Domain code must not depend on React.' },
            { name: 'react-dom', message: 'Domain code must not depend on React.' },
            { name: 'react-router', message: 'Domain code must not depend on routing.' },
          ],
          patterns: [{ group: ['../*'], message: 'Use the @/ alias.' }],
        },
      ],
    },
  },
  {
    files: ['*.config.{js,ts}', 'eslint.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
  },
]);
