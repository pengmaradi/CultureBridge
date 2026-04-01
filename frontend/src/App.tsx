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


function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore(s => s.token);
  return token ? <>{children}</> : <Navigate to="/login" replace/>;
}

export default function App() {
  useAutoLanguage();

  return (
    <BrowserRouter>
      {/* 全局 header - 所有页面都显示 */}
      <header className="header">
        <Header/>
      </header>

      {/* 主要内容区域 */}
      <main className="main">
        <Routes>
          {/* 不受保护的路由 */}
          <Route path="/register" element={<RegisterPage/>}/>
          <Route path="/login" element={<LoginPage/>}/>
          <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
          <Route path="/reset-password/:uid/:token" element={<ResetPasswordPage/>}/>

          {/* 受保护的路由 */}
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

          {/* 404 重定向 */}
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </main>

      {/* 全局 footer - 所有页面都显示 */}
      <footer className="footer">
        <Footer/>
      </footer>
    </BrowserRouter>
  );
}
