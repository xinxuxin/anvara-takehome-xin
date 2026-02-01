import { reactConfig } from '@anvara/eslint-config';

export default [
  ...reactConfig,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      // Frontend-specific rules
    },
  },
  {
    // Allow console statements in Server Actions for debugging
    files: ['**/actions.ts'],
    rules: {
      'no-console': 'off',
    },
  },
];
