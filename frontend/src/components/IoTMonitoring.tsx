import React, { useState, useEffect } from 'react';
import { Cpu, Droplets, Thermometer, Wind, CloudRain, ShieldAlert, Plus, CheckCircle, RefreshCw } from 'lucide-react';
import { t } from '../i18n';

interface IoTSensorData {
  id: number;
  farm_id: string;
  device_id: string;
  timestamp: string;
  soil_moisture: number;
  temperature: number;
  humidity: number;
  leaf_wetness: number;
  water_level: number;
  source: string;
  advisories: string[];
}

export const IoTMonitoring: React.FC = () => {
  const [data, setData] = useState<IoTSensorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Manual Input Form State
  const [soilMoisture, setSoilMoisture] = useState('24');
  const [temperature, setTemperature] = useState('29.5');
  const [humidity, setHumidity] = useState('78');
  const [leafWetness, setLeafWetness] = useState('65');
  const [waterLevel, setWaterLevel] = useState('80');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchLatestIoT = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/iot/latest');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Failed to fetch IoT data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestIoT();
  }, []);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/iot/readings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farm_id: 'FARM-RANIPET-01',
          device_id: 'ESP32-GATEWAY-01',
          soil_moisture: parseFloat(soilMoisture),
          temperature: parseFloat(temperature),
          humidity: parseFloat(humidity),
          leaf_wetness: parseFloat(leafWetness),
          water_level: parseFloat(waterLevel),
          source: 'manual',
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        setData(updated);
        setShowAddModal(false);
      }
    } catch (err) {
      console.error('Error submitting manual sensor reading:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getSourceBadge = (src: string) => {
    switch (src) {
      case 'iot_device':
        return <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs px-2.5 py-1 rounded-full font-bold">📡 Live IoT Sensor</span>;
      case 'manual':
        return <span className="bg-blue-500/20 text-blue-300 border border-blue-500/40 text-xs px-2.5 py-1 rounded-full font-bold">✍️ Manual Entry</span>;
      default:
        return <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs px-2.5 py-1 rounded-full font-bold">🟡 Demo Telemetry</span>;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between glass-panel p-6 rounded-3xl border border-slate-800 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400">
            <Cpu className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">{t('iot.title')}</h2>
            <p className="text-xs text-slate-400">Continuous telemetry monitoring & automated microclimate decision-support.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {data && getSourceBadge(data.source)}
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{t('iot.add_reading')}</span>
          </button>
          <button
            onClick={fetchLatestIoT}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors"
            title="Refresh Telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Sensor Metric Cards Grid */}
      {data && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          
          {/* Soil Moisture */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold">{t('iot.soil_moisture')}</span>
              <Droplets className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-white">{data.soil_moisture}%</div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${data.soil_moisture}%` }} />
            </div>
          </div>

          {/* Temperature */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold">{t('iot.temperature')}</span>
              <Thermometer className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white">{data.temperature}°C</div>
            <span className="text-[10px] text-slate-400">Optimal Range: 20-32°C</span>
          </div>

          {/* Air Humidity */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold">{t('iot.humidity')}</span>
              <Wind className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-white">{data.humidity}%</div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${data.humidity}%` }} />
            </div>
          </div>

          {/* Leaf Wetness */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold">{t('iot.leaf_wetness')}</span>
              <CloudRain className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-white">{data.leaf_wetness}%</div>
            <span className={`text-[10px] font-bold ${data.leaf_wetness > 60 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {data.leaf_wetness > 60 ? 'High Spore Risk' : 'Normal Leaf Surface'}
            </span>
          </div>

          {/* Water Reservoir Level */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold">{t('iot.water_level')}</span>
              <Droplets className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-black text-white">{data.water_level}%</div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${data.water_level}%` }} />
            </div>
          </div>

        </div>
      )}

      {/* Sensor-Based Decision Advisories */}
      {data && data.advisories && data.advisories.length > 0 && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>{t('iot.advisories')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.advisories.map((adv, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300 leading-relaxed">{adv}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manual Sensor Reading Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-3xl max-w-md w-full border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-400" />
              <span>Submit Manual Sensor Reading</span>
            </h3>

            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Soil Moisture (%)</label>
                <input
                  type="number"
                  value={soilMoisture}
                  onChange={(e) => setSoilMoisture(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Air Temperature (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Humidity (%)</label>
                <input
                  type="number"
                  value={humidity}
                  onChange={(e) => setHumidity(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Leaf Wetness (%)</label>
                <input
                  type="number"
                  value={leafWetness}
                  onChange={(e) => setLeafWetness(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Water Reservoir Level (%)</label>
                <input
                  type="number"
                  value={waterLevel}
                  onChange={(e) => setWaterLevel(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl"
                >
                  {isSubmitting ? 'Submitting...' : 'Save Reading'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
