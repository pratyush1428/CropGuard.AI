import React from 'react';
import { Leaf, SunMedium, Sprout, History, Bell, Settings, Calculator, Cpu, TrendingUp, AlertTriangle, ShieldCheck, UserCheck } from 'lucide-react';
import { Language, t } from '../i18n';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  isConnected: boolean;
  userRole?: 'farmer' | 'officer';
  onRoleToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  language,
  onLanguageChange,
  isConnected,
  userRole = 'farmer',
  onRoleToggle,
}) => {
  const handleLangSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value as Language;
    onLanguageChange(newLang);
  };

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: Leaf },
    { id: 'analyze', label: t('nav.analyze'), icon: Leaf },
    { id: 'weather-soil', label: t('nav.weather_soil'), icon: SunMedium },
    { id: 'suitable-crops', label: t('nav.suitable_crops'), icon: Sprout },
    { id: 'treatment-planner', label: t('nav.treatment_planner'), icon: Calculator },
    { id: 'iot', label: t('nav.iot'), icon: Cpu },
    { id: 'timeline', label: t('nav.timeline'), icon: TrendingUp },
    { id: 'early-warning', label: t('nav.early_warning'), icon: AlertTriangle },
    { id: 'admin', label: t('nav.admin'), icon: ShieldCheck },
    { id: 'history', label: t('nav.history'), icon: History },
    { id: 'alerts', label: t('nav.alerts'), icon: Bell },
    { id: 'settings', label: t('nav.settings'), icon: Settings },
  ];

  return (
    <header className="bg-slate-900 border-b border-emerald-900/40 text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo Branding - Fixed shrink-0 and whitespace-nowrap to align title & tagline perfectly */}
          <div className="flex items-center space-x-2.5 cursor-pointer shrink-0" onClick={() => onTabChange('dashboard')}>
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 p-2 rounded-xl text-white shadow-lg shadow-emerald-900/30 flex-shrink-0">
              <Leaf className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="font-black text-lg sm:text-xl tracking-tight whitespace-nowrap leading-none bg-gradient-to-r from-emerald-400 via-green-300 to-emerald-200 bg-clip-text text-transparent">
                CropGuard AI
              </h1>
              <p className="text-[10px] sm:text-xs text-emerald-400/90 font-medium whitespace-nowrap leading-tight mt-0.5">
                "See the Disease. Save the Crop."
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden xl:flex items-center space-x-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Controls: Connection Pill, Role Toggle & Language Switcher */}
          <div className="flex items-center space-x-2 shrink-0">
            {/* Role Switcher Pill */}
            {onRoleToggle && (
              <button
                onClick={onRoleToggle}
                className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap ${
                  userRole === 'officer'
                    ? 'bg-indigo-950/80 text-indigo-300 border-indigo-500/50 hover:bg-indigo-900'
                    : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 hover:bg-emerald-900'
                }`}
                title="Switch between Farmer View and Officer Admin View"
              >
                <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden sm:inline">{userRole === 'officer' ? t('app.role_officer') : t('app.role_farmer')}</span>
                <span className="sm:hidden">{userRole === 'officer' ? 'Officer' : 'Farmer'}</span>
              </button>
            )}

            {/* Connection Status Pill */}
            <div
              className={`hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${
                isConnected
                  ? 'bg-emerald-950/60 text-emerald-400 border-emerald-600/50'
                  : 'bg-amber-950/60 text-amber-400 border-amber-600/50'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>{isConnected ? t('app.connected') : t('app.offline_demo')}</span>
            </div>

            {/* Language Selector */}
            <div className="relative shrink-0">
              <select
                value={language}
                onChange={handleLangSelect}
                className="bg-slate-800 text-slate-200 border border-slate-700 rounded-lg px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="en">🇬🇧 EN</option>
                <option value="ta">🇮🇳 தமிழ்</option>
                <option value="te">🇮🇳 తెలుగు</option>
              </select>
            </div>
          </div>
        </div>

        {/* Secondary / Mobile Navigation Bar */}
        <div className="flex xl:hidden items-center space-x-1.5 py-2 overflow-x-auto border-t border-slate-800/80 text-xs scrollbar-none">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`px-3 py-1 rounded-md whitespace-nowrap transition-colors ${
                currentTab === item.id
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
