import { Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Pages
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import AqiMap from '@/pages/AqiMap';
import Intersections from '@/pages/Intersections';
import Carbon from '@/pages/Carbon';
import Signals from '@/pages/Signals';

// Components
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import PwaInstallPrompt from '@/components/ui/PwaInstallPrompt';

function App() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* Protected Routes with Layout */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/aqi-map" element={
            <ProtectedRoute>
              <AqiMap />
            </ProtectedRoute>
          } />
          <Route path="/intersections" element={
            <ProtectedRoute>
              <Intersections />
            </ProtectedRoute>
          } />
          <Route path="/carbon" element={
            <ProtectedRoute requireEnterprise>
              <Carbon />
            </ProtectedRoute>
          } />
          <Route path="/signals" element={
            <ProtectedRoute>
              <Signals />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>

      {/* PWA Install Prompt - always mounted outside router */}
      <PwaInstallPrompt />
    </AnimatePresence>
  );
}

export default App;
