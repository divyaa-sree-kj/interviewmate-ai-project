export type CareerCategoryId =
  | 'engineering'
  | 'management'
  | 'commerce'
  | 'arts_science'
  | 'other';

export interface CareerCategory {
  id: CareerCategoryId;
  name: string;
  shortName: string;
  description: string;
  roles: string[];
}

export type ExperienceLevel = 'Fresher' | '0–2 years' | '2–5 years' | '5+ years';

export type InterviewType =
  | 'Technical'
  | 'HR'
  | 'Behavioural'
  | 'Situational'
  | 'Mixed Interview';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type QuestionCount = number;

export interface InterviewConfig {
  categoryId: CareerCategoryId;
  categoryName: string;
  role: string;
  isCustomRole: boolean;
  experienceLevel: ExperienceLevel;
  interviewType: InterviewType;
  difficulty: DifficultyLevel;
  questionCount: QuestionCount;
  isCustomQuestionCount?: boolean;
  skills: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  topic: string;
  hint: string;
  expectedFocus: string;
}

export interface AnswerEvaluation {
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

export interface ActiveInterviewSession {
  id: string;
  config: InterviewConfig;
  questions: InterviewQuestion[];
  answers: Record<string, string>;
  evaluations: Record<string, AnswerEvaluation>;
  currentIndex: number;
  startedAt: string;
}

export interface CompletedInterviewRecord {
  id: string;
  config: InterviewConfig;
  questions: InterviewQuestion[];
  answers: Record<string, string>;
  evaluations: Record<string, AnswerEvaluation>;
  startedAt: string;
  completedAt: string;
  totalQuestions: number;
  answeredCount: number;
  evaluatedCount: number;
  overallScore: number;
  averageRelevance: number;
  averageAccuracyOrReasoning: number;
  accuracyLabel: string;
  averageClarity: number;
  averageCompleteness: number;
  topStrengths: string[];
  topWeaknesses: string[];
  topRecommendations: string[];
}

export type AppRoute =
  | 'home'
  | 'setup'
  | 'practice'
  | 'results'
  | 'progress'
  | 'about';
