import React, { useEffect, useState } from 'react';
import { Bell, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';
import { t } from '../i18n';

interface AlertsProps {
  lang: Language;
}

export const Alerts: React.FC<AlertsProps> = ({ lang }) => {
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/alerts')
      .then((res) => res.json())
      .then((data) => setAlerts(data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <Bell className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">{t('nav_alerts', lang)}</h1>
          <p className="text-xs text-slate-400">Repeated occurrence warnings & weather outbreak advisories.</p>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="glass-card p-8 rounded-2xl text-center text-xs text-slate-500 border border-slate-800">
            No active outbreak alerts.
          </div>
        ) : (
          alerts.map((a) => (
            <div key={a.id} className="glass-card p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">{a.alert_type}</span>
                <p className="text-xs text-slate-200 mt-1">{a.message}</p>
                <span className="text-[10px] text-slate-500 block mt-1">{new Date(a.created_at).toLocaleString()}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
