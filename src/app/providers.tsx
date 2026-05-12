'use client';

import { ReactNode } from 'react';
import { ExpenseProvider } from '@/context';
import { Header } from '@/components';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ExpenseProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="bg-white border-t border-gray-200 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm text-gray-500">
              ExpenseTracker - Track your spending, manage your finances
            </p>
          </div>
        </footer>
      </div>
    </ExpenseProvider>
  );
}
