export interface FinancialLifecycleStage {
  step: string;
  id: string;
  title: string;
  ledgerStatus: string;
  actor: string;
  outsideSiklo: string;
  inSikloLedger: string;
}

export interface FinancialLifecycleStageCardProps {
  stage: FinancialLifecycleStage;
  index: number;
}

export interface FinancialLifecycleSectionProps {
  title?: string;
  subtitle?: string;
  stages?: readonly FinancialLifecycleStage[];
}
