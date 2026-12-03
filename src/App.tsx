import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AppShell } from './components/AppShell';
import { AuthPage } from './pages/Auth/AuthPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { WorkspacePage } from './pages/Workspace/WorkspacePage';
import { ReportPage } from './pages/Report/ReportPage';
import { DecisionLabPage } from './pages/DecisionLab/DecisionLabPage';
import { PitchStudioPage } from './pages/PitchStudio/PitchStudioPage';

// Smart Root Route: redirects unauthenticated users directly to /login
const RootRoute: React.FC = () => {
  const token = localStorage.getItem('ventrix_access_token');
  return <Navigate to={token ? "/dashboard" : "/login"} replace />;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Default entry point: routes to /login when not logged in */}
          <Route path="/" element={<RootRoute />} />

          {/* Full-screen Standalone Authentication Route */}
          <Route path="/login" element={<AuthPage />} />
          <Route path="/auth" element={<AuthPage />} />

          {/* Authenticated Application Shell */}
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/workspace" element={<WorkspacePage />} />
            <Route path="/report" element={<ReportPage />} />
            <Route path="/decision-lab" element={<DecisionLabPage />} />
            <Route path="/pitch-studio" element={<PitchStudioPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
