import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ColocationSpaceProvider } from './context/ColocationSpaceContext';
import { NotificationProvider } from './context/NotificationContext';
import './index.css';

// Auth pages
import Login       from './pages/auth/Login';
import SignUp      from './pages/auth/SignUp';
import VerifyEmail from './pages/auth/VerifyEmail';

// User pages
import HomePage       from './pages/user/HomePage';
import ChatbotProfile from './pages/user/ChatbotProfile';
import TasksPage      from './pages/user/TasksPage';
import CalendarPage   from './pages/user/CalendarPage';
import LogementsPage  from './pages/user/LogementsPage';
import MyColocPage    from './pages/user/MyColocPage';
import BudgetPage     from './pages/user/BudgetPage';
import MessagesPage   from './pages/user/MessagesPage';
import PublishAnnonce from "./pages/user/PublishAnnoncePage";
import SpacePage     from './pages/user/SpacePage';


// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';


function PrivateRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !user.roles?.includes('ROLE_ADMIN')) return <Navigate to="/home" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.roles?.includes('ROLE_ADMIN') ? '/admin' : '/home'} replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"  element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><SignUp /></PublicRoute>} />
      <Route path="/verify" element={<VerifyEmail />} />

      {/* User */}
      <Route path="/home"      element={<PrivateRoute><HomePage /></PrivateRoute>} />
      <Route path="/chatbot"   element={<PrivateRoute><ChatbotProfile /></PrivateRoute>} />
      <Route path="/tasks"     element={<PrivateRoute><TasksPage /></PrivateRoute>} />
      <Route path="/calendar"  element={<PrivateRoute><CalendarPage /></PrivateRoute>} />
      <Route path="/colocs"    element={<PrivateRoute><LogementsPage /></PrivateRoute>} />
      <Route path="/my-coloc"  element={<PrivateRoute><MyColocPage /></PrivateRoute>} />
      <Route path="/budget"    element={<PrivateRoute><BudgetPage /></PrivateRoute>} />
      <Route path="/messages"  element={<PrivateRoute><MessagesPage /></PrivateRoute>} />
      <Route path="/space"     element={<PrivateRoute><SpacePage /></PrivateRoute>} />
      <Route path="/publish-annonce" element={<PublishAnnonce />} />
    

      {/* Admin */}
      <Route path="/admin"       element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
      <Route path="/admin/users" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
      <Route path="/admin/posts" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NotificationProvider>
          <ColocationSpaceProvider>
            <AppRoutes />
          </ColocationSpaceProvider>
        </NotificationProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
