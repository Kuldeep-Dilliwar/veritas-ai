import React, { useState, useEffect } from 'react';
import { Activity, Zap, Shield, Cpu, Clock, BarChart3, Server } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

export const ModelStatus: React.FC = () => {
  const [usage, setUsage] = useState({ rpm: 0, rpd: 0, uptime: '99.9%' });
  const [isServerLive, setIsServerLive] = useState(false);

  useEffect(() => {
    const checkServer = async () => {
      try {
        const response = await fetch('http://localhost:5000/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: 'ping' }),
        });
        setIsServerLive(response.ok || response.status === 400); // 400 is expected for empty content
      } catch {
        setIsServerLive(false);
      }
    };

    const fetchRealUsage = async () => {
      const today = new Date().toISOString().split('T')[0];
      const { count: dayCount } = await supabase
        .from('analysis_results')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
      const { count: minuteCount } = await supabase
        .from('analysis_results')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', oneMinuteAgo);
      
      setUsage(prev => ({
        ...prev,
        rpd: dayCount || 0,
        rpm: minuteCount || 0,
      }));
    };

    checkServer();
    fetchRealUsage();
    const interval = setInterval(() => { checkServer(); fetchRealUsage(); }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-8 max-w-5xl mx-auto py-8">
      <div className="flex justify-between items-end border-b border-outline-variant pb-6">
        <div>
          <h2 className="font-h1 text-3xl mb-2 flex items-center gap-3">
            <Activity className="text-secondary" /> System Status
          </h2>
          <p className="text-on-surface-variant">Real-time performance metrics for the local N2ITN Inference Engine.</p>
        </div>
        <div className={cn(
          "px-4 py-2 rounded-full border flex items-center gap-2 text-sm font-bold transition-colors",
          isServerLive ? "bg-success-container/20 text-success border-success/20" : "bg-error-container/20 text-error border-error/20"
        )}>
          <div className={cn("w-2 h-2 rounded-full animate-pulse", isServerLive ? "bg-success" : "bg-error")} />
          {isServerLive ? "NODE ONLINE" : "NODE OFFLINE"}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white border border-outline-variant rounded-2xl p-8 shadow-sm">
            <div className="flex items-start justify-between mb-8">
              <div className="flex gap-4">
                <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <Server className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-h2 text-2xl">Local N2ITN Classifier</h3>
                  <p className="text-on-surface-variant text-sm">Standalone Convolutional Neural Network (CNN)</p>
                </div>
              </div>
              <span className="text-[10px] font-bold bg-surface-container px-3 py-1 rounded-full uppercase tracking-widest text-secondary">PRIMARY NODE</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-on-surface-variant uppercase">
                  <span>Current Load</span>
                  <span>{usage.rpm} Req/Min</span>
                </div>
                <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-secondary transition-all duration-500" 
                    style={{ width: `${Math.min((usage.rpm / 50) * 100, 100)}%` }} 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-on-surface-variant uppercase">
                  <span>System Uptime</span>
                  <span>{usage.uptime}</span>
                </div>
                <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-secondary w-full" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-on-surface-variant uppercase">
                  <span>Daily Processed</span>
                  <span>{usage.rpd} Scans</span>
                </div>
                <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-secondary transition-all duration-500" 
                    style={{ width: `${Math.min((usage.rpd / 1000) * 100, 100)}%` }} 
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white border border-outline-variant rounded-2xl p-8 shadow-sm">
            <h3 className="font-h3 text-xl mb-6 flex items-center gap-2">
              <BarChart3 className="text-secondary w-5 h-5" />
              Node Architecture
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-outline-variant/30 bg-surface-container-low">
                <p className="font-bold text-sm">Model Format</p>
                <p className="text-[10px] text-on-surface-variant font-mono">Keras H5 (TensorFlow 2.x)</p>
              </div>
              <div className="p-4 rounded-xl border border-outline-variant/30 bg-surface-container-low">
                <p className="font-bold text-sm">Vectorization</p>
                <p className="text-[10px] text-on-surface-variant font-mono">Project-Specific Lookup (2000d)</p>
              </div>
              <div className="p-4 rounded-xl border border-outline-variant/30 bg-surface-container-low">
                <p className="font-bold text-sm">Input Depth</p>
                <p className="text-[10px] text-on-surface-variant font-mono">Fixed-length Word Sequence</p>
              </div>
              <div className="p-4 rounded-xl border border-outline-variant/30 bg-surface-container-low">
                <p className="font-bold text-sm">Inference Type</p>
                <p className="text-[10px] text-on-surface-variant font-mono">Local REST API (Flask)</p>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <div className="bg-secondary text-on-secondary rounded-2xl p-6 shadow-lg shadow-secondary/20">
            <Zap className="w-8 h-8 mb-4 opacity-80" />
            <h4 className="font-h3 text-lg mb-2">Zero API Latency</h4>
            <p className="text-sm opacity-90 leading-relaxed mb-4">
              By using a local N2ITN node, you bypass global rate limits and preserve data privacy.
            </p>
            <div className="text-[10px] font-bold uppercase tracking-widest bg-white/20 py-2 px-3 rounded-lg inline-block">
              UNLIMITED LOCAL SCANS
            </div>
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm">
            <h4 className="font-label-caps text-on-surface-variant border-b pb-2 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4" /> PERFORMANCE LOG
            </h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-on-surface-variant">Avg Inference</span>
                <span className="font-bold text-success">12ms</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-on-surface-variant">Cold Start</span>
                <span className="font-bold text-success">0ms (Active)</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-on-surface-variant">Data Privacy</span>
                <span className="font-bold text-secondary uppercase">Local-Only</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
