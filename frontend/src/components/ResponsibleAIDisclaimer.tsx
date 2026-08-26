import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';
import { Language } from '../types';
import { t } from '../i18n';

interface ResponsibleAIDisclaimerProps {
  lang: Language;
}

export const ResponsibleAIDisclaimer: React.FC<ResponsibleAIDisclaimerProps> = ({ lang }) => {
  return (
    <div className="w-full glass-card border border-slate-800 p-4 rounded-2xl flex items-center justify-between gap-4 text-xs text-slate-400">
      <div className="flex items-center gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
        <p className="leading-relaxed">
          {t('responsible_ai_notice', lang)}
        </p>
      </div>
      <span className="text-[10px] font-semibold text-slate-500 whitespace-nowrap hidden sm:inline">
        Phase 3 Decision Support Prototype
      </span>
    </div>
  );
};
