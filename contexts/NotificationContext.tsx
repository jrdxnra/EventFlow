'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface NotifyOptions {
  type?: ToastType;
  title?: string;
  duration?: number;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'warning' | 'danger';
}

interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
}

interface ActiveConfirm extends ConfirmOptions {
  resolve: (value: boolean) => void;
}

interface NotificationContextValue {
  notify: (message: string, options?: NotifyOptions) => void;
  confirmDialog: (options: ConfirmOptions) => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [activeConfirm, setActiveConfirm] = useState<ActiveConfirm | null>(null);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, options?: NotifyOptions) => {
      const type: ToastType = options?.type ?? 'info';
      const duration = options?.duration ?? (type === 'error' || type === 'warning' ? 6000 : 4000);
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      setToasts((prev) => [...prev.slice(-4), { id, type, title: options?.title, message }]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          dismissToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }
    },
    [dismissToast]
  );

  const confirmDialog = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setActiveConfirm((prev) => {
        if (prev) {
          prev.resolve(false);
        }
        return { ...options, resolve };
      });
    });
  }, []);

  const settleConfirm = useCallback((result: boolean) => {
    setActiveConfirm((current) => {
      if (current) {
        current.resolve(result);
      }
      return null;
    });
  }, []);

  // Capture-phase Escape handler so closing a confirmation dialog does not
  // propagate to underlying modals (EventInfoModal / TimelineItemModal).
  useEffect(() => {
    if (!activeConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        settleConfirm(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeConfirm, settleConfirm]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          container: 'bg-white border-green-200 text-gray-900',
          accent: 'bg-green-500',
          icon: <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />,
        };
      case 'warning':
        return {
          container: 'bg-white border-amber-200 text-gray-900',
          accent: 'bg-amber-500',
          icon: <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0" />,
        };
      case 'error':
        return {
          container: 'bg-white border-red-200 text-gray-900',
          accent: 'bg-red-500',
          icon: <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />,
        };
      default:
        return {
          container: 'bg-white border-blue-200 text-gray-900',
          accent: 'bg-primary-600',
          icon: <Info className="h-5 w-5 text-primary-600 flex-shrink-0" />,
        };
    }
  };

  const getConfirmButtonClass = (variant: ConfirmOptions['variant']) => {
    switch (variant) {
      case 'danger':
        return 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500';
      case 'warning':
        return 'bg-amber-600 hover:bg-amber-700 text-white focus:ring-amber-500';
      default:
        return 'bg-primary-600 hover:bg-primary-700 text-white focus:ring-primary-500';
    }
  };

  const getConfirmIcon = (variant: ConfirmOptions['variant']) => {
    switch (variant) {
      case 'danger':
        return (
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="h-5 w-5 text-red-600" />
          </div>
        );
      case 'warning':
        return (
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
            <Info className="h-5 w-5 text-primary-600" />
          </div>
        );
    }
  };

  return (
    <NotificationContext.Provider value={{ notify, confirmDialog }}>
      {children}

      {/* In-App Toast Stack */}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[70] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const styles = getToastStyles(toast.type);
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className={`pointer-events-auto relative overflow-hidden rounded-xl border shadow-lg ${styles.container}`}
                role="status"
              >
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${styles.accent}`} />
                <div className="flex items-start gap-3 p-3.5 pl-4">
                  <div className="mt-0.5">{styles.icon}</div>
                  <div className="flex-1 min-w-0">
                    {toast.title && (
                      <p className="text-sm font-semibold text-gray-900 leading-snug">
                        {toast.title}
                      </p>
                    )}
                    <p className="text-sm text-gray-700 leading-snug break-words">
                      {toast.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissToast(toast.id)}
                    className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors flex-shrink-0"
                    aria-label="Dismiss notification"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* In-App Confirmation Modal */}
      <AnimatePresence>
        {activeConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                settleConfirm(false);
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="in-app-confirm-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-xl shadow-2xl border border-gray-200 max-w-md w-full overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-start gap-4">
                  {getConfirmIcon(activeConfirm.variant)}
                  <div className="flex-1 min-w-0">
                    <h3
                      id="in-app-confirm-title"
                      className="text-base font-semibold text-gray-900"
                    >
                      {activeConfirm.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-gray-600 whitespace-pre-line">
                      {activeConfirm.message}
                    </p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => settleConfirm(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg transition-colors"
                >
                  {activeConfirm.cancelLabel || 'Cancel'}
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={() => settleConfirm(true)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${getConfirmButtonClass(
                    activeConfirm.variant
                  )}`}
                >
                  {activeConfirm.confirmLabel || 'Confirm'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </NotificationContext.Provider>
  );
}

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return ctx;
}
