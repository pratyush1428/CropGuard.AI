import React, { useEffect, useState } from 'react';
import { Cpu, Layers, CheckCircle2, BarChart2, AlertCircle, Info, FileSpreadsheet } from 'lucide-react';
import { Language, ModelMetricsData } from '../types';
import { t } from '../i18n';

interface ModelPerformanceProps {
  lang: Language;
}

export const ModelPerformance: React.FC<ModelPerformanceProps> = ({ lang }) => {
  const [metrics, setMetrics] = useState<ModelMetricsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/model/metrics')
      .then((res) => res.json())
      .then((data) => {
        setMetrics(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch model metrics:', err);
        setLoading(false);
      });
  }, []);

  const supportedClasses = [
    'Tomato___Early_blight', 'Tomato___Late_blight', 'Tomato___Leaf_Mold', 'Tomato___healthy',
    'Potato___Early_blight', 'Potato___Late_blight', 'Potato___healthy',
    'Pepper___Bacterial_spot', 'Pepper___healthy'
  ];

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-12 text-center text-slate-400 text-sm">
        Loading AI Model Evaluation Metrics...
      </div>
    );
  }

  const formatPct = (val?: number) => (val !== undefined && val !== null ? `${(val * 100).toFixed(1)}%` : 'N/A');

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">{t('perf_title', lang)}</h1>
            <p className="text-xs text-slate-400 mt-1">{t('perf_subtitle', lang)}</p>
          </div>
        </div>
      </div>

      {/* Primary Metrics Grid Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        
        {/* Architecture */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400 block">{t('card_architecture', lang)}</span>
          <span className="text-base font-bold text-white mt-1 block">EfficientNet-B0</span>
          <span className="text-[10px] text-slate-500">PyTorch Transfer Learning</span>
        </div>

        {/* Classes */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400 block">{t('card_classes', lang)}</span>
          <span className="text-xl font-bold text-emerald-400 mt-1 block">{metrics?.number_of_classes || 9}</span>
          <span className="text-[10px] text-slate-500">Tomato, Potato, Pepper</span>
        </div>

        {/* Test Accuracy */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400 block">{t('card_test_acc', lang)}</span>
          <span className="text-xl font-bold text-emerald-400 mt-1 block">
            {formatPct(metrics?.test_accuracy)}
          </span>
          <span className="text-[10px] text-slate-500">Held-Out Test Set</span>
        </div>

        {/* Macro Precision */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400 block">{t('card_precision', lang)}</span>
          <span className="text-xl font-bold text-blue-400 mt-1 block">
            {formatPct(metrics?.macro_precision)}
          </span>
          <span className="text-[10px] text-slate-500">Macro Average</span>
        </div>

        {/* Macro Recall */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400 block">{t('card_recall', lang)}</span>
          <span className="text-xl font-bold text-indigo-400 mt-1 block">
            {formatPct(metrics?.macro_recall)}
          </span>
          <span className="text-[10px] text-slate-500">Macro Average</span>
        </div>

        {/* Macro F1 */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400 block">{t('card_macro_f1', lang)}</span>
          <span className="text-xl font-bold text-purple-400 mt-1 block">
            {formatPct(metrics?.macro_f1)}
          </span>
          <span className="text-[10px] text-slate-500">Checkpoint Selection</span>
        </div>

      </div>

      {/* Visualizations Section: Confusion Matrix & Training Curves */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Confusion Matrix Display */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">{t('confusion_matrix_title', lang)}</h3>
          </div>

          {metrics?.confusion_matrix_url ? (
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-white/5 p-2">
              <img src={metrics.confusion_matrix_url} alt="Confusion Matrix" className="w-full h-auto object-contain rounded-xl" />
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-2xl">
              Confusion Matrix artifact pending generation. Execute evaluation script.
            </div>
          )}
        </div>

        {/* Training Loss & Accuracy Curves */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-purple-400" />
            <h3 className="text-sm font-bold text-white">{t('training_curves_title', lang)}</h3>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {metrics?.training_loss_url && (
              <div className="rounded-2xl overflow-hidden border border-slate-800 bg-white/5 p-2">
                <img src={metrics.training_loss_url} alt="Training Loss Curve" className="w-full h-auto object-contain rounded-xl" />
              </div>
            )}
            {metrics?.training_accuracy_url && (
              <div className="rounded-2xl overflow-hidden border border-slate-800 bg-white/5 p-2">
                <img src={metrics.training_accuracy_url} alt="Training Accuracy Curve" className="w-full h-auto object-contain rounded-xl" />
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Supported Classes Grid */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-400" />
          <span>9 Supported Crop Disease Classes</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {supportedClasses.map((clsName) => {
            const parts = clsName.split('___');
            return (
              <div key={clsName} className="glass-card p-3 rounded-xl border border-slate-800 flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div>
                  <span className="text-xs font-bold text-white block">{parts[0]}</span>
                  <span className="text-[11px] text-slate-400">{parts[1].replace(/_/g, ' ')}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real-World Generalization & Limitations Notice */}
      <div className="glass-card p-6 rounded-3xl border border-amber-500/30 bg-amber-500/5 space-y-3">
        <div className="flex items-center gap-2 text-amber-400">
          <AlertCircle className="w-5 h-5" />
          <h3 className="text-sm font-bold">{t('limitations_title', lang)}</h3>
        </div>
        <p className="text-xs font-bold text-amber-300">
          ⚠️ Dataset Test Accuracy ≠ Real-World Farm Accuracy
        </p>
        <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside leading-relaxed">
          {metrics?.limitations.map((lim, idx) => (
            <li key={idx}>{lim}</li>
          )) || (
            <>
              <li>Controlled background dataset images differ from raw outdoor field environments.</li>
              <li>Lighting conditions and phone camera sensor variations may affect confidence score.</li>
              <li>Always verify diagnoses with certified agricultural field officers.</li>
            </>
          )}
        </ul>
      </div>

    </div>
  );
};
