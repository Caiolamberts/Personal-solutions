import React, { useEffect, useState } from 'react';
import { getExchangeRates, ExchangeRate } from '../services/currencyService';
import { DollarSign, Euro, Bitcoin, Coins, TrendingUp, TrendingDown, Minus, ArrowUp, ArrowDown, Clock } from 'lucide-react';

const CurrencyBar: React.FC = () => {
  const [rates, setRates] = useState<Record<string, ExchangeRate>>({});
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  const fetchRates = async () => {
    const data = await getExchangeRates();
    setRates(data);
    setLoading(false);
    
    // Pegar horário da atualização de uma das moedas ou o atual
    const time = data.USDBRL?.create_date ? data.USDBRL.create_date.split(' ')[1] : new Date().toLocaleTimeString();
    setLastUpdate(time);
  };

  useEffect(() => {
    fetchRates();
    // Atualiza a cada 60 segundos para acompanhar o mercado
    const interval = setInterval(fetchRates, 60000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (value: string, locale = 'pt-BR', currency = 'BRL') => {
    return parseFloat(value).toLocaleString(locale, { style: 'currency', currency: currency });
  };

  const renderChange = (pct: string) => {
    const val = parseFloat(pct);
    if (val > 0) return <span className="flex items-center text-green-600 dark:text-green-400 font-bold text-xs"><TrendingUp size={10} className="mr-1" />{pct}%</span>;
    if (val < 0) return <span className="flex items-center text-red-600 dark:text-red-400 font-bold text-xs"><TrendingDown size={10} className="mr-1" />{pct}%</span>;
    return <span className="flex items-center text-gray-400 font-bold text-xs"><Minus size={10} className="mr-1" />0.00%</span>;
  };

  if (loading) return (
    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {[1,2,3,4].map(i => (
            <div key={i} className="min-w-[160px] h-24 bg-white/40 dark:bg-gray-800/40 backdrop-blur-xl rounded-2xl shadow-sm border border-white/20 dark:border-white/5 animate-pulse"></div>
        ))}
    </div>
  );

  const items = [
    {
        key: 'USDBRL',
        icon: <DollarSign size={16} className="text-emerald-500" />,
        name: 'Dólar Comercial',
        rate: rates.USDBRL,
        symbol: 'R$'
    },
    {
        key: 'EURBRL',
        icon: <Euro size={16} className="text-blue-500" />,
        name: 'Euro',
        rate: rates.EURBRL,
        symbol: 'R$'
    },
    {
        key: 'BRLPYG',
        icon: <Coins size={16} className="text-amber-500" />,
        name: 'Real/Guarani',
        rate: rates.BRLPYG,
        symbol: '₲',
        customFormat: (val: string) => `₲ ${parseFloat(val).toLocaleString('es-PY')}`
    },
    {
        key: 'BTCBRL',
        icon: <Bitcoin size={16} className="text-orange-500" />,
        name: 'Bitcoin',
        rate: rates.BTCBRL,
        symbol: 'R$'
    }
  ];

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2 px-1">
        <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          Mercado Hoje
        </h3>
        <span className="text-[10px] text-gray-400 flex items-center gap-1">
          <Clock size={10} /> {lastUpdate}
        </span>
      </div>
      
      <div className="overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
        <div className="flex gap-3 min-w-max">
          {items.map((item) => {
            const r = item.rate;
            if (!r) return null;
            
            return (
              <div key={item.key} className="bg-white/60 dark:bg-gray-800/40 backdrop-blur-xl p-3 rounded-xl shadow-sm border border-white/40 dark:border-white/5 min-w-[160px] flex flex-col justify-between transition-all hover:bg-white/70 dark:hover:bg-gray-800/50 group">
                
                {/* Header */}
                <div className="flex justify-between items-start mb-2">
                   <div className="flex items-center gap-1.5 p-1.5 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg group-hover:bg-blue-50/50 dark:group-hover:bg-blue-900/20 transition-colors backdrop-blur-sm">
                      {item.icon}
                   </div>
                   {renderChange(r.pctChange)}
                </div>

                {/* Main Value */}
                <div className="mb-2">
                    <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{item.name}</span>
                    <div className="text-xl font-bold text-gray-900 dark:text-white tracking-tight drop-shadow-sm">
                        {item.customFormat ? item.customFormat(r.bid) : formatCurrency(r.bid)}
                    </div>
                </div>

                {/* Footer: High/Low */}
                <div className="flex items-center justify-between text-[10px] pt-2 border-t border-gray-100/50 dark:border-gray-700/50">
                    <div className="flex items-center text-gray-500 dark:text-gray-400">
                        <ArrowDown size={10} className="mr-0.5 text-red-400" />
                        {item.customFormat ? parseFloat(r.low).toLocaleString('pt-BR') : parseFloat(r.low).toFixed(2)}
                    </div>
                    <div className="flex items-center text-gray-500 dark:text-gray-400">
                        <ArrowUp size={10} className="mr-0.5 text-green-400" />
                        {item.customFormat ? parseFloat(r.high).toLocaleString('pt-BR') : parseFloat(r.high).toFixed(2)}
                    </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CurrencyBar;