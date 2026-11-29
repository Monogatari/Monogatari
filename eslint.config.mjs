import houseStyle from '@aegis-framework/eslint-config';
import eslint from '@eslint/js';
import cypress from 'eslint-plugin-cypress';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Every script a person writes in this repository: the engine, the debug
 * module, the tests and build scripts, and the starter game in dist/.
 */
const HAND_WRITTEN = ['**/*.{js,mjs,cjs,ts}'];

export default [
  {
    ignores: [
      '**/node_modules/**',

      // Other worktrees of this repository, when run from the main checkout
      '.claude/**',

      // Built from src/ and debug/ by `bun run build`
      'lib/**',
      'dist/engine/core/**',
      'dist/engine/debug/**',
      'dist/types/**',
      'dist/dist/**',
      'dist/build/**',

      // Third-party code, kept as published
      'src/vendor/**',
      'debug/vendor/**',
      '**/*.min.js',
    ],
  },
  {
    files: ['src/**/*.ts'],
    ...eslint.configs.recommended,
  },

  // The TypeScript parser everywhere; its recommended rules where they have
  // always applied.
  ...tseslint.configs.recommended.map((config) => config.name === 'typescript-eslint/recommended'
    ? { ...config, files: ['src/**/*.ts'] }
    : config),
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
        project: ['tsconfig.json'],
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-this-alias': 'off',
    },
  },

  // The house formatting, from @aegis-framework/eslint-config: @stylistic's
  // rules plus the ones it lacks (`house/…`), each documented in the package.
  // `bunx eslint . --fix` applies all of them except moving a function above
  // the code that uses it.
  ...houseStyle,
  {
    files: HAND_WRITTEN,
    plugins: {
      cypress,
    },
    languageOptions: {
      globals: {
        ...globals.browser,
        Bun: 'readonly',
      },
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
  },
];
