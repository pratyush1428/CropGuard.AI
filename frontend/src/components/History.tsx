import React, { useEffect, useState } from 'react';
import { History as HistoryIcon, Calendar, Eye, Filter } from 'lucide-react';
import { t } from '../i18n';
import { DiagnosisDetail } from './DiagnosisDetail';

export const History: React.FC = () => {
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [viewDetailId, setViewDetailId] = useState<number | null>(null);

  useEffect(() => {
    setIsLoading(true);
    fetch('/api/diagnoses')
      .then((res) => res.json())
      .then((data) => {
        setDiagnoses(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('History fetch error:', err);
        setIsLoading(false);
      });
  }, []);

  if (viewDetailId !== null) {
    return <DiagnosisDetail diagnosisId={viewDetailId} onBack={() => setViewDetailId(null)} />;
  }

  const filteredDiagnoses =
    selectedCrop === 'all'
      ? diagnoses
      : diagnoses.filter((d) => d.crop.toLowerCase() === selectedCrop.toLowerCase());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <HistoryIcon className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">{t('history.title')}</h2>
            <p className="text-sm text-slate-400">Historical records of previous plant health scans</p>
          </div>
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center space-x-2 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-xl">
          <Filter className="h-4 w-4 text-emerald-400" />
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="bg-transparent text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">All Crops</option>
            <option value="tomato">Tomato</option>
            <option value="potato">Potato</option>
            <option value="pepper">Pepper</option>
          </select>
        </div>
      </div>

      {/* History Grid */}
      {isLoading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          Loading plant history...
        </div>
      ) : filteredDiagnoses.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          No previous crop diagnosis records found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDiagnoses.map((item) => (
            <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-800">
                    {item.crop}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white tracking-tight">{item.disease}</h3>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-300 bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                  <div>
                    <span className="text-slate-400 block">Confidence</span>
                    <strong className="text-white">{Math.round(item.confidence * 100)}%</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Severity</span>
                    <strong className="text-amber-400">{item.severity}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Risk</span>
                    <strong className="text-rose-400">{item.risk_level}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Moisture</span>
                    <strong className="text-emerald-400">{item.soil_moisture_pct || 24}%</strong>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setViewDetailId(item.id)}
                className="w-full bg-slate-800 hover:bg-emerald-600 text-white font-medium py-2 rounded-xl text-xs transition-colors flex items-center justify-center space-x-2 border border-slate-700 hover:border-emerald-500"
              >
                <Eye className="h-4 w-4" />
                <span>{t('history.view_details')}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
