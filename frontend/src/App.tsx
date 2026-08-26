import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { LeafUploader } from './components/LeafUploader';
import { PredictionResult } from './components/PredictionResult';
import { RikoChatbot } from './components/RikoChatbot';
import { ResponsibleAIDisclaimer } from './components/ResponsibleAIDisclaimer';
import { RefreshCw } from 'lucide-react';

import { PredictionResultData, ModelStatus } from './types';
import { Language, getLangState, setLangState } from './i18n';

// React Lazy Loading for secondary feature tabs to optimize initial bundle size & load performance
const WeatherSoil = lazy(() => import('./components/WeatherSoil').then(m => ({ default: m.WeatherSoil })));
const CropSuitabilityView = lazy(() => import('./components/CropSuitabilityView').then(m => ({ default: m.CropSuitabilityView })));
const TreatmentPlanner = lazy(() => import('./components/TreatmentPlanner').then(m => ({ default: m.TreatmentPlanner })));
const IoTMonitoring = lazy(() => import('./components/IoTMonitoring').then(m => ({ default: m.IoTMonitoring })));
const CropTimelineView = lazy(() => import('./components/CropTimelineView').then(m => ({ default: m.CropTimelineView })));
const EarlyWarningForecast = lazy(() => import('./components/EarlyWarningForecast').then(m => ({ default: m.EarlyWarningForecast })));
const OfficerDashboard = lazy(() => import('./components/OfficerDashboard').then(m => ({ default: m.OfficerDashboard })));
const History = lazy(() => import('./components/History').then(m => ({ default: m.History })));
const Alerts = lazy(() => import('./components/Alerts').then(m => ({ default: m.Alerts })));
const Settings = lazy(() => import('./components/Settings').then(m => ({ default: m.Settings })));

const ComponentFallback = () => (
  <div className="flex items-center justify-center p-12 text-slate-400 gap-2">
    <RefreshCw className="w-5 h-5 text-emerald-400 animate-spin motion-reduce:animate-none" />
    <span className="text-xs font-semibold">Loading CropGuard Module...</span>
  </div>
);

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [language, setLanguage] = useState<Language>(getLangState());
  const [modelStatus, setModelStatus] = useState<ModelStatus | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [predictionData, setPredictionData] = useState<PredictionResultData | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [userRole, setUserRole] = useState<'farmer' | 'officer'>('farmer');

  const fetchHealthCheck = () => {
    fetch('/api/health')
      .then((res) => {
        if (!res.ok) throw new Error('Health check failed');
        return res.json();
      })
      .then(() => setIsConnected(true))
      .catch(() => setIsConnected(false));
  };

  const fetchModelStatus = () => {
    fetch('/api/model/status')
      .then((res) => {
        if (!res.ok) throw new Error('Backend offline');
        return res.json();
      })
      .then((data) => setModelStatus(data))
      .catch((err) => console.warn('Model status fetch notice:', err));
  };

  useEffect(() => {
    fetchHealthCheck();
    fetchModelStatus();
    const interval = setInterval(fetchHealthCheck, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
    setLangState(newLang);
  };

  const handleRoleToggle = () => {
    const nextRole = userRole === 'farmer' ? 'officer' : 'farmer';
    setUserRole(nextRole);
    if (nextRole === 'officer') {
      setCurrentTab('admin');
    } else {
      setCurrentTab('dashboard');
    }
  };

  const handleImageSelected = async (file: File) => {
    setIsAnalyzing(true);
    setApiError(null);
    setPredictionData(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        body: formData,
      });

      const rawText = await response.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch (parseErr) {
        throw new Error('CropGuard AI backend service is offline. Please start Uvicorn server on port 8000.');
      }

      if (!response.ok) {
        throw new Error(data.detail || `Backend API error (Status ${response.status})`);
      }

      setPredictionData(data as PredictionResultData);
    } catch (err: any) {
      console.error('API Predict error:', err);
      setApiError(err.message || 'Failed to process leaf image.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Skip to Main Content Link for Keyboard Navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-emerald-600 focus:text-white focus:rounded-xl focus:font-bold focus:shadow-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
      >
        Skip to main content
      </a>

      {/* Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        language={language}
        onLanguageChange={handleLanguageChange}
        isConnected={isConnected}
        userRole={userRole}
        onRoleToggle={handleRoleToggle}
      />

      {/* Main Content Body */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Backend API Error Banner with role="alert" */}
        {apiError && (
          <div role="alert" className="bg-rose-950/80 border border-rose-800 text-rose-200 p-4 rounded-xl text-sm flex items-center justify-between shadow-lg">
            <div>
              <strong className="block text-rose-300 font-bold">CropGuard AI Service Notice</strong>
              <span>{apiError}</span>
            </div>
            <button
              onClick={() => setApiError(null)}
              aria-label="Dismiss service error notice"
              className="bg-rose-900 hover:bg-rose-800 text-white text-xs px-3 py-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[36px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tab Router wrapped in React Suspense */}
        <Suspense fallback={<ComponentFallback />}>
          {currentTab === 'dashboard' && <Dashboard onNavigate={setCurrentTab} />}

          {currentTab === 'analyze' && (
            <div className="space-y-8">
              <LeafUploader onImageSelected={handleImageSelected} isAnalyzing={isAnalyzing} lang={language} />

              {predictionData && (
                <PredictionResult
                  data={predictionData}
                  lang={language}
                />
              )}
            </div>
          )}

          {currentTab === 'weather-soil' && <WeatherSoil />}

          {currentTab === 'suitable-crops' && <CropSuitabilityView />}

          {currentTab === 'treatment-planner' && (
            <TreatmentPlanner
              initialCrop={predictionData?.crop || 'Tomato'}
              initialDisease={predictionData?.disease || 'Early Blight'}
              diagnosisId={predictionData?.diagnosis_id}
            />
          )}

          {currentTab === 'iot' && <IoTMonitoring />}

          {currentTab === 'timeline' && <CropTimelineView />}

          {currentTab === 'early-warning' && <EarlyWarningForecast />}

          {currentTab === 'admin' && <OfficerDashboard />}

          {currentTab === 'history' && <History />}

          {currentTab === 'alerts' && <Alerts lang={language} />}

          {currentTab === 'settings' && (
            <Settings lang={language} onLanguageChange={handleLanguageChange} modelStatus={modelStatus} />
          )}
        </Suspense>
      </main>

      {/* Riko AI Assistant Floating Chatbot */}
      <RikoChatbot
        lang={language}
        currentCrop={predictionData?.crop}
        currentDisease={predictionData?.disease}
      />

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800/80 text-slate-400 py-6 text-xs text-center space-y-2">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 CropGuard AI — "See the Disease. Save the Crop."</p>
          <ResponsibleAIDisclaimer lang={language} />
        </div>
      </footer>
    </div>
  );
};
