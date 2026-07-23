import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { ToastProvider } from './components/ui/Toast';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/layout/Layout';
import LandingPage from './components/landing/LandingPage';
import LoginPage from './components/auth/LoginPage';
import DashboardPage from './components/DashboardPage';
import ProjectsPage from './components/projects/ProjectsPage';
import ProjectDetailPage from './components/projects/ProjectDetailPage';
import BillingPage from './components/billing/BillingPage';
import AnalyticsPage from './components/analytics/AnalyticsPage';
import NotificationsPage from './components/notifications/NotificationsPage';
import SettingsPage from './components/SettingsPage';
import TeamPage from './components/team/TeamPage';
import IntegrationsPage from './components/integrations/IntegrationsPage';
import AuditLogPage from './components/audit/AuditLogPage';
import WorkflowsPage from './components/workflows/WorkflowsPage';
import TimeTrackingPage from './components/timetracking/TimeTrackingPage';
import ReportsPage from './components/reports/ReportsPage';
import KanbanPage from './components/kanban/KanbanPage';
import MessagesPage from './components/messages/MessagesPage';
import CalendarPage from './components/calendar/CalendarPage';
import GoalsPage from './components/goals/GoalsPage';
import FileManagerPage from './components/files/FileManagerPage';
import HelpCenterPage from './components/help/HelpCenterPage';
import ChangelogPage from './components/changelog/ChangelogPage';

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <ThemeProvider>
      <ToastProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
          <Route path="/help" element={<Layout><HelpCenterPage /></Layout>} />
          <Route path="/changelog" element={<Layout><ChangelogPage /></Layout>} />
          
          {/* Protected Routes */}
          {isAuthenticated && (
            <>
              <Route path="/dashboard" element={<Layout><DashboardPage /></Layout>} />
              <Route path="/projects" element={<Layout><ProjectsPage /></Layout>} />
              <Route path="/projects/:id" element={<Layout><ProjectDetailPage /></Layout>} />
              <Route path="/kanban" element={<Layout><KanbanPage /></Layout>} />
              <Route path="/calendar" element={<Layout><CalendarPage /></Layout>} />
              <Route path="/messages" element={<Layout><MessagesPage /></Layout>} />
              <Route path="/goals" element={<Layout><GoalsPage /></Layout>} />
              <Route path="/team" element={<Layout><TeamPage /></Layout>} />
              <Route path="/time-tracking" element={<Layout><TimeTrackingPage /></Layout>} />
              <Route path="/workflows" element={<Layout><WorkflowsPage /></Layout>} />
              <Route path="/files" element={<Layout><FileManagerPage /></Layout>} />
              <Route path="/billing" element={<Layout><BillingPage /></Layout>} />
              <Route path="/analytics" element={<Layout><AnalyticsPage /></Layout>} />
              <Route path="/reports" element={<Layout><ReportsPage /></Layout>} />
              <Route path="/integrations" element={<Layout><IntegrationsPage /></Layout>} />
              <Route path="/audit" element={<Layout><AuditLogPage /></Layout>} />
              <Route path="/notifications" element={<Layout><NotificationsPage /></Layout>} />
              <Route path="/settings" element={<Layout><SettingsPage /></Layout>} />
            </>
          )}
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
