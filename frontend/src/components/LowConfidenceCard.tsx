import React from 'react';
import { AlertCircle, Camera, Lightbulb, Focus, Image as ImageIcon, UserCheck } from 'lucide-react';
import { Language, PredictionResultData } from '../types';
import { t } from '../i18n';

interface LowConfidenceCardProps {
  data: PredictionResultData;
  lang: Language;
  onRetake: () => void;
}

export const LowConfidenceCard: React.FC<LowConfidenceCardProps> = ({ data, lang, onRetake }) => {
  return (
    <div className="w-full max-w-2xl mx-auto glass-panel p-6 rounded-3xl border border-amber-500/30 space-y-6">
      
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">{t('low_confidence_title', lang)}</h3>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">{t('low_confidence_desc', lang)}</p>
          <div className="mt-2 inline-block px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-semibold text-amber-400">
            Model Confidence: {Math.round(data.confidence * 100)}% (Below 60% Safety Threshold)
          </div>
        </div>
      </div>

      {/* Photo Retake Recommendations */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        <div className="glass-card p-3.5 rounded-2xl border border-slate-800 space-y-1.5 text-center">
          <Lightbulb className="w-5 h-5 text-amber-400 mx-auto" />
          <h4 className="text-xs font-bold text-white">Better Lighting</h4>
          <p className="text-[11px] text-slate-400">{t('tip_lighting', lang)}</p>
        </div>

        <div className="glass-card p-3.5 rounded-2xl border border-slate-800 space-y-1.5 text-center">
          <Focus className="w-5 h-5 text-emerald-400 mx-auto" />
          <h4 className="text-xs font-bold text-white">Clear Focus</h4>
          <p className="text-[11px] text-slate-400">{t('tip_focus', lang)}</p>
        </div>

        <div className="glass-card p-3.5 rounded-2xl border border-slate-800 space-y-1.5 text-center">
          <ImageIcon className="w-5 h-5 text-blue-400 mx-auto" />
          <h4 className="text-xs font-bold text-white">Clean Background</h4>
          <p className="text-[11px] text-slate-400">{t('tip_background', lang)}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-800">
        <button
          onClick={onRetake}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 flex items-center gap-2 transition-colors"
        >
          <Camera className="w-4 h-4" />
          <span>Retake Photo</span>
        </button>

        <button
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white flex items-center gap-2 transition-colors shadow-lg"
        >
          <UserCheck className="w-4 h-4" />
          <span>{t('expert_review_btn', lang)}</span>
        </button>
      </div>

    </div>
  );
};
