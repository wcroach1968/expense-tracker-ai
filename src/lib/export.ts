import { Expense, Category } from '@/types';
import { formatDate } from './format';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  startDate: string;
  endDate: string;
  categories: Category[];
}

export function filterExpensesForExport(
  expenses: Expense[],
  options: Pick<ExportOptions, 'startDate' | 'endDate' | 'categories'>
): Expense[] {
  return expenses.filter((expense) => {
    if (options.startDate && expense.date < options.startDate) return false;
    if (options.endDate && expense.date > options.endDate) return false;
    if (options.categories.length > 0 && !options.categories.includes(expense.category))
      return false;
    return true;
  });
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
  const json = JSON.stringify(data, null, 2);
  triggerDownload(new Blob([json], { type: 'application/json' }), filename);
}

export function exportAsPDF(expenses: Expense[], filename: string): void {
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const rows = expenses
    .map(
      (e) => `
      <tr>
        <td>${formatDate(e.date)}</td>
        <td>${e.category}</td>
        <td>$${e.amount.toFixed(2)}</td>
        <td>${e.description}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${filename}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 32px; color: #111; }
    h1 { font-size: 20px; margin-bottom: 4px; }
    p.meta { color: #666; font-size: 12px; margin-bottom: 24px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #f3f4f6; text-align: left; padding: 8px 12px; border-bottom: 2px solid #e5e7eb; }
    td { padding: 7px 12px; border-bottom: 1px solid #e5e7eb; }
    tfoot td { font-weight: bold; border-top: 2px solid #e5e7eb; background: #f9fafb; }
    @media print { button { display: none; } }
  </style>
</head>
<body>
  <h1>Expense Report</h1>
  <p class="meta">Generated ${new Date().toLocaleString()} &mdash; ${expenses.length} records</p>
  <table>
    <thead><tr><th>Date</th><th>Category</th><th>Amount</th><th>Description</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr><td colspan="2">Total</td><td>$${totalAmount.toFixed(2)}</td><td></td></tr></tfoot>
  </table>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}
