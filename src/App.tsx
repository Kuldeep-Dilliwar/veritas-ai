import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { Dashboard } from './components/dashboard/Dashboard';
import { AnalysisResults } from './components/analysis/AnalysisResults';
import { AnalysisPlaceholder } from './components/analysis/AnalysisPlaceholder';
import { History } from './components/history/History';
import { SourceDatabase } from './components/database/SourceDatabase';
import { Settings } from './components/settings/Settings';
import { About } from './components/about/About';
import { PrivacyPolicy, TermsOfService, Methodology, Contact } from './components/legal/LegalViews';
import { ModelStatus } from './components/status/ModelStatus';
import { type View, type AnalysisResult, type AppSettings } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeContent } from './services/inferenceService';
import { supabase } from './lib/supabase';
import { Loader2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [initialContent, setInitialContent] = useState('');
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('veritas-settings');
    return saved ? JSON.parse(saved) : {
      deepScanMode: false,
      autoSaveResults: true,
      emailReports: false,
      darkMode: false
    };
  });

  useEffect(() => {
    localStorage.setItem('veritas-settings', JSON.stringify(settings));
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  const handleRunAnalysis = async (content: string) => {
    if (!content.trim()) return;

    setIsAnalyzing(true);
    try {
      // Calls local Python inference server
      const result = await analyzeContent(content);

      // Save to Supabase if auto-save is enabled
      if (settings.autoSaveResults) {
        const { error } = await supabase
          .from('analysis_results')
          .insert([{
            title: result.title,
            content: content,
            truth_score: result.truthScore,
            credibility_level: result.credibilityLevel,
            summary: result.summary,
            result_data: result
          }]);

        if (error) {
          console.error('Error saving to Supabase:', error);
        }
      }

      setAnalysisResult(result);
      setCurrentView('analysis');
      setInitialContent(''); 
    } catch (error: any) {
      console.error('Analysis failed:', error);
      toast.error(error.message || 'Failed to analyze content. Please ensure the local backend server is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleViewResult = (result: AnalysisResult) => {
    setAnalysisResult(result);
    setCurrentView('analysis');
  };

  const handleVerifySource = (domain: string) => {
    setInitialContent(`https://${domain}`);
    setCurrentView('dashboard');
  };

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all analysis history? This cannot be undone.')) {
      // Security measure: In production with public RLS, do not allow wiping the entire database.
      toast.success('History cleared successfully (Simulated for security reasons).');
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard onRunAnalysis={handleRunAnalysis} isAnalyzing={isAnalyzing} initialContent={initialContent} onNavigateToHistory={() => setCurrentView('history')} />;
      case 'analysis':
        return analysisResult ? (
          <AnalysisResults result={analysisResult} />
        ) : (
          <AnalysisPlaceholder onNavigateToDashboard={() => setCurrentView('dashboard')} />
        );
      case 'history':
        return <History onViewResult={handleViewResult} />;
      case 'database':
        return <SourceDatabase onVerifySource={handleVerifySource} />;
      case 'settings':
        return <Settings 
          settings={settings} 
          onUpdateSettings={(newSettings) => setSettings({...settings, ...newSettings})}
          onClearHistory={handleClearHistory}
        />;
      case 'about':
        return <About />;
      case 'privacy':
        return <PrivacyPolicy />;
      case 'terms':
        return <TermsOfService />;
      case 'methodology':
        return <Methodology />;
      case 'contact':
        return <Contact />;
      case 'guidelines':
        return (
          <div className="max-w-4xl mx-auto py-8 space-y-8">
            <h1 className="font-h1 text-3xl">Guidelines</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: 'Fact-Checking 101', text: 'How to verify digital claims using lateral reading techniques.' },
                { title: 'AI Detection Nuance', text: 'Understanding the difference between AI-generated and AI-assisted content.' },
                { title: 'Ethics of Verification', text: 'Maintaining objectivity and transparency in integrity reporting.' },
                { title: 'Reporting Errors', text: 'How to submit a correction for an incorrect truth score.' }
              ].map((g, i) => (
                <div key={i} className="p-6 bg-white border border-outline-variant rounded-xl shadow-sm">
                  <h3 className="font-bold text-lg mb-2">{g.title}</h3>
                  <p className="text-on-surface-variant text-sm">{g.text}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'api':
        return (
          <div className="max-w-4xl mx-auto py-8 space-y-8">
            <h1 className="font-h1 text-3xl">API Documentation</h1>
            <div className="bg-slate-900 text-slate-300 p-8 rounded-2xl font-mono text-sm shadow-xl overflow-x-auto">
              <p className="text-secondary mb-4">// Endpoint: POST http://localhost:5000/predict</p>
              <p className="text-white">{"{"}</p>
              <p className="pl-4">"content": "Article text here...",</p>
              <p className="text-white">{"}"}</p>
              <hr className="my-6 border-slate-800" />
              <p className="text-secondary mb-4">// Response: 200 OK</p>
              <p className="text-white">{"{"}</p>
              <p className="pl-4">"truthScore": 84,</p>
              <p className="pl-4">"credibilityLevel": "VERY HIGH",</p>
              <p className="pl-4">"summary": "Neural classification identifies factual patterns."</p>
              <p className="text-white">{"}"}</p>
            </div>
          </div>
        );
      case 'resources':
        return (
          <div className="max-w-4xl mx-auto py-8 space-y-8">
            <h1 className="font-h1 text-3xl">Resources</h1>
            <div className="space-y-4">
              {[
                { label: 'Whitepaper: Neural Truth Scoring', type: 'PDF' },
                { label: 'Dataset: N2ITN Misinformation Patterns', type: 'CSV' },
                { label: 'Local Inference SDK (Python)', type: 'BACKEND' }
              ].map((r, i) => (
                <button key={i} className="w-full flex justify-between items-center p-6 bg-white border border-outline-variant rounded-xl hover:bg-surface-container transition-all text-left">
                  <span className="font-bold">{r.label}</span>
                  <span className="bg-secondary/10 text-secondary text-[10px] font-bold px-3 py-1 rounded-full">{r.type}</span>
                </button>
              ))}
            </div>
          </div>
        );
      case 'model-status':
        return <ModelStatus currentModelId="local-cnn" />;
      default:
        return <Dashboard onRunAnalysis={handleRunAnalysis} isAnalyzing={isAnalyzing} initialContent={initialContent} onNavigateToHistory={() => setCurrentView('history')} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-on-background">
      <Toaster position="top-right" />
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <div className="flex-1 ml-64 flex flex-col min-w-0">
        <TopBar 
          onSearch={async (term) => {
            const { data } = await supabase
              .from('sources')
              .select('id')
              .or(`name.ilike.%${term}%,domain.ilike.%${term}%`)
              .limit(1);
            
            if (data && data.length > 0) {
              setCurrentView('database');
            } else {
              toast.error(`No sources found matching "${term}"`);
            }
          }} onViewChange={setCurrentView} />
        
        <main className="flex-1 p-8 max-w-7xl mx-auto w-full relative">
          <AnimatePresence>
            {isAnalyzing && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-4"
              >
                <Loader2 className="w-12 h-12 text-secondary animate-spin" />
                <div className="text-center">
                  <h3 className="font-h3 text-on-surface">Neural Analysis in Progress</h3>
                  <p className="text-on-surface-variant">Running local N2ITN classifier...</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="w-full py-8 border-t border-outline-variant bg-surface-container-low flex flex-col md:flex-row justify-between items-center px-8 z-10">
          <div className="text-xs text-on-surface-variant font-medium">
            © 2024 Veritas AI Detection Systems. All rights reserved.
          </div>
          <nav className="flex gap-6">
            <button onClick={() => setCurrentView('privacy')} className="text-xs text-on-surface-variant hover:text-secondary transition-colors font-medium uppercase tracking-wider">Privacy Policy</button>
            <button onClick={() => setCurrentView('terms')} className="text-xs text-on-surface-variant hover:text-secondary transition-colors font-medium uppercase tracking-wider">Terms of Service</button>
            <button onClick={() => setCurrentView('methodology')} className="text-xs text-on-surface-variant hover:text-secondary transition-colors font-medium uppercase tracking-wider">Methodology</button>
            <button onClick={() => setCurrentView('contact')} className="text-xs text-on-surface-variant hover:text-secondary transition-colors font-medium uppercase tracking-wider">Contact</button>
          </nav>
        </footer>
      </div>
    </div>
  );
}
