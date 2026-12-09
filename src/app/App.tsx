import ErrorBoundary from '@/components/ui/ErrorBoundary';

import ThemeProvider from './providers/ThemeProvider';
import { QueryProvider } from './providers/QueryProvider';
import { AppRouter } from './router';

export default function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <QueryProvider>
          <AppRouter />
        </QueryProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}