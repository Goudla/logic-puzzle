import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
export default defineConfig({
  resolve: { alias: { 'expo-localization': fileURLToPath(new URL('test/phone-language.ts', import.meta.url)) } },
  test: { include: ['test/*.test.ts'], testTimeout: 60_000 },
});
