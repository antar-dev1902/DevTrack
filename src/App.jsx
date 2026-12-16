import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loadProjects } from './store/projectsSlice.js';
import { loadUserProgress, resetProgress } from './store/progressSlice.js';
import { useAuth } from './context/AuthContext.js';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import GuestRoute from './components/GuestRoute.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import LearnRoadmap from './pages/LearnRoadmap.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetails from './pages/ProjectDetails.jsx';
import HackerHub from './pages/HackerHub.jsx';
import HackathonDetails from './pages/HackathonDetails.jsx';
import Profile from './pages/Profile.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';

export default function App() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const userId = user?.id || null;

  useEffect(() => {
    if (typeof fetch !== 'function') return;
    if (userId) {
      const progress = dispatch(loadUserProgress(userId));
      const projects = dispatch(loadProjects(userId));
      return () => {
        progress.abort();
        projects.abort();
      };
    } else {
      dispatch(resetProgress());
    }
  }, [dispatch, userId]);

  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/skills" element={<LearnRoadmap />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetails />} />
            <Route path="/hackerhub" element={<HackerHub />} />
            <Route path="/hackerhub/:id" element={<HackathonDetails />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Routes>
      </main>
      <Footer />
    </>
  );
}
