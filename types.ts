export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense'
}

export enum Category {
  FIXED = 'fixed',     // 40%
  VARIABLE = 'variable', // 30%
  SAVINGS = 'savings',  // 20%
  TRAVEL = 'travel'     // 10%
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string; // ISO string
}

export interface MonthlyStats {
  totalIncome: number;
  totalExpenses: number;
  byCategory: Record<Category, number>;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  [Category.FIXED]: 'Gastos Fixos (40%)',
  [Category.VARIABLE]: 'Gastos Variáveis (30%)',
  [Category.SAVINGS]: 'Investimento/Poupança (20%)',
  [Category.TRAVEL]: 'Viagem/Sonho (10%)'
};

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.FIXED]: '#ef4444', // Red
  [Category.VARIABLE]: '#f59e0b', // Amber
  [Category.SAVINGS]: '#10b981', // Emerald
  [Category.TRAVEL]: '#3b82f6'  // Blue
};

export const TARGET_PERCENTAGES: Record<Category, number> = {
  [Category.FIXED]: 0.40,
  [Category.VARIABLE]: 0.30,
  [Category.SAVINGS]: 0.20,
  [Category.TRAVEL]: 0.10
};