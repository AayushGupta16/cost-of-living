import { CompanyData, CalculationResult, CareerTrajectory, MonthlyExpenses } from './types';
import { calculateNetIncomeSync, calculateNetIncomeBatch } from './tax-calculator';

export interface ProjectionParams {
  company: CompanyData;
  location: 'sf' | 'nova';
  trajectory: CareerTrajectory;
  years: number;
  initialAge: number;
  investmentReturn: number; // annual real rate, e.g., 0.07
  inflationRate: number; // annual rate, e.g., 0.03
  lifestyleInflation: number; // multiplier per level for non-rent expenses
  expenses: MonthlyExpenses;
}

/**
 * Synchronous projection using cached/fallback tax calculations
 * Used for immediate UI updates
 */
export function projectWealthSync(params: ProjectionParams): CalculationResult[] {
  const {
    company,
    location,
    trajectory,
    years,
    initialAge,
    investmentReturn,
    inflationRate,
    lifestyleInflation,
    expenses,
  } = params;

  let currentWealth = 0;
  const results: CalculationResult[] = [];
  const state = location === 'sf' ? 'CA' : 'VA';

  for (let year = 0; year <= years; year++) {
    // Determine Current Level based on Trajectory
    let levelIndex = 0;
    const sortedLevels = Object.keys(trajectory.promotionSchedule)
      .map(Number)
      .sort((a, b) => b - a);
    
    for (const idx of sortedLevels) {
      if (year >= trajectory.promotionSchedule[idx]) {
        levelIndex = idx;
        break;
      }
    }
    
    const currentLevel = company.levels[levelIndex];
    const baseSalary = company.salaries[currentLevel][location];
    
    // Apply inflation to base salary (no salary growth between promotions)
    const inflationMultiplier = Math.pow(1 + inflationRate, year);
    const currentGrossSalary = baseSalary * inflationMultiplier;

    // Calculate Expenses
    const rentBase = expenses.rent[levelIndex] ?? expenses.rent[Object.keys(expenses.rent).length - 1];
    const lifestyleMultiplier = Math.pow(1 + lifestyleInflation, levelIndex);
    
    const currentRent = rentBase * 12 * inflationMultiplier;
    const currentGroceries = expenses.groceriesBaseline * 12 * inflationMultiplier * lifestyleMultiplier;
    const currentOther = expenses.otherBaseline * 12 * inflationMultiplier * lifestyleMultiplier;
    
    const totalExpenses = currentRent + currentGroceries + currentOther;

    // Use sync tax calculation (cached or fallback)
    const netIncome = calculateNetIncomeSync(currentGrossSalary, state);
    
    // Everything left over after expenses is invested (100% savings rate)
    const disposableIncome = Math.max(0, netIncome - totalExpenses);
    const yearlySavings = disposableIncome;

    // Apply investment returns to existing wealth
    const returns = currentWealth * investmentReturn;
    currentWealth += returns + yearlySavings;

    results.push({
      year,
      age: initialAge + year,
      level: currentLevel,
      grossIncome: Math.round(currentGrossSalary),
      netIncome: Math.round(netIncome),
      expenses: Math.round(totalExpenses),
      savings: Math.round(yearlySavings),
      investments: Math.round(returns),
      totalWealth: Math.round(currentWealth),
    });
  }

  return results;
}

/**
 * Async projection that batches tax calculations.
 * (Currently uses local bracket-based estimates; no external API.)
 */
export async function projectWealthAsync(params: ProjectionParams): Promise<CalculationResult[]> {
  const {
    company,
    location,
    trajectory,
    years,
    initialAge,
    investmentReturn,
    inflationRate,
    lifestyleInflation,
    expenses,
  } = params;

  const state = location === 'sf' ? 'CA' : 'VA';

  // Pre-calculate all gross salaries and batch fetch tax data
  const taxRequests: { grossIncome: number; state: string; year: number; levelIndex: number }[] = [];
  
  for (let year = 0; year <= years; year++) {
    let levelIndex = 0;
    const sortedLevels = Object.keys(trajectory.promotionSchedule)
      .map(Number)
      .sort((a, b) => b - a);
    
    for (const idx of sortedLevels) {
      if (year >= trajectory.promotionSchedule[idx]) {
        levelIndex = idx;
        break;
      }
    }
    
    const currentLevel = company.levels[levelIndex];
    const baseSalary = company.salaries[currentLevel][location];
    const inflationMultiplier = Math.pow(1 + inflationRate, year);
    const currentGrossSalary = baseSalary * inflationMultiplier;
    
    taxRequests.push({
      grossIncome: currentGrossSalary,
      state,
      year,
      levelIndex,
    });
  }

  // Batch fetch all tax calculations
  const netIncomes = await calculateNetIncomeBatch(
    taxRequests.map(r => ({ grossIncome: r.grossIncome, state: r.state }))
  );

  // Build results
  let currentWealth = 0;
  const results: CalculationResult[] = [];

  for (let i = 0; i < taxRequests.length; i++) {
    const { grossIncome, year, levelIndex } = taxRequests[i];
    const netIncome = netIncomes[i];
    
    const currentLevel = company.levels[levelIndex];
    const inflationMultiplier = Math.pow(1 + inflationRate, year);
    
    // Calculate Expenses
    const rentBase = expenses.rent[levelIndex] ?? expenses.rent[Object.keys(expenses.rent).length - 1];
    const lifestyleMultiplier = Math.pow(1 + lifestyleInflation, levelIndex);
    
    const currentRent = rentBase * 12 * inflationMultiplier;
    const currentGroceries = expenses.groceriesBaseline * 12 * inflationMultiplier * lifestyleMultiplier;
    const currentOther = expenses.otherBaseline * 12 * inflationMultiplier * lifestyleMultiplier;
    
    const totalExpenses = currentRent + currentGroceries + currentOther;

    // Everything left over after expenses is invested (100% savings rate)
    const disposableIncome = Math.max(0, netIncome - totalExpenses);
    const yearlySavings = disposableIncome;

    // Apply investment returns to existing wealth
    const returns = currentWealth * investmentReturn;
    currentWealth += returns + yearlySavings;

    results.push({
      year,
      age: initialAge + year,
      level: currentLevel,
      grossIncome: Math.round(grossIncome),
      netIncome: Math.round(netIncome),
      expenses: Math.round(totalExpenses),
      savings: Math.round(yearlySavings),
      investments: Math.round(returns),
      totalWealth: Math.round(currentWealth),
    });
  }

  return results;
}

// For backwards compatibility - use sync version
export const projectWealth = projectWealthSync;
