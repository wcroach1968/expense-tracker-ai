'use client';

import {
  SummaryCards,
  SpendingCharts,
  CategoryBreakdown,
  RecentExpenses,
  ExpenseForm,
  ExportButton,
} from '@/components';

export default function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Track your spending and manage your finances
          </p>
        </div>
        <ExportButton />
      </div>

      {/* Summary Cards */}
      <div className="mb-8">
        <SummaryCards />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Charts */}
        <div className="lg:col-span-2 space-y-8">
          <SpendingCharts />
        </div>

        {/* Right Column - Quick Add & Recent */}
        <div className="space-y-6">
          <ExpenseForm />
          <RecentExpenses />
          <CategoryBreakdown />
        </div>
      </div>
    </div>
  );
}
