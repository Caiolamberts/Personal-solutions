import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { MonthlyStats, CATEGORY_LABELS, CATEGORY_COLORS, TARGET_PERCENTAGES, Category } from '../types';
import { Target, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import CurrencyBar from './CurrencyBar';

interface Props {
  stats: MonthlyStats;
  monthlyIncomeTarget: number;
}

const Dashboard: React.FC<Props> = ({ stats, monthlyIncomeTarget }) => {
  // Prepare data for the Pie Chart
  const chartData = Object.entries(stats.byCategory).map(([key, value]) => ({
    name: CATEGORY_LABELS[key as Category].split('(')[0].trim(),
    value: value as number,
    key: key as Category
  })).filter(item => item.value > 0);

  // Fallback for empty chart
  const hasData = chartData.length > 0;
  const emptyData = [{ name: 'Sem dados', value: 1 }];

  // Calculate Balance
  const balance = stats.totalIncome - stats.totalExpenses;

  // Helper to render progress bars
  const renderProgressBar = (cat: Category) => {
    const spent = stats.byCategory[cat];
    const target = monthlyIncomeTarget * TARGET_PERCENTAGES[cat];
    const percentage = Math.min((spent / target) * 100, 100);
    const isOver = spent > target;

    return (
      <div key={cat} className="mb-5 last:mb-0 group">
        <div className="flex justify-between items-end mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{CATEGORY_LABELS[cat]}</span>
          <div className="text-right">
            <span className={`text-sm font-bold ${isOver ? 'text-red-500 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'}`}>
              R$ {spent.toFixed(2)}
            </span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400 block uppercase tracking-wide">
               Meta: R$ {target.toFixed(2)}
            </span>
          </div>
        </div>
        <div className="w-full bg-gray-200/50 dark:bg-gray-700/30 rounded-full h-3 overflow-hidden shadow-inner backdrop-blur-sm">
          <div
            className="h-3 rounded-full transition-all duration-700 ease-out relative shadow-sm"
            style={{
              width: `${target > 0 ? percentage : 0}%`,
              backgroundColor: isOver ? '#ef4444' : CATEGORY_COLORS[cat]
            }}
          >
             {/* Simple shine effect */}
             <div className="absolute top-0 left-0 right-0 bottom-0 bg-gradient-to-b from-white/30 to-transparent"></div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Currency Ticker */}
      <CurrencyBar />

      {/* Top Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/60 dark:bg-gray-800/40 backdrop-blur-xl p-5 rounded-3xl shadow-sm border border-white/40 dark:border-white/5 transition-all hover:bg-white/70 dark:hover:bg-gray-800/50">
          <div className="flex items-center gap-2 mb-2">
             <div className="p-1.5 bg-green-100/50 dark:bg-green-900/30 rounded-lg backdrop-blur-md">
                <TrendingUp size={16} className="text-green-600 dark:text-green-400" />
             </div>
             <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Entradas</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
            R$ {stats.totalIncome.toFixed(2)}
          </div>
        </div>
        <div className="bg-white/60 dark:bg-gray-800/40 backdrop-blur-xl p-5 rounded-3xl shadow-sm border border-white/40 dark:border-white/5 transition-all hover:bg-white/70 dark:hover:bg-gray-800/50">
          <div className="flex items-center gap-2 mb-2">
             <div className="p-1.5 bg-red-100/50 dark:bg-red-900/30 rounded-lg backdrop-blur-md">
                <TrendingDown size={16} className="text-red-600 dark:text-red-400" />
             </div>
             <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Saídas</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
            R$ {stats.totalExpenses.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="bg-white/60 dark:bg-gray-800/40 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/40 dark:border-white/5 flex items-center justify-between transition-all">
         <div>
            <div className="text-sm text-gray-600 dark:text-gray-400 font-medium mb-1">Saldo Atual</div>
            <div className={`text-3xl font-bold tracking-tight ${balance >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-red-500 dark:text-red-400'}`}>
                R$ {balance.toFixed(2)}
            </div>
         </div>
         <div className={`p-3 rounded-2xl backdrop-blur-md ${balance >= 0 ? 'bg-blue-50/50 dark:bg-blue-900/20' : 'bg-red-50/50 dark:bg-red-900/20'}`}>
            {balance >= 0 ? 
                <TrendingUp className="text-blue-500 dark:text-blue-400" size={28} /> : 
                <AlertTriangle className="text-red-500 dark:text-red-400" size={28} />
            }
         </div>
      </div>

      {/* Progress Section */}
      <div className="bg-white/60 dark:bg-gray-800/40 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/40 dark:border-white/5 transition-all">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
          <Target size={20} className="text-blue-500" />
          Minhas Metas
        </h3>
        {monthlyIncomeTarget === 0 ? (
           <div className="p-4 bg-yellow-50/50 dark:bg-yellow-900/20 backdrop-blur-md text-yellow-800 dark:text-yellow-200 rounded-2xl text-sm border border-yellow-100/50 dark:border-yellow-900/30">
             Defina sua renda mensal nas configurações para ver as metas calculadas.
           </div>
        ) : (
          <div className="space-y-1">
            {renderProgressBar(Category.FIXED)}
            {renderProgressBar(Category.VARIABLE)}
            {renderProgressBar(Category.SAVINGS)}
            {renderProgressBar(Category.TRAVEL)}
          </div>
        )}
      </div>

      {/* Chart Section */}
      <div className="bg-white/60 dark:bg-gray-800/40 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/40 dark:border-white/5 transition-all">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Distribuição</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={hasData ? chartData : emptyData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={85}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {hasData ? (
                  chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.key]} style={{filter: 'drop-shadow(0px 0px 5px rgba(0,0,0,0.2))'}} />
                  ))
                ) : (
                  <Cell fill="#374151" />
                )}
              </Pie>
              <Tooltip 
                formatter={(value: number) => `R$ ${value.toFixed(2)}`}
                contentStyle={{ 
                    backgroundColor: 'rgba(31, 41, 55, 0.8)', 
                    backdropFilter: 'blur(10px)',
                    borderRadius: '16px', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    color: '#f3f4f6',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' 
                }}
                itemStyle={{ color: '#f3f4f6' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        {/* Legend */}
        <div className="grid grid-cols-2 gap-3 mt-4">
            {chartData.map((entry) => (
                <div key={entry.key} className="flex items-center p-2 rounded-lg bg-white/40 dark:bg-gray-700/30 backdrop-blur-sm border border-white/20 dark:border-white/5">
                    <div className="w-2.5 h-2.5 rounded-full mr-2 shadow-sm" style={{ backgroundColor: CATEGORY_COLORS[entry.key] }}></div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{entry.name}</span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;