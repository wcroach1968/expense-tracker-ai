export type Category =
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Other';

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseFormData {
  amount: string;
  category: Category;
  description: string;
  date: Date;
}

export interface ExpenseFilters {
  search: string;
  category: Category | 'All';
  startDate: Date | null;
  endDate: Date | null;
}

export interface SpendingSummary {
  total: number;
  monthlyTotal: number;
  categoryBreakdown: Record<Category, number>;
  dailySpending: { date: string; amount: number }[];
  recentExpenses: Expense[];
}

export const CATEGORIES: Category[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#10B981',
  Transportation: '#3B82F6',
  Entertainment: '#8B5CF6',
  Shopping: '#F59E0B',
  Bills: '#EF4444',
  Other: '#6B7280',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  Food: '🍔',
  Transportation: '🚗',
  Entertainment: '🎬',
  Shopping: '🛍️',
  Bills: '📄',
  Other: '📦',
};
