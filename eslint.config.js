import js from '@eslint/js'
import ts from 'typescript-eslint'
export default ts.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'test-results/**',
      'playwright-report/**',
      '.qa/**',
      'docs/screenshots/**',
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
)
