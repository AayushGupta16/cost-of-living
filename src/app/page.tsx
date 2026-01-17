import Calculator from '@/components/Calculator';

export default function Home() {
  return (
    <main className="min-h-screen bg-terminal-bg-primary relative">
      {/* Background grid pattern */}
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-30 pointer-events-none" />
      
      {/* Ambient glow effects */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-gradient-radial from-terminal-accent-gold/5 via-transparent to-transparent pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[800px] h-[800px] bg-gradient-radial from-terminal-accent-cyan/5 via-transparent to-transparent pointer-events-none" />
      
      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <header className="pt-16 pb-12 px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            {/* Top bar */}
            <div className="flex items-center justify-between mb-16 opacity-0 animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-terminal-accent-gold animate-pulse" />
                <span className="text-terminal-text-secondary text-sm font-mono tracking-wider uppercase">
                  Live Calculator
                </span>
              </div>
              <div className="text-terminal-text-muted text-xs font-mono">
                Updated Jan 2026
              </div>
            </div>
            
            {/* Main headline */}
            <div className="space-y-6 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <h1 className="font-display text-5xl md:text-7xl lg:text-8xl tracking-tight leading-[0.9]">
                <span className="text-terminal-text-primary">Where should</span>
                <br />
                <span className="text-terminal-text-primary">you </span>
                <span className="text-gradient-gold">build wealth</span>
                <span className="text-terminal-text-primary">?</span>
              </h1>
              
              <p className="text-terminal-text-secondary text-lg md:text-xl max-w-2xl leading-relaxed">
                A data-driven comparison of 40-year wealth accumulation for Big Tech engineers 
                in <span className="text-terminal-accent-cyan font-semibold">San Francisco</span> vs 
                <span className="text-terminal-accent-emerald font-semibold"> Arlington, VA</span>.
              </p>
            </div>
            
            {/* Stats row */}
            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 opacity-0 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              {[
                { value: '3', label: 'Companies', suffix: '' },
                { value: '40', label: 'Year Projection', suffix: 'yr' },
                { value: '7', label: 'Annual Return', suffix: '%' },
                { value: 'L4-L7', label: 'Career Levels', suffix: '' },
              ].map((stat, i) => (
                <div key={i} className="group">
                  <div className="text-3xl md:text-4xl font-display text-terminal-text-primary group-hover:text-terminal-accent-gold transition-colors">
                    {stat.value}<span className="text-terminal-text-secondary">{stat.suffix}</span>
                  </div>
                  <div className="text-terminal-text-secondary text-sm font-mono uppercase tracking-wider mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </header>
        
        {/* Divider */}
        <div className="divider-glow max-w-6xl mx-auto" />
        
        {/* Calculator */}
        <section className="py-12 px-6 lg:px-8">
          <Calculator />
        </section>
        
        {/* Methodology Section */}
        <section className="py-20 px-6 lg:px-8 border-t border-terminal-text-dim/10">
          <div className="max-w-6xl mx-auto">
            <div className="mb-12">
              <span className="text-terminal-accent-gold font-mono text-sm uppercase tracking-widest">
                Methodology
              </span>
              <h2 className="font-display text-3xl md:text-4xl text-terminal-text-primary mt-3">
                How we calculate your future
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                {
                  title: 'Salary Data',
                  description: 'Total compensation (base + bonus + RSUs) sourced from levels.fyi for L4 through L7 equivalents across major tech companies. Location-adjusted for SF and NoVa markets.',
                  icon: '₿',
                },
                {
                  title: 'Tax Calculations',
                  description: '2026 federal brackets, California state tax (with Mental Health Services surcharge), Virginia state tax, plus FICA (Social Security + Medicare). All deductions calculated.',
                  icon: '⚖',
                },
                {
                  title: 'Living Expenses',
                  description: 'Median 1BR rent by career level, groceries, utilities, transportation, and discretionary spending based on regional cost-of-living indices.',
                  icon: '◎',
                },
                {
                  title: 'Growth Model',
                  description: '7% annual investment return (S&P 500 average), 3% salary growth, 3% inflation adjustment. Lifestyle inflation scales with promotions.',
                  icon: '↗',
                },
              ].map((item, i) => (
                <div 
                  key={i} 
                  className="card-elevated p-8 group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-terminal-bg-tertiary flex items-center justify-center text-2xl group-hover:bg-terminal-accent-gold/10 transition-colors">
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display text-lg text-terminal-text-primary mb-2 group-hover:text-terminal-accent-gold transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-terminal-text-secondary text-sm leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Footer */}
        <footer className="py-12 px-6 lg:px-8 border-t border-terminal-text-dim/20">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-terminal-accent-emerald" />
              <span className="text-terminal-text-secondary text-sm font-mono">
                HCOL Calculator v1.0
              </span>
            </div>
            <p className="text-terminal-text-muted text-sm text-center md:text-right max-w-md">
              This is a financial modeling tool for educational purposes. 
              Actual results will vary based on market conditions, career trajectory, and personal circumstances.
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}
