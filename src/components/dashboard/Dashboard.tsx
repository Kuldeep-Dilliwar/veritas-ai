import React, { useState, useEffect } from 'react';
import { ArrowRight, TrendingUp, AlertTriangle, CheckCircle, User, Link as LinkIcon, Upload } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'motion/react';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

const chartData = [
  { value: 30 },
  { value: 50 },
  { value: 20 },
  { value: 70 },
  { value: 40 },
  { value: 90 },
];

interface DashboardProps {
  onRunAnalysis: (content: string) => void;
  isAnalyzing: boolean;
  initialContent?: string;
  onNavigateToHistory: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onRunAnalysis, isAnalyzing, initialContent, onNavigateToHistory }) => {
  const [inputText, setInputText] = useState(initialContent || '');
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [chartData, setChartData] = useState<{name: string, value: number}[]>([]);
  const [stats, setStats] = useState({
    scanCount: 0,
    activeThreats: 0,
    verifiedSources: 0,
    threatChange: "+0%",
    sourceChange: "+0%"
  });

  useEffect(() => {
    if (initialContent) {
      setInputText(initialContent);
    }
  }, [initialContent]);

  useEffect(() => {
    const fetchStats = async () => {
      // Fetch analysis results for stats and chart
      const { data: analyses, error: analysisError } = await supabase
        .from('analysis_results')
        .select('created_at, truth_score');
      
      const { count: verifiedCount } = await supabase
        .from('sources')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'VERIFIED');

      if (!analysisError && analyses) {
        const total = analyses.length;
        const threats = analyses.filter(a => a.truth_score < 40).length;
        
        // Group by day for chart (last 7 days)
        const last7Days = [...Array(7)].map((_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return d.toISOString().split('T')[0];
        });

        const grouped = last7Days.map(date => ({
          name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
          value: analyses.filter(a => a.created_at.startsWith(date)).length
        }));

        setChartData(grouped);
        setStats({
          scanCount: total,
          activeThreats: threats,
          verifiedSources: verifiedCount || 0,
          threatChange: total > 0 ? `+${Math.round((threats / total) * 100)}%` : "+0%",
          sourceChange: "+0%"
        });
      }
    };
    fetchStats();
  }, []);

  const handleExtractUrl = () => {
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const match = inputText.match(urlPattern);
    if (match) {
      setInputText(match[0]);
    } else {
      toast.error('No URL found in text.');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === 'string') {
        setInputText(text);
      }
    };
    reader.readAsText(file);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-8"
    >
      {/* Hero Section */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 shadow-sm">
        <div className="max-w-3xl mx-auto text-center mb-10">
          <h2 className="font-h2 text-on-surface mb-3">Analyze Content Integrity</h2>
          <p className="text-on-surface-variant text-lg">
            Paste a URL, news excerpt, or social media post below for immediate AI verification against our global fact-checking database.
          </p>
        </div>

        <div className="max-w-4xl mx-auto group">
          <div className="relative bg-surface-container-lowest border-2 border-surface-dim rounded-xl shadow-sm focus-within:border-secondary focus-within:ring-4 focus-within:ring-secondary/10 transition-all flex flex-col">
            <textarea 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full bg-transparent border-none resize-none p-6 text-body-md min-h-[160px] focus:ring-0 text-on-surface placeholder:text-on-surface-variant/50" 
              placeholder="Paste news URL or text block here..."
            />
            <div className="px-6 py-4 border-t border-surface-dim flex justify-between items-center bg-surface-container/30 rounded-b-[10px]">
              <div className="flex gap-4">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".txt,.md,.json,.html"
                  onChange={handleFileUpload}
                />
                <button 
                  onClick={handleExtractUrl}
                  className="flex items-center gap-2 text-on-surface-variant hover:text-secondary text-sm font-medium transition-colors"
                >
                  <LinkIcon className="w-5 h-5" />
                  <span>Extract URL</span>
                </button>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 text-on-surface-variant hover:text-secondary text-sm font-medium transition-colors"
                >
                  <Upload className="w-5 h-5" />
                  <span>Upload Document</span>
                </button>
              </div>
              <button 
                onClick={() => onRunAnalysis(inputText)}
                disabled={isAnalyzing || !inputText.trim()}
                className="bg-secondary text-on-secondary px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-secondary-container transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? 'Analyzing...' : 'Run Analysis'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-h3 text-on-surface">System Overview</h3>
          <button 
            onClick={onNavigateToHistory}
            className="font-label-caps text-secondary flex items-center gap-1 hover:text-secondary-container transition-colors"
          >
            View Full Report
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-error-container text-error flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <span className="font-label-caps text-on-surface-variant">Active Threats</span>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-h1 text-on-surface">{stats.activeThreats.toLocaleString()}</span>
                <span className="font-data-mono text-error flex items-center gap-0.5 text-xs">
                  <TrendingUp className="w-3 h-3" /> {stats.threatChange}
                </span>
              </div>
              <p className="text-sm text-on-surface-variant mt-1">Flagged narratives globally (24h)</p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-trust-high-container text-trust-high flex items-center justify-center">
                <CheckCircle className="w-4 h-4" />
              </div>
              <span className="font-label-caps text-on-surface-variant">Sources Verified</span>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-h1 text-on-surface">{(stats.verifiedSources / 1000).toFixed(1)}K</span>
                <span className="font-data-mono text-secondary flex items-center gap-0.5 text-xs">
                  <TrendingUp className="w-3 h-3" /> {stats.sourceChange}
                </span>
              </div>
              <p className="text-sm text-on-surface-variant mt-1">Articles processed this week</p>
            </div>
          </div>

          {/* Card 3 - Recharts */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-primary-container text-secondary flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <span className="font-label-caps text-on-surface-variant">Your Scans</span>
            </div>
            <div>
              <div className="flex items-baseline gap-2 mb-3">
                <span className="font-h2 text-on-surface">{stats.scanCount}</span>
                <span className="text-sm text-on-surface-variant ml-2">total analyses</span>
              </div>
              <div className="w-full">
                <ResponsiveContainer width="100%" height={48} minWidth={0}>
                  <BarChart data={chartData}>
                    <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                      {chartData.map((_, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={index === chartData.length - 1 ? '#0051d5' : '#cbdbf5'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-between mt-1">
                <span className="font-data-mono text-[10px] text-outline">{chartData[0]?.name || '...'}</span>
                <span className="font-data-mono text-[10px] text-outline">Today</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
};
