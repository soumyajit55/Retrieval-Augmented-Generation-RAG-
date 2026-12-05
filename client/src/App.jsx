import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';

const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const LibraryPage = lazy(() => import('./pages/LibraryPage'));

function RouteFallback() {
  return <div className="min-h-[calc(100dvh-72px)] bg-surface" aria-hidden="true" />;
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();

  return user ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-dvh bg-surface text-on-surface flex flex-col">
            <Navbar />
            <div className="flex-1 min-w-0">
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route element={<AuthPage />}>
                    <Route path="/login" element={null} />
                    <Route path="/register" element={null} />
                  </Route>
                  <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
                  <Route path="/chat/:conversationId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
                  <Route path="/upload" element={<Navigate to="/chat" replace />} />
                  <Route path="/library" element={<ProtectedRoute><LibraryPage /></ProtectedRoute>} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </div>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
