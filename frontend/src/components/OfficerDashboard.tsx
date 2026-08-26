import React, { useState, useEffect } from 'react';
import { ShieldCheck, MapPin, TrendingUp, AlertTriangle, Users, FileText, Download } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { t } from '../i18n';

interface DistrictStat {
  district: string;
  total_cases: number;
  tomato_early_blight_cases: number;
  potato_late_blight_cases: number;
  high_risk_cases: number;
  trend_status: string;
}

interface OutbreakTrend {
  period: string;
  case_count: number;
  high_risk_count: number;
}

interface HighRiskZone {
  district: string;
  risk_level: string;
  active_outbreak_disease: string;
  affected_farmers_count: number;
  recommendation: string;
}

interface FarmerReport {
  id: number;
  district: string;
  crop: string;
  disease: string;
  severity_percent: number;
  risk_level: string;
  date: string;
}

export const OfficerDashboard: React.FC = () => {
  const [districtStats, setDistrictStats] = useState<DistrictStat[]>([]);
  const [outbreakTrends, setOutbreakTrends] = useState<OutbreakTrend[]>([]);
  const [highRiskZones, setHighRiskZones] = useState<HighRiskZone[]>([]);
  const [farmerReports, setFarmerReports] = useState<FarmerReport[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [res1, res2, res3, res4] = await Promise.all([
        fetch('/api/admin/district-stats'),
        fetch('/api/admin/outbreak-trends'),
        fetch('/api/admin/high-risk-zones'),
        fetch('/api/admin/anonymized-farmer-reports'),
      ]);
      if (res1.ok) setDistrictStats(await res1.json());
      if (res2.ok) setOutbreakTrends(await res2.json());
      if (res3.ok) setHighRiskZones(await res3.json());
      if (res4.ok) setFarmerReports(await res4.json());
    } catch (err) {
      console.error('Failed to fetch Officer Admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      
      {/* Officer Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-indigo-500/30 bg-indigo-500/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl text-indigo-400">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">{t('admin.title')}</h2>
            <p className="text-xs text-slate-400">Aggregated regional epidemiological surveillance & official outbreak dispatch.</p>
          </div>
        </div>

        <button
          onClick={() => alert('Exporting Official Government Regional Disease Bulletin PDF...')}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Export Regional Report</span>
        </button>
      </div>

      {/* District-Wise Statistics */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <MapPin className="w-5 h-5 text-indigo-400" />
          <span>{t('admin.district_stats')}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {districtStats.map((ds) => (
            <div key={ds.district} className="glass-card p-4 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">{ds.district}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-indigo-300">
                  {ds.trend_status}
                </span>
              </div>

              <div className="space-y-1 text-xs text-slate-300 pt-2 border-t border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-500">{t('admin.total_cases')}</span>
                  <span className="font-bold text-white">{ds.total_cases}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tomato Early Blight</span>
                  <span className="font-semibold text-amber-400">{ds.tomato_early_blight_cases}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Potato Late Blight</span>
                  <span className="font-semibold text-red-400">{ds.potato_late_blight_cases}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{t('admin.high_risk_cases')}</span>
                  <span className="font-bold text-red-400">{ds.high_risk_cases}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Outbreak Trends Chart + High-Risk Zone Warnings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Outbreak Trends Bar Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <span>{t('admin.outbreak_trends')}</span>
          </h3>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={outbreakTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="period" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="case_count" fill="#6366f1" name="Total Cases" radius={[6, 6, 0, 0]} />
                <Bar dataKey="high_risk_count" fill="#ef4444" name="High Risk Cases" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* High Risk Zones */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <span>{t('admin.high_risk_zones')}</span>
          </h3>

          <div className="space-y-3">
            {highRiskZones.map((hrz, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-900/90 border border-red-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{hrz.district} District</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40">
                    {hrz.risk_level} Outbreak Risk
                  </span>
                </div>
                <div className="text-xs text-slate-300">
                  Active Disease: <strong className="text-amber-400">{hrz.active_outbreak_disease}</strong> • Affected Farmers: <strong>{hrz.affected_farmers_count}</strong>
                </div>
                <p className="text-[11px] text-slate-400 italic">"{hrz.recommendation}"</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Anonymized Farmer Reports Log */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-400" />
          <span>{t('admin.farmer_reports')}</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-slate-900 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Report ID</th>
                <th className="p-3">District</th>
                <th className="p-3">Crop</th>
                <th className="p-3">Diagnosis</th>
                <th className="p-3">Severity %</th>
                <th className="p-3">Risk Level</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {farmerReports.map((fr) => (
                <tr key={fr.id} className="hover:bg-slate-900/50">
                  <td className="p-3 font-mono text-indigo-300">#ANON-{fr.id}</td>
                  <td className="p-3 font-medium text-white">{fr.district}</td>
                  <td className="p-3">{fr.crop}</td>
                  <td className="p-3">{fr.disease}</td>
                  <td className="p-3 font-bold text-amber-400">{fr.severity_percent}%</td>
                  <td className="p-3 font-semibold text-red-400">{fr.risk_level}</td>
                  <td className="p-3 text-slate-400">{new Date(fr.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
