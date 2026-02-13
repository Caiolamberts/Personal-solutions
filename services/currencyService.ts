export interface ExchangeRate {
  code: string;
  codein: string;
  name: string;
  high: string;
  low: string;
  bid: string;
  pctChange: string;
  create_date: string;
}

export const getExchangeRates = async (): Promise<Record<string, ExchangeRate>> => {
  try {
    // Busca USD->BRL, EUR->BRL, BTC->BRL e BRL->PYG (Real para Guarani)
    const res = await fetch('https://economia.awesomeapi.com.br/last/USD-BRL,EUR-BRL,BTC-BRL,BRL-PYG');
    if (!res.ok) throw new Error('Failed to fetch rates');
    return await res.json();
  } catch (error) {
    console.error("Error fetching rates", error);
    return {};
  }
};