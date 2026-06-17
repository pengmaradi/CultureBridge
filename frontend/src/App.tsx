import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useAutoLanguage } from '@/hooks/useAutoLanguage';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const RegisterPage = lazy(() => import('@/pages/RegisterPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const TaskPage = lazy(() => import('@/pages/TaskPage'));
const FeedbackPage = lazy(() => import('@/pages/FeedbackPage'));
const ProfilePage = lazy(() => import('@/pages/ProfilePage'));
const MatchesPage = lazy(() => import('@/pages/MatchesPage'));
const CommunityPage = lazy(() => import('@/pages/CommunityPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/ResetPasswordPage'));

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
        <Suspense>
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
        </Suspense>
      </main>

      {/* gobal footer */}
      <footer className="footer">
        <Footer/>
      </footer>
    </BrowserRouter>
  );
}
