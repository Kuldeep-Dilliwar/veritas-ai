import React from 'react';
import { Search, Bell, UserCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface TopBarProps {
  onSearch: (term: string) => void;
  onViewChange: (view: any) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onSearch, onViewChange }) => {
  const [searchTerm, setSearchTerm] = React.useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSearch(searchTerm);
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant flex justify-between items-center w-full px-8 h-16">
      <div className="flex items-center gap-6">
        <form onSubmit={handleSearchSubmit} className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
          <input 
            className="w-full pl-10 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition-all" 
            placeholder="Search database..." 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-low border border-outline-variant rounded-lg text-[10px] font-bold tracking-widest text-on-surface-variant uppercase">
          <div className="w-1.5 h-1.5 rounded-full bg-trust-high animate-pulse" />
          Local Node: N2ITN-CNN
        </div>
      </div>

      <nav className="flex items-center gap-6">        {[
          { label: 'Guidelines', id: 'guidelines' },
          { label: 'API', id: 'api' },
          { label: 'Resources', id: 'resources' }
        ].map((item) => (
          <button 
            key={item.id} 
            onClick={() => onViewChange(item.id)}
            className="text-sm font-medium text-on-surface-variant hover:text-secondary transition-colors uppercase tracking-wider"
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <button 
          onClick={() => onViewChange('dashboard')}
          className="text-sm font-semibold text-secondary hover:text-secondary-container transition-colors uppercase tracking-widest border border-secondary/20 px-3 py-1.5 rounded-lg hover:bg-secondary/5"
        >
          Check URL
        </button>
        <div className="flex items-center gap-2 text-on-surface-variant">
          <button className="p-2 rounded-full hover:bg-surface-container transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-full hover:bg-surface-container transition-colors">
            <UserCircle className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
};
