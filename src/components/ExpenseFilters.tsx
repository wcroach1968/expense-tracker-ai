'use client';

import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useExpenseContext } from '@/context';
import { CATEGORIES, Category } from '@/types';

export function ExpenseFilters() {
  const { filters, updateFilters, resetFilters, filteredExpenses, expenses } =
    useExpenseContext();

  const hasActiveFilters =
    filters.search ||
    filters.category !== 'All' ||
    filters.startDate ||
    filters.endDate;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="flex-1">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search expenses..."
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="w-full lg:w-48">
          <select
            value={filters.category}
            onChange={(e) =>
              updateFilters({ category: e.target.value as Category | 'All' })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="flex gap-2 w-full lg:w-auto">
          <DatePicker
            selected={filters.startDate}
            onChange={(date: Date | null) => updateFilters({ startDate: date })}
            placeholderText="Start date"
            dateFormat="MM/dd/yyyy"
            isClearable
            className="w-full lg:w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
          <DatePicker
            selected={filters.endDate}
            onChange={(date: Date | null) => updateFilters({ endDate: date })}
            placeholderText="End date"
            dateFormat="MM/dd/yyyy"
            isClearable
            minDate={filters.startDate || undefined}
            className="w-full lg:w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Reset Button */}
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-1"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            Clear
          </button>
        )}
      </div>

      {/* Results count */}
      <div className="mt-3 text-sm text-gray-500">
        Showing {filteredExpenses.length} of {expenses.length} expenses
        {hasActiveFilters && ' (filtered)'}
      </div>
    </div>
  );
}
