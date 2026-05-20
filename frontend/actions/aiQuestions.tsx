"use server";

import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import type { InterviewCategory } from "@/types";

export interface InterviewQuestion {
  question: string;
  answer: string;
}

export interface GenerateQuestionsResult {
  questions: InterviewQuestion[];
}

export const generateInterviewQuestions = async ({
  category,
}: {
  category: InterviewCategory;
}): Promise<GenerateQuestionsResult> => {
  return apiFetch<GenerateQuestionsResult>(ROUTES.API_AI_QUESTIONS, {
    method: "POST",
    body: { category },
  });
};
