'use client';

import { ExpenseForm, ExpenseList } from '@/components';

export default function ExpensesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
        <p className="text-gray-500 mt-1">
          Add, edit, and manage all your expenses
        </p>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Expense Form */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <ExpenseForm />
          </div>
        </div>

        {/* Right Column - Expense List */}
        <div className="lg:col-span-2">
          <ExpenseList />
        </div>
      </div>
    </div>
  );
}
