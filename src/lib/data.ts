import { CompanyData, CareerTrajectory } from './types';

// Salary data scraped from levels.fyi (2026-01-17)
// Total compensation = base + stock + bonus (median values)
export const COMPANIES: CompanyData[] = [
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
