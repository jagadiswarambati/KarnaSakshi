import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Inject preload links for the two above-the-fold Latin font faces only.
 */
function preloadAboveFoldFonts(): Plugin {
  return {
    name: 'preload-above-fold-fonts',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html;
      const preloadTargets = Object.keys(ctx.bundle).filter(
        (fileName) =>
          fileName.endsWith('.woff2') &&
          (fileName.includes('fraunces-latin') || fileName.includes('instrument-sans-latin'))
      );
      const links = preloadTargets.map((fileName) => ({
        tag: 'link',
        attrs: {
          rel: 'preload',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
          href: `/${fileName}`,
        },
        injectTo: 'head' as const,
      }));
      return { html, tags: links };
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadAboveFoldFonts()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    modulePreload: {
      resolveDependencies(_filename, deps) {
        return deps.filter(
          (dep) =>
            !dep.includes('three-vendor') &&
            !dep.includes('gsap-vendor') &&
            !dep.includes('OrbCanvas') &&
            !dep.includes('BackgroundShader') &&
            !dep.includes('CommandPalette')
        );
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/three') ||
            id.includes('@react-three') ||
            id.includes('postprocessing')
          ) {
            return 'three-vendor';
          }
          if (id.includes('node_modules/gsap') || id.includes('@gsap/react')) {
            return 'gsap-vendor';
          }
          return undefined;
        },
      },
    },
  },
});
