import {
  startOfMonth,
  endOfMonth,
  parseISO,
  isWithinInterval,
  format,
  subDays,
} from 'date-fns';
import {
  Expense,
  ExpenseFilters,
  SpendingSummary,
  Category,
  CATEGORIES,
} from '@/types';

export function filterExpenses(
  expenses: Expense[],
  filters: ExpenseFilters
): Expense[] {
  return expenses.filter((expense) => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesDescription = expense.description
        .toLowerCase()
        .includes(searchLower);
      const matchesCategory = expense.category
        .toLowerCase()
        .includes(searchLower);
      const matchesAmount = expense.amount.toString().includes(filters.search);

      if (!matchesDescription && !matchesCategory && !matchesAmount) {
        return false;
      }
    }

    // Category filter
    if (filters.category !== 'All' && expense.category !== filters.category) {
      return false;
    }

    // Date range filter
    const expenseDate = parseISO(expense.date);
    if (filters.startDate && filters.endDate) {
      if (
        !isWithinInterval(expenseDate, {
          start: filters.startDate,
          end: filters.endDate,
        })
      ) {
        return false;
      }
    } else if (filters.startDate) {
      if (expenseDate < filters.startDate) {
        return false;
      }
    } else if (filters.endDate) {
      if (expenseDate > filters.endDate) {
        return false;
      }
    }

    return true;
  });
}

export function sortExpenses(
  expenses: Expense[],
  sortBy: 'date' | 'amount' | 'category' = 'date',
  order: 'asc' | 'desc' = 'desc'
): Expense[] {
  return [...expenses].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'date':
        comparison =
          new Date(a.date).getTime() - new Date(b.date).getTime();
        break;
      case 'amount':
        comparison = a.amount - b.amount;
        break;
      case 'category':
        comparison = a.category.localeCompare(b.category);
        break;
    }

    return order === 'desc' ? -comparison : comparison;
  });
}

export function calculateSummary(expenses: Expense[]): SpendingSummary {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  // Calculate total
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Calculate monthly total
  const monthlyExpenses = expenses.filter((expense) => {
    const date = parseISO(expense.date);
    return isWithinInterval(date, { start: monthStart, end: monthEnd });
  });
  const monthlyTotal = monthlyExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  // Calculate category breakdown
  const categoryBreakdown = CATEGORIES.reduce(
    (acc, category) => {
      acc[category] = expenses
        .filter((expense) => expense.category === category)
        .reduce((sum, expense) => sum + expense.amount, 0);
      return acc;
    },
    {} as Record<Category, number>
  );

  // Calculate daily spending for the last 30 days
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(now, 29 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayExpenses = expenses.filter(
      (expense) => expense.date.split('T')[0] === dateStr
    );
    const amount = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    return { date: dateStr, amount };
  });

  // Get recent expenses (last 5)
  const sortedExpenses = sortExpenses(expenses, 'date', 'desc');
  const recentExpenses = sortedExpenses.slice(0, 5);

  return {
    total,
    monthlyTotal,
    categoryBreakdown,
    dailySpending: last30Days,
    recentExpenses,
  };
}

export function exportToCSV(expenses: Expense[]): string {
  const headers = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((expense) => [
    expense.date.split('T')[0],
    expense.category,
    `"${expense.description.replace(/"/g, '""')}"`,
    expense.amount.toFixed(2),
  ]);

  const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join(
    '\n'
  );

  return csv;
}

export function downloadCSV(expenses: Expense[], filename: string = 'expenses'): void {
  const csv = exportToCSV(expenses);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
