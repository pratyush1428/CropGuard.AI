import React from 'react';
import { ShieldX, RefreshCw } from 'lucide-react';
import { Language } from '../types';
import { t } from '../i18n';

interface UnsupportedImageCardProps {
  lang: Language;
  onReset: () => void;
}

export const UnsupportedImageCard: React.FC<UnsupportedImageCardProps> = ({ lang, onReset }) => {
  return (
    <div className="w-full max-w-xl mx-auto glass-panel p-8 rounded-3xl border border-red-500/30 text-center space-y-5">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto">
        <ShieldX className="w-8 h-8" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-white">{t('unsupported_title', lang)}</h3>
        <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-md mx-auto">
          {t('unsupported_desc', lang)} CropGuard AI currently supports Tomato, Potato, and Pepper leaves.
        </p>
      </div>
      <div className="pt-2">
        <button
          onClick={onReset}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 inline-flex items-center gap-2 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Upload Different Crop Photo</span>
        </button>
      </div>
    </div>
  );
};
