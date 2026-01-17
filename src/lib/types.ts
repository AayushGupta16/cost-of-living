export type Company = 'Amazon' | 'Google' | 'Microsoft';

export type Level = string;

export interface CompanyData {
  name: Company;
  levels: string[];
  salaries: Record<string, { sf: number; nova: number }>;
}

export interface CareerTrajectory {
  name: 'Conservative' | 'Moderate' | 'Aggressive';
  description: string;
  promotionSchedule: Record<string, number>; // level index -> year reached
}

export interface MonthlyExpenses {
  rent: Record<string, number>; // level -> amount
  groceriesBaseline: number;
  otherBaseline: number;
}

export interface CalculationResult {
  year: number;
  age: number;
  level: string;
  grossIncome: number;
  netIncome: number;
  expenses: number;
  savings: number;
  investments: number;
  totalWealth: number;
}
