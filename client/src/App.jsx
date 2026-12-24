import React, { useEffect, useState } from 'react';
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import DSARoadmap from './pages/DSARoadmap';
import CodingPractice from './pages/CodingPractice';
import ProblemsList from './pages/ProblemsList';
import ExplorePage from './pages/ExplorePage';
import CompaniesPage from './pages/CompaniesPage';
import AIInterviewPrep from './pages/AIInterviewPrep';
import InterviewPage from './pages/InterviewPage';
import InterviewHistory from './pages/InterviewHistory';
import InterviewReport from './pages/InterviewReport';
import Pricing from './pages/Pricing';
import AdminPanel from './pages/AdminPanel';
import ModeSelectionHub from './components/ModeSelectionHub';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { setUserData } from './redux/userSlice';

export const ServerUrl = import.meta.env.VITE_SERVER_URL || "";

// Guard component: Blocks unauthenticated users and redirects them to /auth
function ProtectedRoute({ children, authLoading }) {
  const { userData } = useSelector((state) => state.user);
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#FFA116] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-[#9ea3ae]">Checking authentication...</span>
        </div>
      </div>
    );
  }

  if (!userData) {
    const redirectUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?redirect=${redirectUrl}`} replace />;
  }

  return children;
}

function App() {
  const dispatch = useDispatch();
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get(ServerUrl + "/api/user/current-user", { withCredentials: true });
        dispatch(setUserData(result.data));
      } catch (error) {
        dispatch(setUserData(null));
      } finally {
        setAuthLoading(false);
      }
    };
    getUser();
  }, [dispatch]);

  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Home />} />
      <Route path="/auth" element={<Auth />} />

      {/* Protected Routes — Require Login */}
      <Route
        path="/roadmap"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <DSARoadmap />
          </ProtectedRoute>
        }
      />
      <Route
        path="/problems"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <ProblemsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/practice"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <CodingPractice />
          </ProtectedRoute>
        }
      />
      <Route
        path="/explore"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <ExplorePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/companies"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <CompaniesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai-interview"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <AIInterviewPrep />
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <InterviewPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <InterviewHistory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/report/:id"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <InterviewReport />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pricing"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <Pricing />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hub"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <ModeSelectionHub />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute authLoading={authLoading}>
            <AdminPanel />
          </ProtectedRoute>
        }
      />

      {/* Fallback to Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
