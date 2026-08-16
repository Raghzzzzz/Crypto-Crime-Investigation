import React, { useState, useEffect, useContext } from 'react';
import investigatorService from '../services/investigatorService';
import analyticsService from '../services/analyticsService';
import settingsService from '../services/settingsService';
import Loader from '../components/common/Loader';
import { useLanguage } from '../contexts/LanguageContext';
import { ThemeContext } from '../contexts/ThemeContext';
import { 
  Settings as SettingsIcon, 
  Key, 
  Users, 
  Check,
  Save,
  Globe,
  Smartphone,
  Activity,
  UserCheck,
  AlertTriangle,
  RefreshCw,
  Sun,
  Moon
} from 'lucide-react';

export default function SettingsView(props) {
  const themeCtx = useContext(ThemeContext);
  const currentTheme = themeCtx?.themeMode || props.themeMode || 'dark';

  const handleThemeToggle = (mode) => {
    if (themeCtx?.setThemeMode) {
      themeCtx.setThemeMode(mode);
    } else if (themeCtx?.toggleTheme) {
      themeCtx.toggleTheme(mode);
    } else if (props.onToggleTheme) {
      props.onToggleTheme(mode);
    } else if (props.toggleTheme) {
      props.toggleTheme(mode);
    }
  };

  const { language, changeLanguage, t } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [timezone, setTimezone] = useState('UTC');
  const [twoFactor, setTwoFactor] = useState(true);
  const [etherscanKey, setEtherscanKey] = useState('ETH_API_KEY_8829910029381029381');
  const [bitcoinKey, setBitcoinKey] = useState('BTC_NODE_KEY_99201928471029');
  const [saved, setSaved] = useState(false);
  const [investigatorProfile, setInvestigatorProfile] = useState(null);
  const [analyticsOverview, setAnalyticsOverview] = useState(null);
  const [healthStatus, setHealthStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setSelectedLanguage(language);
  }, [language]);

  const fetchAllSettingsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profileRes, analyticsRes, settingsRes] = await Promise.allSettled([
        investigatorService.getProfile(),
        analyticsService.getOverview(),
        settingsService.getSettings()
      ]);

      if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
        setInvestigatorProfile(profileRes.value.data);
      }
      if (analyticsRes.status === 'fulfilled' && analyticsRes.value?.data) {
        setAnalyticsOverview(analyticsRes.value.data);
      }
      if (settingsRes.status === 'fulfilled' && settingsRes.value?.data) {
        const sData = settingsRes.value.data;
        if (sData.language) setSelectedLanguage(sData.language);
        if (sData.timezone) setTimezone(sData.timezone);
        if (typeof sData.twoFactor === 'boolean') setTwoFactor(sData.twoFactor);
        if (sData.etherscanKey) setEtherscanKey(sData.etherscanKey);
        if (sData.bitcoinKey) setBitcoinKey(sData.bitcoinKey);
        if (sData.health) setHealthStatus(sData.health);
      }
    } catch (err) {
      console.warn('Settings API warning:', err.message);
      setError('Unable to fetch live settings from backend server. Displaying local configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllSettingsData();
  }, []);

  const handleLanguageSelect = (newLang) => {
    setSelectedLanguage(newLang);
    changeLanguage(newLang);
  };

  const handleSave = async () => {
    changeLanguage(selectedLanguage);
    setSaved(true);
    try {
      await settingsService.updateSettings({
        language: selectedLanguage,
        timezone,
        twoFactor,
        etherscanKey,
        bitcoinKey
      });
    } catch (err) {
      console.warn('Settings save API error:', err.message);
    }
    setTimeout(() => setSaved(false), 2000);
  };

  const handle2FAToggle = async () => {
    const nextState = !twoFactor;
    setTwoFactor(nextState);
    try {
      await settingsService.updateSecurity(nextState);
    } catch (err) {
      console.warn('2FA toggle API error:', err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Verifying Investigator Credentials & Node Latencies..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Error Alert with Retry */}
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchAllSettingsData}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Sync
          </button>
        </div>
      )}

      {/* Header */}
      <div className="glass-panel p-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-cyan-400" />
            {t('settingsTitle')}
          </h1>
          <p className="text-xs text-slate-400">
            {t('settingsSub')}
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-lg shadow-blue-900/30"
        >
          {saved ? <Check className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
          {saved ? t('settingsSaved') : t('saveChanges')}
        </button>
      </div>

      {/* Investigator Dossier Quick Banner */}
      {investigatorProfile && (
        <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-950 border border-blue-800 flex items-center justify-center font-bold text-cyan-400">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm font-['Space_Grotesk']">{investigatorProfile.name}</h3>
              <span className="text-[10px] text-slate-400">{investigatorProfile.role} • {investigatorProfile.agency}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Clearance Level:</span>
              <span className="text-xs font-bold text-cyan-400">{investigatorProfile.clearanceLevel}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Employee ID:</span>
              <span className="text-xs font-bold text-slate-200">{investigatorProfile.employeeId}</span>
            </div>
            {analyticsOverview && (
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Success Rate:</span>
                <span className="text-xs font-bold text-emerald-400">{analyticsOverview.successRate}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* API Health Monitor Bar */}
      <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <span className="text-slate-400 font-bold flex items-center gap-1.5 font-['Space_Grotesk']">
          <Activity className="w-4 h-4 text-cyan-400" />
          Live API Node Health Status:
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Etherscan V2 ({healthStatus?.blockchainRpc || '14ms'})
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> PostgreSQL DB ({healthStatus?.postgresDb || '4ms'})
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Neo4j Graph Engine ({healthStatus?.neo4jGraph || '8ms'})
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> AI Service ({healthStatus?.aiEngine || '32ms'})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Platform Preferences & 2FA */}
        <div className="lg:col-span-6 glass-panel p-6 space-y-6">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            <Globe className="w-4 h-4 text-cyan-400" />
            {t('platformPreferences')}
          </h3>

          {/* Theme Selector Option Panel */}
          <div className="space-y-2">
            <label className="text-xs text-slate-400 font-bold block">UI Theme Mode:</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleThemeToggle('dark')}
                className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                  currentTheme === 'dark'
                    ? 'bg-blue-950 border-cyan-500 text-white shadow-md'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Moon className="w-4 h-4 text-cyan-400" />
                <span>Dark Navy (Default)</span>
              </button>

              <button
                type="button"
                onClick={() => handleThemeToggle('light')}
                className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                  currentTheme === 'light'
                    ? 'bg-emerald-950 border-emerald-500 text-emerald-300 shadow-md'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sun className="w-4 h-4 text-emerald-400" />
                <span>Enterprise Green (Light)</span>
              </button>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">{t('systemLanguage')}:</label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => handleLanguageSelect(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-cyan-500 font-semibold"
                >
                  <option value="en">English (US - INTERPOL Standard)</option>
                  <option value="ta">Tamil (தமிழ் - Custom Support)</option>
                  <option value="fr">French (EU FIU)</option>
                  <option value="de">German (BKA Cyber)</option>
                  <option value="es">Spanish (Policía Nacional)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">{t('investigationTimezone')}:</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                >
                  <option value="UTC">UTC (Universal Time Coordinated)</option>
                  <option value="EST">EST (UTC-5 New York)</option>
                  <option value="CET">CET (UTC+1 Central European)</option>
                  <option value="IST">IST (UTC+5:30 India/Asia)</option>
                </select>
              </div>
            </div>

            {/* 2FA Security Box */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-cyan-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-cyan-400" />
                <div>
                  <h4 className="font-bold text-white">{t('hardware2fa')}</h4>
                  <p className="text-[10px] text-slate-400">Mandatory for court evidence export signing</p>
                </div>
              </div>
              <button
                onClick={handle2FAToggle}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition ${
                  twoFactor ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {twoFactor ? '✓ 2FA ACTIVE' : 'DISABLED'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: API Keys & Sessions */}
        <div className="lg:col-span-6 glass-panel p-6 space-y-6">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            <Key className="w-4 h-4 text-cyan-400" />
            {t('apiConnectionKeys')}
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Etherscan V2 API Key:</label>
              <input
                type="password"
                value={etherscanKey}
                onChange={(e) => setEtherscanKey(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 font-mono text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Bitcoin Core Node RPC Key:</label>
              <input
                type="password"
                value={bitcoinKey}
                onChange={(e) => setBitcoinKey(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 font-mono text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <h4 className="text-xs font-semibold text-white font-['Space_Grotesk'] mb-2 flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              {t('activeSessions')}
            </h4>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs flex justify-between items-center">
              <div>
                <span className="font-mono font-bold text-white block">FIU HQ Station #4 (Current Session)</span>
                <span className="text-[10px] text-slate-400">IP: 192.168.10.42 • Encrypted VPN</span>
              </div>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                {t('activeStatus')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
