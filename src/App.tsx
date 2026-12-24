import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppShell } from './components/AppShell';
import { AuthPage } from './pages/Auth/AuthPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { WorkspacePage } from './pages/Workspace/WorkspacePage';
import { ReportPage } from './pages/Report/ReportPage';
import { DecisionLabPage } from './pages/DecisionLab/DecisionLabPage';
import { PitchStudioPage } from './pages/PitchStudio/PitchStudioPage';

// Root route: send unauthenticated users to /login and authenticated users to /dashboard
const RootRoute: React.FC = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />;
};

// Protects authenticated application routes
const ProtectedRoute: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
};

// Keeps authenticated users from revisiting login screen directly
const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Default entry point: routes to /login when unauthenticated */}
            <Route path="/" element={<RootRoute />} />

            {/* Full-screen Standalone Authentication Routes */}
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <AuthPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/auth"
              element={
                <PublicOnlyRoute>
                  <AuthPage />
                </PublicOnlyRoute>
              }
            />

            {/* Protected Authenticated Application Shell */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/workspace" element={<WorkspacePage />} />
                <Route path="/report" element={<ReportPage />} />
                <Route path="/decision-lab" element={<DecisionLabPage />} />
                <Route path="/pitch-studio" element={<PitchStudioPage />} />
              </Route>
            </Route>

            {/* Fallback route */}
            <Route path="*" element={<RootRoute />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
