export interface RiskItem {
  category: string
  description: string
  level: 'high' | 'medium' | 'low'
}

export interface AnalysisReport {
  essence: string
  required_actions: string
  history: string
  changes: string
  risks: RiskItem[]
  management_questions: string
  missing_data: string
  recommendation: string
  draft_letter: string
  memo: string
}

export interface AnalysisResponse {
  success: boolean
  report?: AnalysisReport
  error?: string
}
