'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Expense,
  ExpenseFormData,
  ExpenseFilters,
  SpendingSummary,
} from '@/types';
import {
  getExpenses,
  saveExpenses,
  filterExpenses,
  sortExpenses,
  calculateSummary,
} from '@/lib';

const defaultFilters: ExpenseFilters = {
  search: '',
  category: 'All',
  startDate: null,
  endDate: null,
};

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFilters] = useState<ExpenseFilters>(defaultFilters);
  const [isLoading, setIsLoading] = useState(true);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Load expenses from localStorage on mount
  useEffect(() => {
    const loadedExpenses = getExpenses();
    setExpenses(loadedExpenses);
    setIsLoading(false);
  }, []);

  // Save expenses to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      saveExpenses(expenses);
    }
  }, [expenses, isLoading]);

  const addExpense = useCallback((formData: ExpenseFormData) => {
    const newExpense: Expense = {
      id: uuidv4(),
      amount: parseFloat(formData.amount),
      category: formData.category,
      description: formData.description,
      date: formData.date.toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setExpenses((prev) => [newExpense, ...prev]);
    return newExpense;
  }, []);

  const updateExpense = useCallback(
    (id: string, formData: ExpenseFormData) => {
      setExpenses((prev) =>
        prev.map((expense) =>
          expense.id === id
            ? {
                ...expense,
                amount: parseFloat(formData.amount),
                category: formData.category,
                description: formData.description,
                date: formData.date.toISOString(),
                updatedAt: new Date().toISOString(),
              }
            : expense
        )
      );
      setEditingExpense(null);
    },
    []
  );

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  }, []);

  const startEditing = useCallback((expense: Expense) => {
    setEditingExpense(expense);
  }, []);

  const cancelEditing = useCallback(() => {
    setEditingExpense(null);
  }, []);

  const updateFilters = useCallback((newFilters: Partial<ExpenseFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const filteredExpenses = useMemo(() => {
    const filtered = filterExpenses(expenses, filters);
    return sortExpenses(filtered, 'date', 'desc');
  }, [expenses, filters]);

  const summary: SpendingSummary = useMemo(() => {
    return calculateSummary(expenses);
  }, [expenses]);

  return {
    expenses,
    filteredExpenses,
    filters,
    summary,
    isLoading,
    editingExpense,
    addExpense,
    updateExpense,
    deleteExpense,
    startEditing,
    cancelEditing,
    updateFilters,
    resetFilters,
  };
}
