"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { QuizQuestion } from "@/lib/quiz";

interface QuizData {
  lessonId?: string;
  questions?: QuizQuestion[];
  /** Where the learner goes after the quiz, so the last screen keeps them moving. */
  nextHref?: string | null;
  nextTitle?: string | null;
}

const Ctx = createContext<QuizData>({});

/** Gives <Quiz /> its questions without the lesson author passing them through MDX. */
export function QuizProvider({ lessonId, questions, nextHref, nextTitle, children }: QuizData & { children: ReactNode }) {
  return <Ctx.Provider value={{ lessonId, questions, nextHref, nextTitle }}>{children}</Ctx.Provider>;
}

export function useQuizData(): QuizData {
  return useContext(Ctx);
}
