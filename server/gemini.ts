import { GoogleGenAI } from '@google/genai';
import type {
  EvaluateRequestPayload,
  GenerateRequestPayload,
} from './validation.ts';

const GEMINI_MODEL = 'gemini-helium';

export class GeminiServiceError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface GeneratedQuestionDTO {
  id: string;
  question: string;
  topic: string;
  hint: string;
  expectedFocus: string;
}

export interface EvaluationDTO {
  overallScore: number;
  relevanceScore: number;
  accuracyOrReasoningScore: number;
  accuracyLabel: string;
  clarityScore: number;
  completenessScore: number;
  verdict: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  sampleImprovedAnswer: string;
  evaluatedAt: string;
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiServiceError(
      'The AI service is not configured yet. Please ensure GEMINI_API_KEY is set on the server (Settings > Secrets in AI Studio, or environment variables in deployment).',
      503,
      'API_KEY_MISSING'
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(
        new GeminiServiceError(
          `The AI request timed out while ${label}. Please try again.`,
          504,
          'TIMEOUT'
        )
      );
    }, ms);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractErrorDetails(error: unknown): { status?: number; message: string } {
  if (error instanceof GeminiServiceError) {
    return { status: error.statusCode, message: error.message };
  }
  const err = error as { status?: number; statusCode?: number; message?: string };
  const message = typeof err?.message === 'string' ? err.message : String(error);
  const status = typeof err?.status === 'number' ? err.status : err?.statusCode;
  return { status, message };
}

function mapToServiceError(error: unknown, fallbackAction: string): GeminiServiceError {
  if (error instanceof GeminiServiceError) {
    return error;
  }

  const { status, message } = extractErrorDetails(error);
  const upper = message.toUpperCase();

  if (upper.includes('API_KEY_INVALID') || (status === 400 && upper.includes('API KEY'))) {
    return new GeminiServiceError(
      'The configured Gemini API key appears invalid. Please verify it in Settings > Secrets or your deployment environment variables.',
      502,
      'API_KEY_INVALID'
    );
  }
  if (status === 403 || upper.includes('PERMISSION_DENIED')) {
    return new GeminiServiceError(
      'Access to the Gemini API was denied. Please check your API key permissions in Settings > Secrets or your deployment settings.',
      502,
      'PERMISSION_DENIED'
    );
  }
  if (status === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA')) {
    const isDailyLimit = upper.includes('PER DAY') || upper.includes('FREE TIER');
    return new GeminiServiceError(
      isDailyLimit
        ? 'The Gemini API daily free-tier limit has been reached. Please try again after the quota resets, or select a billing-enabled API key in Settings > Secrets (or your deployment settings).'
        : 'The Gemini API rate limit or quota has been reached. Please wait a moment and try again.',
      429,
      'RATE_LIMITED'
    );
  }
  if (upper.includes('ENOTFOUND') || upper.includes('ECONNREFUSED') || upper.includes('FETCH FAILED')) {
    return new GeminiServiceError(
      'Unable to reach the Gemini service due to a network issue. Please check connectivity and try again.',
      503,
      'NETWORK_ERROR'
    );
  }

  return new GeminiServiceError(
    `Gemini could not complete ${fallbackAction} right now. Please try again in a moment.`,
    502,
    'UPSTREAM_ERROR'
  );
}

function isRetryableError(error: unknown): boolean {
  if (error instanceof GeminiServiceError) {
    return error.code === 'INVALID_AI_RESPONSE' || error.code === 'UPSTREAM_ERROR';
  }
  const { status, message } = extractErrorDetails(error);
  const upper = message.toUpperCase();
  if (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    status === 429 ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('QUOTA')
  ) {
    return false;
  }
  return (status !== undefined && status >= 500) || upper.includes('FETCH FAILED');
}

function parseJsonObject(rawText: string | undefined): unknown {
  if (!rawText || !rawText.trim()) {
    throw new GeminiServiceError(
      'Gemini returned an empty response. Please try again.',
      502,
      'INVALID_AI_RESPONSE'
    );
  }

  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new GeminiServiceError(
      'Gemini returned a response in an unexpected format. Please try again.',
      502,
      'INVALID_AI_RESPONSE'
    );
  }
}

function clampScore(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function normalizeStringList(value: unknown, maxItems = 5): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, maxItems);
}

export async function generateInterviewQuestions(
  payload: GenerateRequestPayload
): Promise<GeneratedQuestionDTO[]> {
  const ai = getClient();
  const targetCount = payload.questionCount;
  const perCallTimeoutMs = targetCount >= 20 ? 75000 : 55000;

  const skillsClause = payload.skills
    ? `Specific skills or topics requested by the candidate: ${payload.skills}. Incorporate these naturally into a meaningful portion of the questions.`
    : 'No extra specific skills were listed; cover the core competencies expected for this role.';

  const systemInstruction = `You are a senior hiring manager and domain-expert interviewer across engineering, business, finance, arts, science, and professional services.
Generate realistic, clear, varied, role-authentic interview questions tailored strictly to the candidate's category, job role, experience level, interview type, and difficulty.
Guidelines:
- Adapt deeply to the specific domain. Never produce generic software questions for non-technical roles, and never produce vague filler questions.
- Match experience level: Freshers should get foundational, academic/project, and potential-focused questions; 5+ years should get architecture, leadership, ambiguity, and strategic trade-off questions.
- Match interview type strictly:
  - Technical: Domain-specific concepts, tools, problem-solving, calculations, methodologies, or core technical knowledge for that profession.
  - HR: Motivation, culture fit, strengths/weaknesses, career goals, work style, and expectations.
  - Behavioural: Past-experience STAR-style prompts ("Tell me about a time when...").
  - Situational: Hypothetical workplace scenarios relevant to the job role.
  - Mixed Interview: A balanced mix of domain knowledge, behavioural, HR, and situational questions.
- Every single question must be completely unique in topic, angle, and wording—never repeat or paraphrase another question.
- Provide a brief, helpful "hint" that guides structure or angle WITHOUT giving away the answer.
- Count carefully: return EXACTLY the requested number of questions matching the JSON schema. Do not stop early and do not include extras.`;

  const schema = {
    type: 'object',
    properties: {
      questions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            question: {
              type: 'string',
              description: 'The complete, realistic interview question asked to the candidate.',
            },
            topic: {
              type: 'string',
              description: 'Short 2 to 4 word topic label for this question.',
            },
            hint: {
              type: 'string',
              description: 'Concise guidance on how to approach the answer without revealing the solution.',
            },
            expectedFocus: {
              type: 'string',
              description: 'One short sentence summarizing what a strong interviewer looks for.',
            },
          },
          required: ['question', 'topic', 'hint', 'expectedFocus'],
        },
      },
    },
    required: ['questions'],
  };

  const normalizeKey = (text: string): string =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const seen = new Set<string>();
  const collected: GeneratedQuestionDTO[] = [];

  const appendUniqueQuestions = (items: Array<Record<string, unknown>>) => {
    for (const item of items) {
      if (collected.length >= targetCount) break;
      const question = typeof item?.question === 'string' ? item.question.trim() : '';
      const topic = typeof item?.topic === 'string' ? item.topic.trim() : payload.interviewType;
      const hint =
        typeof item?.hint === 'string' && item.hint.trim()
          ? item.hint.trim()
          : 'Structure your response clearly and support your point with a relevant example.';
      const expectedFocus =
        typeof item?.expectedFocus === 'string' && item.expectedFocus.trim()
          ? item.expectedFocus.trim()
          : 'Clarity, relevance, and domain-appropriate reasoning.';

      const key = normalizeKey(question);
      if (question.length >= 10 && key.length >= 10 && !seen.has(key)) {
        seen.add(key);
        collected.push({
          id: `q-${collected.length + 1}`,
          question,
          topic: topic.slice(0, 60),
          hint: hint.slice(0, 260),
          expectedFocus: expectedFocus.slice(0, 220),
        });
      }
    }
  };

  const requestBatch = async (neededCount: number, existingQuestions: GeneratedQuestionDTO[]) => {
    const existingClause =
      existingQuestions.length > 0
        ? `\nAlready generated questions (DO NOT repeat, rephrase, or overlap with any of these):\n${existingQuestions
            .map((q, idx) => `${idx + 1}. ${q.question}`)
            .join('\n')}`
        : '';

    const prompt = `Create an interview question set with these exact parameters:
- Career Category: ${payload.categoryName}
- Job Role: ${payload.role}
- Experience Level: ${payload.experienceLevel}
- Interview Type: ${payload.interviewType}
- Difficulty Level: ${payload.difficulty}
- Exact Number of Unique Questions to Return: ${neededCount}
- ${skillsClause}${existingClause}

Double-check that the "questions" JSON array contains EXACTLY ${neededCount} distinct items.`;

    let lastError: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const interaction = await withTimeout(
          ai.interactions.create({
            model: GEMINI_MODEL,
            input: prompt,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: 'minimal',
            },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema,
            },
            store: false,
          }),
          perCallTimeoutMs,
          'generating interview questions'
        );

        const parsed = parseJsonObject(interaction.output_text) as {
          questions?: Array<Record<string, unknown>>;
        };

        if (!parsed || !Array.isArray(parsed.questions)) {
          throw new GeminiServiceError(
            'Gemini did not return a valid list of questions. Please try again.',
            502,
            'INVALID_AI_RESPONSE'
          );
        }

        return parsed.questions;
      } catch (error) {
        lastError = error;
        if (attempt === 0 && isRetryableError(error)) {
          await sleep(700);
          continue;
        }
        throw mapToServiceError(error, 'generating interview questions');
      }
    }

    throw mapToServiceError(lastError, 'generating interview questions');
  };

  // Initial full batch + up to 1 targeted top-up pass if Gemini returned fewer unique items
  const maxPasses = 2;
  for (let pass = 0; pass < maxPasses && collected.length < targetCount; pass++) {
    const remaining = targetCount - collected.length;
    const batch = await requestBatch(remaining, collected);
    appendUniqueQuestions(batch);
  }

  if (collected.length !== targetCount) {
    throw new GeminiServiceError(
      `Gemini returned ${collected.length} unique questions instead of the requested ${targetCount}. To ensure you get the full set, please try generating again.`,
      502,
      'INCOMPLETE_GENERATION'
    );
  }

  return collected;
}

export async function evaluateInterviewAnswer(
  payload: EvaluateRequestPayload
): Promise<EvaluationDTO> {
  const ai = getClient();

  const isTechnical = payload.interviewType === 'Technical';
  const accuracyLabel = isTechnical ? 'Technical Accuracy' : 'Reasoning & Judgment';

  const criteriaText = isTechnical
    ? `Evaluate strictly on:
1. Technical Accuracy (correctness of concepts, facts, tools, or calculations)
2. Relevance (directly addresses the question asked)
3. Completeness (covers key details, nuances, and edge cases appropriate to the experience level)
4. Clarity (well-organized, concise, easy to follow)`
    : `Evaluate strictly on:
1. Relevance (directly addresses the prompt and context)
2. Reasoning & Judgment (logical structure, practical decision-making, professional maturity; use STAR structure awareness for behavioural questions)
3. Clarity (clear communication, professional tone, logical flow)
4. Completeness (specific actions, outcomes, reflections, or reasoning included)`;

  const systemInstruction = `You are a fair, constructive, experienced hiring interviewer evaluating a candidate's real interview answer.
Scoring discipline:
- Be honest, realistic, and calibrated. Do NOT inflate scores automatically.
- If the answer is off-topic, extremely brief (e.g. a few words), evasive, placeholder text, or gibberish, give low scores (typically 5–30) and explain constructively what is missing.
- An average partial answer generally scores 45–68. A solid, clear answer scores 69–82. An exceptional, thorough, role-calibrated answer scores 83–95. Reserve 96–100 only for extraordinary answers.
- Recognize that open-ended questions have multiple valid answers—never require one exact memorized phrasing.
- Tailor feedback to a ${payload.experienceLevel} candidate aiming for ${payload.role} (${payload.categoryName}).
- Keep feedback actionable, respectful, and easy to understand for students, freshers, and professionals.
- Write a realistic, high-quality sampleImprovedAnswer written in first-person candidate voice appropriate for the experience level.
- Compute overallScore as a balanced weighted reflection of the four dimension scores (0–100 integers).`;

  const prompt = `Evaluate this interview answer carefully.

Interview Context:
- Career Category: ${payload.categoryName}
- Job Role: ${payload.role}
- Experience Level: ${payload.experienceLevel}
- Interview Type: ${payload.interviewType}
- Difficulty: ${payload.difficulty}
- Question Topic: ${payload.topic}

Interview Question:
"""
${payload.question}
"""

Candidate's Submitted Answer:
"""
${payload.answer}
"""

${criteriaText}

Return strictly valid JSON matching the schema.`;

  const schema = {
    type: 'object',
    properties: {
      overallScore: { type: 'integer', description: 'Overall score from 0 to 100.' },
      relevanceScore: { type: 'integer', description: 'Relevance score from 0 to 100.' },
      accuracyOrReasoningScore: {
        type: 'integer',
        description: `${accuracyLabel} score from 0 to 100.`,
      },
      clarityScore: { type: 'integer', description: 'Clarity score from 0 to 100.' },
      completenessScore: { type: 'integer', description: 'Completeness score from 0 to 100.' },
      verdict: {
        type: 'string',
        description: 'A crisp 1-sentence summary assessment of the answer quality.',
      },
      strengths: {
        type: 'array',
        items: { type: 'string' },
        description: '2 to 4 concrete things the candidate did well (or 1 honest note if very weak).',
      },
      weaknesses: {
        type: 'array',
        items: { type: 'string' },
        description: '2 to 4 specific missing, vague, or incorrect points.',
      },
      suggestions: {
        type: 'array',
        items: { type: 'string' },
        description: '2 to 4 actionable suggestions to improve this answer.',
      },
      sampleImprovedAnswer: {
        type: 'string',
        description: 'A realistic improved sample answer in first-person voice suited to the experience level.',
      },
    },
    required: [
      'overallScore',
      'relevanceScore',
      'accuracyOrReasoningScore',
      'clarityScore',
      'completenessScore',
      'verdict',
      'strengths',
      'weaknesses',
      'suggestions',
      'sampleImprovedAnswer',
    ],
  };

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: GEMINI_MODEL,
          input: prompt,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: 'low',
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema,
          },
          store: false,
        }),
        50000,
        'evaluating your answer'
      );

      const parsed = parseJsonObject(interaction.output_text) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object') {
        throw new GeminiServiceError(
          'Gemini returned an invalid evaluation payload. Please try again.',
          502,
          'INVALID_AI_RESPONSE'
        );
      }

      const relevanceScore = clampScore(parsed.relevanceScore);
      const accuracyOrReasoningScore = clampScore(parsed.accuracyOrReasoningScore);
      const clarityScore = clampScore(parsed.clarityScore);
      const completenessScore = clampScore(parsed.completenessScore);

      const computedAverage = Math.round(
        relevanceScore * 0.25 +
          accuracyOrReasoningScore * 0.35 +
          clarityScore * 0.2 +
          completenessScore * 0.2
      );
      const rawOverall = Number(parsed.overallScore);
      const overallScore = Number.isFinite(rawOverall)
        ? clampScore(rawOverall)
        : computedAverage;

      const verdict =
        typeof parsed.verdict === 'string' && parsed.verdict.trim()
          ? parsed.verdict.trim()
          : 'Evaluation completed based on role-specific interview criteria.';

      const sampleImprovedAnswer =
        typeof parsed.sampleImprovedAnswer === 'string' && parsed.sampleImprovedAnswer.trim()
          ? parsed.sampleImprovedAnswer.trim()
          : '';

      if (!sampleImprovedAnswer) {
        throw new GeminiServiceError(
          'Gemini returned an incomplete evaluation. Please resubmit your answer.',
          502,
          'INVALID_AI_RESPONSE'
        );
      }

      const strengths = normalizeStringList(parsed.strengths, 5);
      const weaknesses = normalizeStringList(parsed.weaknesses, 5);
      const suggestions = normalizeStringList(parsed.suggestions, 5);

      return {
        overallScore,
        relevanceScore,
        accuracyOrReasoningScore,
        accuracyLabel,
        clarityScore,
        completenessScore,
        verdict,
        strengths: strengths.length > 0 ? strengths : ['Attempted to respond to the question.'],
        weaknesses:
          weaknesses.length > 0
            ? weaknesses
            : ['Could include more concrete detail or structured examples.'],
        suggestions:
          suggestions.length > 0
            ? suggestions
            : ['Review the sample improved answer below for stronger framing.'],
        sampleImprovedAnswer,
        evaluatedAt: new Date().toISOString(),
      };
    } catch (error) {
      lastError = error;
      if (attempt === 0 && isRetryableError(error)) {
        await sleep(700);
        continue;
      }
      throw mapToServiceError(error, 'evaluating your answer');
    }
  }

  throw mapToServiceError(lastError, 'evaluating your answer');
}
