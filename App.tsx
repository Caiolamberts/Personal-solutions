import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Settings, 
  History, 
  Sparkles,
  Wallet,
  Trash2,
  Moon,
  Sun
} from 'lucide-react';
import { 
  Transaction, 
  TransactionType, 
  Category, 
  MonthlyStats 
} from './types';
import * as Storage from './services/storageService';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import AIAssistant from './components/AIAssistant';

// Simple navigation enum
enum View {
  DASHBOARD = 'dashboard',
  ADD = 'add',
  HISTORY = 'history',
  AI = 'ai',
  SETTINGS = 'settings'
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyIncome, setMonthlyIncome] = useState<number>(0);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  
  // Initialize data
  useEffect(() => {
    setTransactions(Storage.loadTransactions());
    setMonthlyIncome(Storage.loadMonthlyIncome());
    
    // Theme initialization
    const savedTheme = Storage.loadTheme();
    setIsDarkMode(savedTheme);
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    Storage.saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    Storage.saveMonthlyIncome(monthlyIncome);
  }, [monthlyIncome]);

  // Handle Theme Change
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }
    Storage.saveTheme(isDarkMode);
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleAddTransaction = (description: string, amount: number, type: TransactionType, category: Category) => {
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      description,
      amount,
      type,
      category,
      date: new Date().toISOString()
    };
    setTransactions(prev => [newTransaction, ...prev]);
    setCurrentView(View.DASHBOARD);
  };

  const handleDeleteTransaction = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir esta transação?")) {
        setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  // Calculate stats for current month
  const stats: MonthlyStats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const currentMonthTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const initialStats: MonthlyStats = {
      totalIncome: 0,
      totalExpenses: 0,
      byCategory: {
        [Category.FIXED]: 0,
        [Category.VARIABLE]: 0,
        [Category.SAVINGS]: 0,
        [Category.TRAVEL]: 0
      }
    };

    return currentMonthTransactions.reduce((acc, t) => {
      if (t.type === TransactionType.INCOME) {
        acc.totalIncome += t.amount;
      } else {
        acc.totalExpenses += t.amount;
        if (acc.byCategory[t.category] !== undefined) {
          acc.byCategory[t.category] += t.amount;
        }
      }
      return acc;
    }, initialStats);
  }, [transactions]);

  // View Components
  const renderContent = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return <Dashboard stats={stats} monthlyIncomeTarget={monthlyIncome} />;
      
      case View.ADD:
        return (
          <TransactionForm 
            onAdd={handleAddTransaction} 
            onCancel={() => setCurrentView(View.DASHBOARD)} 
          />
        );
      
      case View.HISTORY:
        return (
          <div className="space-y-4 pb-20 animate-fade-in">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                    <History className="text-blue-500" /> Histórico
                </h2>
                <span className="text-xs font-medium bg-white/50 dark:bg-black/30 backdrop-blur-md text-gray-600 dark:text-gray-300 px-3 py-1 rounded-full border border-white/20 dark:border-white/10">
                    {transactions.length} registros
                </span>
             </div>
             
             {transactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-500 dark:text-gray-400">
                    <Wallet size={48} className="mb-4 opacity-50" />
                    <p>Nenhuma transação registrada.</p>
                </div>
             ) : (
                 transactions.map(t => (
                     <div key={t.id} className="bg-white/60 dark:bg-gray-800/40 backdrop-blur-xl p-4 rounded-2xl shadow-sm border border-white/40 dark:border-white/5 flex justify-between items-center hover:bg-white/80 dark:hover:bg-gray-800/60 transition-all duration-300">
                         <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-inner ${
                                t.type === TransactionType.INCOME ? 'bg-green-100/80 dark:bg-green-900/40 text-green-600 dark:text-green-400' : 'bg-red-100/80 dark:bg-red-900/40 text-red-600 dark:text-red-400'
                            }`}>
                                {t.type === TransactionType.INCOME ? '+' : '-'}
                            </div>
                             <div>
                                 <p className="font-semibold text-gray-800 dark:text-white">{t.description}</p>
                                 <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(t.date).toLocaleDateString()}</p>
                             </div>
                         </div>
                         <div className="flex items-center gap-4">
                             <span className={`font-bold ${t.type === TransactionType.INCOME ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-gray-100'}`}>
                                 R$ {t.amount.toFixed(2)}
                             </span>
                             <button onClick={() => handleDeleteTransaction(t.id)} className="p-2 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition-colors">
                                 <Trash2 size={18} />
                             </button>
                         </div>
                     </div>
                 ))
             )}
          </div>
        );

      case View.AI:
        return <AIAssistant stats={stats} transactions={transactions} monthlyIncomeTarget={monthlyIncome} />;
      
      case View.SETTINGS:
        return (
          <div className="bg-white/60 dark:bg-gray-800/40 backdrop-blur-2xl p-6 rounded-3xl shadow-lg border border-white/40 dark:border-white/5 animate-fade-in transition-all">
             <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-8 flex items-center gap-2">
                <Settings className="text-gray-500 dark:text-gray-400" /> Configurações
             </h2>

             {/* Theme Toggle */}
             <div className="flex items-center justify-between mb-8 p-4 bg-white/40 dark:bg-gray-700/20 rounded-2xl border border-white/30 dark:border-white/5">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${isDarkMode ? 'bg-indigo-500 text-white' : 'bg-orange-100 text-orange-500'}`}>
                        {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
                    </div>
                    <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Modo Escuro</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{isDarkMode ? 'Ativado' : 'Desativado'}</p>
                    </div>
                </div>
                <button 
                    onClick={toggleTheme}
                    className={`relative w-14 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${isDarkMode ? 'bg-indigo-500' : 'bg-gray-300'}`}
                >
                    <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-300 ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
             </div>

             <div className="mb-8">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 ml-1">Renda Mensal (Base de cálculo)</label>
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                    <span className="text-gray-500 dark:text-gray-400 font-semibold">R$</span>
                    </div>
                    <input
                        type="number"
                        step="0.01"
                        value={monthlyIncome || ''}
                        onChange={(e) => setMonthlyIncome(parseFloat(e.target.value) || 0)}
                        className="block w-full rounded-xl border border-gray-200/50 dark:border-gray-700/50 pl-12 pr-4 py-3.5 focus:border-blue-500 focus:ring-blue-500 dark:focus:ring-blue-500/50 bg-white/50 dark:bg-black/20 backdrop-blur-sm text-gray-900 dark:text-white outline-none transition-all shadow-inner"
                        placeholder="0.00"
                    />
                </div>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 ml-1">
                    Valor usado para calcular as metas 40/30/20/10.
                </p>
             </div>
             
             <div className="border-t border-gray-200/30 dark:border-gray-700/30 pt-6">
                <h3 className="font-bold text-gray-800 dark:text-white mb-4">Sobre a Estratégia</h3>
                <div className="grid grid-cols-1 gap-3">
                    <StrategyCard color="bg-red-500" percent="40%" label="Gastos Fixos" desc="Aluguel, Contas" />
                    <StrategyCard color="bg-amber-500" percent="30%" label="Gastos Variáveis" desc="Lazer, Mercado" />
                    <StrategyCard color="bg-emerald-500" percent="20%" label="Investimentos" desc="Futuro, Reserva" />
                    <StrategyCard color="bg-blue-500" percent="10%" label="Sonhos" desc="Viagens, Compras" />
                </div>
             </div>
          </div>
        );
      
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDarkMode ? 'dark' : ''}`}>
        {/* Main app container - Glassmorphism Wrapper */}
        <div className="min-h-screen pb-24 max-w-md mx-auto relative transition-colors duration-300">
            {/* Remove solid backgrounds, let html background shine through */}
            
            {/* Header - Advanced Glassmorphism */}
            <header className="sticky top-0 z-30 flex justify-between items-center px-6 py-4 bg-white/40 dark:bg-black/20 backdrop-blur-xl border-b border-white/20 dark:border-white/5 transition-all">
                <div className="flex items-center gap-2.5">
                    <div className="bg-blue-600/90 backdrop-blur-md p-2 rounded-xl shadow-lg shadow-blue-600/20">
                        <Wallet className="text-white" size={20} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight drop-shadow-sm">
                        CL<span className="text-blue-600 dark:text-blue-400">Finance</span>
                    </h1>
                </div>
            </header>

            {/* Main Content */}
            <main className="p-5">
                {renderContent()}
            </main>

            {/* Bottom Navigation - Advanced Glassmorphism */}
            <nav className="fixed bottom-0 w-full max-w-md bg-white/50 dark:bg-black/40 backdrop-blur-2xl border-t border-white/20 dark:border-white/5 flex justify-around items-center py-2 px-2 z-40 transition-all pb-safe shadow-2xl shadow-black/10">
                <NavButton 
                    active={currentView === View.DASHBOARD} 
                    onClick={() => setCurrentView(View.DASHBOARD)} 
                    icon={<LayoutDashboard size={24} />} 
                    label="Início" 
                />
                <NavButton 
                    active={currentView === View.HISTORY} 
                    onClick={() => setCurrentView(View.HISTORY)} 
                    icon={<History size={24} />} 
                    label="Histórico" 
                />
                
                {/* Main Add Button - Floating Glass Orb */}
                <div className="relative -top-6">
                    <button 
                        onClick={() => setCurrentView(View.ADD)}
                        className="w-14 h-14 bg-gradient-to-tr from-blue-600/90 to-blue-500/90 dark:from-blue-600/90 dark:to-blue-700/90 text-white rounded-full shadow-lg shadow-blue-500/40 hover:scale-105 active:scale-95 transition-all flex items-center justify-center border-4 border-white/20 dark:border-gray-800/50 backdrop-blur-md"
                    >
                        <PlusCircle size={30} strokeWidth={2.5} />
                    </button>
                </div>

                <NavButton 
                    active={currentView === View.AI} 
                    onClick={() => setCurrentView(View.AI)} 
                    icon={<Sparkles size={24} />} 
                    label="AI" 
                />
                <NavButton 
                    active={currentView === View.SETTINGS} 
                    onClick={() => setCurrentView(View.SETTINGS)} 
                    icon={<Settings size={24} />} 
                    label="Ajustes" 
                />
            </nav>
        </div>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center gap-1 w-16 p-2 rounded-xl transition-all duration-300 ${
            active 
            ? 'text-blue-600 dark:text-blue-400 scale-105 drop-shadow-sm' 
            : 'text-gray-500/80 dark:text-gray-400/80 hover:text-gray-700 dark:hover:text-gray-200'
        }`}
    >
        {icon}
        <span className="text-[10px] font-bold">{label}</span>
    </button>
);

const StrategyCard: React.FC<{ color: string, percent: string, label: string, desc: string }> = ({ color, percent, label, desc }) => (
    <div className="flex items-center p-3 bg-white/40 dark:bg-gray-700/20 rounded-xl border border-white/30 dark:border-white/5">
        <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-sm shadow-black/10`}>
            {percent}
        </div>
        <div className="ml-3">
            <p className="text-sm font-bold text-gray-900 dark:text-white">{label}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">{desc}</p>
        </div>
    </div>
);

export default App;