"use client";

import { useState, useMemo } from 'react';
import { COMPANIES, TRAJECTORIES, DEFAULT_EXPENSES } from '@/lib/data';
import { Company, CareerTrajectory, MonthlyExpenses } from '@/lib/types';
import { projectWealthSync } from '@/lib/projection';
import WealthChart from './WealthChart';

const GoldenGateIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M2 24h28M6 24V12M26 24V12M6 12c0-4 4-8 10-8s10 4 10 8M11 24V16M21 24V16M16 24V14" strokeLinecap="round"/>
  </svg>
);

const CapitolIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M4 28h24M6 28V18h4v10M22 28V18h4v10M12 28V20h8v8M16 20V14M12 14h8M16 14V8M14 8h4" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="16" cy="6" r="2"/>
  </svg>
);

export default function Calculator() {
  const [selectedCompany, setSelectedCompany] = useState<Company>('Amazon');
  const [selectedTrajectory, setSelectedTrajectory] = useState<CareerTrajectory>(TRAJECTORIES[1]);
  const [initialAge, setInitialAge] = useState(22);
  const [lifestyleInflation, setLifestyleInflation] = useState(0.2);

  const [expenses, setExpenses] = useState<Record<'sf' | 'nova', MonthlyExpenses>>({
    sf: { ...DEFAULT_EXPENSES.sf, rent: { ...DEFAULT_EXPENSES.sf.rent } },
    nova: { ...DEFAULT_EXPENSES.nova, rent: { ...DEFAULT_EXPENSES.nova.rent } },
  });

  const investmentReturn = 0.07;
  const inflationRate = 0.03;

  const currentCompany = COMPANIES.find(c => c.name === selectedCompany)!;

  const projectionData = useMemo(() => {
    const params = {
      company: currentCompany,
      trajectory: selectedTrajectory,
      years: 40,
      initialAge,
      investmentReturn,
      inflationRate,
      lifestyleInflation,
    };

    const sfResults = projectWealthSync({
      ...params,
      location: 'sf',
      expenses: expenses.sf,
    });

    const novaResults = projectWealthSync({
      ...params,
      location: 'nova',
      expenses: expenses.nova,
    });

    return sfResults.map((sf, index) => ({
      year: sf.year,
      age: sf.age,
      level: sf.level,
      sfGross: sf.grossIncome,
      novaGross: novaResults[index].grossIncome,
      sfSavings: sf.savings,
      novaSavings: novaResults[index].savings,
      sfWealth: sf.totalWealth,
      novaWealth: novaResults[index].totalWealth,
    }));
  }, [currentCompany, selectedTrajectory, initialAge, lifestyleInflation, expenses]);

  const summary = useMemo(() => {
    const getAtYear = (yr: number) => {
      const d = projectionData[yr];
      const diff = d.sfWealth - d.novaWealth;
      return {
        sf: d.sfWealth,
        nova: d.novaWealth,
        diff,
        winner: diff > 0 ? 'SF' : 'Arlington'
      };
    };

    return {
      yr10: getAtYear(10),
      yr20: getAtYear(20),
      yr30: getAtYear(30),
      yr40: getAtYear(40),
    };
  }, [projectionData]);

  const resetToDefaults = () => {
    setExpenses({
      sf: { ...DEFAULT_EXPENSES.sf, rent: { ...DEFAULT_EXPENSES.sf.rent } },
      nova: { ...DEFAULT_EXPENSES.nova, rent: { ...DEFAULT_EXPENSES.nova.rent } },
    });
    setLifestyleInflation(0.2);
  };

  const handleRentChange = (loc: 'sf' | 'nova', levelIdx: number, val: number) => {
    setExpenses(prev => ({
      ...prev,
      [loc]: {
        ...prev[loc],
        rent: { ...prev[loc].rent, [levelIdx]: val }
      }
    }));
  };

  const handleBaselineChange = (loc: 'sf' | 'nova', type: 'groceries' | 'other', val: number) => {
    setExpenses(prev => ({
      ...prev,
      [loc]: {
        ...prev[loc],
        [type === 'groceries' ? 'groceriesBaseline' : 'otherBaseline']: val
      }
    }));
  };

  const formatMoney = (val: number) => 
    new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: 'USD', 
      maximumFractionDigits: 0 
    }).format(val);

  const formatCompact = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
    return `$${val}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Company Selector */}
      <section className="card-elevated p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-terminal-accent-gold font-mono text-xs uppercase tracking-widest">01</span>
          <h2 className="font-display text-xl text-terminal-text-primary">Select Company</h2>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {COMPANIES.map(company => (
            <button
              key={company.name}
              onClick={() => setSelectedCompany(company.name)}
              className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
                selectedCompany === company.name
                  ? 'bg-terminal-accent-gold text-terminal-bg-primary shadow-glow-sm-gold'
                  : 'bg-terminal-bg-tertiary text-terminal-text-secondary hover:text-terminal-text-primary hover:bg-terminal-bg-elevated border border-transparent hover:border-terminal-text-dim/20'
              }`}
            >
              {company.name}
            </button>
          ))}
        </div>
      </section>

      {/* Career Trajectory */}
      <section className="card-elevated p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-terminal-accent-gold font-mono text-xs uppercase tracking-widest">02</span>
          <h2 className="font-display text-xl text-terminal-text-primary">Career Trajectory</h2>
        </div>
        <p className="text-terminal-text-muted text-sm mb-6">
          How quickly do you expect to progress through engineering levels?
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TRAJECTORIES.map((t, i) => (
            <button
              key={t.name}
              onClick={() => setSelectedTrajectory(t)}
              className={`p-6 rounded-2xl text-left transition-all duration-300 group ${
                selectedTrajectory.name === t.name
                  ? 'bg-terminal-bg-tertiary border-2 border-terminal-accent-gold shadow-glow-gold'
                  : 'bg-terminal-bg-tertiary/50 border-2 border-transparent hover:border-terminal-text-dim/20'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className={`text-3xl transition-transform duration-300 ${
                  selectedTrajectory.name === t.name ? 'scale-110' : 'group-hover:scale-105'
                }`}>
                  {i === 0 ? '🐢' : i === 1 ? '🏃' : '🚀'}
                </span>
                <span className={`font-display text-lg ${
                  selectedTrajectory.name === t.name 
                    ? 'text-terminal-accent-gold' 
                    : 'text-terminal-text-primary group-hover:text-terminal-accent-gold'
                }`}>
                  {t.name}
                </span>
              </div>
              <p className="text-terminal-text-muted text-sm">
                {t.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Monthly Expenses */}
      <section className="card-elevated p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-terminal-accent-gold font-mono text-xs uppercase tracking-widest">03</span>
            <h2 className="font-display text-xl text-terminal-text-primary">Monthly Expenses</h2>
          </div>
          <button 
            onClick={resetToDefaults}
            className="btn-ghost text-sm py-2 px-4 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset
          </button>
        </div>

        {/* Location Tabs */}
        <div className="space-y-8">
          {/* Arlington Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="badge-nova">Arlington, VA</span>
              <span className="text-terminal-text-secondary text-sm">Lower cost, lower state tax</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {currentCompany.levels.map((level, idx) => (
                <div key={level} className="space-y-3 p-4 rounded-xl bg-terminal-bg-tertiary/50">
                  <div className="flex justify-between text-sm">
                    <span className="text-terminal-text-secondary font-medium">{level} Rent</span>
                    <span className="text-terminal-accent-emerald font-mono font-bold">
                      ${expenses.nova.rent[idx].toLocaleString()}
                    </span>
                  </div>
                  <input 
                    type="range" 
                    min="1000" 
                    max="8000" 
                    step="100"
                    value={expenses.nova.rent[idx]}
                    onChange={(e) => handleRentChange('nova', idx, Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3 p-4 rounded-xl bg-terminal-bg-tertiary/50">
                <div className="flex justify-between text-sm">
                  <span className="text-terminal-text-secondary font-medium">Groceries (baseline)</span>
                  <span className="text-terminal-accent-emerald font-mono font-bold">
                    ${expenses.nova.groceriesBaseline.toLocaleString()}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="200" 
                  max="2000" 
                  step="50"
                  value={expenses.nova.groceriesBaseline}
                  onChange={(e) => handleBaselineChange('nova', 'groceries', Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="space-y-3 p-4 rounded-xl bg-terminal-bg-tertiary/50">
                <div className="flex justify-between text-sm">
                  <span className="text-terminal-text-secondary font-medium">Other (baseline)</span>
                  <span className="text-terminal-accent-emerald font-mono font-bold">
                    ${expenses.nova.otherBaseline.toLocaleString()}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="200" 
                  max="3000" 
                  step="50"
                  value={expenses.nova.otherBaseline}
                  onChange={(e) => handleBaselineChange('nova', 'other', Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <div className="divider-glow" />

          {/* SF Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="badge-sf">San Francisco, CA</span>
              <span className="text-terminal-text-secondary text-sm">Higher comp, higher taxes</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {currentCompany.levels.map((level, idx) => (
                <div key={level} className="space-y-3 p-4 rounded-xl bg-terminal-bg-tertiary/50">
                  <div className="flex justify-between text-sm">
                    <span className="text-terminal-text-secondary font-medium">{level} Rent</span>
                    <span className="text-terminal-accent-cyan font-mono font-bold">
                      ${expenses.sf.rent[idx].toLocaleString()}
                    </span>
                  </div>
                  <input 
                    type="range" 
                    min="1000" 
                    max="10000" 
                    step="100"
                    value={expenses.sf.rent[idx]}
                    onChange={(e) => handleRentChange('sf', idx, Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3 p-4 rounded-xl bg-terminal-bg-tertiary/50">
                <div className="flex justify-between text-sm">
                  <span className="text-terminal-text-secondary font-medium">Groceries (baseline)</span>
                  <span className="text-terminal-accent-cyan font-mono font-bold">
                    ${expenses.sf.groceriesBaseline.toLocaleString()}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="200" 
                  max="2000" 
                  step="50"
                  value={expenses.sf.groceriesBaseline}
                  onChange={(e) => handleBaselineChange('sf', 'groceries', Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="space-y-3 p-4 rounded-xl bg-terminal-bg-tertiary/50">
                <div className="flex justify-between text-sm">
                  <span className="text-terminal-text-secondary font-medium">Other (baseline)</span>
                  <span className="text-terminal-accent-cyan font-mono font-bold">
                    ${expenses.sf.otherBaseline.toLocaleString()}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="200" 
                  max="3000" 
                  step="50"
                  value={expenses.sf.otherBaseline}
                  onChange={(e) => handleBaselineChange('sf', 'other', Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Lifestyle Inflation */}
        <div className="mt-8 p-6 rounded-2xl bg-terminal-accent-gold/5 border border-terminal-accent-gold/30">
          <div className="flex justify-between text-sm mb-4">
            <span className="text-terminal-accent-gold font-semibold flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Lifestyle Inflation
            </span>
            <span className="text-terminal-accent-gold font-mono font-bold text-lg">
              +{Math.round(lifestyleInflation * 100)}% per level
            </span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="0.5" 
            step="0.05"
            value={lifestyleInflation}
            onChange={(e) => setLifestyleInflation(Number(e.target.value))}
            className="w-full"
          />
          <p className="text-terminal-text-secondary text-sm mt-4">
            How much do groceries & other expenses increase with each promotion?
          </p>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="card-elevated p-8 overflow-x-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-terminal-accent-gold font-mono text-xs uppercase tracking-widest">04</span>
          <h2 className="font-display text-xl text-terminal-text-primary">Level-by-Level Comparison</h2>
        </div>
        <p className="text-terminal-text-muted text-sm mb-8">
          After taxes and expenses, here&apos;s your annual savings at each career level:
        </p>
        
        <table className="data-table">
          <thead>
            <tr>
              <th>Level</th>
              <th>Arlington Net</th>
              <th>SF Net</th>
              <th>Advantage</th>
            </tr>
          </thead>
          <tbody>
            {currentCompany.levels.map((level, idx) => {
              const yearReached = selectedTrajectory.promotionSchedule[idx] || 0;
              const d = projectionData[Math.floor(yearReached)];
              const diff = d.sfSavings - d.novaSavings;
              const winner = diff > 0 ? 'SF' : 'Arlington';
              
              return (
                <tr key={level}>
                  <td>
                    <span className="font-display text-lg text-terminal-text-primary">{level}</span>
                  </td>
                  <td>
                    <div className="space-y-1">
                      <div className="text-terminal-text-dim text-xs line-through font-mono">
                        {formatMoney(d.novaGross)}
                      </div>
                      <div className="text-terminal-accent-emerald font-mono font-bold text-lg">
                        {formatMoney(d.novaSavings)}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="space-y-1">
                      <div className="text-terminal-text-dim text-xs line-through font-mono">
                        {formatMoney(d.sfGross)}
                      </div>
                      <div className="text-terminal-accent-cyan font-mono font-bold text-lg">
                        {formatMoney(d.sfSavings)}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${
                      winner === 'SF' 
                        ? 'bg-terminal-accent-cyan/15 text-terminal-accent-cyan border border-terminal-accent-cyan/30' 
                        : 'bg-terminal-accent-emerald/15 text-terminal-accent-emerald border border-terminal-accent-emerald/30'
                    }`}>
                      {winner === 'SF' ? <GoldenGateIcon className="w-5 h-5" /> : <CapitolIcon className="w-5 h-5" />}
                      <span>{winner}</span>
                      <span className="font-mono">+{formatCompact(Math.abs(diff))}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        <p className="text-terminal-text-muted text-sm mt-6">
          * All disposable income (net income minus expenses) is assumed to be invested.
        </p>
      </section>

      {/* Wealth Chart */}
      <section className="card-elevated p-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-terminal-accent-gold font-mono text-xs uppercase tracking-widest">05</span>
          <h2 className="font-display text-xl text-terminal-text-primary">Wealth Trajectory</h2>
        </div>
        <p className="text-terminal-text-muted text-sm mb-8">
          Compound growth visualization over your 40-year career (7% annual return):
        </p>
        <WealthChart data={projectionData} />
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { year: 10, label: 'Year 10', age: 'Early 30s', data: summary.yr10 },
          { year: 20, label: 'Year 20', age: 'Early 40s', data: summary.yr20 },
          { year: 30, label: 'Year 30', age: 'Early 50s', data: summary.yr30 },
          { year: 40, label: 'Year 40', age: 'Early 60s', data: summary.yr40 },
        ].map((item) => (
          <div 
            key={item.year}
            className={`p-6 rounded-2xl border-2 transition-all duration-300 ${
              item.data.winner === 'SF'
                ? 'bg-terminal-accent-cyan/5 border-terminal-accent-cyan/30'
                : 'bg-terminal-accent-emerald/5 border-terminal-accent-emerald/30'
            }`}
          >
            <div className="text-terminal-text-muted text-xs font-mono uppercase tracking-wider mb-2">
              {item.label}
            </div>
            <div className="text-terminal-text-secondary text-xs mb-4">
              {item.age}
            </div>
            <div className={`font-display text-xl flex items-center gap-2 ${
              item.data.winner === 'SF' ? 'text-terminal-accent-cyan' : 'text-terminal-accent-emerald'
            }`}>
              {item.data.winner === 'SF' ? <GoldenGateIcon className="w-6 h-6" /> : <CapitolIcon className="w-6 h-6" />}
              <span>{item.data.winner}</span>
            </div>
            <div className={`font-mono text-lg font-bold mt-1 ${
              item.data.winner === 'SF' ? 'text-terminal-accent-cyan' : 'text-terminal-accent-emerald'
            }`}>
              +{formatCompact(Math.abs(item.data.diff))}
            </div>
            <div className="text-terminal-text-muted text-xs font-mono mt-3 space-y-1 pt-3 border-t border-terminal-text-dim/20">
              <div className="flex justify-between">
                <span>Arlington:</span>
                <span className="text-terminal-accent-emerald">{formatCompact(item.data.nova)}</span>
              </div>
              <div className="flex justify-between">
                <span>SF:</span>
                <span className="text-terminal-accent-cyan">{formatCompact(item.data.sf)}</span>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Final Outcome */}
      <section className={`relative overflow-hidden rounded-3xl p-10 text-center ${
        summary.yr40.diff > 0 
          ? 'bg-gradient-to-br from-terminal-accent-cyan/20 via-terminal-bg-secondary to-terminal-bg-secondary' 
          : 'bg-gradient-to-br from-terminal-accent-emerald/20 via-terminal-bg-secondary to-terminal-bg-secondary'
      }`}>
        {/* Decorative elements */}
        <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-20 ${
          summary.yr40.diff > 0 ? 'bg-terminal-accent-cyan' : 'bg-terminal-accent-emerald'
        }`} />
        <div className={`absolute bottom-0 left-0 w-48 h-48 rounded-full blur-3xl opacity-10 ${
          summary.yr40.diff > 0 ? 'bg-terminal-accent-cyan' : 'bg-terminal-accent-emerald'
        }`} />
        
        <div className="relative z-10">
          <div className="text-terminal-text-muted text-xs font-mono uppercase tracking-[0.2em] mb-4">
            40-Year Career Outcome
          </div>
          
          <div className={`font-display text-4xl md:text-5xl lg:text-6xl flex items-center justify-center gap-4 mb-4 ${
            summary.yr40.diff > 0 ? 'text-terminal-accent-cyan' : 'text-terminal-accent-emerald'
          }`}>
            {summary.yr40.winner === 'SF' ? <GoldenGateIcon className="w-12 h-12 md:w-16 md:h-16" /> : <CapitolIcon className="w-12 h-12 md:w-16 md:h-16" />}
            <span>{summary.yr40.winner === 'SF' ? 'San Francisco' : 'Arlington'}</span>
          </div>
          
          <div className="font-mono text-3xl font-bold text-terminal-text-primary mb-2">
            {formatMoney(Math.abs(summary.yr40.diff))} more wealth
          </div>
          
          <div className="text-terminal-text-secondary">
            {Math.abs((summary.yr40.diff / summary.yr40.nova) * 100).toFixed(1)}% financial advantage over your career
          </div>
        </div>
      </section>
      
      <p className="text-center text-terminal-text-muted text-sm italic">
        Pure financial calculation. Assumes 7% annual return (S&P 500 average), 3% inflation, 
        and all disposable income invested. Salary data from levels.fyi (Jan 2026). 
        Tax calculations estimated locally using 2026 brackets.
      </p>
    </div>
  );
}
