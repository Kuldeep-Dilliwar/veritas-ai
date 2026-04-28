export type View = 'dashboard' | 'analysis' | 'history' | 'database' | 'settings' | 'about' | 'privacy' | 'terms' | 'methodology' | 'contact' | 'guidelines' | 'api' | 'resources' | 'model-status';

export interface AppSettings {
  deepScanMode: boolean;
  autoSaveResults: boolean;
  emailReports: boolean;
  darkMode: boolean;
}

export interface ModelConfig {
  id: string;
  name: string;
  description: string;
  limitRPM: number;
  limitRPD: number;
  limitTPM: number;
}

export interface Stat {
  label: string;
  value: string;
  change?: string;
  type: 'neutral' | 'positive' | 'negative';
  icon: string;
}

export interface ClaimVerification {
  claim: string;
  status: 'CONFIRMED' | 'DISPUTED' | 'PARTIAL MATCH';
  fact: string;
  source: string;
  sourceUrl: string;
}

export interface AnalysisResult {
  id: string;
  title: string;
  url?: string;
  truthScore: number;
  credibilityLevel: string;
  summary: string;
  reasoning: string[];
  caveat?: string;
  flags: {
    bias: 'HIGH' | 'MEDIUM' | 'LOW';
    sensationalism: 'HIGH' | 'MEDIUM' | 'LOW';
    sourceReliability: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  claims: ClaimVerification[];
  timestamp: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  domain: string;
  date: string;
  score: number;
  status: 'VERIFIED' | 'DISPUTED' | 'MIXED';
}

export interface Source {
  id: string;
  name: string;
  domain: string;
  score: number;
  bias: string;
  region: string;
  status: 'VERIFIED' | 'CAUTION' | 'MIXED';
  letter: string;
  parentId?: string;
  established?: string;
  flags?: string[];
}
