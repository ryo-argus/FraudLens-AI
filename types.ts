
export interface FraudFlag {
  id: string;
  title: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  category: string;
  pageReferences?: number[];
  dir_reference?: string;
  lab_reference?: string;
  bpc_reference?: string;
  odg_reference?: string;
  acoem_reference?: string;
}

export interface AnalysisResult {
  claimNumber?: string;
  claimantName?: string;
  riskScore: number; // 0-100
  riskLabel: 'LOW RISK' | 'MODERATE RISK' | 'HIGH RISK' | 'CRITICAL RISK';
  summary: string;
  flags: FraudFlag[];
  recommendedActions: string[];
}

export interface HistoryItem extends AnalysisResult {
  id: string;
  timestamp: number;
  fileName: string;
}

export enum AppState {
  IDLE,
  PROCESSING_PDF,
  ANALYZING_AI,
  COMPLETE,
  ERROR
}
