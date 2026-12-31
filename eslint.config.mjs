import importPlugin from 'eslint-plugin-import';
import hooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

/** Code flows one way: engine, content, theme and ui, features, then the routes in app. */
const zone = (target, from, message) => ({ target, from, message });
export default tseslint.config(
  { ignores: ['dist', 'node_modules', '.expo', 'expo-env.d.ts', 'test-results', 'playwright-report'] },
  ...tseslint.configs.recommended,
  {
    plugins: { import: importPlugin, 'react-hooks': hooks },
    settings: { 'import/resolver': { typescript: true } },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'import/no-restricted-paths': ['error', { zones: [
        zone('./src/engine', ['./src/app', './src/features', './src/ui', './src/theme', './src/content', './src/lib'], 'The puzzle knows nothing about the screens or the look.'),
        zone('./src/content', ['./src/app', './src/features', './src/ui', './src/theme'], 'Boards know nothing about the look.'),
        zone('./src/theme', ['./src/app', './src/features', './src/ui', './src/engine', './src/content'], 'A theme can be swapped, so it leans on nothing.'),
        zone(['./src/ui', './src/lib'], ['./src/app', './src/features', './src/engine', './src/content'], 'Shared parts know nothing about features.'),
        zone('./src/features', './src/app', 'Routes use features, not the other way round.'),
        zone('./src/features', ['./src/theme/plain', './src/theme/dragons'], 'Use useTheme(), never one theme.'),
      ] }],
    },
  },
  // Jest puts a stand-in in place before any import runs, so its factories have to use require().
  { files: ['test/native/**'], rules: { '@typescript-eslint/no-require-imports': 'off' } },
);
