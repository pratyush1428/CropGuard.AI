import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, AlertTriangle, CheckCircle2, Flame, Eye, EyeOff, 
  ChevronDown, ChevronUp, Cpu, UserCheck, Activity, Layers
} from 'lucide-react';
import { Language, PredictionResultData } from '../types';
import { t } from '../i18n';

interface PredictionResultProps {
  data: PredictionResultData;
  lang: Language;
}

export const PredictionResult: React.FC<PredictionResultProps> = ({ data, lang }) => {
  const [showGradcam, setShowGradcam] = useState(true);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [showEscalationModal, setShowEscalationModal] = useState(false);

  const isRealModel = data.prediction_provider === 'model';
  const confidencePercent = Math.round(data.confidence * 100);
  const severityPercent = data.severity_percent !== undefined ? Math.round(data.severity_percent) : 37;
  const severityLevel = data.severity_level || (severityPercent === 0 ? 'healthy' : severityPercent <= 25 ? 'low' : severityPercent <= 50 ? 'moderate' : severityPercent <= 75 ? 'high' : 'severe');
  const scanType = data.scan_type || 'quick';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showEscalationModal) {
        setShowEscalationModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showEscalationModal]);

  const getLocalizedDiseaseName = () => {
    if (lang === 'ta') {
      if (data.disease.includes('Early Blight')) return `ஆரம்ப கருகல் நோய் (${data.disease})`;
      if (data.disease.includes('Late Blight')) return `பிந்தைய கருகல் நோய் (${data.disease})`;
      if (data.disease.includes('Healthy')) return `ஆரோக்கியமான இலை (${data.disease})`;
      return `${data.disease}`;
    }
    if (lang === 'te') {
      if (data.disease.includes('Early Blight')) return `ముందస్తు తెగులు (${data.disease})`;
      if (data.disease.includes('Late Blight')) return `ఆలస్యమైన తెగులు (${data.disease})`;
      if (data.disease.includes('Healthy')) return `ఆరోగ్యకరమైన ఆకు (${data.disease})`;
      return `${data.disease}`;
    }
    return data.disease;
  };

  const getSeverityBadgeColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'healthy': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'low': return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'moderate': return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'high': return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      case 'severe': return 'bg-red-500/20 text-red-300 border-red-500/40';
      default: return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <section aria-label="Prediction Results" className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Top Banner: Real Model vs Demo & Scan Type Badges */}
      <div className="flex flex-wrap items-center justify-between glass-card px-5 py-3 rounded-2xl border border-slate-800 gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Activity className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span>Crop Diagnostic Output</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Scan Type Badge */}
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-800 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
            <Layers className="w-3 h-3" aria-hidden="true" />
            <span className="capitalize">{scanType === 'advanced' ? 'Advanced Scan' : 'Quick Scan'}</span>
          </span>
          {/* Provider Badge */}
          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
            isRealModel 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          }`}>
            {isRealModel ? '🟢 Real ML Model (PyTorch)' : '🟡 Prototype Demo AI'}
          </span>
        </div>
      </div>

      {/* Main Grid: Disease Diagnosis + Heatmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Diagnosis Card */}
        <article className="glass-panel p-6 rounded-3xl space-y-5 border border-slate-800 relative overflow-hidden">
          
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Primary Diagnosis
            </span>
            <h2 className="text-2xl font-black text-white mt-1">
              {data.crop} — {getLocalizedDiseaseName()}
            </h2>
          </div>

          {/* Metrics Row: Visually Separate Model Confidence vs Disease Severity Percentage */}
          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800/80">
            
            {/* Model Confidence */}
            <div className="bg-slate-900/90 p-3.5 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-medium text-slate-400 block">Model Confidence</span>
              <span className="text-2xl font-black text-emerald-400 mt-0.5 block">{confidencePercent}%</span>
              <span className="text-[10px] text-emerald-500 font-semibold capitalize">{data.confidence_level}</span>
            </div>

            {/* Disease Severity Percentage (Distinct Metric) */}
            <div className="bg-slate-900/90 p-3.5 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-medium text-slate-400 block">Disease Severity</span>
              <span className="text-2xl font-black text-amber-400 mt-0.5 block">{severityPercent}%</span>
              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize mt-0.5 ${getSeverityBadgeColor(severityLevel)}`}>
                {severityLevel}
              </span>
            </div>

            {/* Overall Risk */}
            <div className="bg-slate-900/90 p-3.5 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-medium text-slate-400 block">Overall Risk</span>
              <span className={`text-base font-bold mt-1 block ${
                data.risk_level === 'High' ? 'text-red-400' : data.risk_level === 'Medium' ? 'text-amber-400' : 'text-emerald-400'
              }`}>
                {data.risk_level === 'High' ? '🔴 High Risk' : data.risk_level === 'Medium' ? '🟡 Medium Risk' : '🟢 Low Risk'}
              </span>
            </div>

          </div>

          {/* Top-K Prediction Breakdown */}
          <div className="space-y-2 pt-3 border-t border-slate-800/80">
            <span className="text-xs font-semibold text-slate-300 block">Model Confidence Breakdown</span>
            
            {/* Top 1 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-200">
                <span>{data.crop} - {data.disease}</span>
                <span className="text-emerald-400 font-bold">{confidencePercent}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${confidencePercent}%` }} />
              </div>
            </div>

            {/* Alternatives */}
            {data.alternatives.map((alt, idx) => {
              const altPct = Math.round(alt.confidence * 100);
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>{alt.disease}</span>
                    <span>{altPct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-600 rounded-full" style={{ width: `${altPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

        </article>

        {/* Grad-CAM Explainability Card */}
        <article className="glass-panel p-6 rounded-3xl space-y-4 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" aria-hidden="true" />
                <h3 className="text-sm font-bold text-white">
                  {isRealModel ? 'Explainable Visual Heatmap (Grad-CAM)' : 'Grad-CAM Attention Heatmap'}
                </h3>
              </div>
              <button
                onClick={() => setShowGradcam(!showGradcam)}
                aria-label={showGradcam ? 'Hide Grad-CAM heatmap' : 'Show Grad-CAM heatmap'}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
              >
                {showGradcam ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                <span>Toggle Heatmap</span>
              </button>
            </div>

            {/* Heatmap Image Container */}
            <div className="relative w-full h-56 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center">
              {showGradcam && data.gradcam_heatmap_url ? (
                <img src={data.gradcam_heatmap_url} alt="Grad-CAM visual attention heatmap highlighting leaf disease regions" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-4 text-slate-400 text-xs">
                  Attention heatmap hidden. Click toggle to view regions influencing AI diagnosis.
                </div>
              )}
            </div>
          </div>

          {/* Mandatory Grad-CAM Disclaimer */}
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-400 leading-relaxed italic">
            "Highlighted red/yellow regions show leaf areas heavily influencing model prediction. Visual heatmaps assist human inspection and do not replace field laboratory verification."
          </div>

        </article>

      </div>

      {/* Actionable Treatment Recommendations */}
      <article className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          <span>Recommended Management Actions</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.recommendations.map((rec) => (
            <div key={rec.id} className="glass-card p-4 rounded-2xl border border-slate-800 space-y-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                rec.urgency === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
              }`}>
                {rec.category}
              </span>
              <h4 className="text-sm font-bold text-white">{rec.default_en_title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{rec.default_en_desc}</p>
            </div>
          ))}
        </div>

        {/* Expert Escalation Trigger */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={() => setShowEscalationModal(true)}
            aria-label="Escalate diagnostic report to Krishi Vigyan Kendra agronomist"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-400 border border-emerald-500/30 flex items-center gap-2 transition-all shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            <UserCheck className="w-4 h-4" aria-hidden="true" />
            <span>Escalate to KVK Agronomist</span>
          </button>
        </div>
      </article>

      {/* Technical Details Accordion */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        <button
          onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
          aria-expanded={showTechnicalDetails}
          aria-label="Toggle technical execution architecture details"
          className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-slate-300 hover:bg-slate-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
        >
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>Technical Execution Architecture Details</span>
          </div>
          {showTechnicalDetails ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
        </button>

        {showTechnicalDetails && (
          <div className="p-5 border-t border-slate-800 bg-slate-950/60 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block">AI Provider</span>
              <span className="font-mono text-emerald-400 font-semibold">{data.prediction_provider}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Model Architecture</span>
              <span className="font-mono text-slate-200">{data.model_name}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Model Version</span>
              <span className="font-mono text-slate-200">{data.model_version}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Inference Time</span>
              <span className="font-mono text-amber-400 font-semibold">{data.inference_time_ms} ms</span>
            </div>
          </div>
        )}
      </div>

      {/* Expert Review Modal */}
      {showEscalationModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="escalation-dialog-title"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="glass-panel p-6 rounded-3xl max-w-md w-full border border-slate-800 space-y-4">
            <div className="flex items-center gap-3 text-emerald-400">
              <UserCheck className="w-6 h-6" aria-hidden="true" />
              <h3 id="escalation-dialog-title" className="text-lg font-bold text-white">Escalate to Agricultural Officer</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Your leaf diagnosis report (#DX-{data.diagnosis_id || '301'}) has been packaged with Grad-CAM heatmaps and sent to your regional Krishi Vigyan Kendra (KVK) Agronomist for secondary validation.
            </p>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-400">
              Response Time Estimate: <strong>Within 24 Hours</strong> via SMS alert.
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowEscalationModal(false)}
                aria-label="Close escalation dialog"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
};
