'use client';

import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type FeedbackTone = 'info' | 'success' | 'error';

interface FeedbackState {
  id: number;
  message: string;
  tone: FeedbackTone;
}

interface FeedbackContextValue {
  notify: (message: string, tone?: FeedbackTone) => void;
  tap: () => void;
}

const FeedbackContext = createContext<FeedbackContextValue>({
  notify: () => {},
  tap: () => {},
});

export function useFeedback() {
  return useContext(FeedbackContext);
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const timerRef = useRef<number | null>(null);

  const tap = useCallback(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(12);
    }
  }, []);

  const notify = useCallback(
    (message: string, tone: FeedbackTone = 'success') => {
      tap();
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      setFeedback({ id: Date.now(), message, tone });
      timerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, 2400);
    },
    [tap]
  );

  return (
    <FeedbackContext.Provider value={{ notify, tap }}>
      {children}

      {feedback && (
        <div
          key={feedback.id}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center md:inset-x-auto md:bottom-6 md:right-6 md:justify-end"
        >
          <div
            className={cn(
              'pointer-events-auto flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-md',
              feedback.tone === 'error'
                ? 'border-red-700/70 bg-red-950/90 text-red-100'
                : feedback.tone === 'info'
                  ? 'border-[#3B82F6]/60 bg-[#111520]/95 text-[#93C5FD]'
                  : 'border-[#2563EB]/60 bg-[#111520]/95 text-[#F1F5F9]'
            )}
          >
            {feedback.tone === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-300" strokeWidth={1.5} />
            ) : feedback.tone === 'info' ? (
              <Info className="h-4 w-4 shrink-0 text-[#60A5FA]" strokeWidth={1.5} />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#60A5FA]" strokeWidth={1.5} />
            )}
            <span>{feedback.message}</span>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}
