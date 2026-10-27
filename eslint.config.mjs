import vitest from '@vitest/eslint-plugin'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'
import testingLibrary from 'eslint-plugin-testing-library'
import { defineConfig, globalIgnores } from 'eslint/config'

const GENERATED = ['src/components/ui/**', 'src/lib/api/generated/**', 'src/types/schemas.ts']

const viewRestrictedImports = {
  patterns: [
    {
      group: ['@tanstack/react-query'],
      message: 'Views and shared components must not fetch data. Use a hook in the logic layer.',
    },
    {
      group: ['next/navigation'],
      message: 'Router hooks belong in hooks or containers, not views.',
    },
    {
      group: ['@/lib/api', '@/lib/api/*'],
      message: 'Views must not import the API client.',
    },
    {
      group: ['@/trpc', '@/trpc/*', '@trpc/*'],
      message: 'Views must not call tRPC. Use a hook in the logic layer.',
    },
    {
      group: ['@/server', '@/server/*', 'better-auth/react'],
      message: 'Views must not import server or auth code.',
    },
    {
      group: ['**/hooks/*', '**/hooks'],
      message: 'Views receive data through props, not hooks.',
    },
  ],
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'next-env.d.ts',
    'src/lib/api/generated/**',
    'src/types/schemas.ts',
  ]),
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...GENERATED, '**/*.test.{ts,tsx}'],
    rules: {
      'no-nested-ternary': 'error',
      'react/forbid-dom-props': ['error', { forbid: ['style'] }],
      'react/forbid-component-props': ['error', { forbid: ['style'] }],
      'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='className'] ConditionalExpression",
          message: 'No ternaries in className. Use aria-* or data-* attributes with Tailwind variants.',
        },
        {
          selector: "JSXAttribute[name.name='className'] LogicalExpression",
          message: 'No conditional class logic in className. Use aria-* or data-* attributes with Tailwind variants.',
        },
        {
          selector: "CallExpression[callee.name='cn'] ConditionalExpression",
          message: 'No ternaries inside cn(). Use aria-* or data-* attributes with Tailwind variants.',
        },
      ],
    },
  },
  {
    files: ['src/features/*/views/**/*.{ts,tsx}', 'src/components/shared/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', viewRestrictedImports] },
  },
  {
    files: ['src/features/*/{hooks,logic,schemas}/**/*.ts'],
    rules: { 'max-lines': ['warn', { max: 150, skipBlankLines: true, skipComments: true }] },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'src/test/**/*.{ts,tsx}'],
    plugins: { vitest },
    extends: [testingLibrary.configs['flat/react']],
    rules: {
      'vitest/no-disabled-tests': 'error',
      'vitest/no-focused-tests': 'error',
      'vitest/expect-expect': 'error',
    },
  },
])

export default eslintConfig
