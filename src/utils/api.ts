import type {
  AnswerEvaluation,
  InterviewConfig,
  InterviewQuestion,
} from '../types/interview.ts';

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

async function postJson<T>(
  url: string,
  body: unknown,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    let data: Record<string, unknown> = {};
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = (await response.json()) as Record<string, unknown>;
    }

    if (!response.ok) {
      const errorMessage =
        typeof data.error === 'string' && data.error.trim()
          ? data.error
          : `Request failed with status ${response.status}. Please try again.`;
      const errorCode =
        typeof data.code === 'string' ? data.code : 'REQUEST_FAILED';
      throw new ApiClientError(errorMessage, response.status, errorCode);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiClientError(
        'The request took longer than expected and timed out. Please check your connection and try again.',
        504,
        'CLIENT_TIMEOUT'
      );
    }
    throw new ApiClientError(
      'Unable to connect to the server. Please check your internet connection and try again.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function requestInterviewQuestions(
  config: InterviewConfig
): Promise<InterviewQuestion[]> {
  const timeoutMs = config.questionCount >= 20 ? 120000 : 75000;
  const response = await postJson<{ questions: InterviewQuestion[] }>(
    '/api/interview/generate',
    {
      categoryId: config.categoryId,
      categoryName: config.categoryName,
      role: config.role,
      experienceLevel: config.experienceLevel,
      interviewType: config.interviewType,
      difficulty: config.difficulty,
      questionCount: config.questionCount,
      skills: config.skills,
    },
    timeoutMs
  );

  if (!response || !Array.isArray(response.questions) || response.questions.length === 0) {
    throw new ApiClientError(
      'No valid interview questions were returned by Gemini. Please try again.',
      502,
      'EMPTY_QUESTIONS'
    );
  }

  if (response.questions.length !== config.questionCount) {
    throw new ApiClientError(
      `Expected ${config.questionCount} questions, but Gemini returned ${response.questions.length}. Please try generating again.`,
      502,
      'INCOMPLETE_QUESTIONS'
    );
  }

  return response.questions;
}

export async function requestAnswerEvaluation(params: {
  config: InterviewConfig;
  question: InterviewQuestion;
  answer: string;
}): Promise<AnswerEvaluation> {
  const response = await postJson<{ evaluation: AnswerEvaluation }>(
    '/api/interview/evaluate',
    {
      categoryName: params.config.categoryName,
      role: params.config.role,
      experienceLevel: params.config.experienceLevel,
      interviewType: params.config.interviewType,
      difficulty: params.config.difficulty,
      question: params.question.question,
      topic: params.question.topic,
      answer: params.answer,
    },
    60000
  );

  if (!response || !response.evaluation || typeof response.evaluation.overallScore !== 'number') {
    throw new ApiClientError(
      'Gemini returned an incomplete evaluation response. Please submit your answer again.',
      502,
      'EMPTY_EVALUATION'
    );
  }

  return response.evaluation;
}
