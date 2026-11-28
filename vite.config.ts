import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'smart-table',
      cssFileName: 'smart-table',
    },
    rolldownOptions: {
      external: ['vue', '@dvantage/vue-facing-decorator', 'lodash.throttle'],
    },
  },
});
