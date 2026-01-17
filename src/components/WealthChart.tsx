"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface WealthChartProps {
  data: any[];
}

const formatCurrency = (value: number) => {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(0)}M`;
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(0)}K`;
  }
  return `$${value}`;
};

const formatFullCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD', 
    maximumFractionDigits: 0 
  }).format(value);
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const novaData = payload.find((p: any) => p.dataKey === 'novaWealth');
    const sfData = payload.find((p: any) => p.dataKey === 'sfWealth');
    const diff = (sfData?.value || 0) - (novaData?.value || 0);
    
    return (
      <div className="bg-terminal-bg-elevated border border-terminal-text-muted/30 rounded-xl p-5 shadow-elevated backdrop-blur-sm">
        <div className="text-terminal-text-primary text-sm font-mono uppercase tracking-wider mb-4 font-bold">
          Year {label}
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-10">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-terminal-accent-emerald shadow-sm" />
              <span className="text-terminal-text-primary text-sm font-medium">Arlington</span>
            </div>
            <span className="text-terminal-accent-emerald font-mono font-bold text-base">
              {formatFullCurrency(novaData?.value || 0)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-10">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-terminal-accent-cyan shadow-sm" />
              <span className="text-terminal-text-primary text-sm font-medium">San Francisco</span>
            </div>
            <span className="text-terminal-accent-cyan font-mono font-bold text-base">
              {formatFullCurrency(sfData?.value || 0)}
            </span>
          </div>
          <div className="pt-3 mt-3 border-t border-terminal-text-muted/30">
            <div className="flex items-center justify-between">
              <span className="text-terminal-text-secondary text-sm">Difference</span>
              <span className={`font-mono font-bold text-base ${
                diff > 0 ? 'text-terminal-accent-cyan' : 'text-terminal-accent-emerald'
              }`}>
                {diff > 0 ? '+' : ''}{formatFullCurrency(diff)}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const CustomLegend = ({ payload }: any) => {
  return (
    <div className="flex items-center justify-center gap-10 mb-6">
      {payload?.map((entry: any, index: number) => (
        <div key={index} className="flex items-center gap-3">
          <div 
            className="w-5 h-1.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-terminal-text-primary text-sm font-semibold">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function WealthChart({ data }: WealthChartProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="w-full h-[450px] flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-terminal-accent-gold animate-pulse" />
          <span className="text-terminal-text-muted text-sm font-mono">Loading chart...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[450px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
        >
          <defs>
            {/* Arlington gradient */}
            <linearGradient id="novaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            {/* SF gradient */}
            <linearGradient id="sfGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
            </linearGradient>
          </defs>
          
          <CartesianGrid 
            strokeDasharray="3 3" 
            vertical={false} 
            stroke="rgba(255,255,255,0.05)" 
          />
          
          <XAxis 
            dataKey="year" 
            tickFormatter={(val) => `${val}yr`}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#8a8a8a', fontSize: 12, fontFamily: 'var(--font-ibm-plex-mono)', fontWeight: 500 }}
            interval={4}
            dy={10}
          />
          
          <YAxis 
            tickFormatter={formatCurrency}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#8a8a8a', fontSize: 12, fontFamily: 'var(--font-ibm-plex-mono)', fontWeight: 500 }}
            width={70}
            dx={-10}
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          <Legend content={<CustomLegend />} />
          
          <Area
            type="monotone"
            dataKey="novaWealth"
            name="Arlington, VA"
            stroke="#10b981"
            strokeWidth={2.5}
            fill="url(#novaGradient)"
            dot={false}
            activeDot={{ 
              r: 6, 
              strokeWidth: 2, 
              stroke: '#10b981',
              fill: '#0d0d12'
            }}
          />
          
          <Area
            type="monotone"
            dataKey="sfWealth"
            name="San Francisco, CA"
            stroke="#06b6d4"
            strokeWidth={2.5}
            fill="url(#sfGradient)"
            dot={false}
            activeDot={{ 
              r: 6, 
              strokeWidth: 2, 
              stroke: '#06b6d4',
              fill: '#0d0d12'
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
