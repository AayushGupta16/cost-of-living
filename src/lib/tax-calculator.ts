/**
 * Tax Calculator
 * 
 * Calculates federal + state income taxes for CA and VA.
 * Uses 2026 tax brackets with standard deductions.
 */

interface TaxBracket {
  rate: number;
  threshold: number;
}

function normalizeGrossIncome(grossIncome: number): number {
  if (!Number.isFinite(grossIncome)) return 0;
  return Math.max(0, grossIncome);
}

function normalizeState(state: string): 'CA' | 'VA' {
  const s = (state ?? '').trim().toUpperCase();
  if (s === 'CA' || s === 'CALIFORNIA') return 'CA';
  if (s === 'VA' || s === 'VIRGINIA') return 'VA';
  // Default to VA to preserve current behavior, but make the intent explicit.
  return 'VA';
}

// 2026 Federal Tax Brackets (Single Filer)
// Source: IRS inflation adjustments
const FEDERAL_BRACKETS_2026: TaxBracket[] = [
  { rate: 0.10, threshold: 0 },
  { rate: 0.12, threshold: 11925 },
  { rate: 0.22, threshold: 48475 },
  { rate: 0.24, threshold: 103350 },
  { rate: 0.32, threshold: 197300 },
  { rate: 0.35, threshold: 250525 },
  { rate: 0.37, threshold: 626350 },
];

// California 2026 Tax Brackets (Single Filer)
const CA_BRACKETS_2026: TaxBracket[] = [
  { rate: 0.01, threshold: 0 },
  { rate: 0.02, threshold: 10412 },
  { rate: 0.04, threshold: 24684 },
  { rate: 0.06, threshold: 38959 },
  { rate: 0.08, threshold: 54081 },
  { rate: 0.093, threshold: 68350 },
  { rate: 0.103, threshold: 349137 },
  { rate: 0.113, threshold: 418961 },
  { rate: 0.123, threshold: 698271 },
];

// Virginia 2026 Tax Brackets (Single Filer)
const VA_BRACKETS_2026: TaxBracket[] = [
  { rate: 0.02, threshold: 0 },
  { rate: 0.03, threshold: 3000 },
  { rate: 0.05, threshold: 5000 },
  { rate: 0.0575, threshold: 17000 },
];

// Standard deductions
const FEDERAL_STANDARD_DEDUCTION_2026 = 15700; // Single filer
const CA_STANDARD_DEDUCTION_2026 = 5540;
const VA_STANDARD_DEDUCTION_2026 = 8000;

// FICA limits
const SOCIAL_SECURITY_WAGE_BASE_2026 = 176100;
const SOCIAL_SECURITY_RATE = 0.062;
const MEDICARE_RATE = 0.0145;
const ADDITIONAL_MEDICARE_THRESHOLD = 200000;
const ADDITIONAL_MEDICARE_RATE = 0.009;

// California SDI
const CA_SDI_RATE = 0.011;
const CA_SDI_WAGE_BASE = 153164;

function calculateBracketTax(income: number, brackets: TaxBracket[], deduction: number): number {
  const taxableIncome = Math.max(0, income - deduction);
  let tax = 0;

  for (let i = 0; i < brackets.length; i++) {
    const currentBracket = brackets[i];
    const nextBracket = brackets[i + 1];
    const upperLimit = nextBracket ? nextBracket.threshold : Infinity;

    if (taxableIncome > currentBracket.threshold) {
      const taxableInThisBracket = Math.min(taxableIncome, upperLimit) - currentBracket.threshold;
      tax += taxableInThisBracket * currentBracket.rate;
    }
  }

  return tax;
}

export interface TaxBreakdown {
  grossIncome: number;
  federalTax: number;
  stateTax: number;
  socialSecurity: number;
  medicare: number;
  totalTax: number;
  netIncome: number;
  effectiveRate: number;
}

/**
 * Calculate complete tax breakdown for a given income and state
 */
export function calculateTaxBreakdown(grossIncome: number, state: 'CA' | 'VA'): TaxBreakdown {
  const normalizedGrossIncome = normalizeGrossIncome(grossIncome);

  // Federal income tax
  const federalTax = calculateBracketTax(normalizedGrossIncome, FEDERAL_BRACKETS_2026, FEDERAL_STANDARD_DEDUCTION_2026);

  // FICA - Social Security
  const socialSecurity = Math.min(normalizedGrossIncome, SOCIAL_SECURITY_WAGE_BASE_2026) * SOCIAL_SECURITY_RATE;

  // FICA - Medicare (including additional Medicare tax for high earners)
  let medicare = normalizedGrossIncome * MEDICARE_RATE;
  if (normalizedGrossIncome > ADDITIONAL_MEDICARE_THRESHOLD) {
    medicare += (normalizedGrossIncome - ADDITIONAL_MEDICARE_THRESHOLD) * ADDITIONAL_MEDICARE_RATE;
  }

  // State income tax
  let stateTax = 0;
  if (state === 'CA') {
    stateTax = calculateBracketTax(normalizedGrossIncome, CA_BRACKETS_2026, CA_STANDARD_DEDUCTION_2026);
    // California SDI (State Disability Insurance)
    stateTax += Math.min(normalizedGrossIncome, CA_SDI_WAGE_BASE) * CA_SDI_RATE;
    // Mental Health Services Tax (1% on taxable income over $1M)
    const caTaxableIncome = Math.max(0, normalizedGrossIncome - CA_STANDARD_DEDUCTION_2026);
    if (caTaxableIncome > 1000000) {
      stateTax += (caTaxableIncome - 1000000) * 0.01;
    }
  } else if (state === 'VA') {
    stateTax = calculateBracketTax(normalizedGrossIncome, VA_BRACKETS_2026, VA_STANDARD_DEDUCTION_2026);
  }

  const totalTax = federalTax + stateTax + socialSecurity + medicare;
  const netIncome = Math.max(0, normalizedGrossIncome - totalTax);
  const effectiveRate = normalizedGrossIncome > 0 ? totalTax / normalizedGrossIncome : 0;

  return {
    grossIncome: Math.round(normalizedGrossIncome),
    federalTax: Math.round(federalTax),
    stateTax: Math.round(stateTax),
    socialSecurity: Math.round(socialSecurity),
    medicare: Math.round(medicare),
    totalTax: Math.round(totalTax),
    netIncome: Math.round(netIncome),
    effectiveRate: Math.round(effectiveRate * 10000) / 10000,
  };
}

/**
 * Calculate net income after all taxes
 */
export function calculateNetIncomeSync(grossIncome: number, state: string): number {
  const stateCode = normalizeState(state);
  const breakdown = calculateTaxBreakdown(grossIncome, stateCode);
  return breakdown.netIncome;
}

/**
 * Async version for API compatibility
 */
export async function calculateNetIncome(grossIncome: number, state: string): Promise<number> {
  return calculateNetIncomeSync(grossIncome, state);
}

/**
 * Batch calculate net incomes
 */
export async function calculateNetIncomeBatch(
  incomes: { grossIncome: number; state: string }[]
): Promise<number[]> {
  return incomes.map((req) => calculateNetIncomeSync(req.grossIncome, req.state));
}

/**
 * Get tax info for display
 */
export function getTaxDataInfo() {
  return {
    source: 'Local calculation using 2026 tax brackets',
    federalDeduction: FEDERAL_STANDARD_DEDUCTION_2026,
    caDeduction: CA_STANDARD_DEDUCTION_2026,
    vaDeduction: VA_STANDARD_DEDUCTION_2026,
    ssWageBase: SOCIAL_SECURITY_WAGE_BASE_2026,
  };
}
