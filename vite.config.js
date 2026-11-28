import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Vitest (npm test). Tests live next to the code as Name.test.jsx / name.test.js.
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['src/test/setup.js'],
    css: false,
    coverage: {
      provider: 'v8',
      reporter: [['text', { skipFull: false }], 'html'],
      // Our own logic. Animation-only sections (About, Projects, Skills) and
      // the GSAP plugin setup are left out; Hero is in for its ASCII helpers.
      include: [
        'src/data/**',
        'src/hooks/**',
        'src/context/**',
        'src/lib/motion.js',
        'src/lib/preloader.js',
        'src/components/ui/**',
        'src/components/layout/**',
        'src/components/sections/Contact.jsx',
        'src/components/sections/Hero.jsx',
      ],
      exclude: ['src/test/**', '**/*.test.{js,jsx}', '**/*.css'],
      thresholds: {
        'src/data/**': { statements: 80, branches: 80 },
        'src/hooks/**': { statements: 80, branches: 80 },
        'src/context/**': { statements: 80, branches: 80 },
        'src/components/ui/**': { statements: 80, branches: 80 },
      },
    },
  },
  build: {
    // GSAP and Lenis go into their own cached chunk, so updating your
    // content doesn't force visitors to re-download the animation libraries.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'motion';
          if (id.includes('node_modules/react')) return 'react';
        },
      },
    },
  },
});
