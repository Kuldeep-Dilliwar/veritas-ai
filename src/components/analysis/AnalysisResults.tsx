import React from 'react';
import { 
  ShieldCheck, 
  Share2, 
  Download, 
  ExternalLink, 
  Link as LinkIcon, 
  Brain, 
  Scale, 
  Megaphone, 
  UserCheck, 
  AlertCircle 
} from 'lucide-react';
import { motion } from 'motion/react';
import { type AnalysisResult } from '@/src/types';
import { cn } from '@/src/lib/utils';
import toast from 'react-hot-toast';

interface AnalysisResultsProps {
  result: AnalysisResult;
}

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({ result }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 50) return 'text-warning';
    return 'text-error';
  };

  const getFlagColor = (level: string) => {
    switch (level) {
      case 'LOW': return 'text-success';
      case 'MEDIUM': return 'text-warning';
      case 'HIGH': return 'text-error';
      default: return 'text-on-surface-variant';
    }
  };

  const handleDownload = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `analysis-${result.id}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`Veritas AI Analysis Report - Ref: ${result.id}\nTitle: ${result.title}\nTruth Score: ${result.truthScore}%`);
    toast.success('Analysis summary copied to clipboard!');
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Summary Header */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        <div className="p-8 flex flex-col md:flex-row gap-8 items-start">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-secondary/10 text-secondary text-xs font-bold rounded-full border border-secondary/20">
                AI ANALYSIS COMPLETE
              </span>
              <span className="text-on-surface-variant text-xs font-medium">Ref: {result.id}</span>
            </div>
            <h2 className="font-h2 text-on-surface mb-2 leading-tight">
              {result.title}
            </h2>
            <div className="flex items-center gap-6 text-sm text-on-surface-variant font-medium">
              <span className="flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-secondary" />
                {result.url ? new URL(result.url).hostname : 'Input Content'}
              </span>
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-secondary" />
                Analyzed: {new Date(result.timestamp).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-2xl border border-surface-dim min-w-[200px]">
            <div className="relative w-24 h-24 mb-3">
              <svg className="w-full h-full -rotate-90">
                <circle 
                  cx="48" cy="48" r="44" 
                  className="fill-none stroke-surface-dim stroke-[6]"
                />
                <circle 
                  cx="48" cy="48" r="44" 
                  className={cn(
                    "fill-none stroke-[8] transition-all duration-1000",
                    result.truthScore >= 80 ? "stroke-success" : 
                    result.truthScore >= 50 ? "stroke-warning" : "stroke-error"
                  )}
                  strokeDasharray={`${2.76 * result.truthScore} 276.46`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={cn("text-3xl font-bold font-mono tracking-tighter", getScoreColor(result.truthScore))}>
                  {result.truthScore}
                </span>
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-[-2px]">
                  SCORE
                </span>
              </div>
            </div>
            <div className={cn("text-sm font-bold uppercase tracking-wider", getScoreColor(result.truthScore))}>
              {result.credibilityLevel}
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-surface-container-low border-t border-outline-variant flex flex-wrap gap-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-on-surface-variant font-label-md">
              <Scale className="w-4 h-4" /> BIAS LEVEL
            </div>
            <div className={cn("text-sm font-bold", getFlagColor(result.flags.bias))}>{result.flags.bias}</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-on-surface-variant font-label-md">
              <Megaphone className="w-4 h-4" /> SENSATIONALISM
            </div>
            <div className={cn("text-sm font-bold", getFlagColor(result.flags.sensationalism))}>{result.flags.sensationalism}</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-on-surface-variant font-label-md">
              <UserCheck className="w-4 h-4" /> SOURCE RELIABILITY
            </div>
            <div className={cn("text-sm font-bold", getFlagColor(result.flags.sourceReliability))}>{result.flags.sourceReliability}</div>
          </div>
          <div className="flex-1 flex justify-end gap-3 self-center">
            <button 
              onClick={handleDownload}
              className="p-2.5 rounded-lg border border-outline-variant hover:bg-surface-container hover:border-secondary/30 transition-all text-on-surface shadow-sm outline-none"
            >
              <Download className="w-5 h-5" />
            </button>
            <button 
              onClick={handleShare}
              className="p-2.5 rounded-lg border border-outline-variant hover:bg-surface-container hover:border-secondary/30 transition-all text-on-surface shadow-sm outline-none"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button className="bg-secondary text-on-secondary px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-secondary-container transition-all flex items-center gap-2 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
              Full Audit Report
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Assessment Detail */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 shadow-sm">
            <h3 className="font-h3 text-on-surface mb-6 flex items-center gap-3">
              <Brain className="w-6 h-6 text-secondary" />
              AI Assessment Summary
            </h3>
            <div className="prose prose-sm max-w-none text-on-surface-variant space-y-4">
              <p className="text-lg font-medium text-on-surface leading-relaxed italic border-l-4 border-secondary pl-6 mb-8 py-2 bg-secondary/5 rounded-r-lg group hover:bg-secondary/10 transition-colors">
                "{result.summary}"
              </p>
              <div className="space-y-4 pt-4 text-sm leading-relaxed">
                {result.reasoning.map((point, idx) => (
                  <div key={idx} className="flex gap-4 p-4 rounded-xl border border-surface-dim hover:border-secondary/20 hover:bg-secondary/[0.02] transition-colors">
                    <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-secondary/10 text-secondary font-bold text-xs shrink-0">
                      {(idx + 1).toString().padStart(2, '0')}
                    </span>
                    <p className="pt-1">{point}</p>
                  </div>
                ))}
              </div>
            </div>
            {result.caveat && (
              <div className="mt-8 p-4 bg-error-container/10 border border-error/20 rounded-xl flex gap-3 text-sm">
                <AlertCircle className="w-5 h-5 text-error shrink-0" />
                <p><span className="font-bold text-error">Caveat:</span> {result.caveat}</p>
              </div>
            )}
          </section>

          {/* Claim Verification */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-h3 text-on-surface">Claim Verification Matrix</h3>
              <span className="text-xs font-bold text-on-surface-variant bg-surface-container px-3 py-1 rounded-full border border-outline-variant uppercase tracking-wider">
                {result.claims.length} DISCOVERED CLAIMS
              </span>
            </div>
            <div className="space-y-4">
              {result.claims.map((claim, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={idx} 
                  className="group relative overflow-hidden"
                >
                  <div className="absolute inset-y-0 left-0 w-1 bg-surface-dim group-hover:w-1.5 transition-all" />
                  <div className="p-6 border border-outline-variant rounded-r-xl bg-white hover:bg-surface-container-lowest hover:border-secondary/30 transition-all shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <p className="font-bold text-on-surface leading-tight text-lg group-hover:text-secondary transition-colors leading-snug pr-4">
                        "{claim.claim}"
                      </p>
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold border shrink-0",
                        claim.status === 'CONFIRMED' ? "bg-success-container/30 text-success border-success/30" :
                        claim.status === 'DISPUTED' ? "bg-error-container/30 text-error border-error/30" :
                        "bg-warning-container/30 text-warning border-warning/30"
                      )}>
                        {claim.status}
                      </span>
                    </div>
                    <div className="p-4 bg-surface-container-low/50 rounded-lg space-y-2 mb-4">
                      <div className="text-sm font-medium text-on-surface leading-relaxed">
                        <span className="text-secondary font-bold mr-2">VERIFIED FACT:</span>
                        {claim.fact}
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                        <UserCheck className="w-3.5 h-3.5" />
                        Source: <span className="text-on-surface">{claim.source}</span>
                      </div>
                      <a 
                        href={claim.sourceUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-[10px] font-bold text-secondary hover:underline flex items-center gap-1 uppercase tracking-widest"
                      >
                        Visit Link <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          {/* Entity Mapping */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <h4 className="font-label-caps text-on-surface-variant border-b pb-2 mb-4">ENTITY MAPPING</h4>
            <div className="space-y-3">
              {[
                { label: 'Primary Entities', value: '4 Detected', status: 'verified' },
                { label: 'Relational Data', value: '7 Linkages', status: 'verified' },
                { label: 'Temporal Conflict', value: 'None Detected', status: 'none' },
              ].map((item, idx) => (
                <div key={idx} className="flex justify-between text-xs py-2 border-b border-surface-dim last:border-0">
                  <span className="text-on-surface-variant font-medium">{item.label}</span>
                  <span className="font-bold text-on-surface flex items-center gap-1">
                    {item.value}
                    {item.status === 'verified' && <div className="w-1.5 h-1.5 rounded-full bg-success" />}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <h4 className="font-label-caps text-on-surface-variant border-b pb-2 mb-4">CROSS-REFERENCE TOOLS</h4>
            <div className="space-y-4">
              <button className="w-full p-4 text-left border border-outline-variant rounded-xl hover:bg-surface-container transition-all group shadow-sm bg-white outline-none">
                <p className="text-[10px] font-bold text-secondary mb-1 uppercase tracking-widest">GLOBAL FACT CHECK</p>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-on-surface">Validate Terminology</p>
                  <ExternalLink className="w-4 h-4 text-on-surface-variant group-hover:text-secondary" />
                </div>
              </button>
              <button 
                onClick={() => toast('Connecting to Reuters API (Demo)', { icon: '🌐' })}
                className="w-full p-4 text-left border border-outline-variant rounded-xl hover:bg-surface-container transition-all group shadow-sm bg-white outline-none">
                <p className="text-[10px] font-bold text-secondary mb-1 uppercase tracking-widest">REUTERS FACT CHECK</p>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-on-surface">Direct Query</p>
                  <ExternalLink className="w-4 h-4 text-on-surface-variant group-hover:text-secondary" />
                </div>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
