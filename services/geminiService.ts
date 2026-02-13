import { GoogleGenAI } from "@google/genai";
import { Transaction, MonthlyStats, CATEGORY_LABELS } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFinancialReport = async (
  stats: MonthlyStats,
  transactions: Transaction[],
  estimatedIncome: number
): Promise<string> => {
  
  const prompt = `
    Atue como um consultor financeiro pessoal especialista.
    O usuário segue a estratégia 40/30/20/10:
    - 40% Gastos Fixos
    - 30% Gastos Variáveis
    - 20% Poupança/Investimentos
    - 10% Viagem/Lazer

    Aqui estão os dados do mês atual:
    Renda Estimada/Meta: R$ ${estimatedIncome.toFixed(2)}
    Renda Realizada: R$ ${stats.totalIncome.toFixed(2)}
    Total Gasto: R$ ${stats.totalExpenses.toFixed(2)}

    Gastos por Categoria:
    - ${CATEGORY_LABELS.fixed}: R$ ${stats.byCategory.fixed.toFixed(2)} (Meta: R$ ${(estimatedIncome * 0.4).toFixed(2)})
    - ${CATEGORY_LABELS.variable}: R$ ${stats.byCategory.variable.toFixed(2)} (Meta: R$ ${(estimatedIncome * 0.3).toFixed(2)})
    - ${CATEGORY_LABELS.savings}: R$ ${stats.byCategory.savings.toFixed(2)} (Meta: R$ ${(estimatedIncome * 0.2).toFixed(2)})
    - ${CATEGORY_LABELS.travel}: R$ ${stats.byCategory.travel.toFixed(2)} (Meta: R$ ${(estimatedIncome * 0.1).toFixed(2)})

    Lista detalhada de transações recentes (últimas 15):
    ${JSON.stringify(transactions.slice(0, 15).map(t => ({ d: t.description, v: t.amount, c: t.category })))}

    Por favor, forneça um relatório conciso em Markdown:
    1. Uma análise breve se o usuário está seguindo a regra 40/30/20/10.
    2. Identifique onde ele estourou o orçamento ou onde economizou bem.
    3. Dê 3 dicas práticas baseadas nas transações específicas para melhorar no próximo mês.
    Seja direto, amigável e motivador. Use formatação bonita (bold, listas).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Low latency preferred for UI feedback
      }
    });

    return response.text || "Não foi possível gerar o relatório no momento.";
  } catch (error) {
    console.error("Erro ao gerar relatório:", error);
    return "Ocorreu um erro ao conectar com a inteligência financeira. Verifique sua chave de API ou tente novamente mais tarde.";
  }
};