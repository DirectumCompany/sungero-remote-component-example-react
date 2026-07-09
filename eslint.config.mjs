import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import checkFilePlugin from 'eslint-plugin-check-file';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'build/**',
      'out/**',
      'node_modules/**',
      'locales/**',
      'images/**',
      '*.js',
      '*.ts',
      '*.mjs',
      'webpack.config.mjs',
      'public-path.js'
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: {
      'react': reactPlugin,
      'react-hooks': reactHooksPlugin,
      'check-file': checkFilePlugin
    },
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json'
      }
    },
    rules: {
      'react/jsx-uses-react': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'eol-last': ['error', 'always'],

      'no-eval': 'error',
      'eqeqeq': ['error', 'smart'],
      'consistent-return': 'error',
      'prefer-const': 'error',
      'no-throw-literal': 'error',
      'no-array-constructor': 'error',
      'no-useless-return': 'error',
      'no-undef-init': 'error',
      'no-unsafe-finally': 'error',
      'no-multi-assign': 'error',
      'no-new-wrappers': 'error',
      'no-extra-bind': 'error',
      'no-cond-assign': 'error',
      'prefer-object-spread': 'warn',
      'object-shorthand': 'error',
      'no-duplicate-imports': 'error',

      '@typescript-eslint/dot-notation': 'error',
      '@typescript-eslint/require-await': 'error',
      '@typescript-eslint/array-type': ['error', { default: 'array' }],
      '@typescript-eslint/no-base-to-string': 'error',
      '@typescript-eslint/no-shadow': ['error', { hoist: 'all' }],

      'react/jsx-no-leaked-render': 'error',
      'react/jsx-no-useless-fragment': 'error',
      'react/jsx-key': ['error', { checkFragmentShorthand: true }],
      'react/jsx-boolean-value': ['error', 'always'],
      'react/void-dom-elements-no-children': 'error',

      'check-file/filename-naming-convention': [
        'error',
        {
          'src/**/*.{ts,tsx}': 'KEBAB_CASE'
        },
        { ignoreMiddleExtensions: true }
      ],
      'check-file/folder-naming-convention': [
        'error',
        {
          'src/**/': 'KEBAB_CASE'
        }
      ]
    }
  },
  prettier
);
