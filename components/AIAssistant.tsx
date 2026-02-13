import React, { useState } from 'react';
import { generateFinancialReport } from '../services/geminiService';
import { MonthlyStats, Transaction } from '../types';
import { Bot, Sparkles, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  stats: MonthlyStats;
  transactions: Transaction[];
  monthlyIncomeTarget: number;
}

const AIAssistant: React.FC<Props> = ({ stats, transactions, monthlyIncomeTarget }) => {
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (monthlyIncomeTarget <= 0) {
        setReport("Por favor, defina sua Renda Mensal nas configurações para que eu possa analisar suas metas.");
        return;
    }
    setLoading(true);
    const result = await generateFinancialReport(stats, transactions, monthlyIncomeTarget);
    setReport(result);
    setLoading(false);
  };

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      <div className="bg-gradient-to-br from-indigo-600/90 to-violet-700/90 dark:from-indigo-900/90 dark:to-violet-950/90 backdrop-blur-xl p-8 rounded-3xl shadow-xl shadow-indigo-200/50 dark:shadow-none text-white relative overflow-hidden border border-white/20">
        {/* Background Pattern */}
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-32 h-32 bg-indigo-400 opacity-20 rounded-full blur-2xl"></div>

        <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-3 flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md border border-white/10">
                <Bot size={24} />
            </div>
            Consultor AI
            </h2>
            <p className="text-indigo-100 mb-8 leading-relaxed font-light">
            Análise inteligente da sua estratégia 40/30/20/10 com dicas personalizadas para o seu bolso.
            </p>

            <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-4 bg-white/90 dark:bg-gray-900/80 backdrop-blur-sm text-indigo-700 dark:text-indigo-300 font-bold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all flex justify-center items-center gap-3 border border-white/20"
            >
            {loading ? (
                <RefreshCw className="animate-spin" />
            ) : (
                <Sparkles size={20} />
            )}
            {loading ? 'Analisando finanças...' : 'Gerar Análise Mensal'}
            </button>
        </div>
      </div>

      {report && (
        <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-2xl p-8 rounded-3xl shadow-sm border border-white/40 dark:border-white/5 transition-colors">
           {/* Rendering Markdown safely with dark mode support (prose-invert) */}
           <div className="prose prose-sm prose-indigo dark:prose-invert max-w-none text-gray-800 dark:text-gray-200">
              <ReactMarkdown>{report}</ReactMarkdown>
           </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;