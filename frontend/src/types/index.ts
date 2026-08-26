export type Language = 'en' | 'ta' | 'te';

export interface Alternative {
  disease: string;
  confidence: number;
}

export interface Recommendation {
  id: string;
  category: string;
  title_key: string;
  description_key: string;
  urgency: string;
  default_en_title: string;
  default_en_desc: string;
}

export interface PredictionResultData {
  crop: string;
  disease: string;
  confidence: number;
  confidence_level: 'high' | 'moderate' | 'low';
  severity: 'High' | 'Moderate' | 'Low' | 'None';
  severity_percent?: number;
  severity_level?: string;
  scan_type?: 'quick' | 'advanced';
  risk_level: 'High' | 'Medium' | 'Low';
  alternatives: Alternative[];
  prediction_provider: 'model' | 'mock';
  model_name: string;
  model_version: string;
  inference_time_ms: number;
  gradcam_heatmap_url?: string;
  is_low_confidence: boolean;
  is_unsupported_image: boolean;
  weather_risk?: string;
  recommendations: Recommendation[];
  diagnosis_id?: number;
}

export interface ModelStatusData {
  provider: 'model' | 'mock';
  model_loaded: boolean;
  model_name: string;
  model_version: string;
  number_of_classes: number;
  is_fallback_active: boolean;
  provider_status_text: string;
}

export type ModelStatus = ModelStatusData;

export interface ClassMetric {
  class: string;
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

export interface ModelMetricsData {
  model_name: string;
  model_version: string;
  framework: string;
  image_size: number;
  number_of_classes: number;
  dataset: string;
  test_accuracy?: number;
  macro_precision?: number;
  macro_recall?: number;
  macro_f1?: number;
  weighted_f1?: number;
  total_test_samples?: number;
  confusion_matrix_url?: string;
  training_loss_url?: string;
  training_accuracy_url?: string;
  class_metrics: ClassMetric[];
  limitations: string[];
}

export interface DiagnosisRecord {
  id: number;
  crop: string;
  disease: string;
  confidence: number;
  confidence_level: string;
  severity: string;
  severity_percent?: number;
  severity_level?: string;
  scan_type?: string;
  risk_level: string;
  prediction_provider: string;
  model_name: string;
  model_version: string;
  inference_time_ms: number;
  created_at: string;
}
