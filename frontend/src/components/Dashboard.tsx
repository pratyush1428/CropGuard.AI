import React, { useEffect, useState } from 'react';
import { Leaf, SunMedium, Sprout, AlertTriangle, ArrowRight, MapPin, Calculator, Thermometer, Droplets, CloudRain, Cpu, TrendingUp, ShieldCheck, HeartPulse, CheckCircle2 } from 'lucide-react';
import { t } from '../i18n';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [weather, setWeather] = useState<any>(null);
  const [soil, setSoil] = useState<any>(null);
  const [crops, setCrops] = useState<any[]>([]);
  const [farmHealth, setFarmHealth] = useState<any>(null);

  useEffect(() => {
    fetch('/api/weather?country=India&state=Tamil+Nadu&district=Ranipet&city=Ranipet')
      .then((res) => res.json())
      .then((data) => setWeather(data))
      .catch((e) => console.warn('Weather fetch warning:', e));

    fetch('/api/soil-moisture')
      .then((res) => res.json())
      .then((data) => setSoil(data))
      .catch((e) => console.warn('Soil fetch warning:', e));

    fetch('/api/crop-suitability')
      .then((res) => res.json())
      .then((data) => setCrops(data))
      .catch((e) => console.warn('Crop suitability warning:', e));

    fetch('/api/farm/health')
      .then((res) => res.json())
      .then((data) => setFarmHealth(data))
      .catch((e) => console.warn('Farm health score fetch warning:', e));
  }, []);

  return (
    <div className="space-y-6">
      {/* Hero Welcome & Location Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/80 border border-emerald-900/40 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>{t('dashboard.location')}: Ranipet, Tamil Nadu, India</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            See the Disease. Save the Crop.
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            AI-Assisted crop health decision support platform with real-time IoT telemetry, 5-day risk forecasting, disease severity percentages, and safe treatment planners.
          </p>
        </div>

        <button
          onClick={() => onNavigate('analyze')}
          aria-label="Analyze crop leaf for disease diagnosis"
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-3 rounded-xl text-sm transition-all shadow-lg shadow-emerald-900/40 flex items-center space-x-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
        >
          <Leaf className="h-5 w-5" aria-hidden="true" />
          <span>{t('dashboard.action_analyze')}</span>
        </button>
      </div>

      {/* Problem Statement & Solution Pipeline Card */}
      <section aria-label="Agricultural Mission & Problem Statement" className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Problem Statement */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/30 space-y-2">
            <h2 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              <span>Agricultural Problem Statement</span>
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Rural farmers often struggle to identify crop diseases early, particularly when agricultural extension officers are not immediately available in the field. Delayed diagnosis leads to rapid fungal/bacterial spread and catastrophic yield loss.
            </p>
          </div>

          {/* Solution */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30 space-y-2">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>CropGuard AI Solution</span>
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              CropGuard AI provides instant AI-assisted screening from a leaf photograph and combines the diagnosis with confidence, severity percentage, microclimate risk, and practical farmer guidance.
            </p>
          </div>
        </div>

        {/* Pipeline Workflow Flowchart */}
        <div className="pt-3 border-t border-slate-800/80">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-3 text-center">
            Integrated End-to-End Farmer Decision Support Pipeline
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-200">
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-300">1. Leaf Upload</span>
            <span aria-hidden="true">→</span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-300">2. AI Screening</span>
            <span aria-hidden="true">→</span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-300">3. Probable Disease</span>
            <span aria-hidden="true">→</span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300">4. Severity %</span>
            <span aria-hidden="true">→</span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300">5. Risk Level</span>
            <span aria-hidden="true">→</span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-indigo-300">6. Treatment Plan</span>
            <span aria-hidden="true">→</span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-indigo-300">7. Continuous Monitoring</span>
          </div>
        </div>
      </section>

      {/* Farm Health Score Banner & Weather Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Farm Health Score Card */}
        {farmHealth && (
          <div className="bg-gradient-to-br from-slate-900 to-emerald-950/60 border border-emerald-500/30 rounded-2xl p-6 shadow-xl space-y-3 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>{t('dashboard.farm_health_score')}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                {farmHealth.health_status}
              </span>
            </div>

            <div>
              <div className="text-4xl font-black text-white">{farmHealth.health_score} <span className="text-lg font-semibold text-slate-400">/ 100</span></div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{farmHealth.explanation}</p>
            </div>

            <button
              onClick={() => onNavigate('timeline')}
              aria-label="View health timeline"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 pt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[36px]"
            >
              <span>View Health Timeline</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Environmental & Weather Metrics */}
        {weather && soil && (
          <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>{t('weather.temperature')}</span>
                <Thermometer className="h-4 w-4 text-amber-400" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold text-white">{weather.temperature_c}°C</div>
              <div className="text-xs text-emerald-400 mt-1">{weather.condition}</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>{t('weather.humidity')}</span>
                <Droplets className="h-4 w-4 text-blue-400" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold text-white">{weather.humidity_pct}%</div>
              <div className="text-xs text-amber-400 mt-1">High Fungal Risk</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>{t('weather.rainfall')}</span>
                <CloudRain className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold text-white">{weather.rainfall_mm} mm</div>
              <div className="text-xs text-slate-400 mt-1">Light Shower</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>{t('soil.reading')}</span>
                <Droplets className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold text-white">{soil.value_pct}%</div>
              <div className="text-xs text-emerald-400 mt-1">{soil.status}</div>
            </div>
          </div>
        )}

      </div>

      {/* Environmental Risk & Suitable Crops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 5-Day Risk Forecast Snippet */}
        <div className="bg-slate-900 border border-amber-900/50 rounded-2xl p-6 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-400" aria-hidden="true" /> {t('dashboard.environmental_risk')}
            </h3>
            <span className="px-3 py-1 bg-amber-950 text-amber-400 text-xs font-bold rounded-full border border-amber-800">
              MODERATE RISK
            </span>
          </div>

          <p className="text-xs text-slate-300">
            High atmospheric humidity (72%) coupled with ambient warm temperature (29°C) creates ideal conditions for fungal spore germination (Early Blight / Late Blight).
          </p>

          <button
            onClick={() => onNavigate('early-warning')}
            aria-label="View 5-day predictive risk forecast"
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[36px]"
          >
            <span>View 5-Day Predictive Risk Forecast</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Suitable Crops Summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sprout className="h-5 w-5 text-emerald-400" aria-hidden="true" /> {t('dashboard.suitable_crops')}
            </h3>
            <button
              onClick={() => onNavigate('suitable-crops')}
              aria-label="View suitable crop recommendations"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[36px]"
            >
              <span>{t('dashboard.action_crops')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {crops.slice(0, 3).map((c) => (
              <div key={c.crop} className="bg-slate-800/80 p-3 rounded-xl text-center border border-slate-700/60">
                <span className="text-sm font-bold text-white block">{c.crop}</span>
                <span className="text-xs text-emerald-400 font-medium">{c.suitability_status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Expanded Quick Actions Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-4">
          {t('dashboard.quick_actions')}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
          <button
            onClick={() => onNavigate('analyze')}
            aria-label="Navigate to Analyze Crop"
            className="bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white p-3 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center space-y-2 border border-slate-700 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            <Leaf className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <span>Analyze Crop</span>
          </button>

          <button
            onClick={() => onNavigate('iot')}
            aria-label="Navigate to IoT Smart Farming"
            className="bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white p-3 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center space-y-2 border border-slate-700 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            <Cpu className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            <span>IoT Smart Farming</span>
          </button>

          <button
            onClick={() => onNavigate('timeline')}
            aria-label="Navigate to Crop Timeline"
            className="bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white p-3 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center space-y-2 border border-slate-700 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            <TrendingUp className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <span>Crop Timeline</span>
          </button>

          <button
            onClick={() => onNavigate('early-warning')}
            aria-label="Navigate to Risk Forecast"
            className="bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white p-3 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center space-y-2 border border-slate-700 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            <AlertTriangle className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <span>Risk Forecast</span>
          </button>

          <button
            onClick={() => onNavigate('admin')}
            aria-label="Navigate to Officer View"
            className="bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white p-3 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center space-y-2 border border-slate-700 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            <ShieldCheck className="h-5 w-5 text-indigo-400" aria-hidden="true" />
            <span>Officer View</span>
          </button>

          <button
            onClick={() => onNavigate('weather-soil')}
            aria-label="Navigate to Weather and Soil"
            className="bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white p-3 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center space-y-2 border border-slate-700 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            <SunMedium className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <span>Weather & Soil</span>
          </button>

          <button
            onClick={() => onNavigate('suitable-crops')}
            aria-label="Navigate to Suitable Crops"
            className="bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white p-3 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center space-y-2 border border-slate-700 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            <Sprout className="h-5 w-5 text-green-400" aria-hidden="true" />
            <span>Suitable Crops</span>
          </button>

          <button
            onClick={() => onNavigate('treatment-planner')}
            aria-label="Navigate to Treatment Calculator"
            className="bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white p-3 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center space-y-2 border border-slate-700 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            <Calculator className="h-5 w-5 text-indigo-400" aria-hidden="true" />
            <span>Treatment Calculator</span>
          </button>
        </div>
      </div>
    </div>
  );
};
