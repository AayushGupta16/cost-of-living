/**
 * Script to pre-populate tax calculations for base salary levels
 * 
 * Run with: npx tsx scripts/populate-tax-data.ts
 * 
 * This generates a static JSON file with tax data for each salary level.
 * Since tax brackets inflate with cost of living, we only need to calculate
 * the effective tax rate once per salary level, not for every inflated year.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

// Import company data directly (same as data.ts)
const COMPANIES = [
  {
    name: 'Amazon',
    levels: ['L4', 'L5', 'L6', 'L7'],
    salaries: {
      L4: { sf: 202621, nova: 179000 },
      L5: { sf: 302000, nova: 270000 },
      L6: { sf: 430250, nova: 355000 },
      L7: { sf: 750000, nova: 623500 },
    },
  },
  {
    name: 'Meta',
    levels: ['E3', 'E4', 'E5', 'E6'],
    salaries: {
      E3: { sf: 187750, nova: 176000 },
      E4: { sf: 319600, nova: 268450 },
      E5: { sf: 495150, nova: 495500 },
      E6: { sf: 775500, nova: 950000 },
    },
  },
  {
    name: 'Google',
    levels: ['L3', 'L4', 'L5', 'L6'],
    salaries: {
      L3: { sf: 212100, nova: 183000 },
      L4: { sf: 303500, nova: 265000 },
      L5: { sf: 401000, nova: 386000 },
      L6: { sf: 575500, nova: 420000 },
    },
  },
  {
    name: 'Microsoft',
    levels: ['59-60', '61-62', '63-64', '65-66'],
    salaries: {
      '59-60': { sf: 178000, nova: 167000 },
      '61-62': { sf: 217000, nova: 226000 },
      '63-64': { sf: 275000, nova: 269450 },
      '65-66': { sf: 380451, nova: 332500 },
    },
  },
];

interface TaxApiResponse {
  income_after_tax: number;
  federal_taxes_owed: number;
  region_taxes_owed: number;
  fica_total: number;
  total_taxes_owed: number;
  total_effective_tax_rate: number;
}

interface TaxData {
  grossIncome: number;
  netIncome: number;
  federalTax: number;
  stateTax: number;
  fica: number;
  totalTax: number;
  effectiveRate: number;
}

async function fetchTaxData(income: number, state: string): Promise<TaxData | null> {
  const apiKey = process.env.API_NINJAS_KEY;
  
  if (!apiKey) {
    console.error('API_NINJAS_KEY not found in environment');
    process.exit(1);
  }

  const region = state === 'CA' ? 'CA' : 'VA';
  const url = `https://api.api-ninjas.com/v1/incometaxcalculator?country=US&region=${region}&income=${Math.round(income)}&filing_status=single`;

  try {
    const response = await fetch(url, {
      headers: { 'X-Api-Key': apiKey },
    });

    if (!response.ok) {
      console.error(`API error for income ${income}, state ${state}: ${response.status}`);
      return null;
    }

    const data: TaxApiResponse = await response.json();
    
    return {
      grossIncome: Math.round(income),
      netIncome: Math.round(data.income_after_tax),
      federalTax: Math.round(data.federal_taxes_owed),
      stateTax: Math.round(data.region_taxes_owed),
      fica: Math.round(data.fica_total),
      totalTax: Math.round(data.total_taxes_owed),
      effectiveRate: Math.round(data.total_effective_tax_rate * 10000) / 10000,
    };
  } catch (error) {
    console.error(`Fetch error for income ${income}, state ${state}:`, error);
    return null;
  }
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log('Fetching tax data for base salary levels...\n');

  // Collect unique (income, state) combinations from base salaries only
  const combinations: { income: number; state: string; company: string; level: string }[] = [];
  
  for (const company of COMPANIES) {
    for (const level of company.levels) {
      const salaries = company.salaries[level as keyof typeof company.salaries];
      
      // SF -> CA
      combinations.push({
        income: salaries.sf,
        state: 'CA',
        company: company.name,
        level,
      });
      
      // NoVA -> VA
      combinations.push({
        income: salaries.nova,
        state: 'VA',
        company: company.name,
        level,
      });
    }
  }

  console.log(`Found ${combinations.length} salary/state combinations to calculate\n`);

  const taxData: Record<string, TaxData> = {};
  let completed = 0;
  let errors = 0;

  for (const combo of combinations) {
    const key = `${combo.income}-${combo.state}`;
    
    // Skip if we already have this exact combination
    if (taxData[key]) {
      console.log(`  ${combo.company} ${combo.level} (${combo.state}): Using cached $${combo.income.toLocaleString()}`);
      completed++;
      continue;
    }

    console.log(`  ${combo.company} ${combo.level} (${combo.state}): Fetching $${combo.income.toLocaleString()}...`);
    
    const data = await fetchTaxData(combo.income, combo.state);
    
    if (data) {
      taxData[key] = data;
      console.log(`    -> Net: $${data.netIncome.toLocaleString()} (${(data.effectiveRate * 100).toFixed(1)}% effective rate)`);
      completed++;
    } else {
      console.log(`    -> FAILED`);
      errors++;
    }

    // Rate limiting
    await sleep(150);
  }

  console.log('\n----------------------------------------');
  console.log(`Completed: ${completed}, Errors: ${errors}`);
  console.log('----------------------------------------\n');

  const outputPath = path.join(__dirname, '..', 'src', 'lib', 'tax-data.json');
  
  const output = {
    generatedAt: new Date().toISOString(),
    description: 'Tax data for base salary levels. Effective rates can be applied to inflated salaries.',
    totalCombinations: Object.keys(taxData).length,
    data: taxData,
  };

  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));

  console.log(`Tax data written to: ${outputPath}`);
  console.log(`Total unique combinations: ${Object.keys(taxData).length}`);
}

main().catch(console.error);
