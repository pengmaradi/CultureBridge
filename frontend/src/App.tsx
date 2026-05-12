import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import RegisterPage from '@/pages/RegisterPage';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import TaskPage from '@/pages/TaskPage';
import FeedbackPage from '@/pages/FeedbackPage';
import ProfilePage from '@/pages/ProfilePage';
import MatchesPage from '@/pages/MatchesPage';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CommunityPage from '@/pages/CommunityPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import { useAutoLanguage } from '@/hooks/useAutoLanguage';


const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore(s => s.token);
  return token
    ? <>{children}</>
    : <Navigate to="/login" replace/>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore(s => s.token);

  return token
    ? <Navigate to="/" replace />
    : <>{children}</>;
};

export default function App() {
  useAutoLanguage();

  return (
    <BrowserRouter>
      {/* gobal header */}
      <header className="header">
        <Header/>
      </header>

      {/* Main content area */}
      <main className="main">
        <Routes>
          {/* Unprotected routes */}
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage/>
              </PublicRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage/>
              </PublicRoute>
            }
          />
          <Route path="/forgot-password" element={
            <PublicRoute>
              <ForgotPasswordPage/>
            </PublicRoute>
          }/>
          <Route path="/reset-password/:uid/:token" element={
            <PublicRoute>
              <ResetPasswordPage/>
            </PublicRoute>
          }/>

          {/* Protected Routes */}
          <Route path="/" element={
            <PrivateRoute><DashboardPage/></PrivateRoute>
          }/>
          <Route path="/tasks/:taskId" element={
            <PrivateRoute><TaskPage/></PrivateRoute>
          }/>
          <Route path="/tasks/:taskId/feedback" element={
            <PrivateRoute><FeedbackPage/></PrivateRoute>
          }/>
          <Route path="/profile" element={
            <PrivateRoute><ProfilePage/></PrivateRoute>
          }/>
          <Route path="/matches" element={
            <PrivateRoute><MatchesPage/></PrivateRoute>
          }/>
          <Route path="/community" element={
            <PrivateRoute><CommunityPage/></PrivateRoute>
          }/>

          {/* 404 Redirect */}
          <Route path="*" element={<Navigate to="/" replace />}/>
        </Routes>
      </main>

      {/* gobal footer */}
      <footer className="footer">
        <Footer/>
      </footer>
    </BrowserRouter>
  );
}
