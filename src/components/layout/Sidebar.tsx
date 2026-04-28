import React from 'react';
import { 
  BarChart2, 
  LayoutDashboard, 
  History as HistoryIcon, 
  Database, 
  Settings, 
  HelpCircle,
  Plus,
  Shield,
  Activity
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { type View } from '@/src/types';

interface SidebarProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analysis', label: 'Analysis', icon: BarChart2 },
    { id: 'history', label: 'History', icon: HistoryIcon },
    { id: 'database', label: 'Source Database', icon: Database },
    { id: 'model-status', label: 'System Status', icon: Activity },
  ] as const;

  const footerItems = [
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'about', label: 'About Us', icon: Shield },
  ] as const;

  return (
    <nav className="h-screen w-64 border-r fixed left-0 top-0 border-outline-variant bg-surface-container-low flex flex-col py-6 px-4 z-50">
      <div className="mb-8 px-2 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
          <Shield className="w-6 h-6 text-secondary" strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-on-background leading-none font-h">Veritas AI</h1>
          <p className="text-[12px] text-on-surface-variant leading-none mt-1">Information Integrity</p>
        </div>
      </div>

      <button 
        onClick={() => onViewChange('dashboard')}
        className="w-full bg-secondary text-on-secondary rounded-lg py-3 px-4 text-sm font-medium mb-8 flex items-center justify-center gap-2 hover:bg-secondary-container transition-colors shadow-sm"
      >
        <Plus className="w-4 h-4" />
        Verify New Source
      </button>

      <div className="flex-1 flex flex-col gap-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium text-left",
              currentView === item.id 
                ? "text-secondary bg-surface-container-highest border-r-4 border-secondary opacity-100" 
                : "text-on-surface-variant hover:text-on-background hover:bg-surface-container transition-colors opacity-80"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-auto pt-6 border-t border-outline-variant flex flex-col gap-1">
        {footerItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-sm font-medium text-left",
              currentView === item.id 
                ? "text-secondary bg-surface-container-highest" 
                : "text-on-surface-variant hover:text-on-background hover:bg-surface-container"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
