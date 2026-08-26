import React, { useState, useEffect } from 'react';
import { Calculator, ShieldAlert, CheckCircle, AlertTriangle, Save, RefreshCw, Layers, FileText, Check, Sprout } from 'lucide-react';
import { t } from '../i18n';

interface Product {
  id: number;
  product_name: string;
  active_ingredient: string;
  crop: string;
  target_disease: string;
  category: string;
  region: string;
  label_rate: number;
  rate_unit: string;
  maximum_rate?: number;
  application_method: string;
  safety_notes: string;
  compatibility_status: string;
  source: string;
}

interface TreatmentPlannerProps {
  initialCrop?: string;
  initialDisease?: string;
  diagnosisId?: number;
}

export const TreatmentPlanner: React.FC<TreatmentPlannerProps> = ({
  initialCrop = 'Tomato',
  initialDisease = 'Early Blight',
  diagnosisId,
}) => {
  const [crop, setCrop] = useState(initialCrop);
  const [disease, setDisease] = useState(initialDisease);
  const [categoryTab, setCategoryTab] = useState<'Chemical' | 'Biological' | 'Cultural' | 'Expert'>('Chemical');

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

  const [area, setArea] = useState<number>(1.5);
  const [areaUnit, setAreaUnit] = useState<'Acres' | 'Hectares'>('Acres');

  // User Label Mode
  const [isUserLabelMode, setIsUserLabelMode] = useState(false);
  const [userProductName, setUserProductName] = useState('');
  const [userActiveIngredient, setUserActiveIngredient] = useState('');
  const [userLabelRate, setUserLabelRate] = useState('');
  const [userRateUnit, setUserRateUnit] = useState('g/acre');

  const [calculationResult, setCalculationResult] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`/api/diseases/${encodeURIComponent(disease)}/treatments?crop=${encodeURIComponent(crop)}`);
      if (res.ok) {
        const data: Product[] = await res.json();
        setProducts(data);
        if (data.length > 0) {
          setSelectedProductId(data[0].id);
        }
      }
    } catch (e) {
      console.warn('Products fetch error:', e);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [crop, disease]);

  const handleCalculate = async () => {
    setIsCalculating(true);
    setSaveSuccessNotice(null);

    const payload: any = {
      crop,
      disease,
      area: parseFloat(area.toString()),
      area_unit: areaUnit,
    };

    if (isUserLabelMode) {
      payload.user_product_name = userProductName || 'User Official Product';
      payload.user_active_ingredient = userActiveIngredient || 'User Active Ingredient';
      payload.user_label_rate = parseFloat(userLabelRate) || 500;
      payload.user_rate_unit = userRateUnit;
    } else if (selectedProductId) {
      payload.product_id = selectedProductId;
    }

    try {
      const res = await fetch('/api/treatment/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setCalculationResult(data);
      }
    } catch (err) {
      console.warn('Calculation error:', err);
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    if (area > 0) {
      handleCalculate();
    }
  }, [area, areaUnit, selectedProductId, isUserLabelMode, userLabelRate]);

  const handleSavePlan = async () => {
    if (!calculationResult) return;

    try {
      const res = await fetch('/api/treatment/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          diagnosis_id: diagnosisId || null,
          crop,
          disease,
          product_name: calculationResult.product_name,
          active_ingredient: calculationResult.active_ingredient,
          area: calculationResult.selected_area,
          area_unit: calculationResult.area_unit,
          label_rate: calculationResult.label_rate,
          rate_unit: calculationResult.rate_unit,
          calculated_quantity: calculationResult.calculated_quantity,
          quantity_unit: calculationResult.quantity_unit,
          source: calculationResult.source_label,
        }),
      });

      if (res.ok) {
        setSaveSuccessNotice('Treatment plan saved to diagnosis record successfully!');
        setTimeout(() => setSaveSuccessNotice(null), 4000);
      }
    } catch (e) {
      console.warn('Save plan error:', e);
    }
  };

  const filteredProducts = products.filter((p) => p.category.toLowerCase() === categoryTab.toLowerCase());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Calculator className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">{t('treatment.title')}</h2>
            <p className="text-sm text-slate-400">
              Safe area-based treatment quantity calculator using approved product label rates
            </p>
          </div>
        </div>
      </div>

      {/* 4 Category Management Tabs */}
      <div className="flex border-b border-slate-800 space-x-2 overflow-x-auto text-sm font-medium">
        {[
          { id: 'Chemical', label: t('treatment.chemical') },
          { id: 'Biological', label: t('treatment.biological') },
          { id: 'Cultural', label: t('treatment.cultural') },
          { id: 'Expert', label: t('treatment.expert') },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCategoryTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-t-xl transition-all whitespace-nowrap ${
              categoryTab === tab.id
                ? 'bg-slate-900 text-emerald-400 border-t-2 border-x border-slate-800 border-t-emerald-500 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Product & Area Selector */}
        <div className="lg:col-span-2 space-y-6">
          {/* Mode Switcher: Verified Database vs User Label Mode */}
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl">
            <span className="text-xs text-slate-300 font-semibold">Treatment Data Source Mode:</span>
            <div className="flex space-x-2 text-xs">
              <button
                onClick={() => setIsUserLabelMode(false)}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  !isUserLabelMode ? 'bg-emerald-600 text-white font-medium' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Verified Label Database
              </button>
              <button
                onClick={() => setIsUserLabelMode(true)}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  isUserLabelMode ? 'bg-emerald-600 text-white font-medium' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {t('treatment.user_label_mode')}
              </button>
            </div>
          </div>

          {!isUserLabelMode ? (
            /* Verified Product List */
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider">
                {t('treatment.available_products')} ({categoryTab})
              </h3>

              {filteredProducts.length === 0 ? (
                <div className="p-6 bg-slate-800/50 rounded-xl text-center text-slate-400 text-xs">
                  No registered {categoryTab.toLowerCase()} products found for {crop} ({disease}). Switch to User Label Mode or Consult Expert.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProducts.map((prod) => (
                    <div
                      key={prod.id}
                      onClick={() => setSelectedProductId(prod.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedProductId === prod.id
                          ? 'bg-slate-800 border-emerald-500 shadow-md ring-1 ring-emerald-500/30'
                          : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-white text-base">{prod.product_name}</h4>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            prod.compatibility_status === 'Verified Compatible'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-rose-950 text-rose-400 border border-rose-800'
                          }`}
                        >
                          {prod.compatibility_status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-300">
                        <div>
                          <span className="text-slate-400 block">Active Ingredient</span>
                          <strong className="text-emerald-300">{prod.active_ingredient}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Approved Label Rate</span>
                          <strong className="text-white">{prod.label_rate} {prod.rate_unit}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Source</span>
                          <span className="text-slate-400 font-mono">{prod.source}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* User Label Entry Mode */
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider">
                {t('treatment.user_label_mode')}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">{t('treatment.product_name')}</label>
                  <input
                    type="text"
                    value={userProductName}
                    onChange={(e) => setUserProductName(e.target.value)}
                    placeholder="e.g. Copper Oxychloride 50% WP"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">{t('treatment.active_ingredient')}</label>
                  <input
                    type="text"
                    value={userActiveIngredient}
                    onChange={(e) => setUserActiveIngredient(e.target.value)}
                    placeholder="e.g. Copper Oxychloride"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">{t('treatment.user_rate')}</label>
                  <input
                    type="number"
                    value={userLabelRate}
                    onChange={(e) => setUserLabelRate(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">{t('treatment.rate_unit')}</label>
                  <select
                    value={userRateUnit}
                    onChange={(e) => setUserRateUnit(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="g/acre">g / acre</option>
                    <option value="ml/acre">ml / acre</option>
                    <option value="kg/hectare">kg / hectare</option>
                    <option value="L/hectare">L / hectare</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Farm Treatment Area Selector */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider">
                {t('treatment.farm_area')}
              </h3>

              {/* Unit Switcher */}
              <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700 text-xs font-semibold">
                <button
                  onClick={() => setAreaUnit('Acres')}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    areaUnit === 'Acres' ? 'bg-emerald-600 text-white' : 'text-slate-400'
                  }`}
                >
                  {t('treatment.acres')}
                </button>
                <button
                  onClick={() => setAreaUnit('Hectares')}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    areaUnit === 'Hectares' ? 'bg-emerald-600 text-white' : 'text-slate-400'
                  }`}
                >
                  {t('treatment.hectares')}
                </button>
              </div>
            </div>

            {/* Quick Area Presets Buttons (0.5, 1, 1.5, 2, 3, 5) */}
            <div className="flex flex-wrap gap-2">
              {[0.5, 1.0, 1.5, 2.0, 3.0, 5.0].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setArea(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    area === preset
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {preset} {areaUnit}
                </button>
              ))}
            </div>

            {/* Custom Acreage Input */}
            <div className="flex items-center space-x-3 text-xs">
              <span className="text-slate-400 font-medium">Custom Acreage:</span>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={area}
                onChange={(e) => setArea(parseFloat(e.target.value) || 0.1)}
                className="w-32 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-slate-400 font-semibold">{areaUnit}</span>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Quantity Calculation Result & Safety Disclaimer */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-emerald-900/60 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calculator className="h-5 w-5 text-emerald-400" /> Area Calculator Result
            </h3>

            {calculationResult && (
              <div className="space-y-4">
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3">
                  <div>
                    <span className="text-xs text-slate-400 block">Selected Farm Area</span>
                    <strong className="text-xl font-bold text-white">
                      {calculationResult.selected_area} {calculationResult.area_unit}
                    </strong>
                  </div>

                  <div className="border-t border-slate-700 pt-2">
                    <span className="text-xs text-slate-400 block">Treatment Product</span>
                    <strong className="text-emerald-400 text-base">{calculationResult.product_name}</strong>
                    <p className="text-xs text-slate-400">({calculationResult.active_ingredient})</p>
                  </div>

                  <div className="border-t border-slate-700 pt-2">
                    <span className="text-xs text-slate-400 block">Official Label Rate</span>
                    <span className="text-xs text-white font-mono">
                      {calculationResult.label_rate} {calculationResult.rate_unit}
                    </span>
                  </div>

                  <div className="border-t border-slate-700 pt-3 bg-emerald-950/40 p-3 rounded-lg border border-emerald-800/40">
                    <span className="text-xs text-emerald-300 font-bold block uppercase tracking-wider">
                      Required Product Quantity:
                    </span>
                    <span className="text-3xl font-black text-emerald-400">
                      {calculationResult.calculated_quantity} {calculationResult.quantity_unit}
                    </span>
                  </div>
                </div>

                {/* Save Plan Button */}
                <button
                  onClick={handleSavePlan}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center space-x-2 shadow-lg"
                >
                  <Save className="h-4 w-4" />
                  <span>{t('treatment.save_plan_btn')}</span>
                </button>

                {saveSuccessNotice && (
                  <div className="p-3 bg-emerald-950 text-xs text-emerald-400 rounded-xl border border-emerald-800 flex items-center gap-2">
                    <Check className="h-4 w-4" />
                    <span>{saveSuccessNotice}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Chemical Safety Disclaimer Box */}
          <div className="bg-amber-950/30 border border-amber-800/40 rounded-2xl p-5 shadow-xl space-y-2">
            <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
              <ShieldAlert className="h-4 w-4" />
              <span>Chemical Safety Disclaimer</span>
            </div>
            <p className="text-xs text-amber-200/90 leading-relaxed">
              {t('treatment.safety_disclaimer')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
