import React, { useRef, useState } from 'react';
import { Upload, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { Language } from '../types';
import { t } from '../i18n';

interface LeafUploaderProps {
  onImageSelected: (file: File) => void;
  isAnalyzing: boolean;
  lang: Language;
}

export const LeafUploader: React.FC<LeafUploaderProps> = ({
  onImageSelected,
  isAnalyzing,
  lang
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setValidationError(null);
    if (!file.type.startsWith('image/')) {
      setValidationError('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setValidationError('Image size exceeds 10MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    onImageSelected(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  };

  const createSampleLeafFile = (cropName: string, diseaseName: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 224;
    canvas.height = 224;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 224, 224);

      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.ellipse(112, 112, 70, 90, Math.PI / 4, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(100, 100, 14, 0, 2 * Math.PI);
      ctx.arc(130, 120, 10, 0, 2 * Math.PI);
      ctx.arc(80, 130, 8, 0, 2 * Math.PI);
      ctx.fill();
    }
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `${cropName}_${diseaseName}_leaf.jpg`, { type: 'image/jpeg' });
        handleFile(file);
      }
    }, 'image/jpeg');
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      
      {/* Main Upload Box */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload crop leaf image for disease diagnosis"
        onKeyDown={handleKeyDown}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`glass-panel p-8 rounded-3xl border-2 border-dashed transition-all cursor-pointer text-center relative overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
          dragActive
            ? 'border-emerald-400 bg-emerald-500/10'
            : 'border-slate-700/80 hover:border-emerald-500/50 hover:bg-slate-900/60'
        }`}
      >
        <label htmlFor="leaf-file-upload-input" className="sr-only">
          Upload Leaf Image
        </label>
        <input
          id="leaf-file-upload-input"
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => e.target.files && e.target.files[0] && handleFile(e.target.files[0])}
        />

        {selectedPreview ? (
          <div className="space-y-4">
            <div className="relative w-48 h-48 mx-auto rounded-2xl overflow-hidden border-2 border-emerald-500/50 shadow-xl shadow-emerald-500/10">
              <img src={selectedPreview} alt="Selected leaf sample preview" className="w-full h-full object-cover" />
              {isAnalyzing && (
                <div
                  aria-live="polite"
                  aria-busy="true"
                  className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-4"
                >
                  <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin motion-reduce:animate-none mb-2" aria-hidden="true" />
                  <span className="text-xs font-semibold text-emerald-300">
                    {t('upload_analyzing', lang)}
                  </span>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-400">Click or press Enter to choose a different leaf photo</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <Upload className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{t('upload_title', lang)}</h3>
              <p className="text-sm text-slate-400 mt-1">{t('upload_drop_text', lang)}</p>
              <p className="text-xs text-slate-500 mt-2">{t('upload_formats', lang)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Validation Error Banner with role="alert" */}
      {validationError && (
        <div role="alert" className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Quick Demo Sample Leaf Buttons */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <Sparkles className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span>Try Demo Sample Leaves:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => createSampleLeafFile('Tomato', 'Early_blight')}
            aria-label="Analyze sample image: Tomato Early Blight"
            className="px-3.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            🍅 Tomato Early Blight
          </button>
          <button
            onClick={() => createSampleLeafFile('Potato', 'Late_blight')}
            aria-label="Analyze sample image: Potato Late Blight"
            className="px-3.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            🥔 Potato Late Blight
          </button>
          <button
            onClick={() => createSampleLeafFile('Pepper', 'Bacterial_spot')}
            aria-label="Analyze sample image: Pepper Bacterial Spot"
            className="px-3.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
          >
            🫑 Pepper Spot
          </button>
        </div>
      </div>

    </div>
  );
};
