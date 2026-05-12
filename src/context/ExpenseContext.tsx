'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useExpenses } from '@/hooks';
import {
  Expense,
  ExpenseFormData,
  ExpenseFilters,
  SpendingSummary,
} from '@/types';

interface ExpenseContextType {
  expenses: Expense[];
  filteredExpenses: Expense[];
  filters: ExpenseFilters;
  summary: SpendingSummary;
  isLoading: boolean;
  editingExpense: Expense | null;
  addExpense: (formData: ExpenseFormData) => Expense;
  updateExpense: (id: string, formData: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
  startEditing: (expense: Expense) => void;
  cancelEditing: () => void;
  updateFilters: (filters: Partial<ExpenseFilters>) => void;
  resetFilters: () => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const expenseState = useExpenses();

  return (
    <ExpenseContext.Provider value={expenseState}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenseContext() {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error('useExpenseContext must be used within an ExpenseProvider');
  }
  return context;
}
