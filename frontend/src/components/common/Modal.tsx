import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  if (!isOpen) return null;

  const sizeStyles = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="fixed inset-0 bg-neutral-950/40 backdrop-blur-xs transition-opacity" onClick={onClose} />
        <div className={`relative bg-white rounded-2xl border border-neutral-200/80 shadow-xl w-full ${sizeStyles[size]} transform transition-all`}>
          <div className="flex items-center justify-between p-5 border-b border-neutral-100">
            <h3 className="text-base font-bold tracking-tight text-neutral-900">{title}</h3>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100/60 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}