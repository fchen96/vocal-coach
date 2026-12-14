import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/**', 'coverage/**', 'src/vendor/**', 'design/**'] },
  js.configs.recommended,
  { languageOptions: { globals: globals.browser } },
  { files: ['*.config.js', 'tests/**/*.js'], languageOptions: { globals: globals.node } },
];
