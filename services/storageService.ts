import { Transaction } from '../types';

const STORAGE_KEY = 'finances_app_transactions';
const INCOME_KEY = 'finances_app_monthly_income';
const THEME_KEY = 'finances_app_theme';

export const saveTransactions = (transactions: Transaction[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};

export const loadTransactions = (): Transaction[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveMonthlyIncome = (amount: number): void => {
  localStorage.setItem(INCOME_KEY, amount.toString());
};

export const loadMonthlyIncome = (): number => {
  const data = localStorage.getItem(INCOME_KEY);
  return data ? parseFloat(data) : 0;
};

export const saveTheme = (isDark: boolean): void => {
  localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
};

export const loadTheme = (): boolean => {
  const data = localStorage.getItem(THEME_KEY);
  return data === 'dark';
};