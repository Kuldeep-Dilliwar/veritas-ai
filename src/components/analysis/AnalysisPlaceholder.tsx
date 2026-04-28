import React from 'react';
import { BarChart2, Search, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface AnalysisPlaceholderProps {
  onNavigateToDashboard: () => void;
}

export const AnalysisPlaceholder: React.FC<AnalysisPlaceholderProps> = ({ onNavigateToDashboard }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center text-outline mb-6">
        <BarChart2 className="w-10 h-10" />
      </div>
      <h2 className="font-h2 text-2xl mb-2">No Active Analysis</h2>
      <p className="text-on-surface-variant max-w-md mb-8">
        Run a new scan from the dashboard to see detailed credibility metrics, bias analysis, and claim verification here.
      </p>
      <button 
        onClick={onNavigateToDashboard}
        className="bg-secondary text-on-secondary px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-secondary-container transition-colors shadow-sm"
      >
        Go to Dashboard
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
