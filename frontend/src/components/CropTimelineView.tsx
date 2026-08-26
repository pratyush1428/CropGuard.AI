import React, { useState, useEffect } from 'react';
import { TrendingUp, GitCompare, Calendar, ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { t } from '../i18n';

interface TimelineItem {
  id: number;
  scan_id: number;
  farm_id: string;
  crop: string;
  field_group: string;
  date: string;
  disease: string;
  confidence: number;
  severity_percent: number;
  severity_level: string;
  risk: string;
  scan_type: string;
  treatment_applied?: string;
  environment_context?: string;
}

interface ScanComparison {
  previous_scan?: TimelineItem;
  current_scan?: TimelineItem;
  severity_change_pts: number;
  status: string;
  wording: string;
}

export const CropTimelineView: React.FC = () => {
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [comparison, setComparison] = useState<ScanComparison | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTimelineData = async () => {
    setLoading(true);
    try {
      const [res1, res2] = await Promise.all([
        fetch('/api/timeline/FARM-RANIPET-01'),
        fetch('/api/timeline/FARM-RANIPET-01/comparison'),
      ]);
      if (res1.ok) {
        const json1 = await res1.json();
        setTimeline(json1);
      }
      if (res2.ok) {
        const json2 = await res2.json();
        setComparison(json2);
      }
    } catch (err) {
      console.error('Failed to fetch timeline data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimelineData();
  }, []);

  const chartData = timeline.map((item) => ({
    date: new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    severity: item.severity_percent,
    confidence: Math.round(item.confidence * 100),
  }));

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Improving':
        return <ArrowDownRight className="w-5 h-5 text-emerald-400" aria-hidden="true" />;
      case 'Worsening':
        return <ArrowUpRight className="w-5 h-5 text-red-400" aria-hidden="true" />;
      default:
        return <Minus className="w-5 h-5 text-amber-400" aria-hidden="true" />;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <header className="glass-panel p-6 rounded-3xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400">
            <TrendingUp className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">{t('timeline.title')}</h2>
            <p className="text-xs text-slate-400">Track longitudinal severity progress and verify treatment outcome effectiveness.</p>
          </div>
        </div>
      </header>

      {/* Comparison Tool Summary */}
      {comparison && (
        <section aria-label="Scan Comparison Summary" className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <span>{t('timeline.scan_comparison')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Previous Scan Card */}
            {comparison.previous_scan && (
              <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[11px] text-slate-400 font-semibold">{t('timeline.previous_scan')}</span>
                <div className="text-sm font-bold text-white">{comparison.previous_scan.crop} — {comparison.previous_scan.disease}</div>
                <div className="text-xs text-amber-400 font-bold">Severity: {comparison.previous_scan.severity_percent}% ({comparison.previous_scan.severity_level})</div>
                <span className="text-[10px] text-slate-500">{new Date(comparison.previous_scan.date).toLocaleDateString()}</span>
              </div>
            )}

            {/* Change Indicator Card */}
            <div className="glass-card p-4 rounded-2xl border border-slate-800 flex flex-col justify-center items-center text-center space-y-2">
              <div className="p-3 bg-slate-900 rounded-full border border-slate-800">
                {getStatusIcon(comparison.status)}
              </div>
              <div className="text-base font-bold text-white">{comparison.status}</div>
              <div className="text-xs font-semibold text-emerald-400">
                {comparison.severity_change_pts <= 0 ? '' : '+'}{comparison.severity_change_pts} Severity Points
              </div>
            </div>

            {/* Current Scan Card */}
            {comparison.current_scan && (
              <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[11px] text-slate-400 font-semibold">{t('timeline.current_scan')}</span>
                <div className="text-sm font-bold text-white">{comparison.current_scan.crop} — {comparison.current_scan.disease}</div>
                <div className="text-xs text-emerald-400 font-bold">Severity: {comparison.current_scan.severity_percent}% ({comparison.current_scan.severity_level})</div>
                <span className="text-[10px] text-slate-500">{new Date(comparison.current_scan.date).toLocaleDateString()}</span>
              </div>
            )}

          </div>

          {/* Responsible Treatment Effectiveness Wording */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 leading-relaxed italic">
            "{comparison.wording}"
          </div>
        </section>
      )}

      {/* Severity Line Chart */}
      <section aria-label="Disease Severity Chart" className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          <span>{t('timeline.severity_progression')}</span>
        </h3>

        <div className="h-64 w-full pt-4" aria-label="Longitudinal crop disease severity percentage line chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 12 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: '#34d399' }}
              />
              <Line type="monotone" dataKey="severity" stroke="#f59e0b" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} name="Disease Severity (%)" />
              <Line type="monotone" dataKey="confidence" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" name="Model Confidence (%)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Accessible Text Summary Log Table for Screen Readers */}
      <section aria-label="Diagnostic Log Table" className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white">Chronological Diagnostic Log Summary</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <caption className="sr-only">Chronological crop disease diagnostic record log history</caption>
            <thead className="bg-slate-900 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Crop</th>
                <th className="p-3">Diagnosis</th>
                <th className="p-3">Severity %</th>
                <th className="p-3">Scan Type</th>
                <th className="p-3">Treatment Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {timeline.map((item) => (
                <tr key={item.id} className="hover:bg-slate-900/50">
                  <td className="p-3 text-slate-400">{new Date(item.date).toLocaleDateString()}</td>
                  <td className="p-3 font-medium text-white">{item.crop}</td>
                  <td className="p-3">{item.disease}</td>
                  <td className="p-3 font-bold text-amber-400">{item.severity_percent}% ({item.severity_level})</td>
                  <td className="p-3 uppercase font-semibold text-emerald-400">{item.scan_type}</td>
                  <td className="p-3 text-slate-300">{item.treatment_applied || 'Standard Bio-spray'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
};
