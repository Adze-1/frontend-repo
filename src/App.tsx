import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import CssBaseline from '@mui/material/CssBaseline';
import { store } from './store';
import theme from './theme';
import AppRoutes from './routes/AppRoutes';
import { ToastProvider } from './components/ui/Toast';
import NotificationManager from './components/common/NotificationManager';
import ErrorBoundary from './components/common/ErrorBoundary';
import { useSelector } from 'react-redux';
import type { RootState } from './store';

const createEmotionCache = () => {
  return createCache({
    key: 'mui',
    prepend: true,
  });
};

const emotionCache = createEmotionCache();
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AppContent() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  return (
    <ToastProvider>
      <BrowserRouter>
        {isAuthenticated && <NotificationManager />}
        <AppRoutes />
      </BrowserRouter>
    </ToastProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <CacheProvider value={emotionCache}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <QueryClientProvider client={queryClient}>
            <Provider store={store}>
              <AppContent />
            </Provider>
          </QueryClientProvider>
        </ThemeProvider>
      </CacheProvider>
    </ErrorBoundary>
  );
}

export default App;