import React, { useState, useEffect } from 'react';
import { ArrowLeft, ShieldAlert, Thermometer, Droplets, MapPin, Calendar, CheckCircle2, AlertTriangle, FileText, Calculator } from 'lucide-react';
import { t } from '../i18n';

interface DiagnosisDetailProps {
  diagnosisId: number;
  onBack: () => void;
}

export const DiagnosisDetail: React.FC<DiagnosisDetailProps> = ({ diagnosisId, onBack }) => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/diagnoses/${diagnosisId}`)
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('Diagnosis detail fetch error:', err);
        setIsLoading(false);
      });
  }, [diagnosisId]);

  if (isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
        Loading diagnosis details...
      </div>
    );
  }

  if (!data || !data.record) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <p className="text-rose-400">Diagnosis record #{diagnosisId} not found.</p>
        <button onClick={onBack} className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm">
          Return to History
        </button>
      </div>
    );
  }

  const { record, disease_info, saved_treatment_plan } = data;

  return (
    <div className="space-y-6">
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-emerald-400" />
          <span>Back to My History</span>
        </button>

        <div className="text-xs text-slate-400 font-mono">Record ID: #{record.id}</div>
      </div>

      {/* Main Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">{record.crop} — {record.disease}</h2>
          <p className="text-sm text-emerald-400 font-medium mt-1">Probable Disease Diagnosis</p>

          <div className="mt-4 space-y-2 text-xs text-slate-300">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-emerald-400" />
              <span>{t('history.scanned_on')}: {new Date(record.created_at).toLocaleString()}</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-rose-400" />
              <span>Location: {record.location || 'Ranipet, Tamil Nadu, India'}</span>
            </div>
          </div>
        </div>

        {/* Diagnostic Metrics Pills */}
        <div className="flex flex-col justify-center space-y-3 bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Confidence Score:</span>
            <span className="font-bold text-white">{Math.round(record.confidence * 100)}% ({record.confidence_level})</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Severity Level:</span>
            <span className="font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">{record.severity}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Risk Assessment:</span>
            <span className="font-bold text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800">{record.risk_level} Risk</span>
          </div>
        </div>

        {/* Environmental Conditions at Scan Time */}
        <div className="flex flex-col justify-center space-y-3 bg-slate-800/60 p-4 rounded-xl border border-slate-700/60 text-xs">
          <h4 className="font-bold text-emerald-300 uppercase tracking-wider">{t('history.weather_at_scan')}</h4>
          <div className="flex items-center space-x-2 text-slate-300">
            <Thermometer className="h-4 w-4 text-amber-400" />
            <span>Temperature: {record.weather_temp || 29.0}°C</span>
          </div>
          <div className="flex items-center space-x-2 text-slate-300">
            <Droplets className="h-4 w-4 text-blue-400" />
            <span>Humidity: {record.weather_humidity || 72.0}%</span>
          </div>
          <div className="flex items-center space-x-2 text-slate-300">
            <Droplets className="h-4 w-4 text-emerald-400" />
            <span>{t('history.soil_at_scan')}: {record.soil_moisture_pct || 24.0}%</span>
          </div>
        </div>
      </div>

      {/* Disease Information Breakdown */}
      {disease_info && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-400" /> Disease Description & Symptoms
            </h3>
            <div className="space-y-3 text-xs text-slate-300">
              <div>
                <strong className="text-emerald-300 block mb-1">{t('history.symptoms')}:</strong>
                <p className="bg-slate-800 p-3 rounded-lg border border-slate-700">{disease_info.symptoms}</p>
              </div>
              <div>
                <strong className="text-emerald-300 block mb-1">{t('history.favourable_conditions')}:</strong>
                <p className="bg-slate-800 p-3 rounded-lg border border-slate-700">{disease_info.favourable_conditions}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" /> {t('history.immediate_actions')}
            </h3>
            <div className="space-y-3 text-xs text-slate-300">
              <div>
                <strong className="text-emerald-300 block mb-1">{t('history.immediate_actions')}:</strong>
                <p className="bg-slate-800 p-3 rounded-lg border border-slate-700">{disease_info.cultural_management}</p>
              </div>
              <div>
                <strong className="text-emerald-300 block mb-1">{t('history.prevention')}:</strong>
                <p className="bg-slate-800 p-3 rounded-lg border border-slate-700">{disease_info.prevention}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Saved Treatment Plan */}
      {saved_treatment_plan && (
        <div className="bg-slate-900 border border-emerald-800/60 rounded-2xl p-6 shadow-xl space-y-3">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Calculator className="h-5 w-5 text-emerald-400" /> Saved Farm Treatment Plan
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-800 p-4 rounded-xl text-xs text-slate-300">
            <div>
              <span className="text-slate-400 block mb-1">Product Name</span>
              <strong className="text-white text-sm">{saved_treatment_plan.product_name}</strong>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Active Ingredient</span>
              <strong className="text-emerald-300">{saved_treatment_plan.active_ingredient}</strong>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Farm Area</span>
              <strong className="text-amber-400">{saved_treatment_plan.area} {saved_treatment_plan.area_unit}</strong>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Required Quantity</span>
              <strong className="text-emerald-400 text-sm">{saved_treatment_plan.calculated_quantity} {saved_treatment_plan.quantity_unit}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
