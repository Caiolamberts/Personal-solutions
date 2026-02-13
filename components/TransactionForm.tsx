import React, { useState } from 'react';
import { Category, TransactionType, CATEGORY_LABELS } from '../types';
import { PlusCircle, MinusCircle, Save, X } from 'lucide-react';

interface Props {
  onAdd: (description: string, amount: number, type: TransactionType, category: Category) => void;
  onCancel: () => void;
}

const TransactionForm: React.FC<Props> = ({ onAdd, onCancel }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [category, setCategory] = useState<Category>(Category.VARIABLE);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;
    onAdd(description, parseFloat(amount), type, category);
  };

  return (
    <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-2xl p-6 rounded-3xl shadow-2xl shadow-black/10 border border-white/40 dark:border-white/10 animate-fade-in-up transition-all duration-300">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
          {type === TransactionType.EXPENSE ? (
            <div className="p-2 bg-red-100/50 dark:bg-red-900/30 rounded-full backdrop-blur-sm">
               <MinusCircle className="text-red-500 dark:text-red-400" size={20} />
            </div>
          ) : (
            <div className="p-2 bg-green-100/50 dark:bg-green-900/30 rounded-full backdrop-blur-sm">
               <PlusCircle className="text-green-500 dark:text-green-400" size={20} />
            </div>
          )}
          Nova Transação
        </h2>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
           <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Type Toggle */}
        <div className="flex bg-gray-100/50 dark:bg-gray-700/30 p-1.5 rounded-xl transition-colors duration-300 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setType(TransactionType.EXPENSE)}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
              type === TransactionType.EXPENSE
                ? 'bg-white dark:bg-gray-600 text-red-600 dark:text-red-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            Despesa
          </button>
          <button
            type="button"
            onClick={() => setType(TransactionType.INCOME)}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
              type === TransactionType.INCOME
                ? 'bg-white dark:bg-gray-600 text-green-600 dark:text-green-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            Receita
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 ml-1">Descrição</label>
          <input
            type="text"
            required
            placeholder="Ex: Supermercado"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-600/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder-gray-400 shadow-inner"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 ml-1">Valor (R$)</label>
          <input
            type="number"
            required
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-3 bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-600/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder-gray-400 font-mono text-lg shadow-inner"
          />
        </div>

        {/* Category Selection */}
        {type === TransactionType.EXPENSE && (
          <div className="animate-fade-in">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 ml-1">Categoria</label>
            <div className="grid grid-cols-1 gap-2.5">
              {Object.values(Category).map((cat) => (
                <label
                  key={cat}
                  className={`flex items-center p-3 border rounded-xl cursor-pointer transition-all duration-200 ${
                    category === cat
                      ? 'border-blue-500/50 bg-blue-50/50 dark:bg-blue-900/20 ring-1 ring-blue-500 dark:ring-blue-400 backdrop-blur-sm'
                      : 'border-gray-200/50 dark:border-gray-700/50 hover:bg-white/50 dark:hover:bg-gray-700/30'
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={cat}
                    checked={category === cat}
                    onChange={() => setCategory(cat)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-200">
                    {CATEGORY_LABELS[cat]}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4">
          <button
            type="submit"
            className="w-full py-3.5 text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all transform active:scale-[0.98] flex justify-center items-center gap-2 backdrop-blur-sm"
          >
            <Save size={20} />
            Salvar Transação
          </button>
        </div>
      </form>
    </div>
  );
};

export default TransactionForm;