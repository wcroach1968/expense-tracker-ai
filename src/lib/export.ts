import { Expense, Category } from '@/types';
import { formatDate } from './format';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportFilterOptions {
  startDate: string;
  endDate: string;
  categories: Category[];
}

export function filterExpensesForExport(
  expenses: Expense[],
  options: ExportFilterOptions
): Expense[] {
  return expenses.filter((e) => {
    if (options.startDate && e.date < options.startDate) return false;
    if (options.endDate && e.date > options.endDate) return false;
    if (options.categories.length > 0 && !options.categories.includes(e.category)) return false;
    return true;
  });
}

export function getTotalAmount(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportAsCSV(expenses: Expense[], filename: string): void {
  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), filename);
}

export function exportAsJSON(expenses: Expense[], filename: string): void {
  const data = expenses.map((e) => ({
    date: e.date,
    category: e.category,
    amount: e.amount,
    description: e.description,
  }));
  triggerDownload(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    filename
  );
}

export function exportAsPDF(expenses: Expense[], filename: string): void {
  const total = getTotalAmount(expenses);
  const categoryTotals = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});

  const rows = expenses
    .map(
      (e) =>
        `<tr>
          <td>${formatDate(e.date)}</td>
          <td>${e.category}</td>
          <td style="text-align:right">$${e.amount.toFixed(2)}</td>
          <td>${e.description}</td>
        </tr>`
    )
    .join('');

  const summaryRows = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, amt]) => `<tr><td>${cat}</td><td style="text-align:right">$${amt.toFixed(2)}</td></tr>`)
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${filename}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, Arial, sans-serif; padding: 40px; color: #111; font-size: 13px; }
    .header { border-bottom: 2px solid #111; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { font-size: 22px; font-weight: 700; }
    .meta { color: #666; font-size: 11px; margin-top: 4px; }
    .layout { display: grid; grid-template-columns: 1fr 200px; gap: 32px; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f3f4f6; text-align: left; padding: 7px 10px; border-bottom: 2px solid #d1d5db; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; }
    td { padding: 7px 10px; border-bottom: 1px solid #e5e7eb; }
    tfoot td { font-weight: 600; border-top: 2px solid #374151; padding-top: 9px; }
    .summary-box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; }
    .summary-box h2 { font-size: 13px; font-weight: 600; margin-bottom: 12px; color: #374151; }
    .summary-box table td { border-bottom: 1px solid #f3f4f6; padding: 5px 0; font-size: 12px; }
    .total-row { margin-top: 12px; padding-top: 8px; border-top: 1px solid #d1d5db; font-weight: 700; font-size: 14px; }
    @media print { @page { margin: 20mm; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Expense Report</h1>
      <p class="meta">Generated ${new Date().toLocaleString()} &mdash; ${expenses.length} record${expenses.length === 1 ? '' : 's'}</p>
    </div>
    <div style="text-align:right">
      <p style="font-size:11px;color:#6b7280;">Total Spend</p>
      <p style="font-size:20px;font-weight:700;">$${total.toFixed(2)}</p>
    </div>
  </div>
  <div class="layout">
    <table>
      <thead><tr><th>Date</th><th>Category</th><th style="text-align:right">Amount</th><th>Description</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td colspan="2">Total</td><td style="text-align:right">$${total.toFixed(2)}</td><td></td></tr></tfoot>
    </table>
    <div>
      <div class="summary-box">
        <h2>By Category</h2>
        <table>${summaryRows}</table>
        <div class="total-row"><span>Total</span><span style="float:right">$${total.toFixed(2)}</span></div>
      </div>
    </div>
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export function defaultFilename(format: ExportFormat): string {
  return `expenses-${new Date().toISOString().slice(0, 10)}.${format}`;
}
