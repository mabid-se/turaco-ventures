import vitest from '@vitest/eslint-plugin'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import testingLibrary from 'eslint-plugin-testing-library'
import { defineConfig, globalIgnores } from 'eslint/config'

const GENERATED = ['src/app/_components/ui/**', 'src/lib/api/generated/**', 'src/types/schemas.ts']

const sharedRestrictedImports = {
  patterns: [
    {
      group: ['@tanstack/react-query'],
      message: 'Shared components must not fetch data. Fetch in a hook (src/hooks) and pass props.',
    },
    {
      group: ['next/navigation'],
      message: 'Shared components do not use the router. Pass the path or handlers as props.',
    },
    {
      group: ['@/lib/api', '@/lib/api/*'],
      message: 'Shared components must not import the API client.',
    },
    {
      group: ['@/trpc', '@/trpc/*', '@trpc/*'],
      message: 'Shared components must not call tRPC. Use a hook in src/hooks.',
    },
    {
      group: ['@/server', '@/server/*', '@/lib/auth-client', 'better-auth/react'],
      message: 'Shared components must not import server or auth code.',
    },
    {
      group: ['**/hooks/*', '**/hooks'],
      message: 'Shared components receive data through props, not app hooks.',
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
    // The full jsx-a11y recommended rules, not only the few in Next's config (spec M7-01 AC-11, Q2 B).
    // Next already registers the plugin, so only its rules are added here.
    files: ['src/**/*.tsx'],
    ignores: GENERATED,
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      // `role` on a component is the staff role (role="sales"), not an ARIA role.
      'jsx-a11y/aria-role': ['error', { ignoreNonDOM: true }],
    },
  },
  {
    // Components are arrow functions, like the sibling project (owner, November 1st, 2026). shadcn primitives keep the CLI's output.
    files: ['src/**/*.tsx'],
    ignores: GENERATED,
    rules: {
      'react/function-component-definition': [
        'error',
        { namedComponents: 'arrow-function', unnamedComponents: 'arrow-function' },
      ],
    },
  },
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
    // The live site's console stays empty (spec M9-08 AC-9). Server code may print: those lines go to Vercel's logs.
    files: ['src/**/*.{ts,tsx}'],
    ignores: [
      ...GENERATED,
      '**/*.test.{ts,tsx}',
      'src/server/**',
      'src/app/api/**',
      'src/lib/api/me.ts',
      'src/lib/api/public.ts',
    ],
    rules: { 'no-console': 'error' },
  },
  {
    // Shared components stay presentational (props in, JSX out). Layout and route _components may call hooks.
    files: ['src/app/_components/shared/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', sharedRestrictedImports] },
  },
  {
    files: ['src/hooks/**/*.ts'],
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
