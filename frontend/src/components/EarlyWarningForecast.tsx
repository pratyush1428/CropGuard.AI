import React, { useState, useEffect } from 'react';
import { AlertTriangle, CloudRain, Thermometer, Wind, ShieldAlert, CheckCircle } from 'lucide-react';
import { t } from '../i18n';

interface DayForecast {
  day_number: number;
  date_str: string;
  risk_level: string;
  predicted_temp: number;
  predicted_humidity: number;
  predicted_rainfall: number;
  leaf_wetness_risk: string;
  advisory: string;
}

interface EarlyWarningData {
  location: string;
  current_overall_risk: string;
  five_day_forecast: DayForecast[];
  active_warnings: string[];
}

export const EarlyWarningForecast: React.FC = () => {
  const [data, setData] = useState<EarlyWarningData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchForecast = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/early-warning');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Failed to fetch early warning forecast:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, []);

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'high': return 'bg-red-500/20 text-red-300 border-red-500/40';
      case 'medium': return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      default: return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-400">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">{t('early_warning.title')}</h2>
            <p className="text-xs text-slate-400">5-day predictive environmental disease outbreak risk forecasting.</p>
          </div>
        </div>

        {data && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold">{t('early_warning.overall_risk')}:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getRiskColor(data.current_overall_risk)}`}>
              {data.current_overall_risk} Risk
            </span>
          </div>
        )}
      </div>

      {/* Active Warnings Alert Box */}
      {data && data.active_warnings && data.active_warnings.length > 0 && (
        <div className="glass-panel p-6 rounded-3xl border border-red-500/30 bg-red-500/5 space-y-3">
          <h3 className="text-sm font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" />
            <span>{t('early_warning.active_alerts')}</span>
          </h3>
          <div className="space-y-2">
            {data.active_warnings.map((warn, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900/90 border border-red-500/20 text-xs text-slate-200">
                {warn}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5-Day Forecast Grid */}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {data.five_day_forecast.map((day) => (
            <div key={day.day_number} className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{t('early_warning.day')} {day.day_number}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRiskColor(day.risk_level)}`}>
                    {day.risk_level}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 block">{day.date_str}</span>
              </div>

              {/* Weather Metrics */}
              <div className="space-y-1.5 text-xs text-slate-300 pt-2 border-t border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-500">Temp</span>
                  <span>{day.predicted_temp}°C</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Humidity</span>
                  <span>{day.predicted_humidity}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Rainfall</span>
                  <span>{day.predicted_rainfall} mm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Leaf Wetness</span>
                  <span className="text-amber-400 font-semibold">{day.leaf_wetness_risk}</span>
                </div>
              </div>

              {/* Day Advisory */}
              <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300 leading-tight">
                {day.advisory}
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};
