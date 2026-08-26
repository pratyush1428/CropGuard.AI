import React from 'react';
import { Settings as SettingsIcon, Globe, Cpu, ShieldCheck } from 'lucide-react';
import { Language, ModelStatusData } from '../types';
import { setLangState, t } from '../i18n';

interface SettingsProps {
  lang: Language;
  onLanguageChange: (newLang: Language) => void;
  modelStatus: ModelStatusData | null;
}

export const Settings: React.FC<SettingsProps> = ({ lang, onLanguageChange, modelStatus }) => {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <SettingsIcon className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">{t('nav_settings', lang)}</h1>
          <p className="text-xs text-slate-400">Manage multilingual localization preferences & AI model engine controls.</p>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
        
        {/* Language Selection */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>Interface Language / மொழி / భాష</span>
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => onLanguageChange('en')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                lang === 'en'
                  ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <span className="text-sm font-bold block">🇬🇧 English</span>
              <span className="text-[11px] text-slate-500">Default International</span>
            </button>

            <button
              onClick={() => onLanguageChange('ta')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                lang === 'ta'
                  ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <span className="text-sm font-bold block">தமிழ்</span>
              <span className="text-[11px] text-slate-500">Tamil Localization</span>
            </button>

            <button
              onClick={() => onLanguageChange('te')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                lang === 'te'
                  ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <span className="text-sm font-bold block">తెలుగు</span>
              <span className="text-[11px] text-slate-500">Telugu Localization</span>
            </button>
          </div>
        </div>

        {/* AI Provider Details */}
        <div className="pt-4 border-t border-slate-800 space-y-3">
          <label className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>AI Prediction Provider Status</span>
          </label>
          <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Current Provider Mode:</span>
              <span className="font-mono text-emerald-400 font-bold">{modelStatus?.provider || 'model'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Architecture:</span>
              <span className="text-white font-medium">{modelStatus?.model_name || 'EfficientNet-B0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Version:</span>
              <span className="text-white font-medium">{modelStatus?.model_version || '1.0.0'}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
