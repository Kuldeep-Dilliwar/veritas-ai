import React, { useEffect, useState } from 'react';
import { 
  FileText, 
  Globe, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCcw, 
  Share2, 
  ArrowRight,
  Download,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { type HistoryItem, type AnalysisResult } from '../../types';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

interface ExtendedHistoryItem extends HistoryItem {
  fullResult: AnalysisResult;
}

interface HistoryProps {
  onViewResult: (result: AnalysisResult) => void;
}

export const History: React.FC<HistoryProps> = ({ onViewResult }) => {
  const [historyItems, setHistoryItems] = useState<ExtendedHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const PAGE_SIZE = 5;

  useEffect(() => {
    fetchHistory();
  }, [page]);

  const fetchHistory = async () => {
    setLoading(true);
    
    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data, error, count } = await supabase
      .from('analysis_results')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching history:', error);
    } else if (data) {
      const mappedItems: ExtendedHistoryItem[] = data.map((item: any) => ({
        id: item.id,
        title: item.title,
        domain: item.result_data?.url ? new URL(item.result_data.url).hostname : 'Text Input',
        date: new Date(item.created_at).toLocaleString(),
        score: item.truth_score,
        status: item.truth_score > 80 ? 'VERIFIED' : item.truth_score < 40 ? 'DISPUTED' : 'MIXED',
        fullResult: item.result_data
      }));
      setHistoryItems(mappedItems);
      if (count !== null) setTotalCount(count);
    }
    setLoading(false);
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  if (loading && historyItems.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-secondary" />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-8"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="font-h2 text-on-background mb-1">Recent Checks</h2>
          <p className="text-on-surface-variant">Review and manage your previously analyzed sources.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => { setPage(1); fetchHistory(); }}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-outline-variant rounded-lg font-data-mono text-xs hover:bg-surface-container tracking-wider transition-colors shadow-sm"
          >
            <RefreshCcw className="w-4 h-4" />
            REFRESH
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-outline-variant rounded-lg font-data-mono text-xs hover:bg-surface-container tracking-wider transition-colors shadow-sm">
            <Download className="w-4 h-4" />
            EXPORT
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center flex-1">
             <Loader2 className="w-8 h-8 animate-spin text-secondary" />
          </div>
        ) : historyItems.length === 0 ? (
          <div className="text-center py-12 bg-white border border-outline-variant rounded-xl">
            <p className="text-on-surface-variant">No analysis history found.</p>
          </div>
        ) : (
          <>
            {/* Header Desktop only */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-6 font-label-caps text-on-surface-variant pb-2 border-b border-outline-variant">
              <div className="col-span-6">Source & Context</div>
              <div className="col-span-2">Date Analyzed</div>
              <div className="col-span-2">Truth Score</div>
              <div className="col-span-2 text-right">Status / Actions</div>
            </div>

            {/* Rows */}
            {historyItems.map((item) => (
              <div 
                key={item.id} 
                className={cn(
                  "group grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white border border-outline-variant rounded-xl p-4 md:p-6 transition-all shadow-sm",
                  item.status === 'DISPUTED' ? "hover:border-error/30 hover:bg-error-container/10" : "hover:border-secondary/30 hover:bg-surface-container/30"
                )}
              >
                {/* Title & Domain */}
                <div className="md:col-span-6 flex items-start gap-4 pr-4">
                  <div className={cn(
                    "mt-1 w-10 h-10 rounded-lg flex items-center justify-center shrink-0 shadow-sm",
                    item.status === 'VERIFIED' ? "bg-surface-container text-secondary" :
                    item.status === 'DISPUTED' ? "bg-error-container text-error" : 
                    "bg-surface-variant text-on-surface-variant"
                  )}>
                    {item.status === 'DISPUTED' ? <AlertTriangle className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="font-h3 text-base truncate mb-1">{item.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                      <Globe className="w-3.5 h-3.5" />
                      <span className="truncate">{item.domain}</span>
                    </div>
                  </div>
                </div>

                {/* Date */}
                <div className="md:col-span-2 text-sm text-on-background">
                  {item.date}
                </div>

                {/* Score */}
                <div className="md:col-span-2 flex items-center gap-3">
                  <span className={cn(
                    "font-data-mono font-bold w-10",
                    item.score > 80 ? "text-trust-high" :
                    item.score < 30 ? "text-error" : 
                    "text-trust-medium"
                  )}>{item.score}%</span>
                  <div className="flex-1 max-w-[100px] h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        item.score > 80 ? "bg-trust-high" :
                        item.score < 30 ? "bg-error" : 
                        "bg-trust-medium"
                      )}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="md:col-span-2 flex items-center justify-end gap-3 relative min-h-[40px]">
                  <div className="group-hover:opacity-0 transition-opacity">
                    <span className={cn(
                      "inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-widest border",
                      item.status === 'VERIFIED' ? "bg-trust-high-container text-trust-high border-trust-high/20" :
                      item.status === 'DISPUTED' ? "bg-error-container text-error border-error/20" :
                      "bg-surface-container text-on-surface-variant border-outline-variant/30"
                    )}>
                      {item.status}
                    </span>
                  </div>
                  
                  <div className="absolute right-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 bg-white pl-4">
                    <button className="p-2 rounded-lg border border-outline-variant hover:bg-surface-container transition-colors" title="Share">
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => onViewResult(item.fullResult)}
                      className="p-2 rounded-lg border border-outline-variant hover:bg-surface-container transition-colors" 
                      title="View"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-8">
        <div className="flex items-center gap-3">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="p-2 rounded-lg border border-outline-variant text-outline hover:bg-surface-container disabled:opacity-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-data-mono font-bold px-4 text-sm">Page {page} of {totalPages}</span>
          <button 
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
            className="p-2 rounded-lg border border-outline-variant text-on-background hover:bg-surface-container disabled:opacity-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
