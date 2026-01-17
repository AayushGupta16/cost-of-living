/**
 * Script to scrape salary data from levels.fyi
 * 
 * Run with: npx tsx scripts/scrape-levels-fyi.ts
 * 
 * This fetches real salary data for all companies and locations,
 * then updates src/lib/data.ts with accurate figures.
 */

import * as fs from 'fs';
import * as path from 'path';

interface CompanyConfig {
  name: string;
  slug: string;
  levels: string[];
  // Map levels.fyi level names (lowercase) to our level names
  levelMapping: Record<string, string>;
}

interface LocationConfig {
  name: string;
  key: 'sf' | 'nova';
  urlPath: string;
  dma?: string;
}

const COMPANIES: CompanyConfig[] = [
  {
    name: 'Amazon',
    slug: 'amazon',
    levels: ['L4', 'L5', 'L6', 'L7'],
    levelMapping: {
      'sde i': 'L4',
      'sde ii': 'L5',
      'sde iii': 'L6',
      'principal sde': 'L7',
      'senior sde': 'L6',
    },
  },
  {
    name: 'Meta',
    slug: 'meta',
    levels: ['E3', 'E4', 'E5', 'E6'],
    levelMapping: {
      'e3': 'E3',
      'e4': 'E4',
      'e5': 'E5',
      'e6': 'E6',
      'ic3': 'E3',
      'ic4': 'E4',
      'ic5': 'E5',
      'ic6': 'E6',
    },
  },
  {
    name: 'Google',
    slug: 'google',
    levels: ['L3', 'L4', 'L5', 'L6'],
    levelMapping: {
      'l3': 'L3',
      'l4': 'L4',
      'l5': 'L5',
      'l6': 'L6',
      'swe ii': 'L3',
      'software engineer ii': 'L3',
      'swe iii': 'L4',
      'software engineer iii': 'L4',
      'senior software engineer': 'L5',
      'senior': 'L5',
      'staff software engineer': 'L6',
      'staff': 'L6',
    },
  },
  {
    name: 'Apple',
    slug: 'apple',
    levels: ['ICT2', 'ICT3', 'ICT4', 'ICT5'],
    levelMapping: {
      'ict2': 'ICT2',
      'ict3': 'ICT3',
      'ict4': 'ICT4',
      'ict5': 'ICT5',
      'software engineer': 'ICT2',
      'software engineer ii': 'ICT2',
      'senior software engineer': 'ICT3',
      'staff software engineer': 'ICT4',
      'principal engineer': 'ICT5',
    },
  },
  {
    name: 'Microsoft',
    slug: 'microsoft',
    levels: ['59-60', '61-62', '63-64', '65-66'],
    levelMapping: {
      '59': '59-60',
      '60': '59-60',
      '61': '61-62',
      '62': '61-62',
      '63': '63-64',
      '64': '63-64',
      '65': '65-66',
      '66': '65-66',
      'sde': '59-60',
      'sde i': '59-60',
      'sde ii': '61-62',
      'senior sde': '63-64',
      'principal sde': '65-66',
    },
  },
  {
    name: 'NVIDIA',
    slug: 'nvidia',
    levels: ['IC1', 'IC2', 'IC3', 'IC4'],
    levelMapping: {
      'ic1': 'IC1',
      'ic2': 'IC2',
      'ic3': 'IC3',
      'ic4': 'IC4',
      'software engineer': 'IC1',
      'software engineer i': 'IC1',
      'software engineer ii': 'IC2',
      'senior software engineer': 'IC3',
      'staff software engineer': 'IC4',
    },
  },
];

const LOCATIONS: LocationConfig[] = [
  {
    name: 'San Francisco Bay Area',
    key: 'sf',
    urlPath: 'san-francisco-bay-area',
  },
  {
    name: 'Northern Virginia / Washington DC',
    key: 'nova',
    urlPath: 'northern-virginia-washington-dc',
    dma: '511',
  },
];

interface SalarySubmission {
  level: string;
  totalCompensation: number;
  baseSalary: number;
  avgAnnualStockGrantValue?: number;
  avgAnnualBonusValue?: number;
}

interface AggregatedSalary {
  level: string;
  median: number;
  p25: number;
  p75: number;
  count: number;
  samples: number[];
}

interface ScrapedData {
  company: string;
  location: string;
  locationKey: 'sf' | 'nova';
  salaries: AggregatedSalary[];
  scrapedAt: string;
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchLevelsFyiPage(company: string, location: LocationConfig): Promise<string> {
  const url = location.dma
    ? `https://www.levels.fyi/companies/${company}/salaries/software-engineer/locations/${location.urlPath}?dma=${location.dma}`
    : `https://www.levels.fyi/companies/${company}/salaries/software-engineer/locations/${location.urlPath}`;

  console.log(`  Fetching: ${url}`);

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Cache-Control': 'no-cache',
      'Cookie': 'locale=en-US; salaryFormat=annual; currency=USD; currencyExchangeRate=1',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }

  return response.text();
}

function extractJsonFromHtml(html: string): any {
  const nextDataMatch = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  
  if (nextDataMatch) {
    try {
      return JSON.parse(nextDataMatch[1]);
    } catch (e) {
      console.error('Failed to parse __NEXT_DATA__');
    }
  }
  
  return null;
}

function findSalarySubmissions(obj: any, submissions: SalarySubmission[] = []): SalarySubmission[] {
  if (!obj) return submissions;
  
  if (Array.isArray(obj)) {
    for (const item of obj) {
      findSalarySubmissions(item, submissions);
    }
  } else if (typeof obj === 'object') {
    // Check if this object looks like a salary submission
    if (obj.level && obj.totalCompensation && obj.baseSalary && obj.jobFamily) {
      submissions.push({
        level: obj.level,
        totalCompensation: obj.totalCompensation,
        baseSalary: obj.baseSalary,
        avgAnnualStockGrantValue: obj.avgAnnualStockGrantValue,
        avgAnnualBonusValue: obj.avgAnnualBonusValue,
      });
    } else {
      // Recurse into object properties
      for (const key of Object.keys(obj)) {
        findSalarySubmissions(obj[key], submissions);
      }
    }
  }
  
  return submissions;
}

function calculatePercentile(arr: number[], percentile: number): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const index = (percentile / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  
  if (lower === upper) {
    return sorted[lower];
  }
  
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

function aggregateSalaries(submissions: SalarySubmission[], company: CompanyConfig): AggregatedSalary[] {
  // Group by our level names
  const byLevel: Record<string, number[]> = {};
  
  for (const sub of submissions) {
    const levelLower = sub.level.toLowerCase().trim();
    const mappedLevel = company.levelMapping[levelLower];
    
    if (mappedLevel && sub.totalCompensation > 0) {
      if (!byLevel[mappedLevel]) {
        byLevel[mappedLevel] = [];
      }
      byLevel[mappedLevel].push(sub.totalCompensation);
    }
  }
  
  // Calculate aggregates for each level
  const results: AggregatedSalary[] = [];
  
  for (const level of company.levels) {
    const values = byLevel[level] || [];
    
    if (values.length > 0) {
      results.push({
        level,
        median: Math.round(calculatePercentile(values, 50)),
        p25: Math.round(calculatePercentile(values, 25)),
        p75: Math.round(calculatePercentile(values, 75)),
        count: values.length,
        samples: values.sort((a, b) => a - b),
      });
    } else {
      results.push({
        level,
        median: 0,
        p25: 0,
        p75: 0,
        count: 0,
        samples: [],
      });
    }
  }
  
  return results;
}

async function scrapeCompanyLocation(company: CompanyConfig, location: LocationConfig): Promise<ScrapedData | null> {
  try {
    const html = await fetchLevelsFyiPage(company.slug, location);
    const jsonData = extractJsonFromHtml(html);
    
    if (!jsonData) {
      console.warn(`    Could not extract JSON data`);
      return null;
    }
    
    // Save JSON for debugging
    const debugJsonPath = path.join(__dirname, '..', 'debug', `${company.slug}-${location.key}.json`);
    fs.mkdirSync(path.dirname(debugJsonPath), { recursive: true });
    fs.writeFileSync(debugJsonPath, JSON.stringify(jsonData, null, 2));
    
    // Find all salary submissions
    const submissions = findSalarySubmissions(jsonData);
    console.log(`    Found ${submissions.length} salary submissions`);
    
    // Log unique levels found
    const uniqueLevels = [...new Set(submissions.map(s => s.level))];
    console.log(`    Levels found: ${uniqueLevels.join(', ')}`);
    
    // Aggregate by level
    const aggregated = aggregateSalaries(submissions, company);
    
    return {
      company: company.name,
      location: location.name,
      locationKey: location.key,
      salaries: aggregated,
      scrapedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`    Error: ${error}`);
    return null;
  }
}

function generateDataTs(allData: ScrapedData[]): string {
  // Organize data by company
  const byCompany: Record<string, Record<string, { sf: number; nova: number }>> = {};
  
  for (const data of allData) {
    if (!byCompany[data.company]) {
      byCompany[data.company] = {};
    }
    
    for (const salary of data.salaries) {
      if (!byCompany[data.company][salary.level]) {
        byCompany[data.company][salary.level] = { sf: 0, nova: 0 };
      }
      if (salary.median > 0) {
        byCompany[data.company][salary.level][data.locationKey] = salary.median;
      }
    }
  }
  
  // Generate the TypeScript code
  const companies = COMPANIES.map(company => {
    const salaries = byCompany[company.name] || {};
    const salaryEntries = company.levels
      .map(level => {
        const data = salaries[level] || { sf: 0, nova: 0 };
        return `      ${level.includes('-') ? `'${level}'` : level}: { sf: ${data.sf}, nova: ${data.nova} }`;
      })
      .join(',\n');
    
    return `  {
    name: '${company.name}',
    levels: [${company.levels.map(l => `'${l}'`).join(', ')}],
    salaries: {
${salaryEntries},
    },
  }`;
  }).join(',\n');

  const now = new Date().toISOString().split('T')[0];
  
  return `import { CompanyData, CareerTrajectory } from './types';

// Salary data scraped from levels.fyi (${now})
// Total compensation = base + stock + bonus (median values)
export const COMPANIES: CompanyData[] = [
${companies},
];

export const TRAJECTORIES: CareerTrajectory[] = [
  {
    name: 'Conservative',
    description: 'Entry to Mid career, some reach Senior',
    promotionSchedule: { 0: 0, 1: 4, 2: 12 },
  },
  {
    name: 'Moderate',
    description: 'Reach Senior, maybe Staff late career',
    promotionSchedule: { 0: 0, 1: 2, 2: 5, 3: 15 },
  },
  {
    name: 'Aggressive',
    description: 'Staff by mid-career, top performer',
    promotionSchedule: { 0: 0, 1: 1.5, 2: 3.5, 3: 7 },
  },
];

export const DEFAULT_EXPENSES = {
  nova: {
    rent: { 0: 1900, 1: 2400, 2: 3000, 3: 3700 },
    groceriesBaseline: 500,
    otherBaseline: 800,
  },
  sf: {
    rent: { 0: 2600, 1: 3200, 2: 4200, 3: 5000 },
    groceriesBaseline: 700,
    otherBaseline: 1200,
  },
};
`;
}

async function main() {
  console.log('Scraping salary data from levels.fyi...\n');
  
  const allData: ScrapedData[] = [];
  
  for (const company of COMPANIES) {
    console.log(`${company.name}:`);
    
    for (const location of LOCATIONS) {
      console.log(`  ${location.name}:`);
      const data = await scrapeCompanyLocation(company, location);
      
      if (data) {
        allData.push(data);
        console.log(`    Results:`);
        for (const s of data.salaries) {
          if (s.count > 0) {
            console.log(`      ${s.level}: $${s.median.toLocaleString()} (n=${s.count}, p25=$${s.p25.toLocaleString()}, p75=$${s.p75.toLocaleString()})`);
          } else {
            console.log(`      ${s.level}: No data`);
          }
        }
      }
      
      // Rate limiting - be nice to their servers
      await sleep(2000);
    }
    console.log('');
  }
  
  // Save raw scraped data
  const rawDataPath = path.join(__dirname, '..', 'src', 'lib', 'salary-data-raw.json');
  fs.writeFileSync(rawDataPath, JSON.stringify(allData, null, 2));
  console.log(`Raw data saved to: ${rawDataPath}`);
  
  // Generate data.ts
  const dataTs = generateDataTs(allData);
  const dataTsPath = path.join(__dirname, '..', 'src', 'lib', 'data.ts');
  fs.writeFileSync(dataTsPath, dataTs);
  console.log(`Updated: ${dataTsPath}`);
  
  console.log('\nDone! Review the output above for any missing data.');
}

main().catch(console.error);
