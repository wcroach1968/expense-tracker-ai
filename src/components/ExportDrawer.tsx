'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useExpenseContext } from '@/context';
import { CATEGORIES, Category, CATEGORY_ICONS } from '@/types';
import { formatDate, formatCurrency } from '@/lib/format';
import {
  ExportFormat,
  ExportFilterOptions,
  filterExpensesForExport,
  getTotalAmount,
  exportAsCSV,
  exportAsJSON,
  exportAsPDF,
  defaultFilename,
} from '@/lib/export';

type Tab = 'quick' | 'custom';

interface ExportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const FORMAT_OPTIONS: {
  value: ExportFormat;
  label: string;
  badge: string;
  description: string;
  accent: string;
  iconPath: string;
}[] = [
  {
    value: 'csv',
    label: 'CSV',
    badge: 'Spreadsheet',
    description: 'Excel & Google Sheets ready',
    accent: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400 text-emerald-800',
    iconPath:
      'M3 10h18M3 14h18M10 3v18M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2z',
  },
  {
    value: 'json',
    label: 'JSON',
    badge: 'Data',
    description: 'Structured & developer friendly',
    accent: 'bg-blue-50 border-blue-200 hover:border-blue-400 text-blue-800',
    iconPath:
      'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
  },
  {
    value: 'pdf',
    label: 'PDF',
    badge: 'Report',
    description: 'Print-ready with category summary',
    accent: 'bg-rose-50 border-rose-200 hover:border-rose-400 text-rose-800',
    iconPath:
      'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  },
];

function useExportAction() {
  const [isExporting, setIsExporting] = useState(false);

  const runExport = useCallback(
    async (fn: () => void) => {
      setIsExporting(true);
      await new Promise((r) => setTimeout(r, 350));
      try {
        fn();
      } finally {
        setIsExporting(false);
      }
    },
    []
  );

  return { isExporting, runExport };
}

// ─── Quick Tab ────────────────────────────────────────────────────────────────

function QuickTab({ onExported }: { onExported: () => void }) {
  const { expenses } = useExpenseContext();
  const { isExporting, runExport } = useExportAction();

  function handleQuickExport(format: ExportFormat) {
    if (expenses.length === 0) return;
    const name = defaultFilename(format);
    runExport(() => {
      if (format === 'csv') exportAsCSV(expenses, name);
      else if (format === 'json') exportAsJSON(expenses, name);
      else exportAsPDF(expenses, name);
      onExported();
    });
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 border-b border-gray-100">
        <p className="text-sm text-gray-500">
          Export <span className="font-semibold text-gray-700">all {expenses.length} record{expenses.length === 1 ? '' : 's'}</span> instantly — no filters, no configuration.
        </p>
      </div>

      <div className="flex-1 p-6 space-y-3">
        {FORMAT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => handleQuickExport(opt.value)}
            disabled={expenses.length === 0 || isExporting}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-left ${opt.accent}`}
          >
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-white/70 flex items-center justify-center">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d={opt.iconPath} />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-base">{opt.label}</span>
                <span className="text-xs font-medium px-1.5 py-0.5 rounded-full bg-white/60">
                  {opt.badge}
                </span>
              </div>
              <p className="text-xs mt-0.5 opacity-70">{opt.description}</p>
            </div>
            <svg className="w-4 h-4 flex-shrink-0 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
        ))}

        {expenses.length === 0 && (
          <p className="text-center text-sm text-gray-400 pt-4">
            Add some expenses first to enable export.
          </p>
        )}
      </div>

      {isExporting && (
        <div className="px-6 py-3 border-t border-gray-100 flex items-center gap-2 text-sm text-gray-500">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Preparing download…
        </div>
      )}
    </div>
  );
}

// ─── Custom Tab ───────────────────────────────────────────────────────────────

function CustomTab({ onExported }: { onExported: () => void }) {
  const { expenses } = useExpenseContext();
  const { isExporting, runExport } = useExportAction();

  const [format, setFormat] = useState<ExportFormat>('csv');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([...CATEGORIES]);
  const [filename, setFilename] = useState(defaultFilename('csv'));

  useEffect(() => {
    setFilename(defaultFilename(format));
  }, [format]);

  const filters: ExportFilterOptions = useMemo(
    () => ({ startDate, endDate, categories: selectedCategories }),
    [startDate, endDate, selectedCategories]
  );

  const filtered = useMemo(
    () => filterExpensesForExport(expenses, filters),
    [expenses, filters]
  );
  const total = useMemo(() => getTotalAmount(filtered), [filtered]);
  const preview = filtered.slice(0, 6);
  const hasMore = filtered.length > 6;

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function handleExport() {
    if (filtered.length === 0) return;
    const name = filename || defaultFilename(format);
    runExport(() => {
      if (format === 'csv') exportAsCSV(filtered, name);
      else if (format === 'json') exportAsJSON(filtered, name);
      else exportAsPDF(filtered, name);
      onExported();
    });
  }

  const allSelected = selectedCategories.length === CATEGORIES.length;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Scrollable options */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* Format */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Format</p>
          <div className="flex gap-2">
            {FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFormat(opt.value)}
                className={`flex-1 py-2 rounded-lg border-2 text-sm font-semibold transition-all ${
                  format === opt.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date range */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Date Range</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">From</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">To</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Categories */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Categories</p>
            <button
              onClick={() =>
                setSelectedCategories(allSelected ? [] : [...CATEGORIES])
              }
              className="text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              {allSelected ? 'Deselect all' : 'Select all'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {CATEGORIES.map((cat) => (
              <label key={cat} className="flex items-center gap-2 cursor-pointer group py-1">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat)}
                  onChange={() => toggleCategory(cat)}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-600 group-hover:text-gray-900">
                  {CATEGORY_ICONS[cat]} {cat}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Filename */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Filename</p>
          <input
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono bg-white"
          />
        </div>

        {/* Preview */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Preview</p>
            <div className="flex items-center gap-3 text-xs font-medium">
              <span className="text-gray-700">{filtered.length} records</span>
              <span className="text-gray-400">·</span>
              <span className="text-emerald-600">{formatCurrency(total)}</span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-gray-200 py-8 text-center text-gray-400">
              <p className="text-sm">No records match the current filters</p>
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-3 py-2 text-gray-500 font-semibold">Date</th>
                    <th className="text-left px-3 py-2 text-gray-500 font-semibold">Category</th>
                    <th className="text-right px-3 py-2 text-gray-500 font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {preview.map((e) => (
                    <tr key={e.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 text-gray-500">{formatDate(e.date)}</td>
                      <td className="px-3 py-2 text-gray-700">
                        {CATEGORY_ICONS[e.category]} {e.category}
                      </td>
                      <td className="px-3 py-2 text-right font-medium text-gray-900">
                        {formatCurrency(e.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {hasMore && (
                <div className="px-3 py-2 bg-gray-50 border-t border-gray-100 text-center text-xs text-gray-400">
                  + {filtered.length - 6} more rows in the export
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sticky footer */}
      <div className="border-t border-gray-100 px-6 py-4 bg-white">
        <button
          onClick={handleExport}
          disabled={filtered.length === 0 || isExporting}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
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
              {filtered.length > 0 && (
                <span className="ml-1 opacity-70">({filtered.length})</span>
              )}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ─── Drawer Shell ─────────────────────────────────────────────────────────────

export function ExportDrawer({ isOpen, onClose }: ExportDrawerProps) {
  const [tab, setTab] = useState<Tab>('quick');

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-full sm:w-[440px] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Export Data</h2>
          </div>
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {(['quick', 'custom'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-all capitalize ${
                  tab === t
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close export panel"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-hidden">
          {tab === 'quick' ? (
            <QuickTab onExported={onClose} />
          ) : (
            <CustomTab onExported={onClose} />
          )}
        </div>
      </div>
    </>
  );
}
