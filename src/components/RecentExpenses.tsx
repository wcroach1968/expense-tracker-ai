'use client';

import React from 'react';
import { useExpenseContext } from '@/context';
import { formatCurrency, formatDate } from '@/lib';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/types';

export function RecentExpenses() {
  const { summary, isLoading } = useExpenseContext();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-40 mb-4"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3 py-2">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-32 mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
              <div className="h-5 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (summary.recentExpenses.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Recent Expenses
        </h3>
        <div className="text-center py-8 text-gray-500">
          No recent expenses
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Recent Expenses
      </h3>
      <div className="divide-y divide-gray-100">
        {summary.recentExpenses.map((expense) => (
          <div
            key={expense.id}
            className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
              style={{
                backgroundColor: `${CATEGORY_COLORS[expense.category]}20`,
              }}
            >
              {CATEGORY_ICONS[expense.category]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {expense.description}
              </p>
              <p className="text-xs text-gray-500">
                {formatDate(expense.date)}
              </p>
            </div>
            <span className="text-sm font-semibold text-gray-900">
              {formatCurrency(expense.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
