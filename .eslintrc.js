module.exports = {
    root: true,
    extends: [
      'eslint:recommended',
      'plugin:react/recommended',
      'plugin:react-hooks/recommended',
      'plugin:react-native/all',
    ],
    parser: '@typescript-eslint/parser',
    plugins: [
      '@typescript-eslint',
      'react',
      'react-hooks',
      'react-native',
    ],
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      ecmaFeatures: {
        jsx: true,
      },
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'react-native/no-inline-styles': 'warn',
      'no-console': 'warn',
      'prefer-const': 'error',
    },
    ignorePatterns: [
      'node_modules/',
      'build/',
      'dist/',
      'example/node_modules/',
      'android/',
      'ios/',
    ],
    overrides: [
      {
        files: ['**/*.{js,jsx,ts,tsx}'],
        rules: {
          // Add any file-specific rules here
        },
      },
    ],
  };