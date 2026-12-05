import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import './index.css';
import App from './App.jsx';
import { chakraSystem } from './theme/chakraSystem';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ChakraProvider value={chakraSystem}>
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </ChakraProvider>
    </QueryClientProvider>
  </StrictMode>,
);
