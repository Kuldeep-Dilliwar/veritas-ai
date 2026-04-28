import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, ExternalLink, AlertTriangle, Info, Target, Building2, FileCheck, ShieldAlert, Loader2, Plus, X } from 'lucide-react';
import { motion } from 'motion/react';
import { type Source } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { supabase } from '@/src/lib/supabase';
import toast from 'react-hot-toast';

interface SourceDatabaseProps {
  onVerifySource: (domain: string) => void;
}

export const SourceDatabase: React.FC<SourceDatabaseProps> = ({ onVerifySource }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [analysisCount, setAnalysisCount] = useState(0);
  const [isAddingSource, setIsAddingSource] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'score' | 'bias' | 'region'>('name');
  const [sortDesc, setSortDesc] = useState(false);
  const [newSource, setNewSource] = useState({
    name: '',
    domain: '',
    score: 80,
    bias: 'CENTER',
    region: 'Global',
    status: 'VERIFIED',
    parent_id: '',
    established: ''
  });

  useEffect(() => {
    fetchSources();
  }, []);

  useEffect(() => {
    if (selectedId) {
      const source = sources.find(s => s.id === selectedId);
      if (source) {
        fetchAnalysisCount(source.domain);
      }
    }
  }, [selectedId, sources]);

  const fetchAnalysisCount = async (domain: string) => {
    const { count, error } = await supabase
      .from('analysis_results')
      .select('*', { count: 'exact', head: true })
      .or(`content.ilike.%${domain}%,result_data->>'url'.ilike.%${domain}%`);
    
    if (!error) setAnalysisCount(count || 0);
  };

  const fetchSources = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('sources')
      .select('*')
      .order('name');
    
    if (!error && data) {
      const mappedSources: Source[] = data.map(s => ({
        ...s,
        parentId: s.parent_id,
        letter: s.name.charAt(0).toUpperCase()
      }));
      setSources(mappedSources);
      if (mappedSources.length > 0 && !selectedId) setSelectedId(mappedSources[0].id);
    }
    setLoading(false);
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase
      .from('sources')
      .insert([newSource]);

    if (error) {
      toast.error(`Error adding source: ${error.message}`);
    } else {
      setIsAddingSource(false);
      setNewSource({ name: '', domain: '', score: 80, bias: 'CENTER', region: 'Global', status: 'VERIFIED', parent_id: '', established: '' });
      fetchSources();
    }
  };

  const filteredSources = sources.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.domain.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'score') comparison = a.score - b.score;
    else if (sortBy === 'bias') comparison = (a.bias || '').localeCompare(b.bias || '');
    else if (sortBy === 'region') comparison = (a.region || '').localeCompare(b.region || '');
    else comparison = (a.name || '').localeCompare(b.name || '');
    
    return sortDesc ? -comparison : comparison;
  });

  const selectedSource = filteredSources.find(s => s.id === selectedId) || filteredSources[0];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-140px)]">
        <Loader2 className="w-12 h-12 text-secondary animate-spin" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8 h-[calc(100vh-140px)] relative">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-outline-variant pb-6">
        <div className="max-w-2xl">
          <h2 className="font-h1 text-on-background mb-2">Source Database</h2>
          <p className="text-body-lg text-on-surface-variant">Global directory of evaluated information sources. Search to view metrics and patterns.</p>
        </div>
        <div className="flex gap-4 w-full lg:w-auto items-center">
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline" />
            <input 
              className="block w-full pl-12 pr-4 py-3 border border-outline-variant rounded-full text-sm bg-white focus:ring-2 focus:ring-secondary shadow-sm" 
              placeholder="Search publication..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsAddingSource(true)}
            className="p-3 bg-secondary text-on-secondary rounded-full hover:bg-secondary-container transition-colors shadow-sm shrink-0"
            title="Add New Source"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {isAddingSource && (
        <div className="absolute inset-0 bg-background/95 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-outline-variant rounded-2xl p-8 shadow-xl max-w-lg w-full relative">
            <button onClick={() => setIsAddingSource(false)} className="absolute top-4 right-4 p-2 hover:bg-surface-container rounded-full">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-h2 text-xl mb-6">Register New Publication</h3>
            <form onSubmit={handleAddSource} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Publication Name</label>
                  <input 
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-secondary outline-none"
                    value={newSource.name}
                    onChange={e => setNewSource({...newSource, name: e.target.value})}
                    placeholder="e.g. New York Times"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Domain</label>
                  <input 
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-secondary outline-none"
                    value={newSource.domain}
                    onChange={e => setNewSource({...newSource, domain: e.target.value.toLowerCase()})}
                    placeholder="e.g. nytimes.com"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Score (0-100)</label>
                  <input 
                    type="number"
                    required
                    min="0"
                    max="100"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-secondary outline-none"
                    value={newSource.score}
                    onChange={e => setNewSource({...newSource, score: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Bias</label>
                  <select 
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-secondary outline-none bg-white"
                    value={newSource.bias}
                    onChange={e => setNewSource({...newSource, bias: e.target.value})}
                  >
                    <option>CENTER</option>
                    <option>LEANS LEFT</option>
                    <option>LEFT</option>
                    <option>LEANS RIGHT</option>
                    <option>RIGHT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Status</label>
                  <select 
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-secondary outline-none bg-white"
                    value={newSource.status}
                    onChange={e => setNewSource({...newSource, status: e.target.value})}
                  >
                    <option>VERIFIED</option>
                    <option>MIXED</option>
                    <option>CAUTION</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Parent Company</label>
                  <input 
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-secondary outline-none"
                    value={newSource.parent_id}
                    onChange={e => setNewSource({...newSource, parent_id: e.target.value})}
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Established</label>
                  <input 
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-secondary outline-none"
                    value={newSource.established}
                    onChange={e => setNewSource({...newSource, established: e.target.value})}
                    placeholder="e.g. 1851"
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-secondary text-on-secondary py-3 rounded-lg font-bold hover:bg-secondary-container transition-colors">
                SAVE TO DATABASE
              </button>
            </form>
          </div>
        </div>
      )}
      
      {!selectedSource ? (
        <div className="flex-1 flex items-center justify-center bg-white border border-outline-variant rounded-2xl">
          <p className="text-on-surface-variant">No sources found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 flex-1 min-h-0">
          <div className="xl:col-span-4 flex flex-col bg-white border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
            <div className="p-3 border-b border-outline-variant bg-surface-container-low flex gap-2 overflow-x-auto no-scrollbar">
              {[
                { label: 'Name', key: 'name' },
                { label: 'Rating', key: 'score' }, 
                { label: 'Bias', key: 'bias' }, 
                { label: 'Region', key: 'region' }
              ].map(f => (
                <button 
                  key={f.key} 
                  onClick={() => {
                    if (sortBy === f.key) {
                      setSortDesc(!sortDesc);
                    } else {
                      setSortBy(f.key as any);
                      setSortDesc(f.key === 'score' ? true : false);
                    }
                  }}
                  className={cn(
                    "px-3 py-1.5 border rounded-full text-[10px] font-bold tracking-widest flex items-center gap-1 transition-colors outline-none",
                    sortBy === f.key 
                      ? "bg-secondary text-white border-secondary" 
                      : "bg-white border-outline-variant text-on-surface-variant hover:bg-surface-container"
                  )}
                >
                  {f.label.toUpperCase()} 
                  <ChevronDown className={cn("w-3 h-3 transition-transform", sortBy === f.key && sortDesc ? "rotate-180" : "")} />
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto">
              {filteredSources.map(s => (
                <button key={s.id} onClick={() => setSelectedId(s.id)} className={cn("w-full p-4 border-b border-outline-variant text-left transition-all flex flex-col gap-3", selectedId === s.id ? "bg-surface-container border-l-4 border-l-secondary" : "bg-white hover:bg-surface-container-low")}>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-10 h-10 rounded bg-primary text-on-primary flex items-center justify-center font-h3 text-base shadow-sm")}>{s.letter}</div>
                      <div><h3 className="font-h3 text-sm">{s.name}</h3><p className="font-mono text-[10px] text-outline">{s.domain}</p></div>
                    </div>
                    <span className={cn(
                      "text-[8px] font-bold px-2 py-0.5 rounded border uppercase", 
                      s.status === 'VERIFIED' ? "text-trust-high bg-trust-high-container" : 
                      s.status === 'CAUTION' ? "text-error bg-error-container" : 
                      s.status === 'MIXED' ? "text-warning bg-warning-container" : 
                      "text-on-surface-variant bg-surface-container"
                    )}>
                      {s.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full", 
                        s.score > 80 ? "bg-trust-high" : 
                        s.score < 40 ? "bg-error" : "bg-warning"
                      )} />
                      <span className="font-data-mono text-xs">Score: {s.score}/100</span>
                    </div>
                    <span className={cn(
                      "text-[9px] font-bold px-1.5 py-0.5 rounded uppercase",
                      s.bias.includes('CONSPIRACY') || s.bias.includes('FAKE') ? "text-error bg-error-container/20" :
                      s.bias.includes('RELIABLE') ? "text-trust-high bg-trust-high-container/20" :
                      "text-on-surface-variant bg-surface-variant"
                    )}>
                      {s.bias}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="xl:col-span-8 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
            {selectedSource.status === 'CAUTION' && (
              <div className="bg-error text-on-error rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                <ShieldAlert className="w-8 h-8" /><p className="text-sm">Low credibility detected. Exercise high caution.</p>
              </div>
            )}
            <div className="bg-white border border-outline-variant rounded-2xl p-6 flex justify-between items-center shadow-sm">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-xl bg-primary text-on-primary flex items-center justify-center font-h1 text-3xl">{selectedSource.letter}</div>
                <div><h1 className="font-h1 text-2xl mb-1">{selectedSource.name}</h1><a href={`https://${selectedSource.domain}`} target="_blank" rel="noreferrer" className="text-secondary font-mono text-sm flex items-center gap-1.5 font-bold">https://{selectedSource.domain} <ExternalLink className="w-4 h-4" /></a></div>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => {
                    console.log("Raw Data:", selectedSource);
                    toast.success('Raw data logged to console');
                  }}
                  className="bg-surface-container border px-4 py-2 rounded-lg font-label-caps text-[10px] hover:bg-surface-container-highest transition-colors"
                >
                  VIEW RAW DATA
                </button>
                <button 
                  onClick={() => onVerifySource(selectedSource.domain)}
                  className="bg-secondary text-on-secondary px-4 py-2 rounded-lg font-label-caps text-[10px] hover:bg-secondary-container transition-colors shadow-sm"
                >
                  VERIFY SOURCE
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between mb-6"><h4 className="font-label-caps text-on-surface-variant">AI CREDIBILITY SCORE</h4><Info className="w-4 h-4 text-outline" /></div>
                <div className="flex items-baseline gap-2 mb-4"><span className={cn("font-h1 text-5xl", selectedSource.score > 80 ? "text-trust-high" : selectedSource.score < 40 ? "text-error" : "text-warning")}>{selectedSource.score}</span><span className="text-on-surface-variant">/ 100</span></div>
                <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden"><div className={cn("h-full", selectedSource.score > 80 ? "bg-trust-high" : selectedSource.score < 40 ? "bg-error" : "bg-warning")} style={{ width: `${selectedSource.score}%` }} /></div>
              </div>
              <div className="bg-white border rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between mb-4"><h4 className="font-label-caps text-on-surface-variant">BIAS ANALYSIS</h4><Target className="w-4 h-4 text-outline" /></div>
                <h3 className="font-h3 text-lg mb-4">{selectedSource.bias}</h3>
                <div className="relative pt-6">
                  <div className="w-full h-2 rounded-full bg-gradient-to-r from-secondary via-surface-variant to-error" />
                  <div className="absolute top-4 w-1.5 h-6 bg-primary border border-white rounded-full transition-all duration-700" style={{ left: selectedSource.bias.includes('RIGHT') ? '85%' : selectedSource.bias.includes('LEFT') ? '15%' : '50%' }} />
                </div>
              </div>
              <div className="bg-white border rounded-2xl p-6 shadow-sm">
                <h4 className="font-label-caps text-on-surface-variant border-b pb-2 mb-4 flex items-center gap-2"><Building2 className="w-4 h-4" /> CORPORATE</h4>
                <div className="space-y-4 text-sm">
                  <div><p className="font-mono text-[9px] text-outline uppercase font-bold">Parent</p><p className="font-medium">{selectedSource.parentId || 'N/A'}</p></div>
                  <div><p className="font-mono text-[9px] text-outline uppercase font-bold">Est.</p><p>{selectedSource.established || 'N/A'}</p></div>
                </div>
              </div>
              <div className="bg-white border rounded-2xl p-6 shadow-sm">
                <h4 className="font-label-caps text-on-surface-variant border-b pb-2 mb-4 flex items-center gap-2"><FileCheck className="w-4 h-4" /> ANALYSIS HISTORY</h4>
                <div className="space-y-3">
                  <div className={cn("p-3 rounded-lg flex items-center justify-between", analysisCount > 0 ? "bg-trust-high-container/20" : "bg-surface-container-low")}>
                    <div className="flex gap-2 items-center">
                      {analysisCount > 0 ? <FileCheck className="w-4 h-4 text-trust-high" /> : <Info className="w-4 h-4 text-outline" />}
                      <p className="text-xs font-bold">{analysisCount} Real-time Scans</p>
                    </div>
                    {analysisCount > 0 && <span className="text-[10px] bg-white px-2 py-0.5 rounded border border-trust-high/20 text-trust-high">ACTIVE</span>}
                  </div>
                  <p className="text-[10px] text-on-surface-variant italic">
                    {analysisCount > 0 
                      ? `This publication has been analyzed ${analysisCount} times by our neural engine.` 
                      : "No specific scan history found for this domain yet."}
                  </p>
                </div>
              </div>            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
