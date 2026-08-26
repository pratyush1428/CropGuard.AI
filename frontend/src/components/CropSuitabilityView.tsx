import React, { useState, useEffect } from 'react';
import { Sprout, Calendar, Thermometer, Droplets, BookOpen, Layers, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { t } from '../i18n';

interface CropSuitabilityItem {
  crop: string;
  suitability_score: number;
  suitability_status: string;
  best_season: string;
  preferred_temp_range: string;
  preferred_moisture_range: string;
  soil_type: string;
  water_requirement: string;
  growing_duration_days: string;
  recommendation_reason: string;
}

interface CultivationGuide {
  crop: string;
  best_sowing_season: string;
  suitable_soil: string;
  temperature_range: string;
  moisture_range: string;
  irrigation_requirements: string;
  nutrient_requirements: string;
  growing_duration: string;
  common_diseases: string[];
  prevention_guidance: string;
}

export const CropSuitabilityView: React.FC = () => {
  const [crops, setCrops] = useState<CropSuitabilityItem[]>([]);
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [guide, setGuide] = useState<CultivationGuide | null>(null);

  useEffect(() => {
    fetch('/api/crop-suitability')
      .then((res) => res.json())
      .then((data) => setCrops(data))
      .catch((err) => console.warn('Crop suitability fetch warning:', err));
  }, []);

  useEffect(() => {
    fetch(`/api/cultivation-guide?crop=${selectedCrop}`)
      .then((res) => res.json())
      .then((data) => setGuide(data))
      .catch((err) => console.warn('Guide fetch warning:', err));
  }, [selectedCrop]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Sprout className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">{t('crops.title')}</h2>
            <p className="text-sm text-slate-400">
              Evaluated based on current temperature (29°C), humidity (72%), rainfall, and soil moisture (24%)
            </p>
          </div>
        </div>
      </div>

      {/* Recommended Crop Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {crops.map((c) => (
          <div
            key={c.crop}
            onClick={() => setSelectedCrop(c.crop)}
            className={`bg-slate-900 border rounded-2xl p-6 shadow-xl transition-all cursor-pointer hover:border-emerald-500 ${
              selectedCrop === c.crop ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Sprout className="h-5 w-5 text-emerald-400" />
                {c.crop}
              </h3>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  c.suitability_status === 'High'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : c.suitability_status === 'Medium'
                    ? 'bg-amber-950 text-amber-400 border border-amber-800'
                    : 'bg-rose-950 text-rose-400 border border-rose-800'
                }`}
              >
                {t('crops.suitability')}: {c.suitability_status} ({Math.round(c.suitability_score * 100)}%)
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-300 mb-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-emerald-400 shrink-0" />
                <span><strong className="text-white">{t('crops.best_season')}:</strong> {c.best_season}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Thermometer className="h-4 w-4 text-amber-400 shrink-0" />
                <span><strong className="text-white">{t('crops.preferred_temp')}:</strong> {c.preferred_temp_range}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Droplets className="h-4 w-4 text-blue-400 shrink-0" />
                <span><strong className="text-white">{t('crops.preferred_moisture')}:</strong> {c.preferred_moisture_range}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Layers className="h-4 w-4 text-indigo-400 shrink-0" />
                <span><strong className="text-white">{t('crops.soil_type')}:</strong> {c.soil_type}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-teal-400 shrink-0" />
                <span><strong className="text-white">{t('crops.duration')}:</strong> {c.growing_duration_days}</span>
              </div>
            </div>

            <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 text-xs text-slate-300">
              <span className="font-semibold text-emerald-300 block mb-1">{t('crops.recommendation')}:</span>
              {c.recommendation_reason}
            </div>
          </div>
        ))}
      </div>

      {/* Cultivation Guide Detail */}
      {guide && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-emerald-400" />
              {t('crops.guide_title')}: <span className="text-emerald-400">{guide.crop}</span>
            </h3>
            <span className="text-xs text-slate-400 bg-slate-800 px-3 py-1 rounded-lg border border-slate-700">
              Agronomic Best Practice Standard
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/60 space-y-2">
              <h4 className="font-semibold text-emerald-300 text-xs uppercase tracking-wider">Sowing & Soil Requirements</h4>
              <p className="text-slate-300"><strong className="text-white">Best Sowing Season:</strong> {guide.best_sowing_season}</p>
              <p className="text-slate-300"><strong className="text-white">Suitable Soil:</strong> {guide.suitable_soil}</p>
              <p className="text-slate-300"><strong className="text-white">Growing Duration:</strong> {guide.growing_duration}</p>
            </div>

            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/60 space-y-2">
              <h4 className="font-semibold text-emerald-300 text-xs uppercase tracking-wider">Irrigation & Nutrients</h4>
              <p className="text-slate-300"><strong className="text-white">Irrigation Requirement:</strong> {guide.irrigation_requirements}</p>
              <p className="text-slate-300"><strong className="text-white">Nutrient Management:</strong> {guide.nutrient_requirements}</p>
              <p className="text-slate-300"><strong className="text-white">Disease Prevention:</strong> {guide.prevention_guidance}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
