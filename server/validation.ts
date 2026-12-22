const VALID_CATEGORIES = new Set([
  'engineering',
  'management',
  'commerce',
  'arts_science',
  'other',
]);

const VALID_EXPERIENCE = new Set([
  'Fresher',
  '0–2 years',
  '2–5 years',
  '5+ years',
]);

const VALID_INTERVIEW_TYPES = new Set([
  'Technical',
  'HR',
  'Behavioural',
  'Situational',
  'Mixed Interview',
]);

const VALID_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced']);

const MIN_QUESTION_COUNT = 1;
const MAX_QUESTION_COUNT = 30;

export interface GenerateRequestPayload {
  categoryId: string;
  categoryName: string;
  role: string;
  experienceLevel: string;
  interviewType: string;
  difficulty: string;
  questionCount: number;
  skills: string;
}

export interface EvaluateRequestPayload {
  categoryName: string;
  role: string;
  experienceLevel: string;
  interviewType: string;
  difficulty: string;
  question: string;
  topic: string;
  answer: string;
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function validateGenerateRequest(
  body: unknown
): { ok: true; data: GenerateRequestPayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body. Please check your interview setup.' };
  }

  const raw = body as Record<string, unknown>;
  const categoryId = cleanString(raw.categoryId, 40);
  const categoryName = cleanString(raw.categoryName, 80);
  const role = cleanString(raw.role, 80);
  const experienceLevel = cleanString(raw.experienceLevel, 40);
  const interviewType = cleanString(raw.interviewType, 40);
  const difficulty = cleanString(raw.difficulty, 30);
  const rawCount = raw.questionCount;
  const questionCount =
    rawCount === '' || rawCount === null || rawCount === undefined
      ? NaN
      : Number(rawCount);
  const skills = cleanString(raw.skills, 300);

  if (!VALID_CATEGORIES.has(categoryId) || !categoryName) {
    return { ok: false, error: 'Please select a valid career category.' };
  }
  if (!role || role.length < 2) {
    return { ok: false, error: 'Please select or enter a valid job role (at least 2 characters).' };
  }
  if (!VALID_EXPERIENCE.has(experienceLevel)) {
    return { ok: false, error: 'Please select a valid experience level.' };
  }
  if (!VALID_INTERVIEW_TYPES.has(interviewType)) {
    return { ok: false, error: 'Please select a valid interview type.' };
  }
  if (!VALID_DIFFICULTIES.has(difficulty)) {
    return { ok: false, error: 'Please select a valid difficulty level.' };
  }
  if (
    !Number.isInteger(questionCount) ||
    questionCount < MIN_QUESTION_COUNT ||
    questionCount > MAX_QUESTION_COUNT
  ) {
    return {
      ok: false,
      error: `Number of questions must be a whole number between ${MIN_QUESTION_COUNT} and ${MAX_QUESTION_COUNT}.`,
    };
  }

  return {
    ok: true,
    data: {
      categoryId,
      categoryName,
      role,
      experienceLevel,
      interviewType,
      difficulty,
      questionCount,
      skills,
    },
  };
}

export function validateEvaluateRequest(
  body: unknown
): { ok: true; data: EvaluateRequestPayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body. Please submit your answer again.' };
  }

  const raw = body as Record<string, unknown>;
  const categoryName = cleanString(raw.categoryName, 80);
  const role = cleanString(raw.role, 80);
  const experienceLevel = cleanString(raw.experienceLevel, 40);
  const interviewType = cleanString(raw.interviewType, 40);
  const difficulty = cleanString(raw.difficulty, 30);
  const question = cleanString(raw.question, 1000);
  const topic = cleanString(raw.topic, 120);
  const answer = cleanString(raw.answer, 6000);

  if (!role || !categoryName) {
    return { ok: false, error: 'Missing job role details for evaluation.' };
  }
  if (!VALID_EXPERIENCE.has(experienceLevel)) {
    return { ok: false, error: 'Invalid experience level provided.' };
  }
  if (!VALID_INTERVIEW_TYPES.has(interviewType)) {
    return { ok: false, error: 'Invalid interview type provided.' };
  }
  if (!VALID_DIFFICULTIES.has(difficulty)) {
    return { ok: false, error: 'Invalid difficulty level provided.' };
  }
  if (!question || question.length < 5) {
    return { ok: false, error: 'Missing interview question to evaluate.' };
  }
  if (!answer || answer.length < 3) {
    return { ok: false, error: 'Please enter an answer before submitting for evaluation.' };
  }

  return {
    ok: true,
    data: {
      categoryName,
      role,
      experienceLevel,
      interviewType,
      difficulty,
      question,
      topic: topic || interviewType,
      answer,
    },
  };
}
