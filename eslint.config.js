import { globSync, readFileSync } from 'node:fs';
import js from '@eslint/js';
import globals from 'globals';

/* Checks run code inside the page, where tests/expose.js makes every exported name of the trainer a global. */
const exported = globSync('src/**/*.js').flatMap(file =>
  [...readFileSync(file, 'utf8').matchAll(/^export (?:async )?(?:const|let|function)\*? ([\w$]+)/gm)].map(match => [match[1], 'writable'])
);

export default [
  { ignores: ['dist/', 'tests/out/', 'tools/'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: globals.browser },
    rules: {
      'one-var': ['error', 'never'],
      curly: 'error',
      'prefer-const': ['error', { destructuring: 'all' }],
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }]
    }
  },
  { files: ['scripts/**', '*.config.js'], languageOptions: { globals: globals.node } },
  {
    files: ['tests/**'],
    languageOptions: { globals: { ...globals.node, ...globals.browser, ...Object.fromEntries(exported) } },
    rules: { 'no-redeclare': 'off' }
  }
];
