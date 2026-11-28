import eslint from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import typescriptEslint from 'typescript-eslint';

export default defineConfig(globalIgnores(['dist', 'node_modules']), {
  files: ['**/*.{ts,vue,mjs}'],
  extends: [
    eslint.configs.recommended,
    typescriptEslint.configs.recommended,
    pluginVue.configs['flat/recommended'],
    eslintConfigPrettier,
  ],
  languageOptions: {
    globals: globals.browser,
    parserOptions: {
      parser: typescriptEslint.parser,
      extraFileExtensions: ['.vue'],
    },
  },
  rules: {
    curly: ['error', 'all'],
    '@typescript-eslint/consistent-type-imports': [
      'warn',
      {
        prefer: 'type-imports',
        fixStyle: 'separate-type-imports',
      },
    ],
    '@typescript-eslint/no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
      },
    ],
  },
});
