import React, { Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AnimatePresence } from 'framer-motion';
import { PageWrapper } from './components/PageWrapper';
import { useStore } from './store/useStore';

const Landing = React.lazy(() => import('./pages/Landing'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Academy = React.lazy(() => import('./pages/Academy'));
const Arena = React.lazy(() => import('./pages/Arena'));
const Guildhall = React.lazy(() => import('./pages/Guildhall'));
const Hub = React.lazy(() => import('./pages/Hub'));
const Rankings = React.lazy(() => import('./pages/Rankings'));
const Jobs = React.lazy(() => import('./pages/Jobs'));
const Recruiter = React.lazy(() => import('./pages/Recruiter'));
const Profile = React.lazy(() => import('./pages/Profile'));
const PublicProfile = React.lazy(() => import('./pages/PublicProfile'));
const Onboarding = React.lazy(() => import('./pages/Onboarding'));
const ATS = React.lazy(() => import('./pages/ATS'));

const LoadingFallback = () => (
  <div className="min-h-screen bg-dark-bg flex items-center justify-center">
    <div className="text-neon-cyan animate-pulse font-mono tracking-widest uppercase">System Loading...</div>
  </div>
);

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><Landing /></PageWrapper>} />
        <Route path="/dashboard" element={<PageWrapper><Dashboard /></PageWrapper>} />
        <Route path="/academy" element={<PageWrapper><Academy /></PageWrapper>} />
        <Route path="/arena" element={<PageWrapper><Arena /></PageWrapper>} />
        <Route path="/guildhall" element={<PageWrapper><Guildhall /></PageWrapper>} />
        <Route path="/hub" element={<PageWrapper><Hub /></PageWrapper>} />
        <Route path="/rankings" element={<PageWrapper><Rankings /></PageWrapper>} />
        <Route path="/jobs" element={<PageWrapper><Jobs /></PageWrapper>} />
        <Route path="/recruiter" element={<PageWrapper><Recruiter /></PageWrapper>} />
        <Route path="/ats" element={<PageWrapper><ATS /></PageWrapper>} />
        <Route path="/profile" element={<PageWrapper><Profile /></PageWrapper>} />
        <Route path="/u/:username" element={<PageWrapper><PublicProfile /></PageWrapper>} />
        <Route path="/onboarding" element={<PageWrapper><Onboarding /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  const loadUser = useStore((state) => state.loadUser);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <Router>
      <Layout>
        <Suspense fallback={<LoadingFallback />}>
          <AnimatedRoutes />
        </Suspense>
      </Layout>
    </Router>
  );
}

export default App;
