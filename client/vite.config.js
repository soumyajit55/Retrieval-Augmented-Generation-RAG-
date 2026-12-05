import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('pdfjs-dist') || id.includes('react-pdf') || id.includes('mammoth') || id.includes('dompurify')) {
            return 'vendor-docs';
          }
          if (id.includes('react-markdown') || id.includes('remark-') || id.includes('rehype-') || id.includes('katex') || id.includes('micromark') || id.includes('mdast') || id.includes('hast') || id.includes('unist')) {
            return 'vendor-markdown';
          }
          if (id.includes('@chakra-ui') || id.includes('@ark-ui') || id.includes('@zag-js') || id.includes('@emotion')) {
            return 'vendor-chakra';
          }
          if (id.includes('framer-motion') || id.includes('motion-')) {
            return 'vendor-motion';
          }
          if (id.includes('react-router') || id.includes('react-dom') || /[/\\]react[/\\]/.test(id)) {
            return 'vendor-react';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
