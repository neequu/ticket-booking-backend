import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';

export default defineConfig({
  test: {
    globals: true,
    include: ['**/*.e2e-spec.ts'],
    testTimeout: 30000,
  },
  plugins: [swc.vite({ module: { type: 'es6' } })],
});
