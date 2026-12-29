import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import AwarenessPage from './pages/AwarenessPage';
import MigrainePage from './pages/MigrainePage';
import AssessmentPage from './pages/AssessmentPage';
import ResultsPage from './pages/ResultsPage';
import DiaryPage from './pages/DiaryPage';
import NeuroLabPage from './pages/NeuroLabPage';
import BiotechPage from './pages/BiotechPage';
import ResearchPage from './pages/ResearchPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/awareness" element={<AwarenessPage />} />
            <Route path="/migraine" element={<MigrainePage />} />
            <Route path="/assessment" element={<AssessmentPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/diary" element={<DiaryPage />} />
            <Route path="/neuro-lab" element={<NeuroLabPage />} />
            <Route path="/biotech" element={<BiotechPage />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
