import React, { useState, useEffect } from 'react';
import { SunMedium, Thermometer, Droplets, CloudRain, Wind, Gauge, Sun, Cloud, MapPin, Database, Send, AlertCircle } from 'lucide-react';
import { t } from '../i18n';

interface WeatherData {
  location: string;
  country: string;
  state: string;
  district: string;
  city: string;
  temperature_c: number;
  humidity_pct: number;
  rainfall_mm: number;
  wind_speed_kmh: number;
  pressure_hpa: number;
  uv_index: number;
  cloud_cover_pct: number;
  condition: string;
  last_updated: string;
  data_source: string;
}

interface SoilData {
  value_pct: number;
  status: string;
  source: string;
  recommendation: string;
}

export const WeatherSoil: React.FC = () => {
  const [country, setCountry] = useState('India');
  const [state, setState] = useState('Tamil Nadu');
  const [district, setDistrict] = useState('Ranipet');
  const [city, setCity] = useState('Ranipet');

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [soil, setSoil] = useState<SoilData | null>(null);
  const [customMoistureInput, setCustomMoistureInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const fetchWeatherData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/weather?country=${country}&state=${state}&district=${district}&city=${city}`);
      if (res.ok) {
        const data = await res.json();
        setWeather(data);
      }
    } catch (e) {
      console.warn('Weather fetch warning:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSoilData = async () => {
    try {
      const res = await fetch('/api/soil-moisture');
      if (res.ok) {
        const data = await res.json();
        setSoil(data);
      }
    } catch (e) {
      console.warn('Soil fetch warning:', e);
    }
  };

  useEffect(() => {
    fetchWeatherData();
    fetchSoilData();
  }, []);

  const handleLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWeatherData();
  };

  const handleMoistureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(customMoistureInput);
    if (isNaN(val) || val < 0 || val > 100) {
      setNoticeMessage('Please enter a valid soil moisture percentage between 0 and 100.');
      return;
    }
    try {
      const res = await fetch('/api/soil-moisture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value_pct: val, location: `${city}, ${district}, ${state}`, source: 'User Entered' }),
      });
      if (res.ok) {
        const updated = await res.json();
        setSoil(updated);
        setCustomMoistureInput('');
        setNoticeMessage('Soil moisture reading updated successfully!');
        setTimeout(() => setNoticeMessage(null), 4000);
      }
    } catch (err) {
      setNoticeMessage('Failed to update soil moisture reading.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <SunMedium className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">{t('weather.title')}</h2>
              <p className="text-sm text-slate-400">Microclimate surveillance and soil moisture health</p>
            </div>
          </div>
        </div>

        {/* Data Source Badge */}
        {weather && (
          <div className="flex items-center space-x-2 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg text-xs text-slate-300">
            <Database className="h-4 w-4 text-emerald-400" />
            <span>{t('soil.source')}:</span>
            <span className="font-semibold text-emerald-400">{weather.data_source}</span>
          </div>
        )}
      </div>

      {/* Location Selector Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <MapPin className="h-4 w-4" /> {t('weather.location_selection')}
        </h3>
        <form onSubmit={handleLocationSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">{t('weather.country')}</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">{t('weather.state')}</label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">{t('weather.district')}</label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">{t('weather.city')}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors whitespace-nowrap"
              >
                {isLoading ? '...' : 'Update'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* 8 Weather Metric Cards */}
      {weather && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>{t('weather.temperature')}</span>
              <Thermometer className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold text-white">{weather.temperature_c}°C</div>
            <div className="text-xs text-emerald-400 mt-1">Normal growing range</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>{t('weather.humidity')}</span>
              <Droplets className="h-4 w-4 text-blue-400" />
            </div>
            <div className="text-2xl font-bold text-white">{weather.humidity_pct}%</div>
            <div className="text-xs text-amber-400 mt-1">High fungal risk</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>{t('weather.rainfall')}</span>
              <CloudRain className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold text-white">{weather.rainfall_mm} mm</div>
            <div className="text-xs text-slate-400 mt-1">Light precipitation</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>{t('weather.wind_speed')}</span>
              <Wind className="h-4 w-4 text-teal-400" />
            </div>
            <div className="text-2xl font-bold text-white">{weather.wind_speed_kmh} km/h</div>
            <div className="text-xs text-slate-400 mt-1">Gentle breeze</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>{t('weather.pressure')}</span>
              <Gauge className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold text-white">{weather.pressure_hpa} hPa</div>
            <div className="text-xs text-slate-400 mt-1">Atmospheric pressure</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>{t('weather.uv_index')}</span>
              <Sun className="h-4 w-4 text-yellow-400" />
            </div>
            <div className="text-2xl font-bold text-white">{weather.uv_index}</div>
            <div className="text-xs text-emerald-400 mt-1">Moderate UV exposure</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>{t('weather.cloud_cover')}</span>
              <Cloud className="h-4 w-4 text-slate-400" />
            </div>
            <div className="text-2xl font-bold text-white">{weather.cloud_cover_pct}%</div>
            <div className="text-xs text-slate-400 mt-1">{weather.condition}</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>{t('weather.last_updated')}</span>
              <MapPin className="h-4 w-4 text-rose-400" />
            </div>
            <div className="text-sm font-semibold text-white mt-1">{weather.last_updated}</div>
            <div className="text-xs text-slate-400 mt-1">{weather.city} station</div>
          </div>
        </div>
      )}

      {/* Soil Moisture Gauge & User Reading Entry */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Gauge Card */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Droplets className="h-5 w-5 text-emerald-400" /> {t('soil.title')}
              </h3>
              {soil && (
                <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full">
                  {soil.source}
                </span>
              )}
            </div>

            {soil && (
              <div className="space-y-4">
                <div className="flex items-baseline space-x-4">
                  <span className="text-5xl font-black text-white">{soil.value_pct}%</span>
                  <span className="text-lg font-bold text-amber-400 bg-amber-950/60 px-3 py-1 rounded-lg border border-amber-800/40">
                    {soil.status}
                  </span>
                </div>

                {/* Moisture Gauge Progress Bar */}
                <div className="w-full bg-slate-800 rounded-full h-4 overflow-hidden p-0.5 border border-slate-700">
                  <div
                    className="bg-gradient-to-r from-amber-500 via-emerald-500 to-blue-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, soil.value_pct))}%` }}
                  />
                </div>

                <p className="text-sm text-slate-300 bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                  💡 <span className="font-semibold text-emerald-300">Recommendation:</span> {soil.recommendation}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Manual User Input Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-3">
            {t('soil.update_title')}
          </h3>
          <p className="text-xs text-slate-400 mb-4">Enter a manual tensiometer or sensor soil moisture reading (%):</p>
          <form onSubmit={handleMoistureSubmit} className="space-y-3">
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={customMoistureInput}
              onChange={(e) => setCustomMoistureInput(e.target.value)}
              placeholder={t('soil.enter_placeholder')}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 rounded-lg text-sm transition-colors flex items-center justify-center space-x-2"
            >
              <Send className="h-4 w-4" />
              <span>{t('soil.submit_btn')}</span>
            </button>
          </form>

          {noticeMessage && (
            <div className="mt-3 p-2 bg-slate-800 text-xs text-emerald-400 rounded-lg border border-slate-700 flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 text-emerald-400" />
              <span>{noticeMessage}</span>
            </div>
          )}
        </div>
      </div>

      {/* Weather + Soil Condition Impact Table */}
      {weather && soil && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl overflow-hidden">
          <h3 className="text-lg font-bold text-white mb-4">{t('weather.table_title')}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800 text-xs uppercase text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="py-3 px-4">{t('weather.param')}</th>
                  <th className="py-3 px-4">{t('weather.value')}</th>
                  <th className="py-3 px-4">{t('weather.status')}</th>
                  <th className="py-3 px-4">{t('weather.impact')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('weather.temperature')}</td>
                  <td className="py-3 px-4 font-bold text-amber-400">{weather.temperature_c}°C</td>
                  <td className="py-3 px-4"><span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 text-xs rounded-full border border-emerald-800">Suitable</span></td>
                  <td className="py-3 px-4 text-slate-300">Good vegetative growing range</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('weather.humidity')}</td>
                  <td className="py-3 px-4 font-bold text-blue-400">{weather.humidity_pct}%</td>
                  <td className="py-3 px-4"><span className="px-2 py-0.5 bg-amber-950 text-amber-400 text-xs rounded-full border border-amber-800">High Risk</span></td>
                  <td className="py-3 px-4 text-slate-300">Monitor fungal foliar spore germination</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('weather.rainfall')}</td>
                  <td className="py-3 px-4 font-bold text-cyan-400">{weather.rainfall_mm} mm</td>
                  <td className="py-3 px-4"><span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 text-xs rounded-full border border-emerald-800">Light</span></td>
                  <td className="py-3 px-4 text-slate-300">Provides beneficial surface soil moisture</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('soil.reading')}</td>
                  <td className="py-3 px-4 font-bold text-emerald-400">{soil.value_pct}%</td>
                  <td className="py-3 px-4"><span className="px-2 py-0.5 bg-amber-950 text-amber-400 text-xs rounded-full border border-amber-800">{soil.status}</span></td>
                  <td className="py-3 px-4 text-slate-300">{soil.recommendation}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('weather.wind_speed')}</td>
                  <td className="py-3 px-4 font-bold text-teal-400">{weather.wind_speed_kmh} km/h</td>
                  <td className="py-3 px-4"><span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 text-xs rounded-full border border-emerald-800">Normal</span></td>
                  <td className="py-3 px-4 text-slate-300">Suitable for spraying; minimal drift</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('weather.uv_index')}</td>
                  <td className="py-3 px-4 font-bold text-yellow-400">{weather.uv_index}</td>
                  <td className="py-3 px-4"><span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 text-xs rounded-full border border-emerald-800">Moderate</span></td>
                  <td className="py-3 px-4 text-slate-300">Monitor crop transpiration and heat stress</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
