'use client';

import React from 'react';
import { useExpenseContext } from '@/context';
import { formatCurrency } from '@/lib';
import { CATEGORY_COLORS, CATEGORY_ICONS, CATEGORIES, Category } from '@/types';

export function CategoryBreakdown() {
  const { summary, isLoading } = useExpenseContext();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-40 mb-4"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-2 bg-gray-200 rounded w-full"></div>
              </div>
              <div className="h-5 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const totalSpending = Object.values(summary.categoryBreakdown).reduce(
    (sum, amount) => sum + amount,
    0
  );

  // Sort categories by spending amount
  const sortedCategories = CATEGORIES.filter(
    (category) => summary.categoryBreakdown[category] > 0
  ).sort(
    (a, b) => summary.categoryBreakdown[b] - summary.categoryBreakdown[a]
  );

  if (sortedCategories.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Category Breakdown
        </h3>
        <div className="text-center py-8 text-gray-500">
          No spending data to display
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Category Breakdown
      </h3>
      <div className="space-y-4">
        {sortedCategories.map((category) => {
          const amount = summary.categoryBreakdown[category];
          const percentage = totalSpending > 0 ? (amount / totalSpending) * 100 : 0;

          return (
            <div key={category} className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                style={{
                  backgroundColor: `${CATEGORY_COLORS[category]}20`,
                }}
              >
                {CATEGORY_ICONS[category]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900">
                    {category}
                  </span>
                  <span className="text-sm text-gray-500">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: CATEGORY_COLORS[category],
                    }}
                  />
                </div>
              </div>
              <span className="text-sm font-semibold text-gray-900 w-20 text-right">
                {formatCurrency(amount)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
