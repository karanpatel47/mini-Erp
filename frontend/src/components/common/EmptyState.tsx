import React from 'react';
import { FileX } from 'lucide-react';

interface EmptyStateProps {
  message?: string;
  icon?: React.ReactNode;
}

export function EmptyState({ message = 'No data available', icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-neutral-400">
      <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100 mb-3">
        {icon || <FileX className="h-6 w-6 text-neutral-400" />}
      </div>
      <p className="text-sm font-semibold text-neutral-700">{message}</p>
      <p className="text-xs text-neutral-400 mt-1 font-medium">Try refining your search or adding a new record</p>
    </div>
  );
}