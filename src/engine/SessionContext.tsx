import React, { createContext, useContext, useState, useCallback } from 'react';
import type {
  QuestionAnswer,
  ReflectionOutcome,
  TraditionPack,
} from './types';
import {
  extractTagsForAnswer,
  resolveNextQuestionId,
  resolveOutcome,
} from './sessionEngine';

interface CompletedSession {
  tradition: TraditionPack;
  outcome: ReflectionOutcome;
  ephemeralNote?: string;
}

interface SessionContextValue {
  completed: CompletedSession | null;
  completeSession: (
    tradition: TraditionPack,
    answers: QuestionAnswer[]
  ) => CompletedSession;
  clearSession: () => void;
  extractTagsForAnswer: typeof extractTagsForAnswer;
  resolveNextQuestionId: typeof resolveNextQuestionId;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [completed, setCompleted] = useState<CompletedSession | null>(null);

  const completeSession = useCallback(
    (tradition: TraditionPack, answers: QuestionAnswer[]): CompletedSession => {
      const outcome = resolveOutcome(tradition, answers);
      const noteAnswer = answers.find((a) => a.noteText && a.noteText.trim().length > 0);
      const result: CompletedSession = {
        tradition,
        outcome,
        ephemeralNote: noteAnswer?.noteText?.trim(),
      };
      setCompleted(result);
      return result;
    },
    []
  );

  const clearSession = useCallback(() => {
    setCompleted(null);
  }, []);

  return (
    <SessionContext.Provider
      value={{
        completed,
        completeSession,
        clearSession,
        extractTagsForAnswer,
        resolveNextQuestionId,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used within SessionProvider');
  }
  return ctx;
}
