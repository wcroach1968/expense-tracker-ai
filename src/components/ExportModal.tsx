'use client';

import { useState, useMemo, useEffect } from 'react';
import { useExpenseContext } from '@/context';
import { CATEGORIES, Category, CATEGORY_ICONS } from '@/types';
import { formatDate, formatCurrency } from '@/lib/format';
import {
  ExportFormat,
  filterExpensesForExport,
  exportAsCSV,
  exportAsJSON,
  exportAsPDF,
} from '@/lib/export';

interface ExportModalProps {
  onClose: () => void;
}

const FORMAT_OPTIONS: { value: ExportFormat; label: string; description: string }[] = [
  { value: 'csv', label: 'CSV', description: 'Spreadsheet-compatible' },
  { value: 'json', label: 'JSON', description: 'Developer-friendly' },
  { value: 'pdf', label: 'PDF', description: 'Print-ready report' },
];

export function ExportModal({ onClose }: ExportModalProps) {
  const { expenses } = useExpenseContext();

  const [format, setFormat] = useState<ExportFormat>('csv');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([...CATEGORIES]);
  const [filename, setFilename] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  // Keep default filename in sync with format
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setFilename(`expenses-${today}.${format}`);
  }, [format]);

  const filteredExpenses = useMemo(
    () =>
      filterExpensesForExport(expenses, {
        startDate,
        endDate,
        categories: selectedCategories,
      }),
    [expenses, startDate, endDate, selectedCategories]
  );

  const totalAmount = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
    [filteredExpenses]
  );

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleAllCategories() {
    setSelectedCategories((prev) =>
      prev.length === CATEGORIES.length ? [] : [...CATEGORIES]
    );
  }

  async function handleExport() {
    if (filteredExpenses.length === 0) return;
    setIsExporting(true);
    // Small delay so the loading state is visible
    await new Promise((r) => setTimeout(r, 400));
    try {
      const name = filename || `expenses-${new Date().toISOString().slice(0, 10)}.${format}`;
      if (format === 'csv') exportAsCSV(filteredExpenses, name);
      else if (format === 'json') exportAsJSON(filteredExpenses, name);
      else exportAsPDF(filteredExpenses, name);
      onClose();
    } finally {
      setIsExporting(false);
    }
  }

  const previewExpenses = filteredExpenses.slice(0, 8);
  const hasMore = filteredExpenses.length > 8;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Export Data</h2>
            <p className="text-sm text-gray-500">Configure and download your expense data</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto">
          <div className="grid grid-cols-1 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-gray-100">

            {/* Left Panel – Options */}
            <div className="lg:col-span-2 p-6 space-y-6">

              {/* Format */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Format</label>
                <div className="grid grid-cols-3 gap-2">
                  {FORMAT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setFormat(opt.value)}
                      className={`flex flex-col items-center p-3 rounded-xl border-2 text-center transition-all ${
                        format === opt.value
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      <span className="text-base font-bold">{opt.label}</span>
                      <span className="text-xs mt-0.5 opacity-70">{opt.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">From</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">To</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Categories */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Categories</label>
                  <button
                    onClick={toggleAllCategories}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {selectedCategories.length === CATEGORIES.length ? 'Deselect all' : 'Select all'}
                  </button>
                </div>
                <div className="space-y-1.5">
                  {CATEGORIES.map((cat) => (
                    <label key={cat} className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-600 group-hover:text-gray-800">
                        {CATEGORY_ICONS[cat]} {cat}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filename */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Filename</label>
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  placeholder={`expenses.${format}`}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                />
              </div>
            </div>

            {/* Right Panel – Preview */}
            <div className="lg:col-span-3 p-6 flex flex-col">

              {/* Summary */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1 bg-blue-50 rounded-xl px-4 py-3">
                  <p className="text-xs text-blue-600 font-medium uppercase tracking-wide">Records</p>
                  <p className="text-2xl font-bold text-blue-700">{filteredExpenses.length}</p>
                </div>
                <div className="flex-1 bg-emerald-50 rounded-xl px-4 py-3">
                  <p className="text-xs text-emerald-600 font-medium uppercase tracking-wide">Total</p>
                  <p className="text-2xl font-bold text-emerald-700">{formatCurrency(totalAmount)}</p>
                </div>
              </div>

              {/* Preview Table */}
              <div className="flex-1 flex flex-col min-h-0">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Preview
                  {hasMore && (
                    <span className="ml-1.5 text-gray-400 font-normal">
                      (showing 8 of {filteredExpenses.length})
                    </span>
                  )}
                </p>

                {filteredExpenses.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center rounded-xl border-2 border-dashed border-gray-200">
                    <div className="text-center text-gray-400">
                      <svg className="w-10 h-10 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-sm">No records match your filters</p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                          <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</th>
                          <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                          <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {previewExpenses.map((expense) => (
                          <tr key={expense.id} className="hover:bg-gray-50">
                            <td className="px-3 py-2.5 text-gray-600 whitespace-nowrap">{formatDate(expense.date)}</td>
                            <td className="px-3 py-2.5 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1">
                                <span>{CATEGORY_ICONS[expense.category]}</span>
                                <span className="text-gray-700">{expense.category}</span>
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-right font-medium text-gray-900 whitespace-nowrap">
                              {formatCurrency(expense.amount)}
                            </td>
                            <td className="px-3 py-2.5 text-gray-500 hidden sm:table-cell max-w-[180px] truncate">
                              {expense.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {hasMore && (
                      <div className="px-3 py-2 bg-gray-50 border-t border-gray-200 text-center text-xs text-gray-400">
                        + {filteredExpenses.length - 8} more records will be exported
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50">
          <p className="text-sm text-gray-500">
            {filteredExpenses.length === 0
              ? 'Adjust filters to include records'
              : `${filteredExpenses.length} record${filteredExpenses.length === 1 ? '' : 's'} ready to export`}
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={filteredExpenses.length === 0 || isExporting}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isExporting ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Exporting…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export {format.toUpperCase()}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
