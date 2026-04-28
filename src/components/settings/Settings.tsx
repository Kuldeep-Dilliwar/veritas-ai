import React from 'react';
import { Bell, Shield, Eye, Database, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { type AppSettings } from '../../types';
import { cn } from '../../lib/utils';
import toast from 'react-hot-toast';

interface SettingsProps {
  settings: AppSettings;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onClearHistory: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onUpdateSettings, onClearHistory }) => {
  const toggleSetting = (key: keyof AppSettings) => {
    onUpdateSettings({ [key]: !settings[key] });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-8 max-w-4xl mx-auto py-8"
    >
      <div>
        <h2 className="font-h1 text-3xl text-on-background mb-1">Settings</h2>
        <p className="text-on-surface-variant">Configure your Veritas AI preferences and system behavior.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Analysis Preferences */}
        <section className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm">
          <h3 className="font-h3 text-lg mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-secondary" />
            Analysis Preferences
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between group cursor-pointer" onClick={() => toggleSetting('deepScanMode')}>
              <div className="flex-1">
                <p className="text-sm font-bold group-hover:text-secondary transition-colors">Deep Scan Mode</p>
                <p className="text-xs text-on-surface-variant">Use more tokens for higher accuracy and detailed cross-referencing</p>
              </div>
              <button 
                className={cn(
                  "w-12 h-6 rounded-full relative transition-colors duration-200 outline-none focus:ring-2 focus:ring-secondary/20",
                  settings.deepScanMode ? "bg-secondary" : "bg-surface-variant"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 shadow-sm",
                  settings.deepScanMode ? "left-7" : "left-1"
                )} />
              </button>
            </div>

            <div className="flex items-center justify-between group cursor-pointer" onClick={() => toggleSetting('autoSaveResults')}>
              <div className="flex-1">
                <p className="text-sm font-bold group-hover:text-secondary transition-colors">Auto-save results</p>
                <p className="text-xs text-on-surface-variant">Automatically save every analysis to your global history</p>
              </div>
              <button 
                className={cn(
                  "w-12 h-6 rounded-full relative transition-colors duration-200 outline-none focus:ring-2 focus:ring-secondary/20",
                  settings.autoSaveResults ? "bg-secondary" : "bg-surface-variant"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 shadow-sm",
                  settings.autoSaveResults ? "left-7" : "left-1"
                )} />
              </button>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm">
          <h3 className="font-h3 text-lg mb-6 flex items-center gap-2">
            <Bell className="w-5 h-5 text-secondary" />
            Communication
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between group cursor-pointer" onClick={() => toggleSetting('emailReports')}>
              <div className="flex-1">
                <p className="text-sm font-bold group-hover:text-secondary transition-colors">Email Reports</p>
                <p className="text-xs text-on-surface-variant">Receive a weekly summary of your scanned content integrity</p>
              </div>
              <button 
                className={cn(
                  "w-12 h-6 rounded-full relative transition-colors duration-200 outline-none focus:ring-2 focus:ring-secondary/20",
                  settings.emailReports ? "bg-secondary" : "bg-surface-variant"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 shadow-sm",
                  settings.emailReports ? "left-7" : "left-1"
                )} />
              </button>
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm">
          <h3 className="font-h3 text-lg mb-6 flex items-center gap-2">
            <Eye className="w-5 h-5 text-secondary" />
            Interface
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between group cursor-pointer" onClick={() => toggleSetting('darkMode')}>
              <div className="flex-1">
                <p className="text-sm font-bold group-hover:text-secondary transition-colors">Dark Theme</p>
                <p className="text-xs text-on-surface-variant">Switch to a high-contrast dark interface for better low-light usage</p>
              </div>
              <button 
                className={cn(
                  "w-12 h-6 rounded-full relative transition-colors duration-200 outline-none focus:ring-2 focus:ring-secondary/20",
                  settings.darkMode ? "bg-secondary" : "bg-surface-variant"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 shadow-sm",
                  settings.darkMode ? "left-7" : "left-1"
                )} />
              </button>
            </div>
          </div>
        </section>

        {/* Data Management */}
        <section className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm">
          <h3 className="font-h3 text-lg mb-6 flex items-center gap-2">
            <Database className="w-5 h-5 text-secondary" />
            Data Management
          </h3>
          <div className="space-y-4">
            <button
              onClick={() => toast.success('Exporting history as CSV...')}
              className="w-full text-left px-4 py-3 text-sm font-bold border border-outline-variant rounded-xl hover:bg-surface-container transition-all flex items-center justify-between group"
            >              Export Global History
              <span className="text-[10px] bg-secondary/10 text-secondary px-2 py-0.5 rounded uppercase group-hover:bg-secondary group-hover:text-white transition-colors">CSV</span>
            </button>
            <button 
              onClick={onClearHistory}
              className="w-full text-left px-4 py-3 text-sm font-bold border border-error/20 text-error rounded-xl hover:bg-error-container/10 transition-all"
            >
              Purge All Analysis History
            </button>
          </div>
        </section>
      </div>

      <div className="mt-4 p-4 bg-secondary/5 border border-secondary/10 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center">
            <Check className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-secondary">Settings are automatically synchronized with your local vault.</p>
        </div>
        <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">v1.0.4-stable</p>
      </div>
    </motion.div>
  );
};
